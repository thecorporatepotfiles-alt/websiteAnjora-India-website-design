/**
 * ANJORA INDIA icon set (guidelines p.10):
 * drawn on a 24px grid with a 2px line, square ends and no fills.
 * Charcoal by default (currentColor) with ONE saffron detail at most:
 *   class "a"  → saffron stroke detail
 *   class "af" → saffron filled dot (as in the guidelines' "Brand" icon)
 *
 * Third-party brand glyphs (WhatsApp, Facebook, LinkedIn, YouTube, X) are
 * solid shapes by necessity and are flagged `filled`.
 */

export interface IconDef {
  body: string;
  filled?: boolean;
}

export const icons = {
  /* ---- UI ---------------------------------------------------------------- */
  'arrow-right': { body: '<path d="M4 12h15M13 6l6 6-6 6"/>' },
  'arrow-left': { body: '<path d="M20 12H5M11 6l-6 6 6 6"/>' },
  'arrow-up-right': { body: '<path d="M7 17 17 7M8 7h9v9"/>' },
  'arrow-up': { body: '<path d="M12 20V5M6 11l6-6 6 6"/>' },
  'arrow-down': { body: '<path d="M12 4v15M6 13l6 6 6-6"/>' },
  'chevron-down': { body: '<path d="m6 9 6 6 6-6"/>' },
  'chevron-right': { body: '<path d="m9 6 6 6-6 6"/>' },
  menu: { body: '<path d="M3 8h18M3 16h18"/>' },
  close: { body: '<path d="M6 6l12 12M18 6 6 18"/>' },
  plus: { body: '<path d="M12 5v14M5 12h14"/>' },
  minus: { body: '<path d="M5 12h14"/>' },
  check: { body: '<path d="m5 12.5 4.5 4.5L19 7.5"/>' },
  alert: { body: '<circle cx="12" cy="12" r="9"/><path d="M12 7.5v5.5M12 16v.5"/>' },
  phone: {
    body: '<path d="M5 4h3.5l2 5-2.25 1.5a11 11 0 0 0 5.25 5.25L15 13.5l5 2V19a1 1 0 0 1-1 1A15 15 0 0 1 4 5a1 1 0 0 1 1-1Z"/>',
  },
  mail: { body: '<path d="M3 5h18v14H3Z"/><path d="m3 7 9 6.5L21 7"/>' },
  'map-pin': {
    body: '<path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11Z"/><circle class="af" cx="12" cy="10" r="2.25"/>',
  },
  clock: { body: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>' },
  send: { body: '<path d="M21 3 3 10.5l7 2.5 2.5 7L21 3Z"/><path d="m10 13 4.5-4.5"/>' },
  instagram: {
    body: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17.25 6.75h.01"/>',
  },

  /* ---- Brand glyphs (solid) --------------------------------------------- */
  whatsapp: {
    filled: true,
    body: '<path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.16-.17.2-.35.22-.64.07-.3-.15-1.26-.46-2.39-1.47-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.14.3-.35.45-.52.15-.18.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.61-.92-2.2-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.21 3.07.15.2 2.1 3.2 5.08 4.49.71.3 1.26.49 1.7.62.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2-1.41.25-.7.25-1.29.18-1.41-.08-.13-.28-.2-.57-.35Zm-5.42 7.4h-.01a9.87 9.87 0 0 1-5.03-1.37l-.36-.22-3.74.98 1-3.65-.24-.37a9.86 9.86 0 0 1-1.51-5.26c0-5.45 4.44-9.88 9.89-9.88 2.64 0 5.12 1.03 6.99 2.9a9.83 9.83 0 0 1 2.89 6.99c0 5.45-4.44 9.88-9.88 9.88Zm8.41-18.3A11.82 11.82 0 0 0 12.05 0C5.5 0 .16 5.34.16 11.89c0 2.1.55 4.14 1.59 5.95L.06 24l6.3-1.65a11.88 11.88 0 0 0 5.68 1.45h.01c6.55 0 11.89-5.34 11.89-11.89a11.82 11.82 0 0 0-3.48-8.41Z"/>',
  },
  facebook: {
    filled: true,
    body: '<path d="M9.1 23.69v-7.98H6.63v-3.67H9.1v-1.58c0-4.09 1.85-5.98 5.86-5.98.4 0 .96.04 1.47.1.38.04.76.11 1.14.2v3.32a8.6 8.6 0 0 0-1.39-.05c-.7 0-1.25.1-1.67.31-.29.14-.52.36-.68.62-.26.42-.38 1-.38 1.75v1.3h3.92l-.39 2.1-.28 1.57h-3.25v8.24C19.4 23.24 24 18.18 24 12.04c0-6.63-5.37-12-12-12S0 5.42 0 12.04c0 5.63 3.87 10.35 9.1 11.65Z"/>',
  },
  linkedin: {
    filled: true,
    body: '<path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13Zm1.78 13.02H3.56V9h3.56v11.45ZM22.23 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0h.01Z"/>',
  },
  youtube: {
    filled: true,
    body: '<path d="M23.5 6.19a3.02 3.02 0 0 0-2.12-2.14C19.5 3.55 12 3.55 12 3.55s-7.5 0-9.38.5A3.02 3.02 0 0 0 .5 6.19C0 8.07 0 12 0 12s0 3.93.5 5.81a3.02 3.02 0 0 0 2.12 2.14c1.87.5 9.38.5 9.38.5s7.5 0 9.38-.5a3.02 3.02 0 0 0 2.12-2.14C24 15.93 24 12 24 12s0-3.93-.5-5.81ZM9.55 15.57V8.43L15.82 12l-6.27 3.57Z"/>',
  },
  x: {
    filled: true,
    body: '<path d="M18.9 1.15h3.68l-8.04 9.19L24 22.85h-7.4l-5.8-7.59-6.64 7.59H.47l8.6-9.83L0 1.15h7.6l5.24 6.93 6.06-6.93Zm-1.29 19.5h2.04L6.49 3.24H4.3l13.31 17.41Z"/>',
  },

  /* ---- Services ---------------------------------------------------------- */
  'svc-social-management': {
    body: '<path d="M3 5h18v16H3Z"/><path d="M3 10h18M8 3v4M16 3v4"/><path class="a" d="m8.5 15.5 2.25 2.25L15.5 13"/>',
  },
  'svc-social-marketing': {
    body: '<path d="M3 9.5v5h3l7 4.5v-14L6 9.5H3Z"/><path d="m6 14.5 1.5 5.5h3l-1.25-4.5"/><path class="a" d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>',
  },
  'svc-meta-ads': {
    body: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle class="af" cx="12" cy="12" r="1.75"/>',
  },
  'svc-google-ads': {
    body: '<circle cx="10.5" cy="10.5" r="7"/><path d="m15.75 15.75 5.25 5.25"/><path class="a" d="M8 13v-2M10.5 13V8M13 13v-3.5"/>',
  },
  'svc-influencer': {
    body: '<circle cx="9" cy="8" r="4"/><path d="M2 21v-.5a7 7 0 0 1 14 0v.5"/><path class="a" d="m18.5 3.5 1 2.1 2.25.3-1.65 1.55.4 2.25-2-1.1-2 1.1.4-2.25L15.25 5.9l2.25-.3 1-2.1Z"/>',
  },
  'svc-content': {
    body: '<path d="M5 3h10l4 4v14H5Z"/><path d="M15 3v4h4M8.5 12.5h7M8.5 16.5h7"/><path class="a" d="M8.5 8.5h3"/>',
  },
  'svc-design': {
    body: '<path d="m4 20 1-5L15.5 4.5l4 4L9 19l-5 1Z"/><path class="a" d="m12.75 7.25 4 4"/>',
  },
  'svc-video': {
    body: '<path d="M3 5h18v14H3Z"/><path class="a" d="M10 9v6l5-3-5-3Z"/>',
  },
  'svc-campaign': {
    body: '<path d="M5 21V3"/><path class="a" d="M5 4.5h13l-3 4.25 3 4.25H5"/>',
  },
  'svc-branding': {
    body: '<circle cx="12" cy="12" r="8"/><circle class="af" cx="12" cy="12" r="2.75"/>',
  },
  'svc-events': {
    body: '<path d="M3 7h18v3a2 2 0 0 0 0 4v3H3v-3a2 2 0 0 0 0-4V7Z"/><path class="a" d="M14.5 7.5v1.5M14.5 11.25v1.5M14.5 15v1.5"/>',
  },

  /* ---- Why ANJORA / approach -------------------------------------------- */
  strategy: {
    body: '<circle cx="6" cy="18" r="2.5"/><path d="M8.5 18H15a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h6.5"/><circle class="a" cx="18" cy="6" r="2.5"/>',
  },
  creative: {
    body: '<path d="M12 2.5v4M12 17.5v4M2.5 12h4M17.5 12h4M5.3 5.3l2.8 2.8M15.9 15.9l2.8 2.8M18.7 5.3l-2.8 2.8M8.1 15.9l-2.8 2.8"/><circle class="af" cx="12" cy="12" r="1.75"/>',
  },
  performance: {
    body: '<path d="M3 20.5h18"/><path d="m3.5 15.5 5-5 4 3 7-7"/><path class="a" d="M15 6h4.5v4.5"/>',
  },
  integrated: {
    body: '<path d="M12 3 3 7.5l9 4.5 9-4.5L12 3Z"/><path d="m3 12 9 4.5 9-4.5"/><path class="a" d="m3 16.5 9 4.5 9-4.5"/>',
  },
  storytelling: {
    body: '<path d="M3 4h18v16H3Z"/><path d="m3 16 5-5 4 4 3-3 6 6"/><circle class="a" cx="16" cy="8.5" r="1.5"/>',
  },
  transparency: {
    body: '<path d="M4 4h16v12H9l-5 4V4Z"/><path class="a" d="M8 8.5h8M8 11.5h5"/>',
  },
  discover: {
    body: '<circle cx="10.5" cy="10.5" r="7"/><path d="m15.75 15.75 5.25 5.25"/><circle class="af" cx="10.5" cy="10.5" r="2"/>',
  },
  strategise: {
    body: '<circle cx="6" cy="18" r="2.5"/><path d="M8.5 18H15a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h6.5"/><circle class="a" cx="18" cy="6" r="2.5"/>',
  },
  create: {
    body: '<path d="m4 20 1-5L15.5 4.5l4 4L9 19l-5 1Z"/><path class="a" d="m12.75 7.25 4 4"/>',
  },
  grow: {
    body: '<path d="M3 20.5h18"/><path d="m3.5 15.5 5-5 4 3 7-7"/><path class="a" d="M15 6h4.5v4.5"/>',
  },
} satisfies Record<string, IconDef>;

export type IconName = keyof typeof icons;
