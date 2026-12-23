/**
 * ============================================================
 *  SITE CONFIGURATION
 * ============================================================
 *  WhatsApp Number: 070 148 5736 (hardcoded as 94701485736)
 *
 *  Poster Formats Supported per Offer:
 *  1) Single poster worldwide:
 *       poster: "posters/erp.jpg"
 *  2) Country-based single posters (Sri Lanka IP = LK, Foreign = INTL):
 *       poster: { LK: "posters/ecommerce-lkr.jpg", INTL: "posters/ecommerce-usd.jpg" }
 *  3) Slideshow (array of slides — per country or worldwide):
 *       poster: {
 *         LK: [
 *           { src: "posters/air-freshener-lkr.jpg", label: { en: "Air Freshener", ta: "ஏர் ஃப்ரெஷ்னர்", si: "එයාර් ෆ්‍රෙෂ්නර්" } },
 *           { src: "posters/attar-lkr.jpg", label: { en: "Hirah Attar", ta: "ஹிரா அத்தார்", si: "හිරා අත්තර්" } }
 *         ],
 *         INTL: [] // Empty hides this card for foreign IPs until foreign poster(s) are added
 *       }
 */

window.SITE_CONFIG = {
  // Hardcoded WhatsApp number (0701485736 -> 94701485736)
  whatsappNumber: "94701485736",

  // Optional: Paste your Meta Pixel ID here (e.g. "123456789012345") or leave ""
  metaPixelId: "",

  // Slideshow auto-play interval in milliseconds (4.5 seconds)
  slideshowIntervalMs: 4500,

  // Business / Page display name (shown in header & footer)
  brand: {
    en: "Flexify Direct Offers",
    ta: "Flexify நேரடி சலுகைகள்",
    si: "Flexify සෘජු දීමනා",
  },

  // Offers shown on the home page (in display order)
  offers: [
    {
      id: "ecommerce",
      poster: {
        LK: "posters/ecommerce-lkr.webp",
        INTL: "posters/ecommerce-usd.webp",
      },
      pill: {
        en: "E-Commerce Website",
        ta: "ஈ-காமர்ஸ் வெப்சைட்",
        si: "ඊ-කොමර්ස් වෙබ් අඩවිය",
      },
      badge: {
        en: "E-Commerce Website for Sale",
        ta: "ஈ-காமர்ஸ் வெப்சைட் விற்பனைக்கு",
        si: "ඊ-කොමර්ස් වෙබ් අඩවිය විකිණීමට",
      },
      title: {
        en: "Flexify E-Commerce Website for Sale",
        ta: "Flexify ஈ-காமர்ஸ் வெப்சைட் விற்பனைக்கு",
        si: "Flexify ඊ-කොමර්ස් වෙබ් අඩවිය විකිණීමට ඇත",
      },
      whatsappMessage: {
        LK: {
          en: "Hi, I saw your Flexify E-Commerce Website poster (LKR). Please share more details.",
          ta: "ஹாய், உங்களின் Flexify E-Commerce Website போஸ்டரைப் (LKR) பார்த்தேன். முழு விபரங்களைப் பகிரவும்.",
          si: "හායි, ඔබේ Flexify E-Commerce Website පෝස්ටරය (LKR) දැක්කා. වැඩි විස්තර ලබා දෙන්න.",
        },
        INTL: {
          en: "Hi, I saw your Flexify E-Commerce Website poster (USD). Please share more details.",
          ta: "ஹாய், உங்களின் Flexify E-Commerce Website போஸ்டரைப் (USD) பார்த்தேன். முழு விபரங்களைப் பகிரவும்.",
          si: "හායි, ඔබේ Flexify E-Commerce Website පෝස්ටරය (USD) දැක්කා. වැඩි විස්තර ලබා දෙන්න.",
        },
      },
    },
    {
      id: "air-freshener",
      poster: {
        LK: [
          {
            itemId: "air-freshener",
            src: "posters/air-freshener-lkr.webp",
            label: {
              en: "Air Freshener Wholesale",
              ta: "ஏர் ஃப்ரெஷ்னர் மொத்த விற்பனை",
              si: "එයාර් ෆ්‍රෙෂ්නර් තොග",
            },
            whatsappMessage: {
              en: "Hi, I saw your Wholesale Air Freshener Offer poster (LKR). Please share wholesale order details.",
              ta: "ஹாய், உங்களின் Wholesale Air Freshener Offer போஸ்டரைப் (LKR) பார்த்தேன். மொத்த ஆர்டர் விபரங்களைப் பகிரவும்.",
              si: "හායි, ඔබේ Wholesale Air Freshener Offer පෝස්ටරය (LKR) දැක්කා. තොග ඇණවුම් විස්තර ලබා දෙන්න.",
            },
          },
          {
            itemId: "attar",
            src: "posters/attar-lkr.webp",
            label: {
              en: "Hirah Attar Wholesale",
              ta: "ஹிரா அத்தார் மொத்த விற்பனை",
              si: "හිරා අත්තර් තොග",
            },
            whatsappMessage: {
              en: "Hi, I saw your Hirah Attar Wholesale Offer poster (LKR). Please share wholesale order details.",
              ta: "ஹாய், உங்களின் Hirah Attar Wholesale Offer போஸ்டரைப் (LKR) பார்த்தேன். மொத்த ஆர்டர் விபரங்களைப் பகிரவும்.",
              si: "හායි, ඔබේ Hirah Attar Wholesale Offer පෝස්ටරය (LKR) දැක්කා. තොග ඇණවුම් විස්තර ලබා දෙන්න.",
            },
          },
        ],
        INTL: [
          {
            itemId: "air-freshener",
            src: "posters/air-freshener-usd.webp",
            label: {
              en: "Air Freshener Wholesale",
              ta: "ஏர் ஃப்ரெஷ்னர் மொத்த விற்பனை",
              si: "එයාර් ෆ්‍රෙෂ්නර් තොග",
            },
            whatsappMessage: {
              en: "Hi, I saw your Wholesale Air Freshener Offer poster (USD). Please share wholesale order and shipping details.",
              ta: "ஹாய், உங்களின் Wholesale Air Freshener Offer போஸ்டரைப் (USD) பார்த்தேன். மொத்த ஆர்டர் மற்றும் டெலிவரி விபரங்களைப் பகிரவும்.",
              si: "හායි, ඔබේ Wholesale Air Freshener Offer පෝස්ටරය (USD) දැක්කා. තොග ඇණවුම් සහ බෙදාහැරීමේ විස්තර ලබා දෙන්න.",
            },
          },
          {
            itemId: "attar",
            src: "posters/attar-usd.webp",
            label: {
              en: "Hirah Attar Wholesale",
              ta: "ஹிரா அத்தார் மொத்த விற்பனை",
              si: "හිරා අත්තර් තොග",
            },
            whatsappMessage: {
              en: "Hi, I saw your Hirah Attar Wholesale Offer poster (USD). Please share wholesale order and shipping details.",
              ta: "ஹாய், உங்களின் Hirah Attar Wholesale Offer போஸ்டரைப் (USD) பார்த்தேன். மொத்த ஆர்டர் மற்றும் டெலிவரி விபரங்களைப் பகிரவும்.",
              si: "හායි, ඔබේ Hirah Attar Wholesale Offer පෝස්ටරය (USD) දැක්කා. තොග ඇණවුම් සහ බෙදාහැරීමේ විස්තර ලබා දෙන්න.",
            },
          },
        ],
      },
      pill: {
        en: "Air Freshener & Attar",
        ta: "ஏர் ஃப்ரெஷ்னர் & அத்தார்",
        si: "එයාර් ෆ්‍රෙෂ්නර් සහ අත්තර්",
      },
      badge: {
        en: "Air Freshener & Attar • Wholesale",
        ta: "ஏர் ஃப்ரெஷ்னர் & அத்தார் • மொத்த விற்பனை",
        si: "එයාර් ෆ්‍රෙෂ්නර් & අත්තර් • තොග විකිණීමට",
      },
      title: {
        en: "Air Freshener & Hirah Attar — Wholesale Available",
        ta: "ஏர் ஃப்ரெஷ்னர் & ஹிரா அத்தார் — மொத்த விற்பனைக்கு",
        si: "එයාර් ෆ්‍රෙෂ්නර් සහ හිරා අත්තර් — තොග වශයෙන් විකිණීමට",
      },
      whatsappMessage: {
        en: "Hi, I saw your Air Freshener & Hirah Attar Wholesale posters. Please share wholesale prices and details.",
        ta: "ஹாய், உங்களின் Air Freshener & Hirah Attar Wholesale போஸ்டர்களைப் பார்த்தேன். மொத்த விலை மற்றும் விபரங்களைப் பகிரவும்.",
        si: "හායි, ඔබේ Air Freshener සහ Hirah Attar තොග පෝස්ටර් දැක්කා. තොග මිල සහ විස්තර ලබා දෙන්න.",
      },
    },
    {
      id: "erp",
      poster: "posters/erp.webp",
      pill: {
        en: "Smart ERP System",
        ta: "Smart ERP சிஸ்டம்",
        si: "Smart ERP පද්ධතිය",
      },
      badge: {
        en: "Smart ERP System for Sale",
        ta: "Smart ERP சிஸ்டம் விற்பனைக்கு",
        si: "Smart ERP පද්ධතිය විකිණීමට",
      },
      title: {
        en: "Smart ERP System for Sale",
        ta: "Smart ERP சிஸ்டம் விற்பனைக்கு",
        si: "Smart ERP පද්ධතිය විකිණීමට ඇත",
      },
      whatsappMessage: {
        en: "Hi, I saw your Smart ERP System poster. Please share live demo and details.",
        ta: "ஹாய், உங்களின் Smart ERP System போஸ்டரைப் பார்த்தேன். Live Demo மற்றும் முழு விபரங்களைப் பகிரவும்.",
        si: "හායි, ඔබේ Smart ERP System පෝස්ටරය දැක්කා. Live Demo සහ වැඩි විස්තර ලබා දෙන්න.",
      },
    },
  ],
};
