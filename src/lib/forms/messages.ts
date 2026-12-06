/**
 * Submission outcomes the API can report, with the words visitors see.
 * The same codes travel in JSON responses (`code`) and, for submissions made
 * without JavaScript, in the `?error=` query of the redirect back to the form.
 */

export const ERROR_CODES = [
  'validation',
  'links',
  'too-fast',
  'verification',
  'rate-limit',
  'too-large',
  'bad-request',
  'not-configured',
  'send-failed',
] as const;

export type ErrorCode = (typeof ERROR_CODES)[number];

export const ERROR_MESSAGES: Record<ErrorCode, { title: string; text: string }> = {
  validation: {
    title: 'Some details need another look.',
    text: 'Please check your details and send your enquiry again. Every field is required unless it is marked optional.',
  },
  links: {
    title: 'Your message has too many links.',
    text: 'To keep spam out, please describe your brief in words and include no more than a few links.',
  },
  'too-fast': {
    title: 'That was quicker than we expected.',
    text: 'Please wait a moment, check your details and send again.',
  },
  verification: {
    title: 'We could not verify the submission.',
    text: 'Please complete the security check and try again, or reach us on WhatsApp or by email.',
  },
  'rate-limit': {
    title: 'Too many messages in a short time.',
    text: 'Please wait a few minutes before sending again, or reach us on WhatsApp or by email.',
  },
  'too-large': {
    title: 'Your message is too long to send.',
    text: 'Please shorten it and try again, or send the full brief by email.',
  },
  'bad-request': {
    title: 'Something went wrong with the form.',
    text: 'Please refresh the page and try again, or reach us on WhatsApp or by email.',
  },
  'not-configured': {
    title: 'Our form is not taking messages right now.',
    text: 'Your enquiry has not been sent. Please reach us on WhatsApp or by email instead. We are sorry for the trouble.',
  },
  'send-failed': {
    title: 'Your message could not be sent.',
    text: 'Something went wrong on our side and your enquiry has not been sent. Please try again in a moment, or reach us on WhatsApp or by email.',
  },
};

export function isErrorCode(value: unknown): value is ErrorCode {
  return typeof value === 'string' && (ERROR_CODES as readonly string[]).includes(value);
}
