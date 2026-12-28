import handler from "#cloudflare-entry";

// Cloudflare serves existing files before this worker runs. A missing /_nuxt
// file still picks up the one-year cache rule from `_headers`, so a browser
// that asks for one during a deploy would keep the 404 for a year.
export default {
  ...handler,
  async fetch(request: Request, env: unknown, context: unknown) {
    const response = await handler.fetch(request, env, context);
    if (
      response.status !== 404 ||
      !new URL(request.url).pathname.startsWith("/_nuxt/")
    ) {
      return response;
    }
    const headers = new Headers(response.headers);
    headers.set("Cache-Control", "no-store");
    return new Response(response.body, { status: 404, headers });
  },
};
