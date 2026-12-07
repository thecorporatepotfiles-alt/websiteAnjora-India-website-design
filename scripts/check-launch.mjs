#!/usr/bin/env node
/**
 * Pre-launch checks against the production build.
 *
 *   npm run build && npm run check:launch
 *
 * Fails (exit 1) on errors that would hurt visitors or search: pages without
 * a title, description, canonical or single H1; broken internal links;
 * missing robots.txt / sitemap / OG image; inline scripts (they would break
 * the Content-Security-Policy); a missing or indexable portfolio admin
 * (/admin/). Warns about launch settings still to do:
 * email delivery, analytics IDs, `TODO(launch)` markers.
 */
import { existsSync } from 'node:fs';
import { readdir, readFile } from 'node:fs/promises';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const dist = resolve(root, process.env.ASTRO_DIST ?? 'dist');
const client = join(dist, 'client');

/** Routes rendered on demand by the server (no HTML file in the build). */
const ON_DEMAND = ['/api/enquiry/', '/thank-you/'];

const errors = [];
const warnings = [];
const err = (msg) => errors.push(msg);
const warn = (msg) => warnings.push(msg);

if (!existsSync(client)) {
  console.error(`No build found at ${relative(root, client)}. Run \`npm run build\` first.`);
  process.exit(1);
}

async function walk(dir) {
  const out = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...(await walk(full)));
    else out.push(full);
  }
  return out;
}

const files = await walk(client);
const htmlFiles = files.filter((f) => f.endsWith('.html'));
const fileSet = new Set(files.map((f) => '/' + relative(client, f).split('\\').join('/')));

function routeExists(pathname) {
  const p = decodeURI(pathname);
  if (ON_DEMAND.includes(p)) return true;
  if (fileSet.has(p)) return true;
  if (p.endsWith('/') && fileSet.has(`${p}index.html`)) return true;
  if (!p.endsWith('/') && fileSet.has(`${p}/index.html`)) return true;
  return false;
}

const attr = (html, re) => html.match(re)?.[1];

for (const file of htmlFiles) {
  const route = '/' + relative(client, file).split('\\').join('/').replace(/index\.html$/, '');
  const html = await readFile(file, 'utf8');
  // The portfolio admin (public/admin/) is a private tool, not a web page:
  // skip the search checks below, but it must never be indexed.
  const admin = route.startsWith('/admin/');

  if (admin) {
    if (!/<meta name="robots" content="noindex/.test(html)) err(`${route}: the admin page must have <meta name="robots" content="noindex, nofollow">`);
  } else {
    if (!/<html[^>]+lang="[^"]+"/.test(html)) err(`${route}: <html> has no lang`);
    const title = attr(html, /<title>([^<]*)<\/title>/);
    if (!title) err(`${route}: missing <title>`);
    else if (title.length > 70) warn(`${route}: title is ${title.length} characters (aim ≤ 60–70)`);
    const desc = attr(html, /<meta name="description" content="([^"]*)"/);
    if (!desc) err(`${route}: missing meta description`);
    else if (desc.length < 50 || desc.length > 170) warn(`${route}: description is ${desc.length} characters (aim 70–160)`);
    if (!/<link rel="canonical" href="https:\/\/[^"]+"/.test(html)) err(`${route}: missing absolute canonical`);
    if (!/<meta property="og:image" content="https:\/\/[^"]+"/.test(html)) err(`${route}: missing og:image`);
    const h1s = html.match(/<h1[\s>]/g)?.length ?? 0;
    if (h1s !== 1) err(`${route}: ${h1s} <h1> elements (expected 1)`);
  }

  // Inline scripts break the CSP (script-src has no 'unsafe-inline').
  for (const m of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)) {
    const [, attrs, body] = m;
    if (/\bsrc=/.test(attrs) || /type="application\/(ld\+)?json"/.test(attrs)) continue;
    if (body.trim()) err(`${route}: inline <script> found (move it to a module)`);
  }

  // Images need alt text (decorative ones use alt="").
  for (const m of html.matchAll(/<img\b[^>]*>/g)) {
    if (!/\balt=/.test(m[0])) err(`${route}: <img> without alt: ${m[0].slice(0, 80)}`);
  }

  // Internal links and assets.
  for (const m of html.matchAll(/\s(?:href|src)="([^"]+)"/g)) {
    const ref = m[1];
    if (/^(https?:|mailto:|tel:|data:|#|javascript:)/.test(ref)) {
      if (/^https?:\/\/(www\.)?anjoraindia\.com\//.test(ref)) continue; // canonical / OG
      continue;
    }
    const url = new URL(ref, `https://anjoraindia.com${route}`);
    if (!routeExists(url.pathname)) err(`${route}: broken link → ${url.pathname}`);
  }
}

