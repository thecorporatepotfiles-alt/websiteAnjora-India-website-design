/**
 * Enquiry form vocabulary — shared by the form components (labels, options),
 * the client script (limits) and the API (validation). Plain data only: this
 * module must stay importable in the browser and on the server.
 */

export const FORM_TYPES = ['contact', 'project'] as const;
export type FormType = (typeof FORM_TYPES)[number];

/** The form posts here. trailingSlash is 'always', so the slash matters. */
export const ENQUIRY_ENDPOINT = '/api/enquiry/';

/** Where each form lives (used for no-JS redirects back after an error). */
export const FORM_PAGES: Record<FormType, string> = {
  contact: '/contact/',
  project: '/start-a-project/',
};

/** Field limits — the HTML attributes and the server schema both read these. */
export const LIMITS = {
  name: { min: 2, max: 100 },
  company: { max: 120 },
  email: { max: 254 },
  phone: { min: 7, max: 20 },
  contactMessage: { min: 10, max: 3000 },
  projectMessage: { min: 20, max: 4000 },
  /** Whole request body, in bytes. */
  bodyBytes: 20 * 1024,
} as const;

/**
 * Lenient international phone pattern: digits, spaces, +, -, ( and ).
 * Written so it is valid both as a JS RegExp and as an HTML `pattern`
 * attribute (which browsers compile with the `v` flag).
 */
export const PHONE_PATTERN = '\\+?[0-9\\s\\-\\(\\)]{7,20}';

export interface Option<V extends string = string> {
  value: V;
  label: string;
}

export const CONTACT_METHODS = [
  { value: 'email', label: 'Email' },
  { value: 'phone', label: 'Phone call' },
  { value: 'whatsapp', label: 'WhatsApp' },
] as const satisfies readonly Option[];

export const BUDGET_OPTIONS = [
  { value: 'under-50k', label: 'Under ₹50,000' },
  { value: '50k-1l', label: '₹50,000 – ₹1,00,000' },
  { value: '1l-3l', label: '₹1,00,000 – ₹3,00,000' },
  { value: '3l-10l', label: '₹3,00,000 – ₹10,00,000' },
  { value: 'above-10l', label: 'Above ₹10,00,000' },
  { value: 'not-sure', label: 'Not sure yet' },
] as const satisfies readonly Option[];

export const TIMELINE_OPTIONS = [
  { value: 'asap', label: 'As soon as possible' },
  { value: 'within-month', label: 'Within a month' },
  { value: '1-3-months', label: '1–3 months' },
  { value: '3-plus-months', label: '3+ months' },
  { value: 'exploring', label: 'Just exploring' },
] as const satisfies readonly Option[];

export const REFERRAL_OPTIONS = [
  { value: 'search', label: 'Search engine (Google, Bing)' },
  { value: 'instagram', label: 'Instagram' },
  { value: 'facebook', label: 'Facebook' },
  { value: 'linkedin', label: 'LinkedIn' },
  { value: 'youtube', label: 'YouTube' },
  { value: 'x', label: 'X' },
  { value: 'word-of-mouth', label: 'A friend or colleague' },
  { value: 'event', label: 'An event' },
  { value: 'other', label: 'Somewhere else' },
] as const satisfies readonly Option[];

type Values<T extends readonly Option[]> = T[number]['value'];

export const contactMethodValues = CONTACT_METHODS.map((o) => o.value) as [Values<typeof CONTACT_METHODS>, ...Values<typeof CONTACT_METHODS>[]];
export const budgetValues = BUDGET_OPTIONS.map((o) => o.value) as [Values<typeof BUDGET_OPTIONS>, ...Values<typeof BUDGET_OPTIONS>[]];
export const timelineValues = TIMELINE_OPTIONS.map((o) => o.value) as [Values<typeof TIMELINE_OPTIONS>, ...Values<typeof TIMELINE_OPTIONS>[]];
export const referralValues = REFERRAL_OPTIONS.map((o) => o.value) as [Values<typeof REFERRAL_OPTIONS>, ...Values<typeof REFERRAL_OPTIONS>[]];

/** Look up the human label for a stored option value. */
export function optionLabel(options: readonly Option[], value: string | undefined): string | undefined {
  if (!value) return undefined;
  return options.find((o) => o.value === value)?.label;
}

/** Honeypot field name: plausible to bots, never shown to people. */
export const HONEYPOT_FIELD = 'website';
/** Hidden timestamp (ms since epoch) set by the client script. */
export const STARTED_AT_FIELD = 'startedAt';
/** Cloudflare Turnstile writes its token into this field. */
export const TURNSTILE_FIELD = 'cf-turnstile-response';
/** Submissions faster than this (ms) are treated as automated. */
export const MIN_FILL_MS = 3000;
