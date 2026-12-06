/**
 * Outgoing email for enquiries (server only).
 *
 * Provider: MAIL_PROVIDER ('resend' | 'smtp' | 'log'), otherwise chosen
 * automatically — RESEND_API_KEY → Resend, SMTP_HOST → SMTP (nodemailer),
 * neither → 'log' in development, and "not configured" in production so the
 * visitor is shown the WhatsApp / email fallback instead of a false success.
 *
 * Never logs personal data: only the provider, outcome and a redacted summary.
 */
import {
  ENQUIRY_FROM_EMAIL,
  ENQUIRY_TO_EMAIL,
  MAIL_PROVIDER,
  RESEND_API_KEY,
  SMTP_HOST,
  SMTP_PASS,
  SMTP_PORT,
  SMTP_SECURE,
  SMTP_USER,
} from 'astro:env/server';
import { site } from '@/config/site';
import { headerSafe } from './email';

export type MailProvider = 'resend' | 'smtp' | 'log';

export interface MailMessage {
  subject: string;
  text: string;
  html: string;
  replyTo?: string;
  /** Redacted description, printed by the 'log' provider. */
  logSummary?: string;
}

export type MailResult =
  | { ok: true; provider: MailProvider }
  | { ok: false; provider: MailProvider | null; reason: 'not-configured' | 'failed' };

const DEFAULT_FROM = `${site.name} Website <website@${site.domain}>`;
const TIMEOUT_MS = 12_000;

export function resolveProvider(): MailProvider | null {
  if (MAIL_PROVIDER) return MAIL_PROVIDER;
  if (RESEND_API_KEY) return 'resend';
  if (SMTP_HOST) return 'smtp';
  if (import.meta.env.DEV) return 'log';
  return null;
}

function recipients(): string[] {
  const list = (ENQUIRY_TO_EMAIL ?? site.contact.email)
    .split(',')
    .map((s) => headerSafe(s, 254))
    .filter(Boolean);
  return list.length ? list : [site.contact.email];
}

function sender(): string {
  return headerSafe(ENQUIRY_FROM_EMAIL || DEFAULT_FROM, 254);
}

/* ---- Resend (REST, no SDK) ------------------------------------------------ */
async function sendWithResend(msg: MailMessage): Promise<boolean> {
  if (!RESEND_API_KEY) return false;
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${RESEND_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: sender(),
      to: recipients(),
      subject: headerSafe(msg.subject),
      text: msg.text,
      html: msg.html,
      ...(msg.replyTo ? { reply_to: headerSafe(msg.replyTo, 254) } : {}),
    }),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!res.ok) {
    console.error(`[mail] resend responded ${res.status}`);
    return false;
  }
  return true;
}

/* ---- SMTP (nodemailer, imported only when used) --------------------------- */
type Transporter = { sendMail: (options: Record<string, unknown>) => Promise<unknown> };
let smtpTransport: Promise<Transporter> | null = null;

function getSmtpTransport(): Promise<Transporter> {
  smtpTransport ??= import('nodemailer').then(({ createTransport }) => {
    const port = SMTP_PORT ?? (SMTP_SECURE ? 465 : 587);
    return createTransport({
      host: SMTP_HOST,
      port,
      secure: SMTP_SECURE ?? port === 465,
      auth: SMTP_USER ? { user: SMTP_USER, pass: SMTP_PASS ?? '' } : undefined,
      connectionTimeout: TIMEOUT_MS,
      greetingTimeout: TIMEOUT_MS,
      socketTimeout: TIMEOUT_MS,
    }) as unknown as Transporter;
  });
  return smtpTransport;
}

async function sendWithSmtp(msg: MailMessage): Promise<boolean> {
  if (!SMTP_HOST) return false;
  const transport = await getSmtpTransport().catch((error: unknown) => {
    smtpTransport = null;
    throw error;
  });
  await transport.sendMail({
    from: sender(),
    to: recipients().join(', '),
    replyTo: msg.replyTo ? headerSafe(msg.replyTo, 254) : undefined,
    subject: headerSafe(msg.subject),
    text: msg.text,
    html: msg.html,
  });
  return true;
}

/* ---- Log (development) ---------------------------------------------------- */
function sendWithLog(msg: MailMessage): boolean {
  const to = recipients().map((r) => r.replace(/^(.).*?@/, '$1***@')).join(', ');
  console.info(`[mail:log] Enquiry accepted; log provider, so no email was sent (would go to ${to}) · ${msg.logSummary ?? 'no summary'}`);
  if (!import.meta.env.DEV) {
    console.warn('[mail:log] MAIL_PROVIDER=log in production: enquiries are being discarded.');
  }
  return true;
}

export async function sendMail(msg: MailMessage): Promise<MailResult> {
  const provider = resolveProvider();
  if (!provider) {
    console.error('[mail] Email is not configured: set RESEND_API_KEY or SMTP_HOST (see README).');
    return { ok: false, provider: null, reason: 'not-configured' };
  }

  try {
    let sent = false;
    if (provider === 'resend') {
      if (!RESEND_API_KEY) return { ok: false, provider, reason: 'not-configured' };
      sent = await sendWithResend(msg);
    } else if (provider === 'smtp') {
      if (!SMTP_HOST) return { ok: false, provider, reason: 'not-configured' };
      sent = await sendWithSmtp(msg);
    } else {
      sent = sendWithLog(msg);
    }
    return sent ? { ok: true, provider } : { ok: false, provider, reason: 'failed' };
  } catch (error) {
    // Error names only — messages from providers can echo addresses.
    console.error(`[mail] ${provider} send failed: ${error instanceof Error ? error.name : 'unknown error'}`);
    return { ok: false, provider, reason: 'failed' };
  }
}
