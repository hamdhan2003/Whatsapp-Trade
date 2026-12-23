/**
 * Cloudflare Worker: Serves /api/country using Cloudflare's built-in GeoIP
 * and delegates all static landing page requests to ./public via env.ASSETS.
 */
export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/country") {
      const country =
        (request.cf && request.cf.country) ||
        request.headers.get("CF-IPCountry") ||
        "";

      return new Response(
        JSON.stringify({
          country: String(country).toUpperCase(),
          source: "cloudflare",
        }),
        {
          headers: {
            "Content-Type": "application/json; charset=utf-8",
            "Cache-Control": "no-store",
          },
        }
      );
    }

    return env.ASSETS.fetch(request);
  },
};
