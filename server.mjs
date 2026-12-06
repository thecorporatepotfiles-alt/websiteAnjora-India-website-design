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
  if (pathname.startsWith('/api/')) return 'no-store';
  if (pathname === '/' || pathname.endsWith('/') || pathname.endsWith('.html')) {
    return 'public, max-age=0, must-revalidate';
  }
  if (/\.(xml|txt|webmanifest)$/.test(pathname)) return 'public, max-age=3600';
  return 'public, max-age=86400';
}

const server = http.createServer((req, res) => {
  const pathname = (req.url ?? '/').split('?')[0];
  const secure = isHttps(req);

  for (const [key, value] of Object.entries(BASE_HEADERS)) res.setHeader(key, value);
  res.setHeader('Content-Security-Policy', secure ? `${CSP}; upgrade-insecure-requests` : CSP);
  if (secure) res.setHeader('Strict-Transport-Security', 'max-age=63072000; includeSubDomains; preload');
  const host = String(req.headers['x-forwarded-host'] ?? req.headers.host ?? '').split(',')[0].trim().split(':')[0].toLowerCase();
  if (!PRODUCTION_HOSTS.has(host)) res.setHeader('X-Robots-Tag', 'noindex, nofollow');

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
