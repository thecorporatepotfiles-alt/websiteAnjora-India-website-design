/**
 * ANJORA INDIA logo geometry, copied verbatim from the approved logo pack
 * (ANJORA-INDIA-logo-pack-final, 7 Dec 2026). The letters are drawn shapes,
 * not a font: never redraw, thin, stretch or retype them.
 *
 * Reused by <Logo /> and by the 3D hero scene so both stay identical.
 */

export const BRAND = {
  saffron: '#E58A24',
  charcoal: '#17191F',
  ivory: '#F5F0E6',
  purple: '#6B2FB3',
  gold: '#C49A55',
  grey: '#A6A8AE',
  white: '#FFFFFF',
  black: '#000000',
} as const;

/* ---- Symbol (free-standing AN) — viewBox "-10 -10 166 120" --------------- */
export const SYMBOL_VIEWBOX = '-10 -10 166 120';
/** The A and N joined under one level top; the upright is shared. */
export const SYMBOL_AN_POINTS =
  '0.00,100.00 62.00,0.00 84.00,0.00 128.00,71.00 128.00,0.00 146.00,0.00 146.00,100.00 124.00,100.00 82.00,32.30 82.00,100.00 64.00,100.00 64.00,32.30 22.00,100.00';
/** The single purple triangle rising inside the A. */
export const SYMBOL_TRIANGLE_POINTS = '30.24,100.00 57.00,100.00 57.00,56.84';

/* ---- Badge (symbol on the saffron disc) — viewBox "0 0 142 142" ---------- */
export const BADGE_VIEWBOX = '0 0 142 142';
export const BADGE_CIRCLE = { cx: 71, cy: 71, r: 71 } as const;
export const BADGE_AN_POINTS =
  '21.78,101.50 61.46,37.50 75.54,37.50 103.70,82.94 103.70,37.50 115.22,37.50 115.22,101.50 101.14,101.50 74.26,58.17 74.26,101.50 62.74,101.50 62.74,58.17 35.86,101.50';
export const BADGE_TRIANGLE_POINTS = '41.13,101.50 58.26,101.50 58.26,73.88';
/** One-colour badge: disc with the AN knocked out, no triangle. */
export const BADGE_KNOCKOUT_PATH =
  'M0.00,71.00a71.0,71.0 0 1 0 142,0a71.0,71.0 0 1 0 -142,0ZM21.78,101.50 L61.46,37.50 L75.54,37.50 L103.70,82.94 L103.70,37.50 L115.22,37.50 L115.22,101.50 L101.14,101.50 L74.26,58.17 L74.26,101.50 L62.74,101.50 L62.74,58.17 L35.86,101.50Z';

/* ---- Wordmark — letters on a 0–100 baseline grid ------------------------- */
/** Each letter as [x-offset, svg-markup]. Index 3 (the O) is drawn separately. */
export const WORDMARK_LETTERS: ReadonlyArray<{ key: string; x: number; markup: string }> = [
  { key: 'A1', x: 0, markup: '<polygon points="0,100 33.5,7 56,0 92,100 72,100 46,27.8 20,100"/>' },
  {
    key: 'N',
    x: 104,
    markup: '<polygon points="0,100 0,0 22,0 66,71 66,0 84,0 84,100 62,100 18,29 18,100"/>',
  },
  { key: 'J', x: 202, markup: '<path d="M52,0H70V65A35,35 0 0 1 0,65V56H18V65A17,17 0 0 0 52,65Z"/>' },
  {
    key: 'R',
    x: 402,
    markup:
      '<path d="M0,0H42A33,33 0 0 1 42,66H18V100H0ZM18,18V48H42A15,15 0 0 0 42,18Z"/><polygon points="30,60 52,60 80,100 58,100"/>',
  },
  { key: 'A2', x: 488, markup: '<polygon points="0,100 33.5,7 56,0 92,100 72,100 46,27.8 20,100"/>' },
];
/** The saffron O — the sun young Anjaneya leapt for. */
export const WORDMARK_O = {
  x: 286,
  d: 'M0,50a51,51 0 1 1 102,0a51,51 0 1 1 -102,0ZM18,50a33,33 0 1 0 66,0a33,33 0 1 0 -66,0Z',
} as const;
/** "INDIA" above the wordmark: translate(234.1,-42) scale(.17). */
export const INDIA_TRANSFORM = 'translate(234.1,-42) scale(.17)';
export const INDIA_MARKUP =
  '<rect width="18" height="100"/><g transform="translate(108,0)"><polygon points="0,100 0,0 22,0 66,71 66,0 84,0 84,100 62,100 18,29 18,100"/></g><g transform="translate(282,0)"><path d="M0,0H35A50,50 0 0 1 35,100H0ZM18,18V82H35A32,32 0 0 0 35,18Z"/></g><rect x="457" width="18" height="100"/><g transform="translate(565,0)"><polygon points="0,100 33.5,7 56,0 92,100 72,100 46,27.8 20,100"/></g>';

/* ---- Lockup viewBoxes (clear space built in) ----------------------------- */
export const VIEWBOX = {
  primary: '-10 -52 601 163',
  wordmark: '-10 -10 601 121',
  horizontal: '-10 -52 787 163',
  vertical: '-10 -10 601 377',
} as const;
