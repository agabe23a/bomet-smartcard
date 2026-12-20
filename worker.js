// SmartCard Production Cloudflare Worker
// 1. Vanity URL routing: /agabe -> /index.html?card=@agabe
// 2. Security headers on all responses

const SECURITY_HEADERS = {
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "SAMEORIGIN",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy": "geolocation=(self), microphone=(self)"
};

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname;

    const isStatic =
      path === "/" ||
      path.includes(".") ||
      path.startsWith("/css/") ||
      path.startsWith("/js/");

    if (!isStatic) {
      const handle = path.replace(/^\/+|\/+$/g, "");
      if (handle && /^[a-zA-Z0-9_-]{2,32}$/.test(handle)) {
        const redirectUrl = new URL(`/index.html?card=@${handle}`, url.origin);
        return Response.redirect(redirectUrl.toString(), 302);
      }
    }

    const res = await env.ASSETS.fetch(request);
    const next = new Response(res.body, res);
    Object.entries(SECURITY_HEADERS).forEach(([k, v]) => next.headers.set(k, v));
    return next;
  }
};
