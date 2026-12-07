import type { APIRoute } from 'astro';

/**
 * robots.txt — generated at build time from the configured site URL.
 * /admin/ is deliberately not disallowed: it is kept out of search by its
 * noindex (meta tag + X-Robots-Tag header), which crawlers only see if they
 * may fetch the page.
 */
export const GET: APIRoute = ({ site }) => {
  const base = site ?? new URL('https://anjoraindia.com');
  const body = [
    'User-agent: *',
    'Allow: /',
    'Disallow: /api/',
    'Disallow: /thank-you/',
    '',
    `Sitemap: ${new URL('sitemap-index.xml', base).href}`,
    '',
  ].join('\n');
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
