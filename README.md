# Flexify WhatsApp Poster Landing Page + Live Viewers Analytics

Single-page, ultra-fast trilingual (Tamil / English / Sinhala) WhatsApp landing page with automatic IP-based LKR/USD posters and a private 4-digit PIN-protected live analytics dashboard, deployed on **Cloudflare Workers with Static Assets**.

## Routes
- `/` — Public landing page (auto IP LKR/USD + auto language + 3 poster cards + Card 2 slideshow)
- `/viewers` — Private live analytics dashboard (unlinked, `noindex`, protected by 4-digit PIN)
- `/api/country` — 0ms Cloudflare edge GeoIP country endpoint
- `/api/track` — Silent visitor, active heartbeat & WhatsApp click tracking

## Private Dashboard (`/viewers`)
- **Default 4-digit PIN:** `5736`
- **Change PIN securely:** Cloudflare Dashboard → Worker `whatsapp-trade` → **Settings → Variables and Secrets → Add** → Type: **Secret**, Name: `VIEWERS_PIN`, Value: your 4 digits.
- **Permanent Free Storage (Cloudflare D1 — 100,000 writes/day free):**
  1. Cloudflare Dashboard → **Storage & Databases → D1 SQL Database → Create** (name: `whatsapp-trade-db`).
  2. Open Worker `whatsapp-trade` → **Settings → Bindings → Add → D1 Database** → Variable name: `DB` → select `whatsapp-trade-db` → Save.
  3. Tables auto-create automatically on the first visit! (Before D1 is attached, `/viewers` works automatically in memory mode.)
