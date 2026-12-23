(function () {
  "use strict";

  const pinScreen = document.getElementById("pin-screen");
  const pinCard = document.getElementById("pin-card");
  const pinDots = Array.from(document.querySelectorAll("#pin-dots .pin-dot"));
  const pinError = document.getElementById("pin-error");
  const dashboard = document.getElementById("dashboard");

  const storageNotice = document.getElementById("storage-notice");
  const lastUpdatedEl = document.getElementById("last-updated");
  const refreshBtn = document.getElementById("refresh-btn");
  const logoutBtn = document.getElementById("logout-btn");
  const resetBtn = document.getElementById("reset-btn");

  const cardsBreakdownEl = document.getElementById("cards-breakdown");
  const dailyChartEl = document.getElementById("daily-chart");
  const countriesListEl = document.getElementById("countries-list");
  const languagesListEl = document.getElementById("languages-list");
  const recentClicksEl = document.getElementById("recent-clicks");

  let pinBuffer = "";
  let pinBusy = false;
  let currentRange = "today";
  let refreshTimer = null;

  const ITEM_LABELS = {
    ecommerce: "Flexify E-Commerce",
    "air-freshener": "Wholesale Air Freshener",
    attar: "Hirah Attar Wholesale",
    erp: "Smart ERP System",
  };

  const LANG_LABELS = {
    ta: "தமிழ் (Tamil)",
    en: "English",
    si: "සිංහල (Sinhala)",
  };

  const regionNames =
    typeof Intl !== "undefined" && Intl.DisplayNames
      ? new Intl.DisplayNames(["en"], { type: "region" })
      : null;

  function countryToFlag(code) {
    if (!code || code.length !== 2) return "🌍";
    const upper = code.toUpperCase();
    return String.fromCodePoint(
      127397 + upper.charCodeAt(0),
      127397 + upper.charCodeAt(1)
    );
  }

  function countryLabel(code) {
    if (!code) return "Unknown";
    try {
      const name = regionNames ? regionNames.of(code.toUpperCase()) : "";
      return name ? name + " (" + code.toUpperCase() + ")" : code.toUpperCase();
    } catch (_) {
      return code.toUpperCase();
    }
  }

  function formatSLTime(ms) {
    try {
      return new Intl.DateTimeFormat("en-GB", {
        timeZone: "Asia/Colombo",
        day: "2-digit",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: true,
      }).format(new Date(ms));
    } catch (_) {
      return new Date(ms).toLocaleTimeString();
    }
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  // ---------- PIN Screen Logic ----------
  function renderPinDots() {
    pinDots.forEach((dot, idx) => {
      dot.classList.toggle("filled", idx < pinBuffer.length);
    });
  }

  function showLockScreen() {
    if (refreshTimer) {
      clearInterval(refreshTimer);
      refreshTimer = null;
    }
    dashboard.classList.add("hidden");
    pinScreen.classList.remove("hidden");
    pinBuffer = "";
    pinError.textContent = "";
    renderPinDots();
  }

  function showDashboard() {
    pinScreen.classList.add("hidden");
    dashboard.classList.remove("hidden");
    if (!refreshTimer) {
      refreshTimer = setInterval(() => {
        if (document.visibilityState === "visible") loadStats();
      }, 10000);
    }
  }

  async function submitPin(pin) {
    pinBusy = true;
    pinError.textContent = "Verifying...";
    try {
      const res = await fetch("/api/viewers/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pin }),
      });

      if (res.ok) {
        pinBuffer = "";
        pinError.textContent = "";
        renderPinDots();
        showDashboard();
        await loadStats();
      } else {
        pinBuffer = "";
        renderPinDots();
        pinError.textContent = "Incorrect PIN. Try again.";
        pinCard.classList.remove("shake");
        void pinCard.offsetWidth;
        pinCard.classList.add("shake");
      }
    } catch (_) {
      pinBuffer = "";
      renderPinDots();
      pinError.textContent = "Connection error. Please try again.";
    } finally {
      pinBusy = false;
    }
  }

  function handleKeyInput(key) {
    if (pinBusy || !dashboard.classList.contains("hidden")) return;

    if (key === "clear") {
      pinBuffer = "";
      pinError.textContent = "";
      renderPinDots();
      return;
    }
    if (key === "back") {
      pinBuffer = pinBuffer.slice(0, -1);
      pinError.textContent = "";
      renderPinDots();
      return;
    }
    if (/^\d$/.test(key) && pinBuffer.length < 4) {
      pinBuffer += key;
      pinError.textContent = "";
      renderPinDots();
      if (pinBuffer.length === 4) {
        submitPin(pinBuffer);
      }
    }
  }

  document.querySelectorAll(".key-btn").forEach((btn) => {
    btn.addEventListener("click", () => handleKeyInput(btn.dataset.key));
  });

  document.addEventListener("keydown", (e) => {
    if (!dashboard.classList.contains("hidden")) return;
    if (/^\d$/.test(e.key)) handleKeyInput(e.key);
    else if (e.key === "Backspace") handleKeyInput("back");
    else if (e.key === "Escape") handleKeyInput("clear");
  });

  // ---------- Dashboard Data Rendering ----------
  function setText(id, val) {
    const el = document.getElementById(id);
    if (el) el.textContent = String(val);
  }

  function renderStats(data) {
    storageNotice.classList.toggle("hidden", data.storage === "d1");

    const modeBadge = data.storage === "d1" ? "Cloudflare D1" : "Memory";
    lastUpdatedEl.textContent =
      "Updated " + formatSLTime(data.generatedAt) + " • " + modeBadge;

    // KPI Cards
    setText("kpi-active-total", data.active.total);
    setText("kpi-active-lk", data.active.lk);
    setText("kpi-active-intl", data.active.intl);

    setText("kpi-visitors-total", data.visitors.total);
    setText("kpi-visitors-lk", data.visitors.lk);
    setText("kpi-visitors-intl", data.visitors.intl);

    setText("kpi-clicks-total", data.clicks.total);
    setText("kpi-clicks-lk", data.clicks.lk);
    setText("kpi-clicks-intl", data.clicks.intl);

    setText("kpi-ctr-total", data.conversionRate.total + "%");
    setText("kpi-ctr-lk", data.conversionRate.lk + "%");
    setText("kpi-ctr-intl", data.conversionRate.intl + "%");

    // 3 Product Cards Breakdown
    cardsBreakdownEl.innerHTML = data.cards
      .map((card, index) => {
        const lkPct = card.total ? Math.round((card.lk / card.total) * 100) : 0;
        const intlPct = card.total ? 100 - lkPct : 0;

        const subHtml =
          card.items && card.items.length
            ? '<div class="prod-subitems">' +
              card.items
                .map(
                  (sub) =>
                    '<div class="subitem-row">' +
                    '<span class="subitem-name">' +
                    escapeHtml(sub.name) +
                    "</span>" +
                    '<span class="subitem-counts">' +
                    '<span class="split-pill split-lk">LK ' +
                    sub.lk +
                    "</span>" +
                    '<span class="split-pill split-intl">INTL ' +
                    sub.intl +
                    "</span>" +
                    "</span>" +
                    "</div>"
                )
                .join("") +
              "</div>"
            : "";

        return (
          '<div class="prod-card">' +
          '<div class="prod-top">' +
          '<div class="prod-name">#' +
          (index + 1) +
          " " +
          escapeHtml(card.name) +
          "</div>" +
          '<div class="prod-total">' +
          card.total +
          "</div>" +
          "</div>" +
          '<div class="ratio-bar">' +
          '<div class="ratio-lk" style="width:' +
          lkPct +
          '%"></div>' +
          '<div class="ratio-intl" style="width:' +
          intlPct +
          '%"></div>' +
          "</div>" +
          '<div class="kpi-split">' +
          '<span class="split-pill split-lk">Local: <strong>' +
          card.lk +
          "</strong></span>" +
          '<span class="split-pill split-intl">International: <strong>' +
          card.intl +
          "</strong></span>" +
          "</div>" +
          subHtml +
          "</div>"
        );
      })
      .join("");

    // 7-Day Bar Chart
    const maxDayVal = Math.max(
      1,
      ...data.daily.map((d) => Math.max(d.lkVisitors, d.intlVisitors))
    );
    dailyChartEl.innerHTML = data.daily
      .map((d) => {
        const lkH = Math.max(4, Math.round((d.lkVisitors / maxDayVal) * 100));
        const intlH = Math.max(4, Math.round((d.intlVisitors / maxDayVal) * 100));
        const total = d.lkVisitors + d.intlVisitors;
        const shortDate = d.day.slice(5); // MM-DD
        return (
          '<div class="day-col" title="' +
          escapeHtml(d.day + ": Local " + d.lkVisitors + ", Intl " + d.intlVisitors) +
          '">' +
          '<span class="day-count">' +
          total +
          "</span>" +
          '<div class="day-bars">' +
          '<div class="bar bar-lk" style="height:' +
          (d.lkVisitors ? lkH : 3) +
          '%"></div>' +
          '<div class="bar bar-intl" style="height:' +
          (d.intlVisitors ? intlH : 3) +
          '%"></div>' +
          "</div>" +
          '<span class="day-label">' +
          escapeHtml(shortDate) +
          "</span>" +
          "</div>"
        );
      })
      .join("");

    // Top Countries
    if (!data.topCountries || data.topCountries.length === 0) {
      countriesListEl.innerHTML = '<div class="empty-state">No visitor data yet for this period.</div>';
    } else {
      countriesListEl.innerHTML = data.topCountries
        .map((c) => {
          const regionTag =
            c.region === "LK"
              ? '<span class="tag tag-lk">Local</span>'
              : '<span class="tag tag-intl">Intl</span>';
          return (
            '<div class="list-row">' +
            '<div class="list-left">' +
            "<span>" +
            countryToFlag(c.country) +
            "</span>" +
            '<span class="list-name">' +
            escapeHtml(countryLabel(c.country)) +
            "</span>" +
            regionTag +
            "</div>" +
            '<div class="list-right">' +
            "<span>Visitors: <strong>" +
            c.visitors +
            "</strong></span>" +
            "<span>Clicks: <strong>" +
            c.clicks +
            "</strong></span>" +
            "</div>" +
            "</div>"
          );
        })
        .join("");
    }

    // Languages
    languagesListEl.innerHTML = data.languages
      .map(
        (l) =>
          '<div class="list-row">' +
          '<div class="list-left"><span class="list-name">' +
          escapeHtml(LANG_LABELS[l.lang] || l.lang) +
          "</span></div>" +
          '<div class="list-right">' +
          "<span>Visitors: <strong>" +
          l.visitors +
          "</strong></span>" +
          "<span>Clicks: <strong>" +
          l.clicks +
          "</strong></span>" +
          "<span>CTR: <strong>" +
          l.rate +
          "%</strong></span>" +
          "</div>" +
          "</div>"
      )
      .join("");

    // Recent WhatsApp Clicks Feed
    if (!data.recentClicks || data.recentClicks.length === 0) {
      recentClicksEl.innerHTML =
        '<div class="empty-state">No WhatsApp clicks recorded yet for this period.</div>';
    } else {
      recentClicksEl.innerHTML = data.recentClicks
        .map((c) => {
          const name = ITEM_LABELS[c.itemId] || ITEM_LABELS[c.offerId] || c.offerId;
          const regionTag =
            c.region === "LK"
              ? '<span class="tag tag-lk">LK • Local</span>'
              : '<span class="tag tag-intl">' + escapeHtml(c.country) + " • Intl</span>";
          return (
            '<div class="recent-row">' +
            '<div class="recent-main">' +
            "<span>" +
            countryToFlag(c.country) +
            "</span>" +
            '<span class="recent-prod">' +
            escapeHtml(name) +
            "</span>" +
            regionTag +
            '<span class="tag tag-lang">' +
            escapeHtml(c.lang.toUpperCase()) +
            "</span>" +
            "</div>" +
            '<span class="recent-time">' +
            escapeHtml(formatSLTime(c.createdAt)) +
            "</span>" +
            "</div>"
          );
        })
        .join("");
    }
  }

  async function loadStats() {
    try {
      const res = await fetch("/api/viewers/stats?range=" + encodeURIComponent(currentRange), {
        cache: "no-store",
      });
      if (res.status === 401) {
        showLockScreen();
        return false;
      }
      if (!res.ok) return false;
      const data = await res.json();
      showDashboard();
      renderStats(data);
      return true;
    } catch (_) {
      return false;
    }
  }

  // Range Switcher
  document.querySelectorAll(".range-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      currentRange = btn.dataset.range;
      document.querySelectorAll(".range-btn").forEach((b) => {
        b.classList.toggle("active", b === btn);
      });
      loadStats();
    });
  });

  refreshBtn.addEventListener("click", () => loadStats());

  logoutBtn.addEventListener("click", async () => {
    try {
      await fetch("/api/viewers/logout", { method: "POST" });
    } catch (_) {}
    showLockScreen();
  });

  resetBtn.addEventListener("click", async () => {
    if (!window.confirm("Are you sure you want to clear ALL visitor and click stats?")) return;
    try {
      const res = await fetch("/api/viewers/reset", { method: "POST" });
      if (res.ok) loadStats();
    } catch (_) {}
  });

  // Auto-check if already authenticated via valid HttpOnly cookie
  loadStats();
})();
