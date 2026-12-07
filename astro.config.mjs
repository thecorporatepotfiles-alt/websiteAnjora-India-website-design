// @ts-check
import { defineConfig, envField, fontProviders } from 'astro/config';
import node from '@astrojs/node';
import sitemap from '@astrojs/sitemap';
import { satteri } from '@astrojs/markdown-satteri';
import { readdirSync, readFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const SITE_URL = 'https://anjoraindia.com';

/**
 * The Portfolio page stays out of the sitemap (and is `noindex`) until at
 * least one published case study exists. Mirrors the portfolio collection in
 * src/content.config.ts: any `.md` file under src/content/portfolio (projects
 * saved from /admin/ are `<slug>/index.md`) whose name does not start with an
 * underscore, and whose front matter does not say `draft: true` (hidden).
 */
const hasPortfolioEntries = (() => {
  const dir = fileURLToPath(new URL('./src/content/portfolio/', import.meta.url));
  let files = [];
  try {
    files = readdirSync(dir, { recursive: true, encoding: 'utf8' });
  } catch {
    return false;
  }
  return files.some((file) => {
    const name = basename(file);
    if (!name.endsWith('.md') || name.startsWith('_')) return false;
    try {
      const source = readFileSync(join(dir, file), 'utf8');
      const frontMatter = source.match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] ?? '';
      return !/^draft:\s*true\s*(#.*)?$/im.test(frontMatter);
    } catch {
      return false;
    }
  });
})();

/**
 * Tidies the portfolio case studies (Markdown bodies written in /admin/).
 * The admin's toolbar only offers Heading 2 and 3 and no images, but text
 * pasted from Word or Google Docs keeps its own formatting. So, in
 * src/content/portfolio only:
 * - headings become level 2 or 3 (the page already has its one <h1>);
 * - an image in the text becomes its alt text: images belong in the cover
 *   and gallery fields, and a missing local image would fail the build.
 */
/** @param {{ fileURL?: URL }} ctx */
const isPortfolioBody = (ctx) => ctx.fileURL?.pathname.includes('/src/content/portfolio/') ?? false;
const portfolioBodyGuard = {
  name: 'portfolio-body-guard',
  /** @param {any} node @param {any} ctx */
  heading(node, ctx) {
    if (!isPortfolioBody(ctx)) return;
    const depth = Math.min(3, Math.max(2, node.depth));
    if (depth !== node.depth) ctx.setField(node, 'depth', depth);
  },
  /** @param {any} node @param {any} ctx */
  image(node, ctx) {
    if (isPortfolioBody(ctx)) ctx.replaceNode(node, node.alt ? [{ type: 'text', value: node.alt }] : []);
  },
  /**
   * The reference form, `![alt][ref]` with a `[ref]: file.png` line: same.
   * @param {any} node @param {any} ctx
   */
  imageReference(node, ctx) {
    if (isPortfolioBody(ctx)) ctx.replaceNode(node, node.alt ? [{ type: 'text', value: node.alt }] : []);
  },
};

const SITEMAP_EXCLUDE = ['/thank-you/', '/api/', '/admin/'];

export default defineConfig({
  site: SITE_URL,
  trailingSlash: 'always',
  build: {
    format: 'directory',
    inlineStylesheets: 'auto',
  },

  // Node adapter (standalone). `server.mjs` wraps its request handler to add
  // security, CSP and caching headers to every response (static files
  // included). To deploy on Vercel / Netlify / Cloudflare instead, swap the
  // adapter (see README).
  adapter: node({ mode: 'standalone' }),

  integrations: [
    sitemap({
      filter: (page) => {
        const path = new URL(page).pathname;
        if (SITEMAP_EXCLUDE.some((p) => path.startsWith(p))) return false;
        if (!hasPortfolioEntries && path.startsWith('/portfolio/')) return false;
        return true;
      },
      changefreq: 'monthly',
      priority: 0.7,
      serialize(item) {
        const path = new URL(item.url).pathname;
        if (path === '/') return { ...item, priority: 1.0 };
        if (path === '/services/' || path === '/contact/' || path === '/start-a-project/') {
          return { ...item, priority: 0.9 };
        }
        return item;
      },
    }),
  ],

  devToolbar: { enabled: false },

  // Astro's default Markdown processor, plus the portfolio guard above.
  markdown: {
    processor: satteri({ mdastPlugins: [portfolioBodyGuard] }),
  },

  prefetch: {
    prefetchAll: false,
    defaultStrategy: 'hover',
  },

  // Brand typography (guidelines p.9): Sora for headlines & display,
  // Manrope for text & UI. Self-hosted, latin subset only, preloaded where used.
  fonts: [
    {
      provider: fontProviders.local(),
      name: 'Sora',
      cssVariable: '--font-sora',
      fallbacks: ['Inter', 'system-ui', 'sans-serif'],
      options: {
        variants: [
          {
            src: ['@fontsource-variable/sora/files/sora-latin-wght-normal.woff2'],
            weight: '100 800',
            style: 'normal',
          },
        ],
      },
    },
    {
      provider: fontProviders.local(),
      name: 'Manrope',
      cssVariable: '--font-manrope',
      fallbacks: ['Inter', 'system-ui', 'sans-serif'],
      options: {
        variants: [
          {
            src: ['@fontsource-variable/manrope/files/manrope-latin-wght-normal.woff2'],
            weight: '200 800',
            style: 'normal',
          },
          {
            // Only the Indian Rupee sign (₹) is pulled from latin-ext.
            src: ['@fontsource-variable/manrope/files/manrope-latin-ext-wght-normal.woff2'],
            weight: '200 800',
            style: 'normal',
            unicodeRange: ['U+20B9'],
          },
        ],
      },
    },
    {
      // A tiny subset (≈9 KB) holding only the six philosophy words in Devanagari.
      // Regenerate with: npm run fonts:devanagari (see README) if the words change.
      provider: fontProviders.local(),
      name: 'Noto Sans Devanagari',
      cssVariable: '--font-devanagari',
      fallbacks: ['sans-serif'],
      options: {
        variants: [
          {
            src: ['./src/assets/fonts/noto-sans-devanagari-500-anjora-values.woff2'],
            weight: '500',
            style: 'normal',
          },
        ],
      },
    },
  ],

  env: {
    schema: {
      // ---- Public, inlined at build time --------------------------------
      PUBLIC_GA_MEASUREMENT_ID: envField.string({ context: 'client', access: 'public', optional: true }),
      PUBLIC_META_PIXEL_ID: envField.string({ context: 'client', access: 'public', optional: true }),
      PUBLIC_GSC_VERIFICATION: envField.string({ context: 'client', access: 'public', optional: true }),
      PUBLIC_TURNSTILE_SITE_KEY: envField.string({ context: 'client', access: 'public', optional: true }),

      // ---- Server-only secrets, read at runtime -------------------------
      TURNSTILE_SECRET_KEY: envField.string({ context: 'server', access: 'secret', optional: true }),
      MAIL_PROVIDER: envField.enum({
        values: ['resend', 'smtp', 'log'],
        context: 'server',
        access: 'secret',
        optional: true,
      }),
      RESEND_API_KEY: envField.string({ context: 'server', access: 'secret', optional: true }),
      SMTP_HOST: envField.string({ context: 'server', access: 'secret', optional: true }),
      SMTP_PORT: envField.number({ context: 'server', access: 'secret', optional: true }),
      SMTP_SECURE: envField.boolean({ context: 'server', access: 'secret', optional: true }),
      SMTP_USER: envField.string({ context: 'server', access: 'secret', optional: true }),
      SMTP_PASS: envField.string({ context: 'server', access: 'secret', optional: true }),
      ENQUIRY_TO_EMAIL: envField.string({ context: 'server', access: 'secret', optional: true }),
      ENQUIRY_FROM_EMAIL: envField.string({ context: 'server', access: 'secret', optional: true }),
    },
  },

  security: {
    // Reject cross-site form posts to on-demand routes (CSRF protection).
    checkOrigin: true,
    // Behind a proxy/CDN, Astro only trusts X-Forwarded-Host / -Proto / -For
    // for these hosts. Needed for correct origin checks and per-visitor rate
    // limiting. Add any other production hostname here. A preview host
    // (Render sets RENDER_EXTERNAL_HOSTNAME; elsewhere set PREVIEW_HOSTNAME
    // at build time) is trusted too, so forms work on the preview link.
    allowedDomains: [
      { hostname: 'anjoraindia.com', protocol: 'https' },
      { hostname: 'www.anjoraindia.com', protocol: 'https' },
      ...[process.env.RENDER_EXTERNAL_HOSTNAME, process.env.PREVIEW_HOSTNAME]
        .filter(Boolean)
        .map((hostname) => ({ hostname, protocol: 'https' })),
    ],
  },

  vite: {
    build: {
      // three.js is code-split and only fetched on capable devices.
      chunkSizeWarningLimit: 800,
      // Never inline scripts into HTML: every script is an external, hashed
      // file, so the Content-Security-Policy can forbid inline scripts.
      assetsInlineLimit: 0,
    },
  },
});
