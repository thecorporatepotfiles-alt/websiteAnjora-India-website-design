/**
 * Layered spam protection for the enquiry endpoint (server only).
 *
 *  1. Honeypot   — a hidden "website" field people never see or fill.
 *  2. Time trap  — the client stamps when the form was opened; forms sent
 *                  faster than a person could type are rejected.
 *  3. Rate limit — see rate-limit.ts.
 *  4. Content    — too many links, or a message that is only links.
 *  5. Turnstile  — optional Cloudflare challenge, verified here when keys exist.
 */
import { MIN_FILL_MS } from './options';

/** Longest a form may sensibly stay open (a week) — older stamps are ignored. */
const MAX_FILL_MS = 7 * 24 * 60 * 60 * 1000;

/**
 * Read the client's `startedAt` stamp. Returns null when it is missing or
 * implausible (no JavaScript, or tampered with) — the caller then applies
 * stricter content checks instead of trusting the timing.
 */
export function readStartedAt(value: string | undefined, now = Date.now()): number | null {
  if (!value || !/^\d{12,14}$/.test(value)) return null;
  const stamp = Number(value);
  if (!Number.isFinite(stamp)) return null;
  // A little tolerance for clock skew between the visitor and the server.
  if (stamp > now + 60_000 || now - stamp > MAX_FILL_MS) return null;
  return stamp;
}

export function isTooFast(startedAt: number | null, now = Date.now()): boolean {
  return startedAt !== null && now - startedAt < MIN_FILL_MS;
}

const LINK_RE = /\b(?:https?:\/\/|www\.)[^\s<>"']+/gi;
const MARKUP_RE = /<a\s[^>]*href|\[url[=\]]|\[link[=\]]/i;

export type ContentIssue = 'too-many-links' | 'only-links' | 'markup';

/**
 * Soft content heuristics. People who paste a couple of reference links are
 * fine; link lists, BBCode and HTML anchors are not. Without JavaScript (no
 * timing signal) the link allowance is tighter.
 */
export function checkContent(message: string, strict: boolean): ContentIssue | null {
  if (MARKUP_RE.test(message)) return 'markup';
  const links = message.match(LINK_RE) ?? [];
  const maxLinks = strict ? 1 : 3;
  if (links.length > maxLinks) return 'too-many-links';
  if (links.length > 0) {
    const words = message.replace(LINK_RE, ' ').replace(/[^\p{L}\p{N}]+/gu, '');
    if (words.length < 12) return 'only-links';
  }
  return null;
}

export function contentIssueMessage(issue: ContentIssue, strict: boolean): string {
  switch (issue) {
    case 'only-links':
      return 'Please tell us about your project in words, not just links.';
    case 'markup':
      return 'Please remove the HTML or forum-style link code from your message.';
    default:
      return strict
        ? 'Please include no more than one link, or send your full brief by email.'
        : 'Please include no more than three links, or send your full brief by email.';
  }
}

const SITEVERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';

/** Verify a Cloudflare Turnstile token. Fails closed on any error. */
export async function verifyTurnstile(token: string | undefined, secret: string, ip?: string): Promise<boolean> {
  if (!token || token.length > 2048) return false;
  try {
    const body = new URLSearchParams({ secret, response: token });
    if (ip && ip !== 'unknown') body.set('remoteip', ip);
    const res = await fetch(SITEVERIFY_URL, {
      method: 'POST',
      body,
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return false;
    const data = (await res.json()) as { success?: boolean };
    return data.success === true;
  } catch {
    return false;
  }
}
