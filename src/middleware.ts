import { defineMiddleware } from 'astro:middleware';

/**
 * The site has no "page not found" screen: a visitor who follows a mistyped
 * or outdated link is sent to the home page instead (temporary redirect, so
 * search engines do not treat the old address as permanently moved).
 *
 * API routes and missing files (anything with an extension, e.g. an image)
 * still answer 404 so tools and browsers get an honest response.
 *
 * The portfolio admin is a static file (public/admin/index.html). The live
 * server answers /admin/ itself; the dev server does not serve a folder's
 * index.html, so /admin/ is sent to /admin/index.html instead of home.
 */
export const onRequest = defineMiddleware(async (context, next) => {
  const response = await next();
  const { pathname } = context.url;
  const method = context.request.method;
  if (response.status === 404 && (pathname === '/admin' || pathname === '/admin/')) {
    return context.redirect('/admin/index.html', 302);
  }
  if (
    response.status === 404 &&
    (method === 'GET' || method === 'HEAD') &&
    !pathname.startsWith('/api/') &&
    !pathname.startsWith('/_') &&
    !/\.[a-z0-9]+$/i.test(pathname)
  ) {
    return context.redirect('/', 302);
  }
  return response;
});
