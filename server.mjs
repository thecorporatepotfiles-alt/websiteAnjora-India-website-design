/**
 * ANJORA INDIA — production server.
 *
 *   npm run build && npm start        (PORT=4321 HOST=0.0.0.0 by default)
 *
 * Wraps the Astro Node adapter's standalone handler (static files +
 * on-demand routes such as /api/enquiry/) and adds security, CSP and caching
 * headers to EVERY response. Put a CDN or reverse proxy (Cloudflare, nginx)
 * in front for TLS and gzip/brotli compression.
 */
import http from 'node:http';

// Stop the adapter from starting its own server; we start ours below.
process.env.ASTRO_NODE_AUTOSTART = 'disabled';
// ASTRO_DIST lets you serve another build folder (default ./dist).
const DIST = process.env.ASTRO_DIST ?? './dist';
const { handler } = await import(new URL(`${DIST.replace(/\/$/, '')}/server/entry.mjs`, import.meta.url).href);

const PORT = Number(process.env.PORT ?? 4321);
const HOST = process.env.HOST ?? '0.0.0.0';

/* ---- Content-Security-Policy ---------------------------------------------
   No inline scripts are emitted (vite.build.assetsInlineLimit = 0), so
   script-src needs no 'unsafe-inline'. Third-party hosts are only those used
   by optional integrations: GA4, Meta Pixel and Cloudflare Turnstile. */
const CSP = [
  "default-src 'self'",
  "script-src 'self' https://*.googletagmanager.com https://connect.facebook.net https://challenges.cloudflare.com",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: https://*.google-analytics.com https://*.googletagmanager.com https://www.facebook.com",
  "font-src 'self'",
  "connect-src 'self' https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com https://www.facebook.com https://connect.facebook.net https://challenges.cloudflare.com",
  'frame-src https://challenges.cloudflare.com https://www.facebook.com',
  "worker-src 'self' blob:",
  "manifest-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join('; ');

/* ---- /admin/ (portfolio admin, Sveltia CMS) ------------------------------
   Its own, tighter policy, following Sveltia's CSP guide for the GitHub
   backend and the self-hosted npm package (no unpkg.com or jsDelivr: the
   code, fonts, workers and WebAssembly all come from this site):
   - api.github.com: REST + GraphQL API (sign-in check, reading and saving);
   - www.githubstatus.com: GitHub service status banner;
   - *.githubusercontent.com: GitHub avatars;
   - blob:/data:: previews of picked and uploaded images;
   - 'wasm-unsafe-eval': lets WebAssembly run (WebP encoding where the
     browser cannot do it natively, e.g. Safari; HEIC photo decoding). It
     does not allow JavaScript eval. No inline scripts are allowed. */
const ADMIN_CSP = [
  "default-src 'self'",
  "script-src 'self' 'wasm-unsafe-eval'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' blob: data: https://*.githubusercontent.com",
  "font-src 'self'",
  "connect-src 'self' blob: data: https://api.github.com https://www.githubstatus.com",
  "media-src 'self' blob:",
  "frame-src 'self' blob:",
  "worker-src 'self'",
  "manifest-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join('; ');

const isAdminPath = (pathname) => pathname === '/admin' || pathname.startsWith('/admin/');

const BASE_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'X-Frame-Options': 'DENY',
  'Cross-Origin-Opener-Policy': 'same-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()',
};

/** Only the real domain may be indexed; preview copies (e.g. *.onrender.com) never are. */
const PRODUCTION_HOSTS = new Set(['anjoraindia.com', 'www.anjoraindia.com']);

function isHttps(req) {
  const proto = String(req.headers['x-forwarded-proto'] ?? '').split(',')[0].trim();
  return proto === 'https' || Boolean(req.socket?.encrypted);
}

function cacheControlFor(pathname) {
  if (pathname.startsWith('/_astro/')) return 'public, max-age=31536000, immutable';
  if (isAdminPath(pathname)) {
    // Chunks, fonts and workers have content hashes in their names. The page,
    // config.yml and the CMS entry script keep their names, so browsers must
    // check for a new version every time (a 304 when nothing changed).
    if (/^\/admin\/cms\/(chunks|assets)\//.test(pathname)) return 'public, max-age=31536000, immutable';
    return 'public, max-age=0, must-revalidate';
  }
  if (pathname.startsWith('/api/')) return 'no-store';
  if (pathname === '/' || pathname.endsWith('/') || pathname.endsWith('.html')) {
    return 'public, max-age=0, must-revalidate';
  }
  if (/\.(xml|txt|webmanifest)$/.test(pathname)) return 'public, max-age=3600';
  return 'public, max-age=86400';
}

const server = http.createServer((req, res) => {
  const [pathname, query] = (req.url ?? '/').split(/\?(.*)/s);
  const secure = isHttps(req);
  const admin = isAdminPath(pathname);

  for (const [key, value] of Object.entries(BASE_HEADERS)) res.setHeader(key, value);
  const csp = admin ? ADMIN_CSP : CSP;
  res.setHeader('Content-Security-Policy', secure ? `${csp}; upgrade-insecure-requests` : csp);
  if (secure) res.setHeader('Strict-Transport-Security', 'max-age=63072000; includeSubDomains; preload');
  const host = String(req.headers['x-forwarded-host'] ?? req.headers.host ?? '').split(',')[0].trim().split(':')[0].toLowerCase();
  // The admin is never indexed, on any host.
  if (admin || !PRODUCTION_HOSTS.has(host)) res.setHeader('X-Robots-Tag', 'noindex, nofollow');

  // /admin → /admin/ (the CMS finds config.yml relative to the page address).
  if (pathname === '/admin') {
    res.writeHead(301, { Location: `/admin/${query ? `?${query}` : ''}`, 'Cache-Control': 'public, max-age=3600' });
    res.end();
    return;
  }

  // The static file server sends `public, max-age=0` for everything; replace
  // that default (or a missing header) with our policy. A route that sets its
  // own Cache-Control (e.g. no-store on /thank-you/) keeps it.
  const writeHead = res.writeHead;
  res.writeHead = function patchedWriteHead(statusCode, ...rest) {
    const status = typeof statusCode === 'number' ? statusCode : res.statusCode;
    const current = res.getHeader('Cache-Control');
    if (!current || current === 'public, max-age=0') {
      res.setHeader('Cache-Control', status >= 400 ? 'no-store' : cacheControlFor(pathname));
    }
    return writeHead.call(this, statusCode, ...rest);
  };

  handler(req, res);
});

server.keepAliveTimeout = 65_000;
server.headersTimeout = 66_000;

server.listen(PORT, HOST, () => {
  console.log(`ANJORA INDIA website listening on http://${HOST}:${PORT}`);
});

function shutdown(signal) {
  console.log(`${signal} received, closing server…`);
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(1), 10_000).unref();
}
process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
