/**
 * Cloudflare Pages Edge Function: /api/country
 * Automatically returns the visitor's real ISO country code (e.g. "LK", "US", "AE", "GB")
 * directly from Cloudflare's edge network at 0ms extra cost and unlimited free requests.
 */
export async function onRequestGet(context) {
  const country =
    (context.request && context.request.cf && context.request.cf.country) ||
    context.request.headers.get("CF-IPCountry") ||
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
