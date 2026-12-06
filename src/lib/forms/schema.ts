/**
 * Server-side validation for enquiries (Zod v4 via astro/zod).
 * The browser validates first for speed; this is the authority.
 */
import { z } from 'astro/zod';
import {
  LIMITS,
  PHONE_PATTERN,
  budgetValues,
  contactMethodValues,
  referralValues,
  timelineValues,
  type FormType,
} from './options';
import { all, isChecked, one, type RawFields } from './parse';

/* ---- Sanitisers ---------------------------------------------------------- */

// eslint-disable-next-line no-control-regex
const CONTROL_ALL = /[\u0000-\u001F\u007F-\u009F\u2028\u2029]+/g;
// eslint-disable-next-line no-control-regex
const CONTROL_KEEP_NEWLINES = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F]+/g;

/** One line of text: no control characters (so no CR/LF), single spaces. */
export function cleanLine(value: string): string {
  return value.replace(CONTROL_ALL, ' ').replace(/\s+/g, ' ').trim();
}

/** Multi-line text: normalised newlines, no other control characters. */
export function cleanText(value: string): string {
  return value
    .replace(/\r\n?/g, '\n')
    .replace(/[\u2028\u2029]/g, '\n')
    .replace(CONTROL_KEEP_NEWLINES, '')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

const PHONE_RE = new RegExp(`^(?:${PHONE_PATTERN})$`);
const URL_LIKE = /https?:\/\/|www\./i;

/* ---- Field schemas ------------------------------------------------------- */

const name = z
  .string({ error: 'Please enter your name.' })
  .transform(cleanLine)
  .pipe(
    z
      .string()
      .min(LIMITS.name.min, { error: 'Please enter your name.' })
      .max(LIMITS.name.max, { error: `Please keep your name under ${LIMITS.name.max} characters.` })
      .refine((v) => !URL_LIKE.test(v), { error: 'Please enter your name without a web address.' }),
  );

const email = z
  .string({ error: 'Please enter your email address.' })
  .transform(cleanLine)
  .pipe(
    z
      .email({ error: 'Please enter a valid email address, like name@company.com.' })
      .max(LIMITS.email.max, { error: 'Please enter a shorter email address.' }),
  );

const phone = z
  .string({ error: 'Please enter your phone or WhatsApp number.' })
  .transform(cleanLine)
  .pipe(
    z
      .string()
      .regex(PHONE_RE, { error: 'Please enter a valid phone number, using digits, spaces, + or -.' })
      .refine((v) => v.replace(/\D/g, '').length >= LIMITS.phone.min, {
        error: 'Please enter a valid phone number, using digits, spaces, + or -.',
      }),
  );

const company = z
  .string()
  .transform(cleanLine)
  .pipe(
    z
      .string()
      .max(LIMITS.company.max, { error: `Please keep this under ${LIMITS.company.max} characters.` })
      .refine((v) => !URL_LIKE.test(v), { error: 'Please enter the name without a web address.' }),
  );

const message = (limits: { min: number; max: number }, missing: string) =>
  z
    .string({ error: missing })
    .transform(cleanText)
    .pipe(
      z
        .string()
        .min(limits.min, { error: `Please tell us a little more (at least ${limits.min} characters).` })
        .max(limits.max, {
          error: `Please keep this under ${limits.max.toLocaleString('en-IN')} characters, or send the full brief by email.`,
        }),
    );

const consent = z.literal(true, { error: 'Please confirm we may contact you about your enquiry.' });

/** Where the form was sent from — a site path, never personal data. */
const page = z
  .string()
  .transform(cleanLine)
  .pipe(z.string().max(200))
  .refine((v) => v.startsWith('/') && !v.startsWith('//'))
  .optional()
  .catch(undefined);

/* ---- Form schemas -------------------------------------------------------- */

export function buildContactSchema() {
  return z.object({
    formType: z.literal('contact'),
    name,
    email,
    phone: phone.optional(),
    message: message(LIMITS.contactMessage, 'Please enter your message.'),
    consent,
    page,
  });
}

export function buildProjectSchema(serviceSlugs: string[]) {
  const slugs = serviceSlugs as [string, ...string[]];
  return z.object({
    formType: z.literal('project'),
    name,
    company: company.optional(),
    email,
    phone,
    contactMethod: z.enum(contactMethodValues, { error: 'Please choose how you would like us to contact you.' }),
    services: z
      .array(z.enum(slugs, { error: 'Please choose services from the list.' }))
      .max(slugs.length)
      .default([]),
    budget: z.enum(budgetValues, { error: 'Please choose a budget range, or “Not sure yet”.' }),
    timeline: z.enum(timelineValues, { error: 'Please choose a timeline, or “Just exploring”.' }),
    message: message(LIMITS.projectMessage, 'Please tell us about your project.'),
    referral: z.enum(referralValues).optional().catch(undefined),
    consent,
    page,
  });
}

export type ContactEnquiry = z.infer<ReturnType<typeof buildContactSchema>>;
export type ProjectEnquiry = z.infer<ReturnType<typeof buildProjectSchema>>;
export type Enquiry = ContactEnquiry | ProjectEnquiry;

/** Shape raw fields into the object the schema expects. */
export function toInput(fields: RawFields, formType: FormType): Record<string, unknown> {
  const base = {
    formType,
    name: one(fields, 'name'),
    email: one(fields, 'email'),
    phone: one(fields, 'phone'),
    message: one(fields, 'message'),
    consent: isChecked(fields, 'consent'),
    page: one(fields, 'page'),
  };
  if (formType === 'contact') return base;
  return {
    ...base,
    company: one(fields, 'company'),
    contactMethod: one(fields, 'contactMethod'),
    services: all(fields, 'services'),
    budget: one(fields, 'budget'),
    timeline: one(fields, 'timeline'),
    referral: one(fields, 'referral'),
  };
}

/** First message per field, keyed by field name. */
export function fieldErrorsFrom(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? 'form');
    if (!(key in out)) out[key] = issue.message;
  }
  return out;
}
