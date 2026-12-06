/**
 * The enquiry notification email: subject, plain text and a clean branded
 * HTML version (inline styles, table layout for email clients).
 * Every piece of visitor input is HTML-escaped; header values are single-line.
 */
import { site } from '@/config/site';
import {
  BUDGET_OPTIONS,
  CONTACT_METHODS,
  REFERRAL_OPTIONS,
  TIMELINE_OPTIONS,
  optionLabel,
} from './options';
import type { Enquiry } from './schema';

export interface EnquiryEmail {
  subject: string;
  text: string;
  html: string;
  replyTo: string;
  /** A redacted, PII-free description for logs. */
  logSummary: string;
}

const C = {
  saffron: '#E58A24',
  charcoal: '#17191F',
  ivory: '#F5F0E6',
  ivory2: '#ECE5D6',
  gold: '#C49A55',
  grey: '#A6A8AE',
  muted: '#4D4F57',
  white: '#FFFFFF',
};

const FONT_BODY = "Manrope, 'Segoe UI', Helvetica, Arial, sans-serif";
const FONT_DISPLAY = "Sora, 'Segoe UI', Helvetica, Arial, sans-serif";

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/** Safe for an email header: one line, no control characters, bounded. */
export function headerSafe(value: string, max = 180): string {
  // eslint-disable-next-line no-control-regex
  const line = value.replace(/[\u0000-\u001F\u007F-\u009F\u2028\u2029]+/g, ' ').replace(/\s+/g, ' ').trim();
  return line.length > max ? `${line.slice(0, max - 1)}…` : line;
}

function redact(value: string | undefined): string {
  if (!value) return '—';
  return `${value.slice(0, 1)}***`;
}

function formatDate(date: Date): string {
  return `${new Intl.DateTimeFormat('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'Asia/Kolkata',
  }).format(date)} IST`;
}

/** wa.me link for a visitor's number (10-digit numbers are assumed Indian). */
function whatsappLink(phone: string): string {
  let digits = phone.replace(/\D/g, '');
  if (digits.length === 10) digits = `91${digits}`;
  return `https://wa.me/${digits}`;
}

interface Row {
  label: string;
  /** Plain-text value. */
  text: string;
  /** Optional HTML (already escaped) — defaults to the escaped text. */
  html?: string;
}

