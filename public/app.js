(function () {
  "use strict";

  const config = window.SITE_CONFIG;
  if (!config) return;

  const SUPPORTED_LANGS = ["en", "ta", "si"];

  const UI_TEXT = {
    en: {
      pageTitle: "Flexify Direct Offers — Contact on WhatsApp",
      intro: "View our posters below and tap the WhatsApp button to contact us directly.",
      waButton: "Click Here to Contact on WhatsApp",
      zoomHint: "Zoom poster",
      prevSlide: "Previous poster",
      nextSlide: "Next poster",
      privacyBtn: "Privacy Policy",
      footerCopy: "Direct WhatsApp Inquiry • All Rights Reserved.",
      privacyTitle: "Privacy Policy",
      privacyParagraphs: [
        "This website displays our available products and services and allows you to contact us directly via WhatsApp.",
        "We do not collect personal information on this page automatically. When you tap a WhatsApp button, you will be directed to WhatsApp to send us a message voluntarily.",
        "Your approximate country may be detected from your IP address solely to display the appropriate regional currency poster (LKR or USD).",
      ],
    },
    ta: {
      pageTitle: "Flexify நேரடி சலுகைகள் — WhatsApp தொடர்பு",
      intro: "கீழே உள்ள போஸ்டர்களைப் பார்த்து, உடனே WhatsApp பட்டனை கிளிக் செய்து எங்களைத் தொடர்பு கொள்ளவும்.",
      waButton: "WhatsApp-இல் தொடர்பு கொள்ள இங்கே கிளிக் செய்யவும்",
      zoomHint: "போஸ்டரை பெரிதாக்க",
      prevSlide: "முந்தைய போஸ்டர்",
      nextSlide: "அடுத்த போஸ்டர்",
      privacyBtn: "தனியுரிமைக் கொள்கை (Privacy Policy)",
      footerCopy: "நேரடி WhatsApp தொடர்பு • அனைத்து உரிமைகளும் பாதுகாக்கப்பட்டவை.",
      privacyTitle: "தனியுரிமைக் கொள்கை (Privacy Policy)",
      privacyParagraphs: [
        "இந்த இணையதளம் எங்கள் சேவைகள் மற்றும் பொருட்களின் விபரங்களைக் காட்டவும், WhatsApp மூலம் நேரடியாக எங்களைத் தொடர்பு கொள்ளவும் உருவாக்கப்பட்டுள்ளது.",
        "இந்தப் பக்கத்தில் உங்கள் தனிப்பட்ட தகவல்கள் எதுவும் தானாகச் சேகரிக்கப்படுவதில்லை. WhatsApp பட்டனை கிளிக் செய்யும்போது உங்கள் விருப்பத்தின் பேரில் WhatsApp வழியாக எங்களுக்கு மெசேஜ் அனுப்பலாம்.",
        "சரியான நாணயப் போஸ்டரை (LKR அல்லது USD) காட்டுவதற்கு மட்டும் உங்கள் IP முகவரியின் நாடு பயன்படுத்தப்படுகிறது.",
      ],
    },
    si: {
      pageTitle: "Flexify සෘජු දීමනා — WhatsApp සම්බන්ධතාවය",
      intro: "පහත පෝස්ටර් බලා, WhatsApp බොත්තම ක්ලික් කර සෘජුවම අප හා සම්බන්ධ වන්න.",
      waButton: "WhatsApp හරහා සම්බන්ධ වීමට මෙතන ක්ලික් කරන්න",
      zoomHint: "පෝස්ටරය විශාල කරන්න",
      prevSlide: "පෙර පෝස්ටරය",
      nextSlide: "ඊළඟ පෝස්ටරය",
      privacyBtn: "රහස්‍යතා ප්‍රතිපත්තිය (Privacy Policy)",
      footerCopy: "සෘජු WhatsApp සම්බන්ධතාවය • සියලුම හිමිකම් ඇවිරිණි.",
      privacyTitle: "රහස්‍යතා ප්‍රතිපත්තිය (Privacy Policy)",
      privacyParagraphs: [
        "මෙම වෙබ් අඩවිය අපගේ නිෂ්පාදන සහ සේවා පිළිබඳ විස්තර පෙන්වීමට සහ WhatsApp හරහා සෘජුවම අප හා සම්බන්ධ වීමට නිර්මාණය කර ඇත.",
        "මෙම පිටුවේදී ඔබගේ පුද්ගලික තොරතුරු ස්වයංක්‍රීයව රැස් නොකෙරේ. WhatsApp බොත්තම ක්ලික් කිරීමෙන් ඔබගේ කැමැත්තෙන් අප වෙත පණිවිඩයක් එවිය හැක.",
        "සුදුසු මුදල් ඒකකයේ පෝස්ටරය (LKR හෝ USD) පෙන්වීම සඳහා පමණක් ඔබේ IP ලිපිනයේ රට හඳුනාගනු ලැබේ.",
      ],
    },
  };

  const WHATSAPP_SVG =
    '<svg class="wa-icon" viewBox="0 0 32 32" aria-hidden="true">' +
    '<path d="M16.004 2.667C8.65 2.667 2.667 8.649 2.667 16c0 2.352.616 4.648 1.787 6.672L2.56 29.44l6.944-1.821A13.275 13.275 0 0 0 16.004 29.333c7.352 0 13.329-5.981 13.329-13.333S23.356 2.667 16.004 2.667zm0 24.427c-2.093 0-4.139-.561-5.92-1.621l-.424-.252-4.12 1.08 1.1-4.017-.277-.44a11.052 11.052 0 0 1-1.7-5.844c0-6.113 4.976-11.088 11.092-11.088 2.963 0 5.747 1.155 7.84 3.25a11.015 11.015 0 0 1 3.248 7.838c0 6.115-4.976 11.094-11.089 11.094zm6.085-8.308c-.333-.167-1.973-.973-2.279-1.085-.305-.111-.528-.167-.751.167-.222.333-.861 1.085-1.056 1.307-.195.222-.389.25-.722.084-.333-.167-1.408-.519-2.681-1.655-.991-.884-1.66-1.976-1.855-2.309-.194-.334-.021-.515.146-.681.15-.149.333-.389.5-.584.167-.194.222-.333.334-.556.111-.222.055-.417-.028-.584-.083-.167-.75-1.807-1.028-2.474-.271-.65-.546-.562-.75-.572l-.64-.011c-.222 0-.583.083-.889.417-.305.333-1.167 1.14-1.167 2.78s1.195 3.224 1.361 3.447c.167.222 2.351 3.59 5.696 5.034.796.344 1.417.549 1.901.703.799.254 1.526.218 2.101.132.641-.096 1.973-.807 2.251-1.586.278-.778.278-1.445.195-1.585-.083-.139-.306-.222-.639-.389z"/>' +
    "</svg>";

  const ZOOM_SVG =
    '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/><line x1="11" y1="8" x2="11" y2="14"/><line x1="8" y1="11" x2="14" y2="11"/>' +
    "</svg>";

  const CHEV_LEFT_SVG =
    '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="15 18 9 12 15 6"/></svg>';

  const CHEV_RIGHT_SVG =
    '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="9 18 15 12 9 6"/></svg>';

  // Parse URL params for FB Ads & testing:
  //   ?offer=ecommerce
  //   ?lang=ta | si | en
  //   ?currency=LKR | USD  (or ?country=LK | INTL)
  const params = new URLSearchParams(window.location.search);
  const targetOfferId = (params.get("offer") || "").trim().toLowerCase();
  const urlLang = (params.get("lang") || "").trim().toLowerCase();
  const urlCurrency = (params.get("currency") || "").trim().toUpperCase();
  const urlCountry = (params.get("country") || "").trim().toUpperCase();

  let userManuallyPickedLang = false;
  let activeSlideByOffer = {};
  let slideshowTimers = [];

  // Anonymous per-session ID for deduplicated visitor count & live active heartbeat
  function getSessionId() {
    try {
      let sid = sessionStorage.getItem("fx_sid");
      if (sid && sid.length >= 8) return sid;
      sid =
        (typeof crypto !== "undefined" && crypto.randomUUID
          ? crypto.randomUUID().replace(/-/g, "").slice(0, 20)
          : Date.now().toString(36) + Math.random().toString(36).slice(2, 12));
      sessionStorage.setItem("fx_sid", sid);
      return sid;
    } catch (_) {
      return Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
    }
  }

  const sessionId = getSessionId();
  let detectedCountryCode = "";

  function sendTrack(payload, useBeacon) {
    if (window.location.protocol !== "http:" && window.location.protocol !== "https:") return;

    const body = JSON.stringify({
      sessionId: sessionId,
      lang: currentLang,
      regionHint: currentRegion,
      countryHint: detectedCountryCode || (currentRegion === "LK" ? "LK" : "US"),
      targetOffer: targetOfferId || "",
      ...payload,
    });

    try {
      if (useBeacon && navigator.sendBeacon) {
        const blob = new Blob([body], { type: "application/json" });
        if (navigator.sendBeacon("/api/track", blob)) return;
      }
      fetch("/api/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: body,
        keepalive: true,
      }).catch(() => {});
    } catch (_) {}
  }

  function startAnalyticsTracking() {
    if (window.location.protocol !== "http:" && window.location.protocol !== "https:") return;

    sendTrack({ type: "visit" }, false);

    let pingCount = 0;
    const maxPings = 20; // Up to 10 minutes of active presence
    const pingTimer = setInterval(() => {
      if (document.visibilityState !== "visible") return;
      pingCount++;
      sendTrack({ type: "ping" }, false);
      if (pingCount >= maxPings) clearInterval(pingTimer);
    }, 30000);

    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible" && pingCount < maxPings) {
        sendTrack({ type: "ping" }, false);
      }
    });
  }

  function detectBrowserLang() {
    const langs =
      Array.isArray(navigator.languages) && navigator.languages.length
        ? navigator.languages
        : [navigator.language || navigator.userLanguage || "en"];

    for (let i = 0; i < langs.length; i++) {
      const code = String(langs[i] || "").toLowerCase();
      if (code.startsWith("ta")) return "ta";
      if (code.startsWith("si")) return "si";
      if (code.startsWith("en")) return "en";
    }
    return "en";
  }

  function getInitialRegion() {
    if (urlCurrency === "LKR" || urlCountry === "LK") return "LK";
    if (urlCurrency === "USD" || (urlCountry && urlCountry !== "LK")) return "INTL";

    try {
      const cached = sessionStorage.getItem("detected_region");
      if (cached === "LK" || cached === "INTL") return cached;
    } catch (_) {}

    try {
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
      if (tz === "Asia/Colombo") return "LK";
    } catch (_) {}

    return "INTL";
  }

  function resolveLanguageForRegion(region) {
    if (SUPPORTED_LANGS.includes(urlLang)) return urlLang;

    if (userManuallyPickedLang) return currentLang;
    try {
      const saved = localStorage.getItem("preferred_lang");
      if (SUPPORTED_LANGS.includes(saved)) return saved;
    } catch (_) {}

    // Foreigners automatically open in English
    if (region !== "LK") return "en";

    // Sri Lanka visitors automatically open in Tamil, Sinhala, or English based on device language
    return detectBrowserLang();
  }

  let currentRegion = getInitialRegion();
  let currentLang = resolveLanguageForRegion(currentRegion);

  async function fetchJsonWithTimeout(url, timeoutMs) {
    const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
    const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;
    try {
      const res = await fetch(url, {
        signal: controller ? controller.signal : undefined,
        cache: "no-store",
      });
      if (!res.ok) return null;
      return await res.json();
    } catch (_) {
      return null;
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  async function detectCountryByIP() {
    if (urlCurrency === "LKR" || urlCurrency === "USD" || urlCountry) return;

    try {
      const cached = sessionStorage.getItem("detected_region");
      if (cached === "LK" || cached === "INTL") return;
    } catch (_) {}

    let countryCode = "";

    if (window.location.protocol === "http:" || window.location.protocol === "https:") {
      const cfData = await fetchJsonWithTimeout("/api/country", 1800);
      if (cfData && cfData.country) {
        countryCode = String(cfData.country).toUpperCase();
      }
    }

    if (!countryCode) {
      const data1 = await fetchJsonWithTimeout("https://api.country.is/", 2500);
      if (data1 && data1.country) {
        countryCode = String(data1.country).toUpperCase();
      }
    }

    if (!countryCode) {
      const data2 = await fetchJsonWithTimeout("https://get.geojs.io/v1/ip/country.json", 2500);
      if (data2 && data2.country) {
        countryCode = String(data2.country).toUpperCase();
      }
    }

    if (!countryCode) return;

    detectedCountryCode = countryCode;
    const detectedRegion = countryCode === "LK" ? "LK" : "INTL";
    try {
      sessionStorage.setItem("detected_region", detectedRegion);
    } catch (_) {}

    const nextLang = resolveLanguageForRegion(detectedRegion);
    if (detectedRegion !== currentRegion || nextLang !== currentLang) {
      currentRegion = detectedRegion;
      currentLang = nextLang;
      render();
    }
  }

  function initMetaPixel() {
    const pixelId = (config.metaPixelId || "").trim();
    if (!pixelId) return;

    !(function (f, b, e, v, n, t, s) {
      if (f.fbq) return;
      n = f.fbq = function () {
        n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
      };
      if (!f._fbq) f._fbq = n;
      n.push = n;
      n.loaded = true;
      n.version = "2.0";
      n.queue = [];
      t = b.createElement(e);
      t.async = true;
      t.src = v;
      s = b.getElementsByTagName(e)[0];
      s.parentNode.insertBefore(t, s);
    })(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js");

    window.fbq("init", pixelId);
    window.fbq("track", "PageView");
  }

  function trackWhatsAppClick(offer, slide) {
    const itemId = (slide && slide.itemId) || offer.id;
    sendTrack({ type: "click", offerId: offer.id, itemId: itemId }, true);

    if (typeof window.fbq === "function") {
      window.fbq("track", "Contact", {
        content_name: (slide && slide.label && slide.label.en) || offer.title.en,
        content_ids: [offer.id],
        language: currentLang,
        region: currentRegion,
      });
    }
  }

  // Normalize any poster config (string, array, or { LK, INTL }) into an array of slide objects
  function normalizeSlides(entry, lang) {
    if (!entry) return [];
    if (typeof entry === "string") return [{ src: entry }];
    if (Array.isArray(entry)) {
      return entry
        .map((item) => (typeof item === "string" ? { src: item } : item))
        .filter((item) => item && item.src);
    }
    if (typeof entry === "object") {
      if (entry.src) return [entry];
      const byLang = entry[lang] || entry.en;
      if (byLang) return normalizeSlides(byLang, lang);
    }
    return [];
  }

  function getSlidesForOffer(offer, region, lang) {
    const p = offer.poster;
    if (!p) return [];
    if (typeof p === "string" || Array.isArray(p)) {
      return normalizeSlides(p, lang);
    }
    if (typeof p === "object") {
      if (Object.prototype.hasOwnProperty.call(p, region)) {
        return normalizeSlides(p[region], lang);
      }
      if (p.LK || p.INTL) {
        return normalizeSlides(p[region], lang);
      }
      return normalizeSlides(p, lang);
    }
    return [];
  }

  function getWhatsAppMessage(offer, slide, region, lang) {
    if (slide && slide.whatsappMessage) {
      if (typeof slide.whatsappMessage === "string") return slide.whatsappMessage;
      return slide.whatsappMessage[lang] || slide.whatsappMessage.en || "";
    }
    const msg = offer.whatsappMessage;
    if (!msg) return "";
    if (typeof msg === "string") return msg;
    if (msg[region] && typeof msg[region] === "object") {
      return msg[region][lang] || msg[region].en || "";
    }
    return msg[lang] || msg.en || "";
  }

  function getWhatsAppUrl(offer, slide, region, lang) {
    const phone = String(config.whatsappNumber || "").replace(/\D/g, "");
    const message = getWhatsAppMessage(offer, slide, region, lang);
    return "https://wa.me/" + phone + "?text=" + encodeURIComponent(message);
  }

  function getOrderedOffers() {
    const list = Array.isArray(config.offers) ? config.offers.slice() : [];
    const visible = list.filter((item) => {
      if (Array.isArray(item.onlyRegions) && item.onlyRegions.length > 0) {
        if (!item.onlyRegions.includes(currentRegion)) return false;
      }
      return getSlidesForOffer(item, currentRegion, currentLang).length > 0;
    });

    if (!targetOfferId) return visible;

    const matchIndex = visible.findIndex((item) => item.id.toLowerCase() === targetOfferId);
    if (matchIndex > 0) {
      const [matched] = visible.splice(matchIndex, 1);
      visible.unshift(matched);
    }
    return visible;
  }

  function clearSlideshowTimers() {
    slideshowTimers.forEach((id) => clearInterval(id));
    slideshowTimers = [];
  }

  // DOM References
  const brandNameEl = document.getElementById("brand-name");
  const introTextEl = document.getElementById("intro-text");
  const quickNavEl = document.getElementById("quick-nav");
  const offersListEl = document.getElementById("offers-list");
  const footerCopyEl = document.getElementById("footer-copy");
  const openPrivacyBtn = document.getElementById("open-privacy");
  const privacyModal = document.getElementById("privacy-modal");
  const closePrivacyBtn = document.getElementById("close-privacy");
  const privacyTitleEl = document.getElementById("privacy-title");
  const privacyBodyEl = document.getElementById("privacy-body");

  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightbox-img");
  const lightboxWaBtn = document.getElementById("lightbox-wa-btn");
  const lightboxClose = document.getElementById("lightbox-close");
  let activeLightboxState = null;

  function render() {
    clearSlideshowTimers();

    const t = UI_TEXT[currentLang] || UI_TEXT.en;
    const offers = getOrderedOffers();

    document.documentElement.lang = currentLang;
    document.title = t.pageTitle;
    brandNameEl.textContent = config.brand[currentLang] || config.brand.en;
    introTextEl.textContent = t.intro;
    footerCopyEl.textContent =
      "© " +
      new Date().getFullYear() +
      " " +
      (config.brand[currentLang] || config.brand.en) +
      " — " +
      t.footerCopy;
    openPrivacyBtn.textContent = t.privacyBtn;

    document.querySelectorAll(".lang-btn").forEach((btn) => {
      const isActive = btn.dataset.lang === currentLang;
      btn.classList.toggle("active", isActive);
      btn.setAttribute("aria-pressed", String(isActive));
    });

    // Quick jump pills
    quickNavEl.innerHTML = "";
    offers.forEach((offer, idx) => {
      const pill = document.createElement("a");
      pill.className = "quick-pill";
      pill.href = "#offer-" + offer.id;

      const num = document.createElement("span");
      num.className = "quick-pill-num";
      num.textContent = String(idx + 1);

      const label = document.createElement("span");
      label.textContent = offer.pill[currentLang] || offer.pill.en;

      pill.appendChild(num);
      pill.appendChild(label);
      quickNavEl.appendChild(pill);
    });

    // Offer cards
    offersListEl.innerHTML = "";
    offers.forEach((offer, cardIndex) => {
      const slides = getSlidesForOffer(offer, currentRegion, currentLang);
      const isSlideshow = slides.length > 1;
      let slideIdx = activeSlideByOffer[offer.id] || 0;
      if (slideIdx >= slides.length) slideIdx = 0;
      activeSlideByOffer[offer.id] = slideIdx;

      const card = document.createElement("article");
      card.className = "offer-card";
      card.id = "offer-" + offer.id;

      if (targetOfferId && offer.id.toLowerCase() === targetOfferId) {
        card.classList.add("is-highlighted");
      }

      const titleText = offer.title[currentLang] || offer.title.en;
      const badgeText = offer.badge[currentLang] || offer.badge.en;

      // Slim Top Strip: Left-corner badge + compact zoom button on right
      const topBar = document.createElement("div");
      topBar.className = "offer-badge-bar";

      const badgeEl = document.createElement("span");
      badgeEl.className = "offer-badge";
      badgeEl.textContent = badgeText;

      const rightTools = document.createElement("div");
      rightTools.className = "offer-bar-tools";

      let slideCounterEl = null;
      if (isSlideshow) {
        slideCounterEl = document.createElement("span");
        slideCounterEl.className = "slide-counter";
        slideCounterEl.textContent = slideIdx + 1 + " / " + slides.length;
        rightTools.appendChild(slideCounterEl);
      }

      const zoomBtn = document.createElement("button");
      zoomBtn.type = "button";
      zoomBtn.className = "poster-zoom-btn";
      zoomBtn.setAttribute("aria-label", t.zoomHint);
      zoomBtn.title = t.zoomHint;
      zoomBtn.innerHTML = ZOOM_SVG;
      zoomBtn.addEventListener("click", () => openLightbox(offer, slides, activeSlideByOffer[offer.id] || 0));
      rightTools.appendChild(zoomBtn);

      topBar.appendChild(badgeEl);
      topBar.appendChild(rightTools);

      // Poster Area (Single Poster or Smooth Swipeable Slideshow)
      const posterWrap = document.createElement("div");
      posterWrap.className = isSlideshow ? "poster-wrap is-slideshow" : "poster-wrap";

      // Immediate WhatsApp CTA button (updates dynamically per active slide)
      const cta = document.createElement("div");
      cta.className = "offer-cta";

      const waLink = document.createElement("a");
      waLink.className = "wa-btn";
      waLink.href = getWhatsAppUrl(offer, slides[slideIdx], currentRegion, currentLang);
      waLink.target = "_blank";
      waLink.rel = "noopener noreferrer";
      waLink.innerHTML = WHATSAPP_SVG + "<span>" + escapeHtml(t.waButton) + "</span>";
      waLink.addEventListener("click", () => {
        const cur = slides[activeSlideByOffer[offer.id] || 0];
        trackWhatsAppClick(offer, cur);
      });
      cta.appendChild(waLink);

      if (!isSlideshow) {
        posterWrap.setAttribute("role", "button");
        posterWrap.setAttribute("tabindex", "0");
        posterWrap.setAttribute("aria-label", titleText + " — " + t.zoomHint);

        const img = document.createElement("img");
        img.className = "poster-img";
        img.src = slides[0].src;
        img.alt = titleText;
        img.decoding = "async";
        img.loading = cardIndex === 0 ? "eager" : "lazy";
        posterWrap.appendChild(img);

        posterWrap.addEventListener("click", () => openLightbox(offer, slides, 0));
        posterWrap.addEventListener("keydown", (e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            openLightbox(offer, slides, 0);
          }
        });

        card.appendChild(topBar);
        card.appendChild(posterWrap);
        card.appendChild(cta);
      } else {
        // Multi-slide smooth carousel
        const track = document.createElement("div");
        track.className = "slides-track";

        const slideImages = [];
        slides.forEach((slide, idx) => {
          const slideEl = document.createElement("div");
          slideEl.className = "slide-item";

          const img = document.createElement("img");
          img.className = "poster-img";
          img.src = slide.src;
          img.alt = (slide.label && (slide.label[currentLang] || slide.label.en)) || titleText;
          img.decoding = "async";
          img.loading = cardIndex === 0 && idx === 0 ? "eager" : "lazy";
          img.draggable = false;
          slideImages.push(img);

          slideEl.appendChild(img);
          slideEl.addEventListener("click", () => openLightbox(offer, slides, idx));
          track.appendChild(slideEl);
        });

        const prevBtn = document.createElement("button");
        prevBtn.type = "button";
        prevBtn.className = "slide-arrow slide-arrow-prev";
        prevBtn.setAttribute("aria-label", t.prevSlide);
        prevBtn.innerHTML = CHEV_LEFT_SVG;

        const nextBtn = document.createElement("button");
        nextBtn.type = "button";
        nextBtn.className = "slide-arrow slide-arrow-next";
        nextBtn.setAttribute("aria-label", t.nextSlide);
        nextBtn.innerHTML = CHEV_RIGHT_SVG;

        posterWrap.appendChild(track);
        posterWrap.appendChild(prevBtn);
        posterWrap.appendChild(nextBtn);

        // Clean slide tabs directly beneath the poster (zero overlap on poster!)
        const slideBar = document.createElement("div");
        slideBar.className = "slide-tabs";
        slideBar.setAttribute("role", "tablist");

        const tabButtons = slides.map((slide, idx) => {
          const tab = document.createElement("button");
          tab.type = "button";
          tab.className = "slide-tab";
          tab.setAttribute("role", "tab");
          const labelText =
            (slide.label && (slide.label[currentLang] || slide.label.en)) ||
            "Poster " + (idx + 1);
          tab.innerHTML =
            '<span class="slide-tab-dot" aria-hidden="true"></span><span>' +
            escapeHtml(labelText) +
            "</span>";
          slideBar.appendChild(tab);
          return tab;
        });

        let pausedUntil = 0;

        function syncSlideshowHeight(idx) {
          const activeImg = slideImages[idx];
          if (!activeImg) return;
          const h = activeImg.getBoundingClientRect().height;
          if (h > 40) {
            posterWrap.style.height = Math.round(h) + "px";
          }
        }

        slideImages.forEach((img, idx) => {
          img.addEventListener("load", () => {
            if ((activeSlideByOffer[offer.id] || 0) === idx) {
              syncSlideshowHeight(idx);
            }
          });
        });

        posterWrap.dataset.offerId = offer.id;
        posterWrap._syncHeight = () => syncSlideshowHeight(activeSlideByOffer[offer.id] || 0);

        function goToSlide(nextIdx, userTriggered) {
          const total = slides.length;
          const wrapped = ((nextIdx % total) + total) % total;
          activeSlideByOffer[offer.id] = wrapped;

          track.style.transform = "translate3d(-" + wrapped * 100 + "%, 0, 0)";
          syncSlideshowHeight(wrapped);
          if (slideCounterEl) {
            slideCounterEl.textContent = wrapped + 1 + " / " + total;
          }
          tabButtons.forEach((btn, i) => {
            const active = i === wrapped;
            btn.classList.toggle("active", active);
            btn.setAttribute("aria-selected", String(active));
          });
          waLink.href = getWhatsAppUrl(offer, slides[wrapped], currentRegion, currentLang);

          if (userTriggered) {
            pausedUntil = Date.now() + 9000;
          }
        }

        prevBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          goToSlide((activeSlideByOffer[offer.id] || 0) - 1, true);
        });
        nextBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          goToSlide((activeSlideByOffer[offer.id] || 0) + 1, true);
        });
        tabButtons.forEach((tab, idx) => {
          tab.addEventListener("click", () => goToSlide(idx, true));
        });

        // Mobile touch swipe support
        let touchStartX = 0;
        let touchStartY = 0;
        posterWrap.addEventListener(
          "touchstart",
          (e) => {
            if (!e.touches || !e.touches.length) return;
            touchStartX = e.touches[0].clientX;
            touchStartY = e.touches[0].clientY;
          },
          { passive: true }
        );
        posterWrap.addEventListener(
          "touchend",
          (e) => {
            if (!e.changedTouches || !e.changedTouches.length) return;
            const dx = e.changedTouches[0].clientX - touchStartX;
            const dy = e.changedTouches[0].clientY - touchStartY;
            if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
              if (dx < 0) goToSlide((activeSlideByOffer[offer.id] || 0) + 1, true);
              else goToSlide((activeSlideByOffer[offer.id] || 0) - 1, true);
            }
          },
          { passive: true }
        );

        // Pause autoplay while mouse hovers over slideshow
        let isHovered = false;
        posterWrap.addEventListener("mouseenter", () => {
          isHovered = true;
        });
        posterWrap.addEventListener("mouseleave", () => {
          isHovered = false;
        });

        goToSlide(slideIdx, false);

        const intervalMs = Number(config.slideshowIntervalMs) || 4500;
        const timerId = setInterval(() => {
          if (isHovered || Date.now() < pausedUntil || lightbox.classList.contains("open")) return;
          goToSlide((activeSlideByOffer[offer.id] || 0) + 1, false);
        }, intervalMs);
        slideshowTimers.push(timerId);

        card.appendChild(topBar);
        card.appendChild(posterWrap);
        card.appendChild(slideBar);
        card.appendChild(cta);
      }

      offersListEl.appendChild(card);
    });

    // Privacy modal text
    privacyTitleEl.textContent = t.privacyTitle;
    privacyBodyEl.innerHTML = t.privacyParagraphs
      .map((para) => "<p>" + escapeHtml(para) + "</p>")
      .join("");

    if (activeLightboxState && lightbox.classList.contains("open")) {
      const refreshedSlides = getSlidesForOffer(activeLightboxState.offer, currentRegion, currentLang);
      if (refreshedSlides.length > 0) {
        activeLightboxState.slides = refreshedSlides;
        activeLightboxState.index = Math.min(activeLightboxState.index, refreshedSlides.length - 1);
        updateLightbox();
      } else {
        closeLightbox();
      }
    }
  }

  function updateLightbox() {
    if (!activeLightboxState) return;
    const { offer, slides, index } = activeLightboxState;
    const slide = slides[index] || slides[0];
    const t = UI_TEXT[currentLang] || UI_TEXT.en;

    lightboxImg.src = slide.src;
    lightboxImg.alt =
      (slide.label && (slide.label[currentLang] || slide.label.en)) ||
      offer.title[currentLang] ||
      offer.title.en;
    lightboxWaBtn.href = getWhatsAppUrl(offer, slide, currentRegion, currentLang);
    lightboxWaBtn.innerHTML = WHATSAPP_SVG + "<span>" + escapeHtml(t.waButton) + "</span>";
  }

  function openLightbox(offer, slides, index) {
    activeLightboxState = { offer, slides, index: index || 0 };
    updateLightbox();
    lightbox.classList.add("open");
    lightbox.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  function closeLightbox() {
    lightbox.classList.remove("open");
    lightbox.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    activeLightboxState = null;
  }

  function openPrivacy() {
    privacyModal.classList.add("open");
    privacyModal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  function closePrivacy() {
    privacyModal.classList.remove("open");
    privacyModal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  // Language switcher click events
  document.querySelectorAll(".lang-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const lang = btn.dataset.lang;
      if (!SUPPORTED_LANGS.includes(lang) || lang === currentLang) return;
      userManuallyPickedLang = true;
      currentLang = lang;
      try {
        localStorage.setItem("preferred_lang", lang);
      } catch (_) {}
      render();
    });
  });

  // Lightbox events
  lightboxClose.addEventListener("click", closeLightbox);
  lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox) closeLightbox();
  });
  lightboxWaBtn.addEventListener("click", () => {
    if (activeLightboxState) {
      const { offer, slides, index } = activeLightboxState;
      trackWhatsAppClick(offer, slides[index]);
    }
  });

  // Privacy modal events
  openPrivacyBtn.addEventListener("click", openPrivacy);
  closePrivacyBtn.addEventListener("click", closePrivacy);
  privacyModal.addEventListener("click", (e) => {
    if (e.target === privacyModal) closePrivacy();
  });

  // Keyboard navigation
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (lightbox.classList.contains("open")) closeLightbox();
      if (privacyModal.classList.contains("open")) closePrivacy();
    } else if (lightbox.classList.contains("open") && activeLightboxState && activeLightboxState.slides.length > 1) {
      const total = activeLightboxState.slides.length;
      if (e.key === "ArrowRight") {
        activeLightboxState.index = (activeLightboxState.index + 1) % total;
        updateLightbox();
      } else if (e.key === "ArrowLeft") {
        activeLightboxState.index = (activeLightboxState.index - 1 + total) % total;
        updateLightbox();
      }
    }
  });

  window.addEventListener("resize", () => {
    document.querySelectorAll(".poster-wrap.is-slideshow").forEach((el) => {
      if (typeof el._syncHeight === "function") el._syncHeight();
    });
  });

  initMetaPixel();
  render();
  detectCountryByIP().finally(() => {
    startAnalyticsTracking();
  });
})();
