# WhatsApp Poster Landing Page (Tamil / English / Sinhala + Auto IP LKR/USD)

Single-page, ultra-fast, mobile-first & desktop-friendly landing page deployed on **Cloudflare Workers with Static Assets**.

## Project Structure
- `public/` — Static landing page (`index.html`, `styles.css`, `app.js`, `config.js`, `_headers`, and WebP posters in `public/posters/`)
- `src/worker.js` — Cloudflare Worker serving `/api/country` (0ms free edge GeoIP) and delegating static assets via `env.ASSETS`
- `wrangler.jsonc` — Cloudflare Workers deployment config for `npx wrangler deploy`

## Active Configuration (`public/config.js`)
- **Hardcoded WhatsApp Number:** `070 148 5736` (`94701485736`)
- **Automatic IP Country Detection:**
  - **Sri Lanka IP (`LK`)** → Shows **LKR** posters and auto-selects visitor's browser/device language (`ta` / `si` / `en`).
  - **Outside Sri Lanka IP (`INTL`)** → Shows **USD** posters and auto-opens in **English** (visitors can switch languages anytime).

## Testing LKR & USD
- **Force Sri Lanka (LKR):** `?currency=LKR` (or `?currency=LKR&lang=ta`, `?currency=LKR&lang=si`)
- **Force International (USD):** `?currency=USD`
- **Verify Cloudflare GeoIP:** `/api/country`
- **Target Specific Offer for FB Ads:** `?offer=ecommerce`, `?offer=air-freshener`, `?offer=erp`
