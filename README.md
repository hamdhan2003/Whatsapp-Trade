# WhatsApp Poster Landing Page (Tamil / English / Sinhala + Auto IP LKR/USD)

Single-page, ultra-fast, mobile-first & desktop-friendly landing page built for Facebook Ads traffic directly to WhatsApp.

## Active Configuration
- **Hardcoded WhatsApp Number:** `070 148 5736` (`94701485736`) in `config.js`
- **Automatic IP Country Detection:**
  - **Sri Lanka IP (`LK`)** → Shows **LKR** posters (`posters/ecommerce-lkr.webp`, `posters/air-freshener-lkr.webp`, `posters/attar-lkr.webp`) and auto-selects visitor's browser/device language (`ta` / `si` / `en`).
  - **Outside Sri Lanka IP** → Shows **USD** posters (`posters/ecommerce-usd.webp`, `posters/air-freshener-usd.webp`, `posters/attar-usd.webp`) and auto-opens in **English** (visitors can still switch to தமிழ் or සිංහල anytime).
  - Includes a zero-latency Cloudflare Pages edge function at `functions/api/country.js`, with automatic free GeoIP fallback (`api.country.is` / `get.geojs.io`) for any other static host.

## Testing LKR & USD Locally or Live
- **Force Sri Lanka (LKR):** `?currency=LKR` (or `?currency=LKR&lang=ta`, `?currency=LKR&lang=si`)
- **Force International (USD):** `?currency=USD`
- **Target Specific Offer for FB Ads:**
  - E-Commerce (LKR, Tamil): `https://your-subdomain.com/?offer=ecommerce&currency=LKR&lang=ta`
  - E-Commerce (USD, English): `https://your-subdomain.com/?offer=ecommerce&currency=USD&lang=en`
  - Air Freshener & Attar: `https://your-subdomain.com/?offer=air-freshener`
  - ERP System: `https://your-subdomain.com/?offer=erp`

## Free Fast Hosting (Recommended: Cloudflare Pages)
Deploy this entire folder (including `functions/api/country.js`) to **Cloudflare Pages** (free) and attach your custom subdomain (e.g. `offer.yourdomain.com`) for unlimited, 0ms server-side IP country detection.