for (const required of ['/robots.txt', '/sitemap-index.xml', '/og/anjora-india-og.png', '/site.webmanifest', '/favicon.ico']) {
  if (!fileSet.has(required)) err(`missing ${required}`);
}
// Portfolio admin: page, configuration and the CMS built by scripts/build-admin.mjs.
for (const required of ['/admin/index.html', '/admin/config.yml', '/admin/cms/main.js']) {
  if (!fileSet.has(required)) err(`missing ${required} (portfolio admin; run \`npm run build\`, which builds it first)`);
}
if (fileSet.has('/robots.txt')) {
  const robots = await readFile(join(client, 'robots.txt'), 'utf8');
  if (!/Sitemap: https:\/\/anjoraindia\.com\/sitemap-index\.xml/.test(robots)) err('robots.txt has no absolute Sitemap line');
  // /admin/ is kept out of search by its noindex (meta tag + X-Robots-Tag),
  // which crawlers only see if robots.txt lets them fetch the page.
  if (/^Disallow: \/admin\/?$/m.test(robots)) warn('robots.txt blocks /admin/, so crawlers never see its noindex (see README → Security)');
}
for (const sitemapFile of [...fileSet].filter((f) => /^\/sitemap-\d+\.xml$/.test(f))) {
  if ((await readFile(join(client, sitemapFile), 'utf8')).includes('/admin/')) err(`${sitemapFile} lists the admin`);
}

/* ---- launch settings ---------------------------------------------------- */
const env = process.env;
if (!env.RESEND_API_KEY && !env.SMTP_HOST && env.MAIL_PROVIDER !== 'resend' && env.MAIL_PROVIDER !== 'smtp') {
  warn('Email delivery is not configured in this shell (RESEND_API_KEY or SMTP_HOST). Set it on the server, or forms will show the WhatsApp/email fallback.');
}
if (env.MAIL_PROVIDER === 'log') warn('MAIL_PROVIDER=log discards enquiries. Do not use it in production.');
if (!env.PUBLIC_GA_MEASUREMENT_ID) warn('PUBLIC_GA_MEASUREMENT_ID is not set at build time: Google Analytics is off.');
if (!env.PUBLIC_META_PIXEL_ID) warn('PUBLIC_META_PIXEL_ID is not set at build time: Meta Pixel is off.');
if (!env.PUBLIC_GSC_VERIFICATION) warn('PUBLIC_GSC_VERIFICATION is not set: verify Search Console by DNS instead, or set it.');
if (!env.PUBLIC_TURNSTILE_SITE_KEY) warn('Cloudflare Turnstile is off: forms rely on the honeypot, time trap and rate limit.');

async function grepTodos(dir) {
  const hits = [];
  for (const f of await walk(dir)) {
    if (!/\.(astro|ts|md|mjs)$/.test(f)) continue;
    const lines = (await readFile(f, 'utf8')).split('\n');
    lines.forEach((line, i) => {
      if (line.includes('TODO(launch)') && !line.includes('BEFORE LAUNCH')) hits.push(`${relative(root, f)}:${i + 1}`);
    });
  }
  return hits;
}
for (const hit of await grepTodos(resolve(root, 'src'))) warn(`TODO(launch) at ${hit}`);

/* ---- report ------------------------------------------------------------- */
console.log(`Checked ${htmlFiles.length} pages in ${relative(root, client)}.`);
for (const w of warnings) console.log(`  ⚠  ${w}`);
for (const e of errors) console.log(`  ✖  ${e}`);
if (errors.length) {
  console.log(`\n${errors.length} error(s), ${warnings.length} warning(s).`);
  process.exit(1);
}
console.log(`\nNo errors. ${warnings.length} warning(s) to review before launch.`);
