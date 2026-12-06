/**
 * POST /api/enquiry/ — contact and project enquiries.
 *
 * Accepts JSON, URL-encoded or multipart bodies. Clients that ask for JSON
 * (`Accept: application/json`, or a JSON body) get JSON back:
 *   200 { ok: true }
 *   400 { ok: false, code, message, fieldErrors? }   validation / content
 *   403 { ok: false, code: 'verification' }          Turnstile failed
 *   413 { ok: false, code: 'too-large' }             body over the limit
 *   415 { ok: false, code: 'bad-request' }           unsupported body type
 *   429 { ok: false, code: 'rate-limit' } + Retry-After
 *   500 { ok: false, code: 'send-failed' }           provider error
 *   503 { ok: false, code: 'not-configured' }        no email provider
 * Plain HTML form posts (no JavaScript) get a 303 redirect instead: to
 * /thank-you/?type=… on success, or back to the form with ?error=<code>.
 *
 * Cross-site form posts are rejected before this runs (security.checkOrigin).
 */
import type { APIContext, APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { PUBLIC_TURNSTILE_SITE_KEY } from 'astro:env/client';
import { TURNSTILE_SECRET_KEY } from 'astro:env/server';
import { buildEnquiryEmail } from '@/lib/forms/email';
import { sendMail } from '@/lib/forms/mailer';
import { ERROR_MESSAGES, type ErrorCode } from '@/lib/forms/messages';
import {
  FORM_PAGES,
  FORM_TYPES,
  HONEYPOT_FIELD,
  LIMITS,
  STARTED_AT_FIELD,
  TURNSTILE_FIELD,
  type FormType,
} from '@/lib/forms/options';
import { BodyError, one, readFields } from '@/lib/forms/parse';
import { createRateLimiter } from '@/lib/forms/rate-limit';
import { buildContactSchema, buildProjectSchema, fieldErrorsFrom, toInput } from '@/lib/forms/schema';
import { checkContent, contentIssueMessage, isTooFast, readStartedAt, verifyTurnstile } from '@/lib/forms/spam';

export const prerender = false;

/** 5 accepted submissions per IP per 10 minutes (sliding window). */
const limiter = createRateLimiter({ limit: 5, windowMs: 10 * 60 * 1000 });

const turnstileEnabled = Boolean(TURNSTILE_SECRET_KEY && PUBLIC_TURNSTILE_SITE_KEY);

/* ---- Services (valid slugs + titles), loaded once ----------------------- */
let servicesPromise: Promise<Map<string, string>> | null = null;
function serviceTitles(): Promise<Map<string, string>> {
  servicesPromise ??= getCollection('services').then(
    (entries) =>
      new Map(entries.sort((a, b) => a.data.order - b.data.order).map((e) => [e.id, e.data.title] as const)),
  );
  return servicesPromise;
}

/* ---- Helpers ------------------------------------------------------------- */
const BASE_HEADERS = {
  'Cache-Control': 'no-store',
  'X-Robots-Tag': 'noindex',
};

function clientIp(context: APIContext): string {
  try {
    return context.clientAddress || 'unknown';
  } catch {
    return 'unknown';
  }
}

function wantsJson(request: Request): boolean {
  const accept = request.headers.get('accept') ?? '';
  const type = request.headers.get('content-type') ?? '';
  return accept.includes('application/json') || type.includes('application/json');
}

function log(formType: FormType | 'unknown', outcome: string) {
  // Form type and outcome only — never names, emails, phone numbers or messages.
  console.info(`[enquiry] ${formType}: ${outcome}`);
}

interface Responder {
  ok(formType: FormType): Response;
  fail(
    code: ErrorCode,
    status: number,
    opts?: { formType?: FormType; fieldErrors?: Record<string, string>; headers?: Record<string, string> },
  ): Response;
}

function responder(json: boolean): Responder {
  return {
    ok(formType) {
      if (json) {
        return new Response(JSON.stringify({ ok: true }), {
          status: 200,
          headers: { ...BASE_HEADERS, 'Content-Type': 'application/json; charset=utf-8' },
        });
      }
      return new Response(null, {
        status: 303,
        headers: { ...BASE_HEADERS, Location: `/thank-you/?type=${formType}` },
      });
    },
    fail(code, status, opts = {}) {
      const headers = { ...BASE_HEADERS, ...opts.headers };
      if (json) {
        const { title, text } = ERROR_MESSAGES[code];
        return new Response(
          JSON.stringify({
            ok: false,
            code,
            message: `${title} ${text}`,
            ...(opts.fieldErrors ? { fieldErrors: opts.fieldErrors } : {}),
          }),
          { status, headers: { ...headers, 'Content-Type': 'application/json; charset=utf-8' } },
        );
      }
      const page = FORM_PAGES[opts.formType ?? 'contact'];
      return new Response(null, {
        status: 303,
        headers: { ...headers, Location: `${page}?error=${code}#enquiry-error-${code}` },
      });
    },
  };
}

/* ---- POST ---------------------------------------------------------------- */
export const POST: APIRoute = async (context) => {
  const { request } = context;
  const res = responder(wantsJson(request));
  const ip = clientIp(context);

  // 1. Rate limit (checked before any work is done).
  const limit = limiter.check(ip);
  if (limit.limited) {
    log('unknown', 'rate-limited');
    return res.fail('rate-limit', 429, { headers: { 'Retry-After': String(limit.retryAfter) } });
  }

  // 2. Body: size limit, content type, parse.
  let fields;
  try {
    ({ fields } = await readFields(request, LIMITS.bodyBytes));
  } catch (error) {
    if (error instanceof BodyError) {
      log('unknown', error.code);
      return res.fail(error.code, error.status);
    }
    log('unknown', 'unreadable body');
    return res.fail('bad-request', 400);
  }

  const formTypeRaw = one(fields, 'formType');
  if (!formTypeRaw || !(FORM_TYPES as readonly string[]).includes(formTypeRaw)) {
    log('unknown', 'missing form type');
    return res.fail('bad-request', 400);
  }
  const formType = formTypeRaw as FormType;

  // 3. Honeypot: pretend it worked so bots learn nothing; send nothing.
  if (one(fields, HONEYPOT_FIELD)) {
    limiter.hit(ip);
    log(formType, 'honeypot (discarded)');
    return res.ok(formType);
  }

  // 4. Time trap. A missing stamp (no JavaScript) is allowed, with stricter checks later.
  const startedAt = readStartedAt(one(fields, STARTED_AT_FIELD));
  if (isTooFast(startedAt)) {
    limiter.hit(ip);
    log(formType, 'too fast (rejected)');
    return res.fail('too-fast', 400, { formType });
  }

  // 5. Validation.
  const titles = await serviceTitles();
  const schema = formType === 'contact' ? buildContactSchema() : buildProjectSchema([...titles.keys()]);
  const parsed = schema.safeParse(toInput(fields, formType));
  if (!parsed.success) {
    log(formType, 'invalid');
    return res.fail('validation', 400, { formType, fieldErrors: fieldErrorsFrom(parsed.error) });
  }
  const enquiry = parsed.data;

  // 6. Content heuristics (soft rejection with a helpful message).
  const strict = startedAt === null;
  const issue = checkContent(enquiry.message, strict);
  if (issue) {
    limiter.hit(ip);
    log(formType, `content: ${issue}`);
    return res.fail('links', 400, { formType, fieldErrors: { message: contentIssueMessage(issue, strict) } });
  }

  // 7. Cloudflare Turnstile (only when both keys are configured).
  limiter.hit(ip);
  if (turnstileEnabled && TURNSTILE_SECRET_KEY) {
    const verified = await verifyTurnstile(one(fields, TURNSTILE_FIELD), TURNSTILE_SECRET_KEY, ip);
    if (!verified) {
      log(formType, 'turnstile failed');
      return res.fail('verification', 403, { formType });
    }
  }

  // 8. Send.
  const email = buildEnquiryEmail(enquiry, { serviceTitles: titles });
  const result = await sendMail({
    subject: email.subject,
    text: email.text,
    html: email.html,
    replyTo: email.replyTo,
    logSummary: email.logSummary,
  });

  if (!result.ok) {
    log(formType, result.reason === 'not-configured' ? 'email not configured' : `send failed (${result.provider})`);
    return result.reason === 'not-configured'
      ? res.fail('not-configured', 503, { formType })
      : res.fail('send-failed', 500, { formType });
  }

  log(formType, `sent (${result.provider})`);
  return res.ok(formType);
};

/* ---- Anything else ------------------------------------------------------- */
export const ALL: APIRoute = () =>
  new Response(JSON.stringify({ ok: false, code: 'method-not-allowed', message: 'Use POST.' }), {
    status: 405,
    headers: { ...BASE_HEADERS, Allow: 'POST', 'Content-Type': 'application/json; charset=utf-8' },
  });
