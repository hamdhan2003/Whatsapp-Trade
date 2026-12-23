/**
 * Cloudflare Worker for Flexify Direct Offers
 * - Serves static assets from ./public via env.ASSETS
 * - /api/country           -> 0ms Cloudflare GeoIP country detection
 * - /api/track             -> Silent visitor, active heartbeat & WhatsApp click tracking
 * - /viewers               -> Hidden PIN-protected Live Analytics Dashboard
 * - /api/viewers/auth      -> 4-digit PIN verification (sets signed HttpOnly cookie)
 * - /api/viewers/logout    -> Clears auth cookie
 * - /api/viewers/stats     -> Authenticated analytics payload (Local vs International)
 * - /api/viewers/reset     -> Authenticated counter reset
 *
 * Storage:
 * - Automatically uses Cloudflare D1 when a D1 binding named `DB` is attached
 *   (auto-creates tables on first request — zero manual SQL migration needed).
 * - Gracefully falls back to isolate memory if `DB` is not bound yet so deploy never fails.
 */

const COOKIE_NAME = "fx_viewers_auth";
const DEFAULT_PIN = "5736"; // Override securely anytime with Worker Secret `VIEWERS_PIN`
const ACTIVE_WINDOW_MS = 90 * 1000; // 90 seconds active threshold
const AUTH_TTL_SEC = 60 * 60 * 24; // 24 hours
const SL_OFFSET_MS = (5 * 60 + 30) * 60 * 1000; // Asia/Colombo UTC+05:30

const BOT_UA_REGEX =
  /bot|crawl|spider|slurp|facebookexternalhit|meta-externalagent|facebot|whatsapp|telegrambot|twitterbot|linkedinbot|semrush|ahrefs|mj12bot|bytespider/i;

const ALLOWED_OFFERS = new Set(["ecommerce", "air-freshener", "erp"]);
const ALLOWED_ITEMS = new Set(["ecommerce", "air-freshener", "attar", "erp"]);
const ALLOWED_LANGS = new Set(["en", "ta", "si"]);

let d1SchemaReady = false;

// In-memory fallback store (used only before Cloudflare D1 `DB` binding is attached)
const memStore = {
  visits: new Map(), // key: `${day}:${sessionId}` -> visit record
  clicks: [], // array of click records (capped at 5000)
  active: new Map(), // key: sessionId -> { region, country, lang, last_seen }
};

function getSriLankaDay(ms = Date.now()) {
  const d = new Date(ms + SL_OFFSET_MS);
  return d.toISOString().slice(0, 10);
}

function getCutoffDay(range) {
  const now = Date.now();
  if (range === "today") return getSriLankaDay(now);
  if (range === "7d") return getSriLankaDay(now - 6 * 86400 * 1000);
  if (range === "30d") return getSriLankaDay(now - 29 * 86400 * 1000);
  return "1970-01-01";
}

function jsonResponse(data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      ...extraHeaders,
    },
  });
}

function getClientCountry(request) {
  const cfCountry =
    (request.cf && request.cf.country) ||
    request.headers.get("CF-IPCountry") ||
    "";
  const cleaned = String(cfCountry).trim().toUpperCase();
  if (cleaned && cleaned !== "XX" && cleaned !== "T1" && /^[A-Z]{2}$/.test(cleaned)) {
    return cleaned;
  }
  return "";
}

function getExpectedPin(env) {
  const configured = env && env.VIEWERS_PIN ? String(env.VIEWERS_PIN).trim() : "";
  return configured || DEFAULT_PIN;
}

function timingSafeEqual(a, b) {
  const strA = String(a);
  const strB = String(b);
  const len = Math.max(strA.length, strB.length);
  let diff = strA.length ^ strB.length;
  for (let i = 0; i < len; i++) {
    diff |= (strA.charCodeAt(i) || 0) ^ (strB.charCodeAt(i) || 0);
  }
  return diff === 0;
}

