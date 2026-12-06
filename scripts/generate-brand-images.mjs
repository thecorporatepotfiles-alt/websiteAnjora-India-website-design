#!/usr/bin/env node
/**
 * Generates the raster brand images the site ships with:
 *
 *   public/og/anjora-india-og.png   1200×630  default social sharing image
 *   public/icon-maskable-512.png    512×512   PWA maskable icon (symbol inside
 *                                             the 80 % safe zone)
 *
 *   npm run images
 *
 * Uses the official logo-pack SVGs in scripts/assets/ (never re-typeset
 * the wordmark) and renders with Playwright's Chromium. Playwright is not a
 * project dependency: run `npx playwright install chromium` once if needed.
 */
import { readFile, mkdir } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const asset = (p) => resolve(root, 'scripts/assets', p);
// Fonts are inlined as data URLs: pages set with setContent cannot load file://.
const fontUrl = async (p) =>
  `data:font/woff2;base64,${(await readFile(resolve(root, 'node_modules', p))).toString('base64')}`;

let chromium;
try {
  ({ chromium } = await import('playwright'));
} catch {
  // Fall back to a globally installed copy (resolved via NODE_PATH).
  try {
    ({ chromium } = createRequire(import.meta.url)('playwright'));
  } catch {
    chromium = null;
  }
}
if (!chromium) {
  console.error('Playwright is needed: npm i -D playwright && npx playwright install chromium');
  process.exit(1);
}

const logo = await readFile(asset('anjora-horizontal-reversed.svg'), 'utf8');
const appIcon = await readFile(asset('anjora-app-icon-square.svg'), 'utf8');

const fonts = `
  @font-face { font-family: Sora; font-weight: 100 800; src: url(${await fontUrl('@fontsource-variable/sora/files/sora-latin-wght-normal.woff2')}) format('woff2'); }
  @font-face { font-family: Manrope; font-weight: 200 800; src: url(${await fontUrl('@fontsource-variable/manrope/files/manrope-latin-wght-normal.woff2')}) format('woff2'); }
`;

const ogHtml = `<!doctype html><html><head><style>
  ${fonts}
  * { margin: 0; box-sizing: border-box; }
  html, body { width: 1200px; height: 630px; }
  body {
    position: relative; overflow: hidden; background:
      radial-gradient(760px 520px at 88% 0%, rgb(229 138 36 / 0.16), transparent 62%), #17191F;
    color: #F5F0E6; font-family: Manrope, sans-serif;
  }
  .slope { position: absolute; top: 0; bottom: 0; right: -150px; width: 430px; background: #E58A24;
           clip-path: polygon(62.5% 0, 100% 0, 100% 100%, 0 100%); }
  .ring { position: absolute; top: 74px; right: 300px; width: 112px; height: 112px; border-radius: 50%;
          border: 20px solid #E58A24; }
  .level { position: absolute; left: 0; right: 0; bottom: 0; height: 2px;
           background: linear-gradient(90deg, transparent, rgb(196 154 85 / 0.7) 30%, rgb(196 154 85 / 0.7) 70%, transparent); }
  .inner { position: absolute; left: 80px; top: 72px; bottom: 72px; width: 760px;
           display: flex; flex-direction: column; justify-content: space-between; }
  .logo svg { display: block; width: 330px; height: auto; }
  h1 { font-family: Sora, sans-serif; font-weight: 700; font-size: 62px; line-height: 1.04;
       letter-spacing: -0.02em; text-transform: uppercase; }
  h1 span { color: #E58A24; }
  .foot { display: flex; align-items: center; gap: 22px; }
  .tagline { font-weight: 600; font-size: 17px; letter-spacing: 0.34em; text-transform: uppercase; color: #C49A55; }
  .url { font-weight: 600; font-size: 19px; color: #A6A8AE; }
  .rule { width: 44px; height: 2px; background: #C49A55; }
</style></head><body>
  <div class="slope"></div><div class="ring"></div><div class="level"></div>
  <div class="inner">
    <div class="logo">${logo}</div>
    <h1>We don't just build brands. We make them <span>matter.</span></h1>
    <div class="foot"><p class="tagline">Built to make brands matter.</p><span class="rule"></span><p class="url">anjoraindia.com</p></div>
  </div>
</body></html>`;

// Maskable: saffron ground everywhere; the symbol scaled to 84 % about its
// centre so its corners sit inside the 40 %-radius safe circle.
const symbol = appIcon
  .replace(/^[\s\S]*?<\/title>/, '')
  .replace(/<rect[^>]*\/>/, '')
  .replace(/<\/svg>\s*$/, '');
const maskableSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 142 142" width="512" height="512">
  <rect width="142" height="142" fill="#E58A24"/>
  <g transform="translate(71 71) scale(0.84) translate(-68.5 -69.5)">${symbol}</g>
</svg>`;
const maskableHtml = `<!doctype html><html><head><style>*{margin:0} html,body{width:512px;height:512px} svg{display:block}</style></head><body>${maskableSvg}</body></html>`;

const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
  await page.setContent(ogHtml, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  await mkdir(resolve(root, 'public/og'), { recursive: true });
  await page.screenshot({ path: resolve(root, 'public/og/anjora-india-og.png') });

  await page.setViewportSize({ width: 512, height: 512 });
  await page.setContent(maskableHtml, { waitUntil: 'load' });
  await page.screenshot({ path: resolve(root, 'public/icon-maskable-512.png') });
  console.log('Wrote public/og/anjora-india-og.png and public/icon-maskable-512.png');
} finally {
  await browser.close();
}
