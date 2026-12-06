import { defineMiddleware } from 'astro:middleware';

/**
 * The site has no "page not found" screen: a visitor who follows a mistyped
 * or outdated link is sent to the home page instead (temporary redirect, so
 * search engines do not treat the old address as permanently moved).
 *
 * API routes and missing files (anything with an extension, e.g. an image)
 * still answer 404 so tools and browsers get an honest response.
 */
export const onRequest = defineMiddleware(async (context, next) => {
  const response = await next();
  const { pathname } = context.url;
  const method = context.request.method;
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