async function signToken(payload, secret) {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode("fx-viewers-v1:" + secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sigBuf = await crypto.subtle.sign("HMAC", key, enc.encode(payload));
  const sigHex = Array.from(new Uint8Array(sigBuf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
  return payload + "." + sigHex;
}

async function createAuthToken(env) {
  const exp = Math.floor(Date.now() / 1000) + AUTH_TTL_SEC;
  return signToken(String(exp), getExpectedPin(env));
}

function parseCookies(cookieHeader) {
  const map = {};
  if (!cookieHeader) return map;
  cookieHeader.split(";").forEach((part) => {
    const idx = part.indexOf("=");
    if (idx > 0) {
      const k = part.slice(0, idx).trim();
      const v = part.slice(idx + 1).trim();
      map[k] = v;
    }
  });
  return map;
}

async function isAuthenticated(request, env) {
  const cookies = parseCookies(request.headers.get("Cookie") || "");
  const token = cookies[COOKIE_NAME];
  if (!token || !token.includes(".")) return false;

  const [expStr] = token.split(".");
  const exp = Number(expStr);
  if (!Number.isFinite(exp) || exp < Math.floor(Date.now() / 1000)) {
    return false;
  }

  const expected = await signToken(expStr, getExpectedPin(env));
  return timingSafeEqual(token, expected);
}

function buildCookieHeader(request, value, maxAgeSec) {
  const isHttps = new URL(request.url).protocol === "https:";
  const parts = [
    `${COOKIE_NAME}=${value}`,
    "Path=/",
    "HttpOnly",
    "SameSite=Strict",
    `Max-Age=${maxAgeSec}`,
  ];
  if (isHttps) parts.push("Secure");
  return parts.join("; ");
}

async function ensureD1Schema(db) {
  if (d1SchemaReady) return;
  await db.batch([
    db.prepare(
      `CREATE TABLE IF NOT EXISTS visits (
        day TEXT NOT NULL,
        session_id TEXT NOT NULL,
        region TEXT NOT NULL,
        country TEXT NOT NULL,
        lang TEXT NOT NULL,
        target_offer TEXT DEFAULT '',
        created_at INTEGER NOT NULL,
        PRIMARY KEY (day, session_id)
      )`
    ),
    db.prepare(`CREATE INDEX IF NOT EXISTS idx_visits_day ON visits(day)`),
    db.prepare(
      `CREATE TABLE IF NOT EXISTS clicks (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        day TEXT NOT NULL,
        session_id TEXT NOT NULL,
        offer_id TEXT NOT NULL,
        item_id TEXT NOT NULL,
        region TEXT NOT NULL,
        country TEXT NOT NULL,
        lang TEXT NOT NULL,
        created_at INTEGER NOT NULL
      )`
    ),
    db.prepare(`CREATE INDEX IF NOT EXISTS idx_clicks_day ON clicks(day)`),
    db.prepare(
      `CREATE TABLE IF NOT EXISTS active_sessions (
        session_id TEXT PRIMARY KEY,
        region TEXT NOT NULL,
        country TEXT NOT NULL,
        lang TEXT NOT NULL,
        last_seen INTEGER NOT NULL
      )`
    ),
    db.prepare(`CREATE INDEX IF NOT EXISTS idx_active_last_seen ON active_sessions(last_seen)`),
  ]);
  d1SchemaReady = true;
}

async function recordTrackEvent(env, payload) {
  const now = Date.now();
  const day = getSriLankaDay(now);
  const { type, sessionId, region, country, lang, offerId, itemId, targetOffer } = payload;

  if (env && env.DB) {
    await ensureD1Schema(env.DB);
    const statements = [
      env.DB.prepare(
        `INSERT INTO active_sessions (session_id, region, country, lang, last_seen)
         VALUES (?, ?, ?, ?, ?)
         ON CONFLICT(session_id) DO UPDATE SET
           region = excluded.region,
           country = excluded.country,
           lang = excluded.lang,
           last_seen = excluded.last_seen`
      ).bind(sessionId, region, country, lang, now),
    ];

    if (type === "visit") {
      statements.push(
        env.DB.prepare(
          `INSERT INTO visits (day, session_id, region, country, lang, target_offer, created_at)
           VALUES (?, ?, ?, ?, ?, ?, ?)
           ON CONFLICT(day, session_id) DO UPDATE SET
             lang = excluded.lang`
        ).bind(day, sessionId, region, country, lang, targetOffer, now)
      );
    } else if (type === "click") {
      statements.push(
        env.DB.prepare(
          `INSERT INTO visits (day, session_id, region, country, lang, target_offer, created_at)
           VALUES (?, ?, ?, ?, ?, ?, ?)
           ON CONFLICT(day, session_id) DO NOTHING`
        ).bind(day, sessionId, region, country, lang, targetOffer, now),
        env.DB.prepare(
          `INSERT INTO clicks (day, session_id, offer_id, item_id, region, country, lang, created_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
        ).bind(day, sessionId, offerId, itemId, region, country, lang, now)
      );
    }

    // Periodically trim stale active sessions (> 15 mins old)
    if (Math.random() < 0.15) {
      statements.push(
        env.DB.prepare(`DELETE FROM active_sessions WHERE last_seen < ?`).bind(now - 15 * 60 * 1000)
      );
    }

    await env.DB.batch(statements);
    return;
  }

  // Fallback in-memory storage (when D1 DB binding is not yet attached)
  memStore.active.set(sessionId, { region, country, lang, last_seen: now });
  const visitKey = `${day}:${sessionId}`;

  if (type === "visit") {
    const existing = memStore.visits.get(visitKey);
    if (!existing) {
      memStore.visits.set(visitKey, {
        day,
        session_id: sessionId,
        region,
        country,
        lang,
        target_offer: targetOffer,
        created_at: now,
      });
    } else {
      existing.lang = lang;
    }
  } else if (type === "click") {
    if (!memStore.visits.has(visitKey)) {
      memStore.visits.set(visitKey, {
        day,
        session_id: sessionId,
        region,
        country,
        lang,
        target_offer: targetOffer,
        created_at: now,
      });
    }
    memStore.clicks.push({
      day,
      session_id: sessionId,
      offer_id: offerId,
      item_id: itemId,
      region,
      country,
      lang,
      created_at: now,
    });
    if (memStore.clicks.length > 5000) {
      memStore.clicks.shift();
    }
  }
}

function calcRate(clicks, visitors) {
  if (!visitors) return 0;
  return Math.round((clicks / visitors) * 1000) / 10;
}

function buildCardsSummary(clickRows) {
  const cardDefs = [
    {
      id: "ecommerce",
      name: "Flexify E-Commerce Website",
      items: [],
    },
    {
      id: "air-freshener",
      name: "Air Freshener & Hirah Attar",
      items: [
        { id: "air-freshener", name: "Wholesale Air Freshener" },
        { id: "attar", name: "Hirah Attar Wholesale" },
      ],
    },
    {
      id: "erp",
      name: "Smart ERP System",
      items: [],
    },
  ];

  const byOffer = new Map();
  const byItem = new Map();

  for (const row of clickRows) {
    const offerKey = row.offer_id;
    const itemKey = `${row.offer_id}:${row.item_id}`;
    const isLk = row.region === "LK";

    if (!byOffer.has(offerKey)) byOffer.set(offerKey, { lk: 0, intl: 0 });
    const o = byOffer.get(offerKey);
    if (isLk) o.lk += Number(row.cnt || 1);
    else o.intl += Number(row.cnt || 1);

    if (!byItem.has(itemKey)) byItem.set(itemKey, { lk: 0, intl: 0 });
    const it = byItem.get(itemKey);
    if (isLk) it.lk += Number(row.cnt || 1);
    else it.intl += Number(row.cnt || 1);
  }

  return cardDefs.map((def) => {
    const o = byOffer.get(def.id) || { lk: 0, intl: 0 };
    return {
      id: def.id,
      name: def.name,
      total: o.lk + o.intl,
      lk: o.lk,
      intl: o.intl,
      items: def.items.map((sub) => {
        const s = byItem.get(`${def.id}:${sub.id}`) || { lk: 0, intl: 0 };
        return {
          id: sub.id,
          name: sub.name,
          total: s.lk + s.intl,
          lk: s.lk,
          intl: s.intl,
        };
      }),
    };
  });
}

async function queryStatsFromD1(db, range) {
  await ensureD1Schema(db);
  const now = Date.now();
  const activeCutoff = now - ACTIVE_WINDOW_MS;
  const dayCutoff = getCutoffDay(range);
  const sevenDayCutoff = getCutoffDay("7d");

  const [
    activeRes,
    visitsRegionRes,
    clicksRegionRes,
    cardClicksRes,
    langVisitsRes,
    langClicksRes,
    countryVisitsRes,
    countryClicksRes,
    dailyVisitsRes,
    dailyClicksRes,
    recentClicksRes,
  ] = await db.batch([
    db.prepare(`SELECT region, COUNT(*) AS cnt FROM active_sessions WHERE last_seen >= ? GROUP BY region`).bind(activeCutoff),
    db.prepare(`SELECT region, COUNT(*) AS cnt FROM visits WHERE day >= ? GROUP BY region`).bind(dayCutoff),
    db.prepare(`SELECT region, COUNT(*) AS cnt FROM clicks WHERE day >= ? GROUP BY region`).bind(dayCutoff),
    db.prepare(`SELECT offer_id, item_id, region, COUNT(*) AS cnt FROM clicks WHERE day >= ? GROUP BY offer_id, item_id, region`).bind(dayCutoff),
    db.prepare(`SELECT lang, COUNT(*) AS cnt FROM visits WHERE day >= ? GROUP BY lang`).bind(dayCutoff),
    db.prepare(`SELECT lang, COUNT(*) AS cnt FROM clicks WHERE day >= ? GROUP BY lang`).bind(dayCutoff),
    db.prepare(`SELECT country, region, COUNT(*) AS cnt FROM visits WHERE day >= ? GROUP BY country, region ORDER BY cnt DESC LIMIT 12`).bind(dayCutoff),
    db.prepare(`SELECT country, COUNT(*) AS cnt FROM clicks WHERE day >= ? GROUP BY country`).bind(dayCutoff),
    db.prepare(`SELECT day, region, COUNT(*) AS cnt FROM visits WHERE day >= ? GROUP BY day, region ORDER BY day ASC`).bind(sevenDayCutoff),
    db.prepare(`SELECT day, region, COUNT(*) AS cnt FROM clicks WHERE day >= ? GROUP BY day, region ORDER BY day ASC`).bind(sevenDayCutoff),
    db.prepare(`SELECT offer_id, item_id, region, country, lang, created_at FROM clicks WHERE day >= ? ORDER BY created_at DESC LIMIT 15`).bind(dayCutoff),
  ]);

  return formatStatsResponse("d1", range, {
    activeRows: activeRes.results || [],
    visitsRegionRows: visitsRegionRes.results || [],
    clicksRegionRows: clicksRegionRes.results || [],
    cardClickRows: cardClicksRes.results || [],
    langVisitRows: langVisitsRes.results || [],
    langClickRows: langClicksRes.results || [],
    countryVisitRows: countryVisitsRes.results || [],
    countryClickRows: countryClicksRes.results || [],
    dailyVisitRows: dailyVisitsRes.results || [],
    dailyClickRows: dailyClicksRes.results || [],
    recentClicks: recentClicksRes.results || [],
  });
}

function queryStatsFromMemory(range) {
  const now = Date.now();
  const activeCutoff = now - ACTIVE_WINDOW_MS;
  const dayCutoff = getCutoffDay(range);
  const sevenDayCutoff = getCutoffDay("7d");

  const activeMap = { LK: 0, INTL: 0 };
  for (const [sid, rec] of memStore.active.entries()) {
    if (rec.last_seen >= activeCutoff) {
      activeMap[rec.region === "LK" ? "LK" : "INTL"]++;
    } else if (rec.last_seen < now - 15 * 60 * 1000) {
      memStore.active.delete(sid);
    }
  }

  const filteredVisits = [];
  const dailyVisitsAll = [];
  for (const v of memStore.visits.values()) {
    if (v.day >= dayCutoff) filteredVisits.push(v);
    if (v.day >= sevenDayCutoff) dailyVisitsAll.push(v);
  }

  const filteredClicks = memStore.clicks.filter((c) => c.day >= dayCutoff);
  const dailyClicksAll = memStore.clicks.filter((c) => c.day >= sevenDayCutoff);

  const countBy = (arr, keyFn) => {
    const m = new Map();
    for (const item of arr) {
      const k = keyFn(item);
      m.set(k, (m.get(k) || 0) + 1);
    }
    return m;
  };

  const visitsRegion = countBy(filteredVisits, (v) => v.region);
  const clicksRegion = countBy(filteredClicks, (c) => c.region);
  const langVisits = countBy(filteredVisits, (v) => v.lang);
  const langClicks = countBy(filteredClicks, (c) => c.lang);
  const countryVisits = new Map();
  for (const v of filteredVisits) {
    const k = `${v.country}|${v.region}`;
    countryVisits.set(k, (countryVisits.get(k) || 0) + 1);
  }
  const countryClicks = countBy(filteredClicks, (c) => c.country);

  const dailyVisitMap = countBy(dailyVisitsAll, (v) => `${v.day}|${v.region}`);
  const dailyClickMap = countBy(dailyClicksAll, (c) => `${c.day}|${c.region}`);

  return formatStatsResponse("memory", range, {
    activeRows: [
      { region: "LK", cnt: activeMap.LK },
      { region: "INTL", cnt: activeMap.INTL },
    ],
    visitsRegionRows: Array.from(visitsRegion, ([region, cnt]) => ({ region, cnt })),
    clicksRegionRows: Array.from(clicksRegion, ([region, cnt]) => ({ region, cnt })),
    cardClickRows: filteredClicks.map((c) => ({
      offer_id: c.offer_id,
      item_id: c.item_id,
      region: c.region,
      cnt: 1,
    })),
    langVisitRows: Array.from(langVisits, ([lang, cnt]) => ({ lang, cnt })),
    langClickRows: Array.from(langClicks, ([lang, cnt]) => ({ lang, cnt })),
    countryVisitRows: Array.from(countryVisits, ([key, cnt]) => {
      const [country, region] = key.split("|");
      return { country, region, cnt };
    })
      .sort((a, b) => b.cnt - a.cnt)
      .slice(0, 12),
    countryClickRows: Array.from(countryClicks, ([country, cnt]) => ({ country, cnt })),
    dailyVisitRows: Array.from(dailyVisitMap, ([key, cnt]) => {
      const [day, region] = key.split("|");
      return { day, region, cnt };
    }),
    dailyClickRows: Array.from(dailyClickMap, ([key, cnt]) => {
      const [day, region] = key.split("|");
      return { day, region, cnt };
    }),
    recentClicks: filteredClicks
      .slice()
      .sort((a, b) => b.created_at - a.created_at)
      .slice(0, 15),
  });
}

function formatStatsResponse(storage, range, raw) {
  const sumRegions = (rows) => {
    let lk = 0;
    let intl = 0;
    for (const r of rows) {
      if (r.region === "LK") lk += Number(r.cnt || 0);
      else intl += Number(r.cnt || 0);
    }
    return { total: lk + intl, lk, intl };
  };

  const active = sumRegions(raw.activeRows);
  const visitors = sumRegions(raw.visitsRegionRows);
  const clicks = sumRegions(raw.clicksRegionRows);

  const langVMap = new Map(raw.langVisitRows.map((r) => [r.lang, Number(r.cnt || 0)]));
  const langCMap = new Map(raw.langClickRows.map((r) => [r.lang, Number(r.cnt || 0)]));
  const languages = ["ta", "en", "si"].map((code) => {
    const v = langVMap.get(code) || 0;
    const c = langCMap.get(code) || 0;
    return { lang: code, visitors: v, clicks: c, rate: calcRate(c, v) };
  });

  const countryCMap = new Map(raw.countryClickRows.map((r) => [r.country, Number(r.cnt || 0)]));
  const topCountries = raw.countryVisitRows.map((r) => {
    const v = Number(r.cnt || 0);
    const c = countryCMap.get(r.country) || 0;
    return {
      country: r.country,
      region: r.region,
      visitors: v,
      clicks: c,
      rate: calcRate(c, v),
    };
  });

  // Build exact last 7 Sri Lanka days series
  const dailyMap = new Map();
  for (let i = 6; i >= 0; i--) {
    const d = getSriLankaDay(Date.now() - i * 86400 * 1000);
    dailyMap.set(d, { day: d, lkVisitors: 0, intlVisitors: 0, lkClicks: 0, intlClicks: 0 });
  }
  for (const r of raw.dailyVisitRows) {
    const bucket = dailyMap.get(r.day);
    if (!bucket) continue;
    if (r.region === "LK") bucket.lkVisitors += Number(r.cnt || 0);
    else bucket.intlVisitors += Number(r.cnt || 0);
  }
  for (const r of raw.dailyClickRows) {
    const bucket = dailyMap.get(r.day);
    if (!bucket) continue;
    if (r.region === "LK") bucket.lkClicks += Number(r.cnt || 0);
    else bucket.intlClicks += Number(r.cnt || 0);
  }

  return {
    storage,
    range,
    todaySL: getSriLankaDay(),
    generatedAt: Date.now(),
    active,
    visitors,
    clicks,
    conversionRate: {
      total: calcRate(clicks.total, visitors.total),
      lk: calcRate(clicks.lk, visitors.lk),
      intl: calcRate(clicks.intl, visitors.intl),
    },
    cards: buildCardsSummary(raw.cardClickRows),
    languages,
    topCountries,
    daily: Array.from(dailyMap.values()),
    recentClicks: raw.recentClicks.map((r) => ({
      offerId: r.offer_id,
      itemId: r.item_id,
      region: r.region,
      country: r.country,
      lang: r.lang,
      createdAt: Number(r.created_at),
    })),
  };
}

async function resetAllStats(env) {
  if (env && env.DB) {
    await ensureD1Schema(env.DB);
    await env.DB.batch([
      env.DB.prepare(`DELETE FROM visits`),
      env.DB.prepare(`DELETE FROM clicks`),
      env.DB.prepare(`DELETE FROM active_sessions`),
    ]);
    return;
  }
  memStore.visits.clear();
  memStore.clicks.length = 0;
  memStore.active.clear();
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const pathname = url.pathname;

    // 1. GeoIP Country Endpoint
    if (pathname === "/api/country") {
      const country = getClientCountry(request);
      return jsonResponse({
        country,
        source: "cloudflare",
      });
    }

    // 2. Silent Visitor / Heartbeat / Click Tracking Endpoint
    if (pathname === "/api/track" && request.method === "POST") {
      const ua = request.headers.get("User-Agent") || "";
      if (BOT_UA_REGEX.test(ua)) {
        return jsonResponse({ ok: true, ignored: "bot" });
      }

      let body = null;
      try {
        body = await request.json();
      } catch (_) {
        return jsonResponse({ ok: false, error: "Invalid JSON" }, 400);
      }

      const type = body && typeof body.type === "string" ? body.type : "";
      if (type !== "visit" && type !== "ping" && type !== "click") {
        return jsonResponse({ ok: false, error: "Invalid type" }, 400);
      }

      const sessionId =
        body && typeof body.sessionId === "string"
          ? body.sessionId.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 48)
          : "";
      if (!sessionId) {
        return jsonResponse({ ok: false, error: "Missing sessionId" }, 400);
      }

      // Server-side Cloudflare IP country takes strict priority
      let country = getClientCountry(request);
      if (!country) {
        // Local dev fallback only when request.cf.country is unavailable
        const hintCountry =
          body && typeof body.countryHint === "string"
            ? body.countryHint.trim().toUpperCase().slice(0, 2)
            : "";
        if (/^[A-Z]{2}$/.test(hintCountry)) {
          country = hintCountry;
        } else {
          country = body && body.regionHint === "INTL" ? "US" : "LK";
        }
      }
      const region = country === "LK" ? "LK" : "INTL";

      const lang =
        body && ALLOWED_LANGS.has(String(body.lang || "").toLowerCase())
          ? String(body.lang).toLowerCase()
          : region === "LK"
            ? "ta"
            : "en";

      const offerId =
        body && ALLOWED_OFFERS.has(String(body.offerId || ""))
          ? String(body.offerId)
          : "";
      const itemId =
        body && ALLOWED_ITEMS.has(String(body.itemId || ""))
          ? String(body.itemId)
          : offerId;
      const targetOffer =
        body && ALLOWED_OFFERS.has(String(body.targetOffer || ""))
          ? String(body.targetOffer)
          : "";

      if (type === "click" && !offerId) {
        return jsonResponse({ ok: false, error: "Invalid offerId" }, 400);
      }

      try {
        await recordTrackEvent(env, {
          type,
          sessionId,
          region,
          country,
          lang,
          offerId,
          itemId,
          targetOffer,
        });
      } catch (err) {
        return jsonResponse({ ok: false, error: "Track write failed" }, 500);
      }

      return jsonResponse({ ok: true });
    }

    // 3. Viewers PIN Login
    if (pathname === "/api/viewers/auth" && request.method === "POST") {
      let body = null;
      try {
        body = await request.json();
      } catch (_) {
        return jsonResponse({ ok: false, error: "Invalid request" }, 400);
      }

      const pin = body && typeof body.pin === "string" ? body.pin.trim() : "";
      const expectedPin = getExpectedPin(env);

      if (!timingSafeEqual(pin, expectedPin)) {
        // Small delay slows down brute-force guesses
        await new Promise((r) => setTimeout(r, 400));
        return jsonResponse({ ok: false, error: "Invalid PIN" }, 401);
      }

      const token = await createAuthToken(env);
      return jsonResponse(
        { ok: true },
        200,
        { "Set-Cookie": buildCookieHeader(request, token, AUTH_TTL_SEC) }
      );
    }

    // 4. Viewers Logout
    if (pathname === "/api/viewers/logout" && request.method === "POST") {
      return jsonResponse(
        { ok: true },
        200,
        { "Set-Cookie": buildCookieHeader(request, "", 0) }
      );
    }

    // 5. Viewers Authenticated Stats API
    if (pathname === "/api/viewers/stats" && request.method === "GET") {
      if (!(await isAuthenticated(request, env))) {
        return jsonResponse({ ok: false, error: "Unauthorized" }, 401);
      }

      const rangeParam = (url.searchParams.get("range") || "today").toLowerCase();
      const range = ["today", "7d", "30d", "all"].includes(rangeParam) ? rangeParam : "today";

      try {
        const stats =
          env && env.DB
            ? await queryStatsFromD1(env.DB, range)
            : queryStatsFromMemory(range);
        return jsonResponse(stats);
      } catch (err) {
        return jsonResponse({ ok: false, error: "Failed to load stats" }, 500);
      }
    }

    // 6. Viewers Authenticated Reset API
    if (pathname === "/api/viewers/reset" && request.method === "POST") {
      if (!(await isAuthenticated(request, env))) {
        return jsonResponse({ ok: false, error: "Unauthorized" }, 401);
      }
      try {
        await resetAllStats(env);
        return jsonResponse({ ok: true });
      } catch (_) {
        return jsonResponse({ ok: false, error: "Reset failed" }, 500);
      }
    }

    // 7. Hidden /viewers Dashboard Page (served only by direct URL)
    if (pathname === "/viewers" || pathname === "/viewers/") {
      const assetUrl = new URL("/viewers.html", request.url);
      const assetRes = await env.ASSETS.fetch(new Request(assetUrl, request));
      const headers = new Headers(assetRes.headers);
      headers.set("X-Robots-Tag", "noindex, nofollow");
      headers.set("Cache-Control", "no-store");
      return new Response(assetRes.body, {
        status: assetRes.status,
        headers,
      });
    }

    // 8. Default: Static Assets from ./public
    return env.ASSETS.fetch(request);
  },
};