export function buildEnquiryEmail(
  data: Enquiry,
  opts: { serviceTitles: Map<string, string>; submittedAt?: Date },
): EnquiryEmail {
  const submittedAt = opts.submittedAt ?? new Date();
  const isProject = data.formType === 'project';
  const name = headerSafe(data.name, 100);
  const company = isProject && data.company ? headerSafe(data.company, 120) : undefined;

  const kind = isProject ? 'New project enquiry' : 'New enquiry';
  const subject = headerSafe(`${kind} — ${name}${company ? ` (${company})` : ''}`);

  const rows: Row[] = [{ label: 'Name', text: data.name }];
  if (company) rows.push({ label: 'Company / brand', text: company });
  rows.push({
    label: 'Email',
    text: data.email,
    html: `<a href="mailto:${escapeHtml(data.email)}" style="color:${C.charcoal};text-decoration:underline;">${escapeHtml(data.email)}</a>`,
  });
  if (data.phone) {
    const tel = data.phone.replace(/[^\d+]/g, '');
    rows.push({
      label: isProject ? 'Phone / WhatsApp' : 'Phone',
      text: data.phone,
      html: `<a href="tel:${escapeHtml(tel)}" style="color:${C.charcoal};text-decoration:underline;">${escapeHtml(data.phone)}</a>`,
    });
  }

  let services: string[] = [];
  if (isProject) {
    const method = optionLabel(CONTACT_METHODS, data.contactMethod) ?? data.contactMethod;
    rows.push({
      label: 'Preferred contact',
      text: method,
      html:
        data.contactMethod === 'whatsapp'
          ? `${escapeHtml(method)} &nbsp;·&nbsp; <a href="${escapeHtml(whatsappLink(data.phone))}" style="color:${C.charcoal};text-decoration:underline;">Open chat</a>`
          : undefined,
    });
    services = data.services.map((slug) => opts.serviceTitles.get(slug) ?? slug);
    rows.push({
      label: 'Services of interest',
      text: services.length ? services.join(', ') : 'Not specified',
      html: services.length ? services.map(escapeHtml).join('<br>') : 'Not specified',
    });
    rows.push({ label: 'Budget', text: optionLabel(BUDGET_OPTIONS, data.budget) ?? data.budget });
    rows.push({ label: 'Timeline', text: optionLabel(TIMELINE_OPTIONS, data.timeline) ?? data.timeline });
    if (data.referral) {
      rows.push({ label: 'Heard about us', text: optionLabel(REFERRAL_OPTIONS, data.referral) ?? data.referral });
    }
  }

  const messageLabel = isProject ? 'Project details' : 'Message';
  const sentFrom = `${site.domain}${data.page ?? (isProject ? '/start-a-project/' : '/contact/')}`;
  const when = formatDate(submittedAt);

  /* ---- Plain text ------------------------------------------------------ */
  const text = [
    `${kind.toUpperCase()} — ${site.name} website`,
    '',
    ...rows.map((r) => `${r.label}: ${r.text}`),
    '',
    `${messageLabel}:`,
    data.message,
    '',
    '—',
    `Sent from ${sentFrom} on ${when}.`,
    `Reply to this email to answer ${name} directly.`,
  ].join('\n');

  /* ---- HTML ------------------------------------------------------------ */
  const rowHtml = rows
    .map(
      (r) => `
          <tr>
            <td style="padding:14px 0;border-bottom:1px solid ${C.ivory2};vertical-align:top;width:38%;font-family:${FONT_BODY};font-size:11px;line-height:18px;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;color:${C.muted};">${escapeHtml(r.label)}</td>
            <td style="padding:14px 0 14px 16px;border-bottom:1px solid ${C.ivory2};vertical-align:top;font-family:${FONT_BODY};font-size:16px;line-height:24px;color:${C.charcoal};">${r.html ?? escapeHtml(r.text)}</td>
          </tr>`,
    )
    .join('');

  const messageHtml = escapeHtml(data.message).replace(/\n/g, '<br>');
  const preheader = escapeHtml(
    headerSafe(`${messageLabel}: ${data.message}`, 140),
  );
  const replySubject = encodeURIComponent(`Re: your enquiry to ${site.name}`);

  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light">
<title>${escapeHtml(subject)}</title>
</head>
<body style="margin:0;padding:0;background:${C.ivory};-webkit-text-size-adjust:100%;">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:${C.ivory};">${preheader}</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${C.ivory};">
    <tr>
      <td align="center" style="padding:32px 12px;">
        <table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px;background:${C.white};">
          <tr>
            <td style="background:${C.charcoal};padding:32px 32px 28px;">
              <p style="margin:0;font-family:${FONT_BODY};font-size:11px;line-height:16px;font-weight:600;letter-spacing:0.34em;text-transform:uppercase;color:${C.gold};">Website enquiry &nbsp;·&nbsp; ${isProject ? 'Project' : 'Contact'}</p>
              <h1 style="margin:12px 0 0;font-family:${FONT_DISPLAY};font-size:26px;line-height:32px;font-weight:700;letter-spacing:-0.01em;color:${C.ivory};">${escapeHtml(kind)} from ${escapeHtml(name)}</h1>
              <p style="margin:8px 0 0;font-family:${FONT_BODY};font-size:14px;line-height:20px;color:${C.grey};">${escapeHtml(when)}</p>
            </td>
          </tr>
          <tr><td style="height:4px;line-height:4px;font-size:0;background:${C.saffron};">&nbsp;</td></tr>
          <tr>
            <td style="padding:20px 32px 8px;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${rowHtml}
              </table>
            </td>
          </tr>
          <tr>
            <td style="padding:20px 32px 8px;">
              <p style="margin:0 0 12px;font-family:${FONT_BODY};font-size:11px;line-height:18px;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;color:${C.muted};">${escapeHtml(messageLabel)}</p>
              <div style="border-left:3px solid ${C.saffron};padding:4px 0 4px 18px;font-family:${FONT_BODY};font-size:16px;line-height:26px;color:${C.charcoal};">${messageHtml}</div>
            </td>
          </tr>
          <tr>
            <td style="padding:28px 32px 36px;">
              <a href="mailto:${escapeHtml(data.email)}?subject=${replySubject}" style="display:inline-block;background:${C.charcoal};color:${C.ivory};font-family:${FONT_BODY};font-size:15px;line-height:20px;font-weight:700;text-decoration:none;padding:14px 24px;border-bottom:3px solid ${C.saffron};">Reply to ${escapeHtml(name)}</a>
            </td>
          </tr>
          <tr>
            <td style="background:${C.ivory2};padding:18px 32px;font-family:${FONT_BODY};font-size:13px;line-height:20px;color:${C.muted};">
              Sent from the enquiry form at ${escapeHtml(sentFrom)}. Replying to this email goes straight to ${escapeHtml(name)}.
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

  const logSummary = [
    `type=${data.formType}`,
    `name=${redact(data.name)}`,
    `email=${redact(data.email)}`,
    `phone=${data.phone ? 'yes' : 'no'}`,
    isProject ? `services=${data.services.length}` : '',
    isProject ? `budget=${data.budget}` : '',
    isProject ? `timeline=${data.timeline}` : '',
    `message=${data.message.length} chars`,
  ]
    .filter(Boolean)
    .join(' ');

  return { subject, text, html, replyTo: headerSafe(data.email, 254), logSummary };
}
