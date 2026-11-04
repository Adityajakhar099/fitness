// vite.config.js
import { defineConfig } from "file:///C:/Users/HP/OneDrive/Desktop/New%20folder/node_modules/vite/dist/node/index.js";
import react from "file:///C:/Users/HP/OneDrive/Desktop/New%20folder/node_modules/@vitejs/plugin-react/dist/index.js";
import fs2 from "fs";
import path2 from "path";

// server/server.js
import express from "file:///C:/Users/HP/OneDrive/Desktop/New%20folder/node_modules/express/index.js";
import cookieParser from "file:///C:/Users/HP/OneDrive/Desktop/New%20folder/node_modules/cookie-parser/index.js";
import jwt from "file:///C:/Users/HP/OneDrive/Desktop/New%20folder/node_modules/jsonwebtoken/index.js";
import bcrypt from "file:///C:/Users/HP/OneDrive/Desktop/New%20folder/node_modules/bcryptjs/index.js";
import multer from "file:///C:/Users/HP/OneDrive/Desktop/New%20folder/node_modules/multer/index.js";
import path from "path";
import fs from "fs";
import { DatabaseSync } from "node:sqlite";

// server/init-db.js
var INITIAL_PROGRAMS = [
  {
    id: "trial",
    name: "The Trial",
    eyebrow: "START HERE",
    badge: null,
    description: "One week. See if we work.",
    detailed_description: "An intensive 7-day coaching trial designed to audit your baseline nutrition, test our communication rhythm, and build initial training momentum with zero long-term commitment.",
    base_price: 69,
    base_currency: "AUD",
    billing_period: "For 1 week",
    billing_type: "one_time",
    features: JSON.stringify([
      "Custom 7-day workout plan",
      "Nutrition framework you can sustain",
      "WhatsApp support for the week",
      "Honest assessment at the end",
      "No long-term commitment"
    ]),
    guarantee_available: 0,
    guarantee_status: "Results Guarantee not available (duration too short)",
    cta_text: "Start The Trial",
    cta_action: "checkout",
    is_popular: 0,
    is_blueprint: 0,
    display_order: 1,
    is_published: 1,
    is_archived: 0
  },
  {
    id: "framework",
    name: "The Framework",
    eyebrow: null,
    badge: "MOST POPULAR",
    description: "A month at a time. Build the habit.",
    detailed_description: "The foundation of long-term physique transformation. Periodized training, fully personalized nutritional protocols, weekly video form reviews, and daily accountability directly with Utsav.",
    base_price: 249,
    base_currency: "AUD",
    billing_period: "Per month",
    billing_type: "recurring",
    features: JSON.stringify([
      "Custom workout plan, updated monthly",
      "Custom nutrition plan with grocery list",
      "Form check via video, weekly",
      "Weekly written check-ins",
      "WhatsApp support, daily",
      "Results Guarantee available as add-on"
    ]),
    guarantee_available: 1,
    guarantee_status: "Results Guarantee available as add-on",
    cta_text: "Apply for The Framework",
    cta_action: "checkout",
    is_popular: 1,
    is_blueprint: 0,
    display_order: 2,
    is_published: 1,
    is_archived: 0
  },
  {
    id: "blueprint",
    name: "The Blueprint",
    eyebrow: null,
    badge: "SERIOUS TRANSFORMATIONS",
    description: "The full system. The whole me.",
    detailed_description: "Elite 1-on-1 coaching for ambitious individuals. Includes weekly private video consultations, custom supplementation protocols, recovery lifestyle optimization, and priority WhatsApp access.",
    base_price: 399,
    base_currency: "AUD",
    billing_period: "Per month",
    billing_type: "recurring",
    features: JSON.stringify([
      "Everything in The Framework",
      "Weekly 30-minute 1-on-1 video call",
      "Supplement protocol, personalised",
      "Lifestyle and recovery protocol",
      "Priority WhatsApp access",
      "Results Guarantee available as add-on"
    ]),
    guarantee_available: 1,
    guarantee_status: "Results Guarantee available as add-on",
    cta_text: "Apply for The Blueprint",
    cta_action: "checkout",
    is_popular: 0,
    is_blueprint: 1,
    display_order: 3,
    is_published: 1,
    is_archived: 0
  }
];
var BASELINE_RATES = {
  AUD: 1,
  INR: 55.4,
  USD: 0.65,
  GBP: 0.51,
  EUR: 0.61,
  CAD: 0.89,
  SGD: 0.87
};
var SUPPORTED_CURRENCIES = ["AUD", "INR", "USD", "GBP", "EUR", "CAD", "SGD"];
function initDatabase(db2) {
  db2.exec(`
    CREATE TABLE IF NOT EXISTS programs (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      eyebrow TEXT,
      badge TEXT,
      description TEXT,
      detailed_description TEXT,
      base_price REAL NOT NULL,
      base_currency TEXT NOT NULL DEFAULT 'AUD',
      billing_period TEXT NOT NULL,
      billing_type TEXT NOT NULL DEFAULT 'one_time',
      features TEXT NOT NULL,
      guarantee_available INTEGER NOT NULL DEFAULT 0,
      guarantee_status TEXT,
      cta_text TEXT NOT NULL DEFAULT 'Get Started',
      cta_action TEXT NOT NULL DEFAULT 'checkout',
      is_popular INTEGER NOT NULL DEFAULT 0,
      is_blueprint INTEGER NOT NULL DEFAULT 0,
      display_order INTEGER NOT NULL DEFAULT 1,
      is_published INTEGER NOT NULL DEFAULT 1,
      is_archived INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
  `);
  db2.exec(`
    CREATE TABLE IF NOT EXISTS currency_settings (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      default_currency TEXT NOT NULL DEFAULT 'AUD',
      supported_currencies TEXT NOT NULL,
      supported_checkout_currencies TEXT NOT NULL,
      rates_cache TEXT NOT NULL,
      markup_percent REAL NOT NULL DEFAULT 0.0,
      refresh_interval_hours INTEGER NOT NULL DEFAULT 12,
      last_rates_update TEXT NOT NULL,
      provider_status TEXT NOT NULL DEFAULT 'active'
    );
  `);
  db2.exec(`
    CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY,
      program_id TEXT NOT NULL,
      program_name TEXT NOT NULL,
      client_name TEXT NOT NULL,
      client_email TEXT NOT NULL,
      client_phone TEXT NOT NULL,
      base_price REAL NOT NULL,
      base_currency TEXT NOT NULL,
      charged_amount REAL NOT NULL,
      charged_currency TEXT NOT NULL,
      exchange_rate REAL NOT NULL,
      billing_period TEXT NOT NULL,
      gateway_name TEXT NOT NULL DEFAULT 'Test Mode',
      gateway_order_id TEXT,
      gateway_payment_id TEXT,
      payment_status TEXT NOT NULL DEFAULT 'pending',
      whatsapp_notified INTEGER NOT NULL DEFAULT 0,
      whatsapp_notification_log TEXT,
      created_at TEXT NOT NULL,
      paid_at TEXT,
      FOREIGN KEY (program_id) REFERENCES programs(id)
    );
  `);
  const existingPrograms = db2.prepare("SELECT COUNT(*) as count FROM programs WHERE is_archived = 0").get();
  if (existingPrograms.count === 0) {
    const now = (/* @__PURE__ */ new Date()).toISOString();
    const insertStmt = db2.prepare(`
      INSERT INTO programs (
        id, name, eyebrow, badge, description, detailed_description,
        base_price, base_currency, billing_period, billing_type,
        features, guarantee_available, guarantee_status, cta_text,
        cta_action, is_popular, is_blueprint, display_order,
        is_published, is_archived, created_at, updated_at
      ) VALUES (
        ?, ?, ?, ?, ?, ?,
        ?, ?, ?, ?,
        ?, ?, ?, ?,
        ?, ?, ?, ?,
        ?, ?, ?, ?
      )
    `);
    for (const prog of INITIAL_PROGRAMS) {
      insertStmt.run(
        prog.id,
        prog.name,
        prog.eyebrow,
        prog.badge,
        prog.description,
        prog.detailed_description,
        prog.base_price,
        prog.base_currency,
        prog.billing_period,
        prog.billing_type,
        prog.features,
        prog.guarantee_available,
        prog.guarantee_status,
        prog.cta_text,
        prog.cta_action,
        prog.is_popular,
        prog.is_blueprint,
        prog.display_order,
        prog.is_published,
        prog.is_archived,
        now,
        now
      );
    }
    console.log("[DB Init] Initialized 3 default programs into SQLite.");
  }
  const existingSettings = db2.prepare("SELECT COUNT(*) as count FROM currency_settings WHERE id = 1").get();
  if (existingSettings.count === 0) {
    const now = (/* @__PURE__ */ new Date()).toISOString();
    db2.prepare(`
      INSERT INTO currency_settings (
        id, default_currency, supported_currencies, supported_checkout_currencies,
        rates_cache, markup_percent, refresh_interval_hours, last_rates_update, provider_status
      ) VALUES (
        1, 'AUD', ?, ?, ?, 0.0, 12, ?, 'active'
      )
    `).run(
      JSON.stringify(SUPPORTED_CURRENCIES),
      JSON.stringify(SUPPORTED_CURRENCIES),
      JSON.stringify(BASELINE_RATES),
      now
    );
    console.log("[DB Init] Initialized default multi-currency settings into SQLite.");
  }
  db2.exec(`
    CREATE TABLE IF NOT EXISTS journey_cards (
      id TEXT PRIMARY KEY,
      number TEXT NOT NULL,
      phase TEXT NOT NULL,
      title TEXT NOT NULL,
      quote TEXT NOT NULL,
      story TEXT NOT NULL,
      image TEXT NOT NULL,
      display_order INTEGER NOT NULL DEFAULT 1,
      is_published INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
  `);
  const existingJourneyCards = db2.prepare("SELECT COUNT(*) as count FROM journey_cards").get();
  if (existingJourneyCards.count === 0) {
    const now = (/* @__PURE__ */ new Date()).toISOString();
    const insertStmt = db2.prepare(`
      INSERT INTO journey_cards (
        id, number, phase, title, quote, story, image,
        display_order, is_published, created_at, updated_at
      ) VALUES (
        ?, ?, ?, ?, ?, ?, ?,
        ?, ?, ?, ?
      )
    `);
    for (const card of INITIAL_JOURNEY_CARDS) {
      insertStmt.run(
        card.id,
        card.number || card.card_number,
        card.phase,
        card.title,
        card.quote,
        card.story,
        card.image,
        card.display_order,
        card.is_published,
        now,
        now
      );
    }
    console.log("[DB Init] Initialized 10 default coach journey cards into SQLite.");
  }
}
var INITIAL_JOURNEY_CARDS = [
  {
    id: "card-01",
    card_number: "01",
    phase: "ORIGIN",
    title: "THE BEGINNING",
    quote: "Every champion once stood outside a quiet room full of cold iron.",
    story: "The journey never starts with applause or certainty. It begins in an empty room, standing before the rack, realizing that lasting transformation begins the moment you decide to step through the door.",
    image: "/images/journey/card-01.jpg",
    display_order: 1,
    is_published: 1
  },
  {
    id: "card-02",
    card_number: "02",
    phase: "RESOLVE",
    title: "THE DECISION",
    quote: "Commitment is honoring what you promised, long after the emotion fades.",
    story: "Wrapping the wrists, cinching the belt, and silencing the internal negotiations. The decision isn\u2019t made once\u2014it is renewed every single day you choose effort over comfort.",
    image: "/images/journey/card-02.jpg",
    display_order: 2,
    is_published: 1
  },
  {
    id: "card-03",
    card_number: "03",
    phase: "INITIATION",
    title: "THE FIRST REP",
    quote: "The bar never lies. It weighs exactly what it weighs.",
    story: "Hands on the cold steel knurling. Chalk hanging suspended in the beam of light. That first clean lift that establishes the standard: honest effort, zero shortcuts.",
    image: "/images/journey/card-03.jpg",
    display_order: 3,
    is_published: 1
  },
  {
    id: "card-04",
    card_number: "04",
    phase: "STANDARD",
    title: "DISCIPLINE OVER MOTIVATION",
    quote: "Motivation is a transient spark; discipline is the trained fire.",
    story: "When fatigue whispers to cut the set short, discipline commands you to finish. In the solitude of the gym, character is forged repetition by repetition.",
    image: "/images/journey/card-04.jpg",
    display_order: 4,
    is_published: 1
  },
  {
    id: "card-05",
    card_number: "05",
    phase: "FOUNDATION",
    title: "BUILDING CONSISTENCY",
    quote: "Small, unglamorous disciplines repeated daily yield extraordinary change.",
    story: "Recording every load, tracking recovery, timing rest intervals with clockwork precision. Great physiques aren\u2019t made in a weekend; they are assembled day by patient day.",
    image: "/images/journey/card-05.jpg",
    display_order: 5,
    is_published: 1
  },
  {
    id: "card-06",
    card_number: "06",
    phase: "MASTERY",
    title: "LEARNING THE CRAFT",
    quote: "Strength without mastery of technique is only borrowed power.",
    story: "Understanding leverage, torque, tension, and biomechanics. Respecting the barbell as an instrument of precision rather than merely heavy iron.",
    image: "/images/journey/card-06.jpg",
    display_order: 6,
    is_published: 1
  },
  {
    id: "card-07",
    card_number: "07",
    phase: "CRUCIBLE",
    title: "THROUGH THE SETBACKS",
    quote: "The weight teaches you humility before it grants you authority.",
    story: "Tough days in the shadows, plateaus, and moments where progress seems stalled. The true test of an athlete is catching your breath and stepping back up tomorrow.",
    image: "/images/journey/card-07.jpg",
    display_order: 7,
    is_published: 1
  },
  {
    id: "card-08",
    card_number: "08",
    phase: "EVOLUTION",
    title: "REFINING THE PROCESS",
    quote: "Strip away the noise until only what produces results remains.",
    story: "Optimizing nutrition, tailoring recovery protocols, and designing structured systems. When science and relentless execution meet, progress becomes predictable.",
    image: "/images/journey/card-08.jpg",
    display_order: 8,
    is_published: 1
  },
  {
    id: "card-09",
    card_number: "09",
    phase: "ELEVATION",
    title: "STRONGER EVERY DAY",
    quote: "True power is built in quiet grit and proven under maximum pressure.",
    story: "Under the heavy bar with the chains rattling. Looking back at where you started and realizing that your limits were merely self-imposed milestones.",
    image: "/images/journey/card-09.jpg",
    display_order: 9,
    is_published: 1
  },
  {
    id: "card-10",
    card_number: "10",
    phase: "HORIZON",
    title: "THE JOURNEY CONTINUES",
    quote: "There is no final finish line. The standard only elevates.",
    story: "Every peak reached reveals a higher summit. The journey of discipline does not end with a single victory; it becomes a lifelong way of living and coaching.",
    image: "/images/journey/card-10.jpg",
    display_order: 10,
    is_published: 1
  }
];

// server/currency-service.js
async function fetchLiveRates(base = "AUD") {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 4e3);
    const res = await fetch(`https://open.er-api.com/v6/latest/${base}`, {
      signal: controller.signal
    });
    clearTimeout(timeoutId);
    if (res.ok) {
      const data = await res.json();
      if (data && data.rates) {
        const filtered = {};
        for (const curr of SUPPORTED_CURRENCIES) {
          filtered[curr] = data.rates[curr] || BASELINE_RATES[curr] || 1;
        }
        return {
          rates: filtered,
          source: "live-api",
          timestamp: (/* @__PURE__ */ new Date()).toISOString()
        };
      }
    }
  } catch (err) {
  }
  return {
    rates: { ...BASELINE_RATES },
    source: "baseline-fallback",
    timestamp: (/* @__PURE__ */ new Date()).toISOString()
  };
}
async function getExchangeRates(db2, forceRefresh = false) {
  const row = db2.prepare("SELECT * FROM currency_settings WHERE id = 1").get();
  if (!row) {
    return {
      rates: BASELINE_RATES,
      defaultCurrency: "AUD",
      supportedCurrencies: SUPPORTED_CURRENCIES,
      supportedCheckoutCurrencies: SUPPORTED_CURRENCIES,
      markupPercent: 0,
      lastUpdated: (/* @__PURE__ */ new Date()).toISOString(),
      providerStatus: "baseline"
    };
  }
  let cachedRates = BASELINE_RATES;
  try {
    cachedRates = JSON.parse(row.rates_cache);
  } catch {
    cachedRates = BASELINE_RATES;
  }
  let supported = SUPPORTED_CURRENCIES;
  try {
    supported = JSON.parse(row.supported_currencies);
  } catch {
    supported = SUPPORTED_CURRENCIES;
  }
  let supportedCheckout = SUPPORTED_CURRENCIES;
  try {
    supportedCheckout = JSON.parse(row.supported_checkout_currencies);
  } catch {
    supportedCheckout = SUPPORTED_CURRENCIES;
  }
  const lastUpdate = new Date(row.last_rates_update || 0);
  const intervalHours = row.refresh_interval_hours || 12;
  const isStale = Date.now() - lastUpdate.getTime() > intervalHours * 60 * 60 * 1e3;
  if (forceRefresh || isStale) {
    const live = await fetchLiveRates(row.default_currency || "AUD");
    if (live && live.rates) {
      cachedRates = live.rates;
      const now = (/* @__PURE__ */ new Date()).toISOString();
      db2.prepare(`
        UPDATE currency_settings SET
          rates_cache = ?,
          last_rates_update = ?,
          provider_status = ?
        WHERE id = 1
      `).run(JSON.stringify(cachedRates), now, live.source);
    }
  }
  return {
    rates: cachedRates,
    defaultCurrency: row.default_currency || "AUD",
    supportedCurrencies: supported,
    supportedCheckoutCurrencies: supportedCheckout,
    markupPercent: Number(row.markup_percent) || 0,
    lastUpdated: row.last_rates_update || (/* @__PURE__ */ new Date()).toISOString(),
    providerStatus: row.provider_status || "active"
  };
}
function convertCurrency(amount, fromCurrency, toCurrency, rates, markupPercent = 0) {
  const from = (fromCurrency || "AUD").toUpperCase();
  const to = (toCurrency || "AUD").toUpperCase();
  if (from === to) {
    return {
      amount: Number(amount),
      rate: 1,
      formatted: formatCurrency(amount, to),
      isEstimate: false
    };
  }
  const fromRate = rates[from] || 1;
  const toRate = rates[to] || 1;
  const rawRatio = toRate / fromRate;
  const markupRatio = rawRatio * (1 + (Number(markupPercent) || 0) / 100);
  const converted = Number(amount) * markupRatio;
  let finalAmount = converted;
  if (to === "INR") {
    finalAmount = Math.round(converted);
  } else {
    finalAmount = Math.round(converted * 100) / 100;
  }
  return {
    amount: finalAmount,
    rate: Math.round(markupRatio * 1e4) / 1e4,
    formatted: formatCurrency(finalAmount, to),
    isEstimate: true
  };
}
function formatCurrency(amount, currency) {
  const curr = (currency || "AUD").toUpperCase();
  const num = Number(amount) || 0;
  switch (curr) {
    case "INR":
      return `\u20B9${num.toLocaleString("en-IN")}`;
    case "AUD":
      return `A$${num % 1 === 0 ? num : num.toFixed(2)}`;
    case "USD":
      return `$${num % 1 === 0 ? num : num.toFixed(2)}`;
    case "GBP":
      return `\xA3${num % 1 === 0 ? num : num.toFixed(2)}`;
    case "EUR":
      return `\u20AC${num % 1 === 0 ? num : num.toFixed(2)}`;
    case "CAD":
      return `C$${num % 1 === 0 ? num : num.toFixed(2)}`;
    case "SGD":
      return `S$${num % 1 === 0 ? num : num.toFixed(2)}`;
    default:
      return `${curr} ${num.toFixed(2)}`;
  }
}

// server/payment-service.js
import crypto from "crypto";
var COACH_WHATSAPP_NUMBER = process.env.VITE_WHATSAPP_NUMBER || "919509974900";
function generateOrderId() {
  const year = (/* @__PURE__ */ new Date()).getFullYear();
  const randomHex = crypto.randomBytes(4).toString("hex").toUpperCase();
  return `ORD-${year}-${randomHex}`;
}
function formatOrderWhatsAppMessage(order) {
  const dateStr = new Date(order.paid_at || order.created_at).toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    dateStyle: "medium",
    timeStyle: "short"
  });
  return [
    `\u{1F525} *NEW COACHING ORDER CONFIRMED*`,
    `\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501`,
    `*Order Reference:* ${order.id}`,
    `*Status:* \u2705 VERIFIED & PAID`,
    ``,
    `*Program:* ${order.program_name}`,
    `*Amount Paid:* ${order.charged_currency} ${order.charged_amount.toLocaleString()}`,
    `*Billing Period:* ${order.billing_period}`,
    `*Base Plan:* ${order.base_currency} ${order.base_price}`,
    ``,
    `*Client Profile:*`,
    `\u2022 Name: ${order.client_name}`,
    `\u2022 WhatsApp: ${order.client_phone}`,
    `\u2022 Email: ${order.client_email}`,
    ``,
    `*Gateway:* ${order.gateway_name}`,
    `*Payment ID:* ${order.gateway_payment_id || "N/A"}`,
    `*Time:* ${dateStr} IST`,
    `\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501`,
    `_Antigravity Fitness Cloud Engine_`
  ].join("\n");
}
function generateWhatsAppUrl(order) {
  const text = encodeURIComponent(formatOrderWhatsAppMessage(order));
  const phone = COACH_WHATSAPP_NUMBER.replace(/\D/g, "");
  return `https://wa.me/${phone}?text=${text}`;
}
async function dispatchWhatsAppNotification(order) {
  const message = formatOrderWhatsAppMessage(order);
  const waUrl = generateWhatsAppUrl(order);
  const apiToken = process.env.WHATSAPP_API_TOKEN;
  const phoneId = process.env.WHATSAPP_PHONE_ID;
  if (apiToken && phoneId) {
    try {
      const response = await fetch(`https://graph.facebook.com/v19.0/${phoneId}/messages`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiToken}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          messaging_product: "whatsapp",
          to: COACH_WHATSAPP_NUMBER.replace(/\D/g, ""),
          type: "text",
          text: { body: message }
        })
      });
      if (response.ok) {
        return { success: true, channel: "cloud-api", message, waUrl };
      }
    } catch (err) {
      console.error("[WhatsApp Cloud API Error]:", err.message);
    }
  }
  console.log("--------------------------------------------------");
  console.log(`[WhatsApp Notification Log for ${COACH_WHATSAPP_NUMBER}]:`);
  console.log(message);
  console.log("--------------------------------------------------");
  return { success: true, channel: "direct-link-and-log", message, waUrl };
}

// server/programs-api.js
function mapRowToProgram(row, targetCurrency = null, rates = null, markupPercent = 0) {
  let features = [];
  try {
    features = JSON.parse(row.features);
  } catch {
    features = [];
  }
  const baseCurrency = (row.base_currency || "AUD").toUpperCase();
  const basePrice = Number(row.base_price) || 0;
  let displayPrice = `${baseCurrency} ${basePrice}`;
  let inrEstimate = null;
  let convertedPrice = basePrice;
  let activeCurrency = baseCurrency;
  let isEstimate = false;
  if (targetCurrency && rates) {
    const conv = convertCurrency(basePrice, baseCurrency, targetCurrency, rates, markupPercent);
    displayPrice = conv.formatted;
    convertedPrice = conv.amount;
    activeCurrency = targetCurrency.toUpperCase();
    isEstimate = conv.isEstimate;
  } else {
    displayPrice = formatCurrency(basePrice, baseCurrency);
  }
  if (rates && rates.INR) {
    const inrConv = convertCurrency(basePrice, baseCurrency, "INR", rates, markupPercent);
    inrEstimate = `${inrConv.formatted} approx.`;
  }
  return {
    id: row.id,
    name: row.name,
    eyebrow: row.eyebrow || null,
    badge: row.badge || null,
    description: row.description || "",
    detailedDescription: row.detailed_description || "",
    basePrice,
    baseCurrency,
    displayPrice,
    convertedPrice,
    activeCurrency,
    isEstimate,
    inrEstimate,
    billingPeriod: row.billing_period,
    billingType: row.billing_type || "one_time",
    features,
    guaranteeAvailable: Boolean(row.guarantee_available),
    guaranteeStatus: row.guarantee_status || (row.guarantee_available ? "Results Guarantee available as add-on" : "Results Guarantee not available"),
    cta: row.cta_text || "Get Started",
    ctaAction: row.cta_action || "checkout",
    isPopular: Boolean(row.is_popular),
    isBlueprint: Boolean(row.is_blueprint),
    displayOrder: row.display_order || 1,
    isPublished: Boolean(row.is_published),
    isArchived: Boolean(row.is_archived),
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}
function registerProgramRoutes(app2, db2, requireAdminAuth2, broadcastProgramsUpdated2) {
  app2.get("/api/programs", async (req, res) => {
    try {
      const { currency } = req.query || {};
      const currencyData = await getExchangeRates(db2);
      const targetCurrency = currency ? String(currency).toUpperCase() : currencyData.defaultCurrency;
      const rows = db2.prepare("SELECT * FROM programs WHERE is_archived = 0 AND is_published = 1 ORDER BY display_order ASC, created_at ASC").all();
      const programs = rows.map(
        (r) => mapRowToProgram(r, targetCurrency, currencyData.rates, currencyData.markupPercent)
      );
      return res.json({
        ok: true,
        programs,
        selectedCurrency: targetCurrency,
        defaultCurrency: currencyData.defaultCurrency,
        supportedCurrencies: currencyData.supportedCurrencies,
        supportedCheckoutCurrencies: currencyData.supportedCheckoutCurrencies,
        ratesLastUpdated: currencyData.lastUpdated
      });
    } catch (err) {
      console.error("[GET /api/programs error]:", err);
      return res.status(500).json({ error: "Failed to retrieve coaching programs." });
    }
  });
  app2.get("/api/programs/:id", async (req, res) => {
    try {
      const { currency } = req.query || {};
      const currencyData = await getExchangeRates(db2);
      const targetCurrency = currency ? String(currency).toUpperCase() : currencyData.defaultCurrency;
      const row = db2.prepare("SELECT * FROM programs WHERE id = ? AND is_archived = 0 AND is_published = 1").get(req.params.id);
      if (!row) {
        return res.status(404).json({ error: "Program not found or not currently published." });
      }
      const program = mapRowToProgram(row, targetCurrency, currencyData.rates, currencyData.markupPercent);
      return res.json({ ok: true, program });
    } catch (err) {
      return res.status(500).json({ error: "Failed to retrieve program details." });
    }
  });
  app2.get("/api/currency/rates", async (req, res) => {
    try {
      const data = await getExchangeRates(db2);
      return res.json({ ok: true, ...data });
    } catch (err) {
      return res.status(500).json({ error: "Failed to load exchange rates." });
    }
  });
  app2.post("/api/payments/create-order", async (req, res) => {
    try {
      const body = req.body || {};
      const programId = body.programId || body.program_id;
      const requestedCurrency = body.requestedCurrency || body.currency;
      const clientName = (body.clientName || body.customerName || body.name || "").trim();
      const clientPhone = (body.clientPhone || body.customerPhone || body.phone || "").trim();
      const clientEmail = (body.clientEmail || body.customerEmail || body.email || "Not provided").trim();
      if (!programId) {
        return res.status(400).json({ error: "Program ID is required." });
      }
      if (!clientName || !clientPhone) {
        return res.status(400).json({ error: "Client full name and WhatsApp phone number are required." });
      }
      const program = db2.prepare("SELECT * FROM programs WHERE id = ? AND is_archived = 0 AND is_published = 1").get(programId);
      if (!program) {
        return res.status(404).json({ error: "Selected program is no longer available or published." });
      }
      const currencyData = await getExchangeRates(db2);
      const targetCurr = (requestedCurrency || currencyData.defaultCurrency).toUpperCase();
      if (!currencyData.supportedCheckoutCurrencies.includes(targetCurr)) {
        return res.status(400).json({
          error: `Currency ${targetCurr} is not supported for online checkout. Please select one of: ${currencyData.supportedCheckoutCurrencies.join(", ")}`
        });
      }
      const conversion = convertCurrency(
        program.base_price,
        program.base_currency,
        targetCurr,
        currencyData.rates,
        currencyData.markupPercent
      );
      const orderId = generateOrderId();
      const now = (/* @__PURE__ */ new Date()).toISOString();
      db2.prepare(`
        INSERT INTO orders (
          id, program_id, program_name, client_name, client_email, client_phone,
          base_price, base_currency, charged_amount, charged_currency, exchange_rate,
          billing_period, gateway_name, payment_status, whatsapp_notified, created_at
        ) VALUES (
          ?, ?, ?, ?, ?, ?,
          ?, ?, ?, ?, ?,
          ?, 'Test Mode', 'pending', 0, ?
        )
      `).run(
        orderId,
        program.id,
        program.name,
        clientName,
        clientEmail,
        clientPhone,
        program.base_price,
        program.base_currency,
        conversion.amount,
        targetCurr,
        conversion.rate,
        program.billing_period,
        now
      );
      const orderPayload = {
        id: orderId,
        orderId,
        orderRef: orderId,
        programId: program.id,
        programName: program.name,
        amount: conversion.amount,
        currency: targetCurr,
        formattedAmount: conversion.formatted,
        basePrice: program.base_price,
        baseCurrency: program.base_currency,
        billingPeriod: program.billing_period,
        clientName,
        clientEmail,
        clientPhone,
        gateway: "Test Mode (Sandbox / Verified Gateway)",
        createdAt: now
      };
      return res.status(201).json({
        ok: true,
        orderId,
        orderRef: orderId,
        order: orderPayload,
        ...orderPayload
      });
    } catch (err) {
      console.error("[Create Order Error]:", err);
      return res.status(500).json({ error: "Failed to create payment order." });
    }
  });
  app2.post("/api/payments/verify", async (req, res) => {
    try {
      const body = req.body || {};
      const orderId = body.orderId || body.order_id;
      const paymentId = body.transactionRef || body.paymentId || body.payment_id;
      if (!orderId) {
        return res.status(400).json({ error: "Order reference ID is required." });
      }
      const order = db2.prepare("SELECT * FROM orders WHERE id = ?").get(orderId);
      if (!order) {
        return res.status(404).json({ error: "Order not found." });
      }
      if (order.payment_status === "paid") {
        const waUrl2 = generateWhatsAppUrl(order);
        return res.json({
          ok: true,
          message: "Order already verified as paid.",
          order,
          whatsappUrl: waUrl2
        });
      }
      const now = (/* @__PURE__ */ new Date()).toISOString();
      const verifiedPaymentId = paymentId || `PAY-${Date.now().toString(36).toUpperCase()}`;
      db2.prepare(`
        UPDATE orders SET
          payment_status = 'paid',
          gateway_payment_id = ?,
          paid_at = ?
        WHERE id = ?
      `).run(verifiedPaymentId, now, orderId);
      const updatedOrder = db2.prepare("SELECT * FROM orders WHERE id = ?").get(orderId);
      let notifyResult = { success: false };
      try {
        notifyResult = await dispatchWhatsAppNotification(updatedOrder);
        db2.prepare("UPDATE orders SET whatsapp_notified = 1, whatsapp_notification_log = ? WHERE id = ?").run(
          JSON.stringify(notifyResult),
          orderId
        );
      } catch (notifyErr) {
        console.error("[WhatsApp Notification Error]:", notifyErr.message);
      }
      const waUrl = generateWhatsAppUrl(updatedOrder);
      return res.json({
        ok: true,
        message: "Payment successfully verified and order recorded!",
        order: updatedOrder,
        whatsappUrl: waUrl,
        whatsappNotified: notifyResult.success
      });
    } catch (err) {
      console.error("[Verify Payment Error]:", err);
      return res.status(500).json({ error: "Payment verification failed." });
    }
  });
  app2.get("/api/admin/programs", requireAdminAuth2, async (req, res) => {
    try {
      const rows = db2.prepare("SELECT * FROM programs WHERE is_archived = 0 ORDER BY display_order ASC, created_at ASC").all();
      const currencyData = await getExchangeRates(db2);
      const programs = rows.map((r) => mapRowToProgram(r, null, currencyData.rates));
      const totalCount = rows.length;
      const publishedCount = rows.filter((r) => r.is_published === 1).length;
      const draftCount = rows.filter((r) => r.is_published === 0).length;
      return res.json({
        ok: true,
        programs,
        stats: {
          totalCount,
          publishedCount,
          draftCount
        }
      });
    } catch (err) {
      console.error("[Admin GET /api/admin/programs error]:", err);
      return res.status(500).json({ error: "Failed to load administrator programs." });
    }
  });
  app2.get("/api/admin/programs/:id", requireAdminAuth2, (req, res) => {
    const row = db2.prepare("SELECT * FROM programs WHERE id = ?").get(req.params.id);
    if (!row) {
      return res.status(404).json({ error: "Program not found." });
    }
    return res.json({ ok: true, program: mapRowToProgram(row) });
  });
  app2.post("/api/admin/programs", requireAdminAuth2, (req, res) => {
    try {
      const body = req.body || {};
      const name = (body.name || "").trim();
      if (!name) {
        return res.status(400).json({ error: "Program name is required." });
      }
      const basePrice = Number(body.base_price ?? body.basePrice);
      if (isNaN(basePrice) || basePrice < 0) {
        return res.status(400).json({ error: "A valid non-negative base price is required." });
      }
      const billingPeriod = (body.billing_period || body.billingPeriod || "Per month").trim();
      const baseCurrency = (body.base_currency || body.baseCurrency || "AUD").trim().toUpperCase();
      let id = (body.id || name).toLowerCase().replace(/[^a-z0-9]/g, "-").replace(/^-+|-+$/g, "");
      if (!id) id = `prog-${Date.now().toString(36)}`;
      let finalId = id;
      let count = 1;
      while (db2.prepare("SELECT id FROM programs WHERE id = ?").get(finalId)) {
        finalId = `${id}-${count++}`;
      }
      const maxOrderRow = db2.prepare("SELECT MAX(display_order) as maxOrder FROM programs WHERE is_archived = 0").get();
      const nextOrder = (maxOrderRow?.maxOrder || 0) + 1;
      const displayOrder = typeof body.display_order === "number" ? body.display_order : typeof body.displayOrder === "number" ? body.displayOrder : nextOrder;
      const eyebrow = (body.eyebrow || "").trim() || null;
      const badge = (body.badge || "").trim() || null;
      const description = (body.description || "").trim();
      const detailedDescription = (body.detailed_description || body.detailedDescription || "").trim();
      const billingType = body.billing_type || body.billingType || "one_time";
      let features = [];
      if (Array.isArray(body.features)) {
        features = body.features.filter((f) => typeof f === "string" && f.trim().length > 0).map((f) => f.trim());
      }
      const guaranteeAvailable = body.guarantee_available ?? body.guaranteeAvailable ? 1 : 0;
      const guaranteeStatus = (body.guarantee_status || body.guaranteeStatus || "").trim() || null;
      const ctaText = (body.cta_text || body.cta || body.ctaText || "Get Started").trim();
      const ctaAction = (body.cta_action || body.ctaAction || "checkout").trim();
      const isPopular = body.is_popular ?? body.isPopular ? 1 : 0;
      const isBlueprint = body.is_blueprint ?? body.isBlueprint ? 1 : 0;
      const isPublished = body.is_published !== void 0 ? body.is_published ? 1 : 0 : 1;
      const now = (/* @__PURE__ */ new Date()).toISOString();
      db2.prepare(`
        INSERT INTO programs (
          id, name, eyebrow, badge, description, detailed_description,
          base_price, base_currency, billing_period, billing_type,
          features, guarantee_available, guarantee_status, cta_text,
          cta_action, is_popular, is_blueprint, display_order,
          is_published, is_archived, created_at, updated_at
        ) VALUES (
          ?, ?, ?, ?, ?, ?,
          ?, ?, ?, ?,
          ?, ?, ?, ?,
          ?, ?, ?, ?,
          ?, 0, ?, ?
        )
      `).run(
        finalId,
        name,
        eyebrow,
        badge,
        description,
        detailedDescription,
        basePrice,
        baseCurrency,
        billingPeriod,
        billingType,
        JSON.stringify(features),
        guaranteeAvailable,
        guaranteeStatus,
        ctaText,
        ctaAction,
        isPopular,
        isBlueprint,
        displayOrder,
        isPublished,
        now,
        now
      );
      broadcastProgramsUpdated2();
      const created = db2.prepare("SELECT * FROM programs WHERE id = ?").get(finalId);
      return res.status(201).json({
        ok: true,
        message: "Program created successfully!",
        program: mapRowToProgram(created)
      });
    } catch (err) {
      console.error("[Create Program Error]:", err);
      return res.status(500).json({ error: "Failed to create program." });
    }
  });
  app2.put("/api/admin/programs/:id", requireAdminAuth2, (req, res) => {
    try {
      const existing = db2.prepare("SELECT * FROM programs WHERE id = ?").get(req.params.id);
      if (!existing) {
        return res.status(404).json({ error: "Program record not found." });
      }
      const body = req.body || {};
      const name = (body.name !== void 0 ? body.name : existing.name).trim();
      if (!name) {
        return res.status(400).json({ error: "Program name cannot be empty." });
      }
      const basePrice = body.base_price !== void 0 ? Number(body.base_price) : body.basePrice !== void 0 ? Number(body.basePrice) : existing.base_price;
      if (isNaN(basePrice) || basePrice < 0) {
        return res.status(400).json({ error: "A valid non-negative base price is required." });
      }
      const eyebrow = body.eyebrow !== void 0 ? body.eyebrow ? String(body.eyebrow).trim() : null : existing.eyebrow;
      const badge = body.badge !== void 0 ? body.badge ? String(body.badge).trim() : null : existing.badge;
      const description = body.description !== void 0 ? String(body.description).trim() : existing.description;
      const detailedDescription = body.detailed_description !== void 0 ? String(body.detailed_description).trim() : body.detailedDescription !== void 0 ? String(body.detailedDescription).trim() : existing.detailed_description;
      const baseCurrency = (body.base_currency || body.baseCurrency || existing.base_currency).trim().toUpperCase();
      const billingPeriod = (body.billing_period || body.billingPeriod || existing.billing_period).trim();
      const billingType = body.billing_type || body.billingType || existing.billing_type;
      let features = existing.features;
      if (Array.isArray(body.features)) {
        features = JSON.stringify(body.features.filter((f) => typeof f === "string" && f.trim().length > 0).map((f) => f.trim()));
      }
      const guaranteeAvailable = body.guarantee_available !== void 0 ? body.guarantee_available ? 1 : 0 : body.guaranteeAvailable !== void 0 ? body.guaranteeAvailable ? 1 : 0 : existing.guarantee_available;
      const guaranteeStatus = body.guarantee_status !== void 0 ? body.guarantee_status ? String(body.guarantee_status).trim() : null : body.guaranteeStatus !== void 0 ? body.guaranteeStatus ? String(body.guaranteeStatus).trim() : null : existing.guarantee_status;
      const ctaText = (body.cta_text || body.cta || body.ctaText || existing.cta_text).trim();
      const ctaAction = (body.cta_action || body.ctaAction || existing.cta_action).trim();
      const isPopular = body.is_popular !== void 0 ? body.is_popular ? 1 : 0 : body.isPopular !== void 0 ? body.isPopular ? 1 : 0 : existing.is_popular;
      const isBlueprint = body.is_blueprint !== void 0 ? body.is_blueprint ? 1 : 0 : body.isBlueprint !== void 0 ? body.isBlueprint ? 1 : 0 : existing.is_blueprint;
      const displayOrder = typeof body.display_order === "number" ? body.display_order : typeof body.displayOrder === "number" ? body.displayOrder : existing.display_order;
      const isPublished = body.is_published !== void 0 ? body.is_published ? 1 : 0 : body.isPublished !== void 0 ? body.isPublished ? 1 : 0 : existing.is_published;
      const now = (/* @__PURE__ */ new Date()).toISOString();
      db2.prepare(`
        UPDATE programs SET
          name = ?, eyebrow = ?, badge = ?, description = ?, detailed_description = ?,
          base_price = ?, base_currency = ?, billing_period = ?, billing_type = ?,
          features = ?, guarantee_available = ?, guarantee_status = ?, cta_text = ?,
          cta_action = ?, is_popular = ?, is_blueprint = ?, display_order = ?,
          is_published = ?, updated_at = ?
        WHERE id = ?
      `).run(
        name,
        eyebrow,
        badge,
        description,
        detailedDescription,
        basePrice,
        baseCurrency,
        billingPeriod,
        billingType,
        features,
        guaranteeAvailable,
        guaranteeStatus,
        ctaText,
        ctaAction,
        isPopular,
        isBlueprint,
        displayOrder,
        isPublished,
        now,
        req.params.id
      );
      broadcastProgramsUpdated2();
      const updated = db2.prepare("SELECT * FROM programs WHERE id = ?").get(req.params.id);
      return res.json({
        ok: true,
        message: "Program details updated successfully!",
        program: mapRowToProgram(updated)
      });
    } catch (err) {
      console.error("[Update Program Error]:", err);
      return res.status(500).json({ error: "Failed to update program details." });
    }
  });
  app2.patch("/api/admin/programs/:id/publish", requireAdminAuth2, (req, res) => {
    const { is_published } = req.body || {};
    const status = is_published ? 1 : 0;
    const now = (/* @__PURE__ */ new Date()).toISOString();
    const info = db2.prepare("UPDATE programs SET is_published = ?, updated_at = ? WHERE id = ?").run(status, now, req.params.id);
    if (info.changes === 0) {
      return res.status(404).json({ error: "Program record not found." });
    }
    broadcastProgramsUpdated2();
    return res.json({
      ok: true,
      message: `Program ${status ? "published to live site" : "moved to draft"} successfully.`,
      isPublished: Boolean(status)
    });
  });
  app2.put("/api/admin/programs-reorder", requireAdminAuth2, (req, res) => {
    const { items } = req.body || {};
    if (!Array.isArray(items)) {
      return res.status(400).json({ error: "Items array is required for reordering." });
    }
    const now = (/* @__PURE__ */ new Date()).toISOString();
    for (const item of items) {
      if (item.id && typeof item.display_order === "number") {
        db2.prepare("UPDATE programs SET display_order = ?, updated_at = ? WHERE id = ?").run(
          item.display_order,
          now,
          item.id
        );
      }
    }
    broadcastProgramsUpdated2();
    return res.json({ ok: true, message: "Programs display order updated successfully." });
  });
  app2.delete("/api/admin/programs/:id", requireAdminAuth2, (req, res) => {
    const programId = req.params.id;
    const existing = db2.prepare("SELECT * FROM programs WHERE id = ?").get(programId);
    if (!existing) {
      return res.status(404).json({ error: "Program not found." });
    }
    const orderCount = db2.prepare("SELECT COUNT(*) as count FROM orders WHERE program_id = ?").get(programId)?.count || 0;
    if (orderCount > 0) {
      const now = (/* @__PURE__ */ new Date()).toISOString();
      db2.prepare("UPDATE programs SET is_archived = 1, is_published = 0, updated_at = ? WHERE id = ?").run(now, programId);
      broadcastProgramsUpdated2();
      return res.json({
        ok: true,
        message: `Program '${existing.name}' has been archived and removed from public listings (historical purchase records preserved).`,
        archived: true
      });
    } else {
      db2.prepare("DELETE FROM programs WHERE id = ?").run(programId);
      broadcastProgramsUpdated2();
      return res.json({
        ok: true,
        message: `Program '${existing.name}' has been permanently deleted.`,
        deleted: true
      });
    }
  });
  app2.get("/api/admin/currency-settings", requireAdminAuth2, async (req, res) => {
    try {
      const data = await getExchangeRates(db2);
      return res.json({ ok: true, ...data });
    } catch (err) {
      return res.status(500).json({ error: "Failed to retrieve currency configuration." });
    }
  });
  app2.put("/api/admin/currency-settings", requireAdminAuth2, async (req, res) => {
    try {
      const {
        defaultCurrency,
        supportedCurrencies,
        supportedCheckoutCurrencies,
        markupPercent,
        refreshIntervalHours
      } = req.body || {};
      const now = (/* @__PURE__ */ new Date()).toISOString();
      const existing = db2.prepare("SELECT * FROM currency_settings WHERE id = 1").get();
      const defCurr = (defaultCurrency || existing?.default_currency || "AUD").toUpperCase();
      const suppCurr = Array.isArray(supportedCurrencies) ? JSON.stringify(supportedCurrencies) : existing?.supported_currencies;
      const suppCheckout = Array.isArray(supportedCheckoutCurrencies) ? JSON.stringify(supportedCheckoutCurrencies) : existing?.supported_checkout_currencies;
      const markup = typeof markupPercent === "number" ? markupPercent : existing?.markup_percent || 0;
      const interval = typeof refreshIntervalHours === "number" ? refreshIntervalHours : existing?.refresh_interval_hours || 12;
      db2.prepare(`
        UPDATE currency_settings SET
          default_currency = ?,
          supported_currencies = ?,
          supported_checkout_currencies = ?,
          markup_percent = ?,
          refresh_interval_hours = ?
        WHERE id = 1
      `).run(defCurr, suppCurr, suppCheckout, markup, interval);
      broadcastProgramsUpdated2();
      const updated = await getExchangeRates(db2);
      return res.json({
        ok: true,
        message: "Currency settings saved successfully!",
        ...updated
      });
    } catch (err) {
      return res.status(500).json({ error: "Failed to update currency settings." });
    }
  });
  app2.post("/api/admin/currency/refresh-rates", requireAdminAuth2, async (req, res) => {
    try {
      const updated = await getExchangeRates(db2, true);
      broadcastProgramsUpdated2();
      return res.json({
        ok: true,
        message: "Live exchange rates fetched and cached successfully.",
        ...updated
      });
    } catch (err) {
      return res.status(500).json({ error: "Failed to refresh exchange rates." });
    }
  });
  app2.get("/api/admin/orders", requireAdminAuth2, (req, res) => {
    try {
      const orders = db2.prepare("SELECT * FROM orders ORDER BY created_at DESC LIMIT 100").all();
      const totalPaid = db2.prepare("SELECT COUNT(*) as count, SUM(charged_amount) as total FROM orders WHERE payment_status = 'paid'").get();
      const pendingCount = db2.prepare("SELECT COUNT(*) as count FROM orders WHERE payment_status = 'pending'").get().count;
      return res.json({
        ok: true,
        orders,
        stats: {
          paidCount: totalPaid.count || 0,
          pendingCount: pendingCount || 0,
          totalRevenue: totalPaid.total || 0
        }
      });
    } catch (err) {
      return res.status(500).json({ error: "Failed to retrieve transactions." });
    }
  });
}

// server/journey-api.js
function mapRowToJourneyCard(row) {
  return {
    id: row.id,
    number: row.number || row.card_number || "01",
    phase: row.phase || "ORIGIN",
    title: row.title || "",
    quote: row.quote || "",
    story: row.story || "",
    image: row.image || "/images/journey/card-01.jpg",
    displayOrder: Number(row.display_order) || 1,
    isPublished: Boolean(row.is_published),
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}
function registerJourneyRoutes(app2, db2, requireAdminAuth2, broadcastJourneyCardsUpdated2) {
  app2.get("/api/journey-cards", (req, res) => {
    try {
      const rows = db2.prepare("SELECT * FROM journey_cards WHERE is_published = 1 ORDER BY display_order ASC, created_at ASC").all();
      const cards = rows.map((r) => mapRowToJourneyCard(r));
      return res.json({ ok: true, cards });
    } catch (err) {
      console.error("[GET /api/journey-cards error]:", err);
      return res.status(500).json({ error: "Failed to retrieve coach journey cards." });
    }
  });
  app2.get("/api/journey-cards/:id", (req, res) => {
    try {
      const row = db2.prepare("SELECT * FROM journey_cards WHERE id = ? AND is_published = 1").get(req.params.id);
      if (!row) {
        return res.status(404).json({ error: "Milestone card not found or not published." });
      }
      return res.json({ ok: true, card: mapRowToJourneyCard(row) });
    } catch (err) {
      return res.status(500).json({ error: "Failed to retrieve milestone card." });
    }
  });
  app2.get("/api/admin/journey-cards", requireAdminAuth2, (req, res) => {
    try {
      const rows = db2.prepare("SELECT * FROM journey_cards ORDER BY display_order ASC, created_at ASC").all();
      const cards = rows.map((r) => mapRowToJourneyCard(r));
      const totalCount = cards.length;
      const publishedCount = cards.filter((c) => c.isPublished).length;
      const draftCount = totalCount - publishedCount;
      return res.json({
        ok: true,
        cards,
        stats: {
          totalCount,
          publishedCount,
          draftCount
        }
      });
    } catch (err) {
      console.error("[Admin GET /api/admin/journey-cards error]:", err);
      return res.status(500).json({ error: "Failed to fetch journey cards." });
    }
  });
  app2.get("/api/admin/journey-cards/:id", requireAdminAuth2, (req, res) => {
    try {
      const row = db2.prepare("SELECT * FROM journey_cards WHERE id = ?").get(req.params.id);
      if (!row) {
        return res.status(404).json({ error: "Milestone card not found." });
      }
      return res.json({ ok: true, card: mapRowToJourneyCard(row) });
    } catch (err) {
      return res.status(500).json({ error: "Failed to load milestone card." });
    }
  });
  app2.post("/api/admin/journey-cards", requireAdminAuth2, (req, res) => {
    try {
      const b = req.body || {};
      const title = (b.title || "").trim();
      const phase = (b.phase || "").trim().toUpperCase();
      const quote = (b.quote || "").trim();
      const story = (b.story || "").trim();
      let image = (b.image || "").trim();
      let cardNumber = (b.number || b.card_number || "").trim();
      if (!title) {
        return res.status(400).json({ error: "Milestone card title is required." });
      }
      if (!phase) {
        return res.status(400).json({ error: "Milestone phase is required (e.g., ORIGIN, RESOLVE)." });
      }
      if (!quote) {
        return res.status(400).json({ error: "Milestone golden quote is required." });
      }
      if (!story) {
        return res.status(400).json({ error: "Milestone narrative story is required." });
      }
      if (!image) {
        image = "/images/journey/card-01.jpg";
      }
      const maxOrderRow = db2.prepare("SELECT MAX(display_order) as maxOrder FROM journey_cards").get();
      const nextOrder = (maxOrderRow?.maxOrder || 0) + 1;
      const displayOrder = b.display_order !== void 0 ? Number(b.display_order) : nextOrder;
      if (!cardNumber) {
        cardNumber = displayOrder < 10 ? `0${displayOrder}` : `${displayOrder}`;
      }
      const cardId = b.id && b.id.trim() ? b.id.trim().toLowerCase().replace(/[^a-z0-9_-]/g, "-") : `card-${Date.now().toString(36)}-${Math.random().toString(36).substring(2, 6)}`;
      const isPublished = b.is_published !== void 0 ? b.is_published ? 1 : 0 : 1;
      const now = (/* @__PURE__ */ new Date()).toISOString();
      db2.prepare(`
        INSERT INTO journey_cards (
          id, number, phase, title, quote, story, image,
          display_order, is_published, created_at, updated_at
        ) VALUES (
          ?, ?, ?, ?, ?, ?, ?,
          ?, ?, ?, ?
        )
      `).run(
        cardId,
        cardNumber,
        phase,
        title,
        quote,
        story,
        image,
        displayOrder,
        isPublished,
        now,
        now
      );
      const createdRow = db2.prepare("SELECT * FROM journey_cards WHERE id = ?").get(cardId);
      broadcastJourneyCardsUpdated2?.();
      return res.status(201).json({
        ok: true,
        card: mapRowToJourneyCard(createdRow),
        message: "Coach journey milestone card created successfully."
      });
    } catch (err) {
      console.error("[POST /api/admin/journey-cards error]:", err);
      return res.status(500).json({ error: "Failed to create journey milestone card." });
    }
  });
  app2.put("/api/admin/journey-cards/:id", requireAdminAuth2, (req, res) => {
    try {
      const cardId = req.params.id;
      const existing = db2.prepare("SELECT * FROM journey_cards WHERE id = ?").get(cardId);
      if (!existing) {
        return res.status(404).json({ error: "Milestone card not found." });
      }
      const b = req.body || {};
      const title = b.title !== void 0 ? String(b.title).trim() : existing.title;
      const phase = b.phase !== void 0 ? String(b.phase).trim().toUpperCase() : existing.phase;
      const quote = b.quote !== void 0 ? String(b.quote).trim() : existing.quote;
      const story = b.story !== void 0 ? String(b.story).trim() : existing.story;
      const image = b.image !== void 0 ? String(b.image).trim() : existing.image;
      const cardNumber = b.number !== void 0 || b.card_number !== void 0 ? String(b.number || b.card_number).trim() : existing.number || existing.card_number || "01";
      const displayOrder = b.display_order !== void 0 ? Number(b.display_order) : existing.display_order;
      const isPublished = b.is_published !== void 0 ? b.is_published ? 1 : 0 : existing.is_published;
      const now = (/* @__PURE__ */ new Date()).toISOString();
      if (!title || !phase || !quote || !story) {
        return res.status(400).json({ error: "Title, phase, quote, and story cannot be blank." });
      }
      db2.prepare(`
        UPDATE journey_cards SET
          number = ?,
          phase = ?,
          title = ?,
          quote = ?,
          story = ?,
          image = ?,
          display_order = ?,
          is_published = ?,
          updated_at = ?
        WHERE id = ?
      `).run(
        cardNumber,
        phase,
        title,
        quote,
        story,
        image,
        displayOrder,
        isPublished,
        now,
        cardId
      );
      const updatedRow = db2.prepare("SELECT * FROM journey_cards WHERE id = ?").get(cardId);
      broadcastJourneyCardsUpdated2?.();
      return res.json({
        ok: true,
        card: mapRowToJourneyCard(updatedRow),
        message: "Coach journey milestone card updated successfully."
      });
    } catch (err) {
      console.error("[PUT /api/admin/journey-cards/:id error]:", err);
      return res.status(500).json({ error: "Failed to update journey milestone card." });
    }
  });
  app2.patch("/api/admin/journey-cards/:id/publish", requireAdminAuth2, (req, res) => {
    try {
      const cardId = req.params.id;
      const existing = db2.prepare("SELECT * FROM journey_cards WHERE id = ?").get(cardId);
      if (!existing) {
        return res.status(404).json({ error: "Milestone card not found." });
      }
      const nextStatus = req.body?.is_published !== void 0 ? req.body.is_published ? 1 : 0 : existing.is_published ? 0 : 1;
      const now = (/* @__PURE__ */ new Date()).toISOString();
      db2.prepare("UPDATE journey_cards SET is_published = ?, updated_at = ? WHERE id = ?").run(nextStatus, now, cardId);
      broadcastJourneyCardsUpdated2?.();
      return res.json({
        ok: true,
        isPublished: Boolean(nextStatus),
        message: `Milestone card ${nextStatus ? "published live" : "saved to draft"}.`
      });
    } catch (err) {
      return res.status(500).json({ error: "Failed to update publish status." });
    }
  });
  app2.put("/api/admin/journey-cards-reorder", requireAdminAuth2, (req, res) => {
    try {
      const { cardIds } = req.body || {};
      if (!Array.isArray(cardIds) || cardIds.length === 0) {
        return res.status(400).json({ error: "List of card IDs is required for reordering." });
      }
      const updateStmt = db2.prepare("UPDATE journey_cards SET display_order = ?, updated_at = ? WHERE id = ?");
      const now = (/* @__PURE__ */ new Date()).toISOString();
      for (let i = 0; i < cardIds.length; i++) {
        updateStmt.run(i + 1, now, cardIds[i]);
      }
      broadcastJourneyCardsUpdated2?.();
      return res.json({ ok: true, message: "Milestone card order updated successfully." });
    } catch (err) {
      return res.status(500).json({ error: "Failed to reorder milestone cards." });
    }
  });
  app2.delete("/api/admin/journey-cards/:id", requireAdminAuth2, (req, res) => {
    try {
      const cardId = req.params.id;
      const existing = db2.prepare("SELECT * FROM journey_cards WHERE id = ?").get(cardId);
      if (!existing) {
        return res.status(404).json({ error: "Milestone card not found." });
      }
      db2.prepare("DELETE FROM journey_cards WHERE id = ?").run(cardId);
      broadcastJourneyCardsUpdated2?.();
      return res.json({ ok: true, message: "Milestone card deleted successfully." });
    } catch (err) {
      console.error("[DELETE /api/admin/journey-cards/:id error]:", err);
      return res.status(500).json({ error: "Failed to delete milestone card." });
    }
  });
}

// server/server.js
var envPath = path.join(process.cwd(), ".env");
if (fs.existsSync(envPath)) {
  const envContent = fs.readFileSync(envPath, "utf8");
  envContent.split("\n").forEach((line) => {
    const trimmed = line.trim();
    if (trimmed && !trimmed.startsWith("#")) {
      const [key, ...vals] = trimmed.split("=");
      if (key && vals.length > 0) {
        process.env[key.trim()] = vals.join("=").trim();
      }
    }
  });
}
var JWT_SECRET = process.env.JWT_SECRET || "utsav_admin_jwt_secret_key_2026_fitness_default";
var dbDir = path.join(process.cwd(), "server", "data");
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}
var dbPath = path.join(dbDir, "fitness.db");
var db = new DatabaseSync(dbPath);
initDatabase(db);
var uploadDir = path.join(process.cwd(), "public", "uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}
var storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase() || ".jpg";
    const cleanBase = path.basename(file.originalname, ext).toLowerCase().replace(/[^a-z0-9_-]/g, "-");
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e5)}`;
    cb(null, `${cleanBase}-${unique}${ext}`);
  }
});
var upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
  // 10MB limit
  fileFilter: (req, file, cb) => {
    const allowed = ["image/jpeg", "image/png", "image/webp", "image/gif"];
    if (allowed.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Only JPEG, PNG, WEBP, and GIF images are permitted."));
    }
  }
});
var sseClients = /* @__PURE__ */ new Set();
function broadcastTransformationsUpdated() {
  const message = `data: ${JSON.stringify({ type: "TRANSFORMATIONS_UPDATED", timestamp: Date.now() })}

`;
  for (const client of sseClients) {
    try {
      client.write(message);
    } catch {
      sseClients.delete(client);
    }
  }
}
function broadcastProgramsUpdated() {
  const message = `data: ${JSON.stringify({ type: "PROGRAMS_UPDATED", timestamp: Date.now() })}

`;
  for (const client of sseClients) {
    try {
      client.write(message);
    } catch {
      sseClients.delete(client);
    }
  }
}
function broadcastJourneyCardsUpdated() {
  const message = `data: ${JSON.stringify({ type: "JOURNEY_CARDS_UPDATED", timestamp: Date.now() })}

`;
  for (const client of sseClients) {
    try {
      client.write(message);
    } catch {
      sseClients.delete(client);
    }
  }
}
function mapRowToClient(row, index = 0) {
  let customMetrics = [];
  try {
    if (row.custom_metrics) {
      customMetrics = JSON.parse(row.custom_metrics);
    }
  } catch {
    customMetrics = [];
  }
  const specs = customMetrics.length > 0 ? customMetrics : [
    { label: "COACH", value: row.coach_name || "Utsav" },
    { label: "TIMELINE", value: row.timeline || "12 Weeks", highlight: "gold" },
    { label: "APPROACH", value: row.approach || "Personalized Diet Plan" },
    { label: "FOUNDATION", value: row.foundation || "Zero Starvation \u2022 Injury-Aware", highlight: "lime" },
    { label: "WAIST DROP", value: row.waist_drop || "-3.5 Inches" },
    { label: "ADHERENCE", value: row.adherence || "96% Weekly Logs" }
  ];
  const sliderData = {
    beforeImage: row.before_image,
    afterImage: row.after_image,
    beforeLabel: row.before_label || "INITIAL // START",
    afterLabel: row.after_label || "CURRENT // RESULT",
    beforeCaption: row.before_caption || "BASELINE",
    afterCaption: row.after_caption || "RESULT",
    duration: row.duration || "12 WEEKS",
    clientName: row.client_name
  };
  const wheelAngles = [180, 135, 90, 45, 0, 315, 270, 225];
  const baseAngle = wheelAngles[index % wheelAngles.length] ?? 180;
  return {
    id: row.id,
    index,
    number: String(index + 1).padStart(2, "0"),
    clientName: row.client_name,
    category: row.category,
    eyebrow: row.eyebrow || row.category,
    headline: row.headline,
    headlineAccent: row.headline_accent || "",
    quote: row.quote,
    fullStory: row.full_story || "",
    coachName: row.coach_name || "Utsav",
    isSlider: Boolean(row.is_slider),
    sliderData,
    beforeImage: row.before_image,
    afterImage: row.after_image,
    thumbnail: row.after_image || row.before_image,
    podBadge: row.pod_badge || "TRANSFORMATION",
    duration: row.duration || "12 WEEKS",
    timeline: row.timeline || "",
    approach: row.approach || "",
    foundation: row.foundation || "",
    waistDrop: row.waist_drop || "",
    adherence: row.adherence || "",
    customMetrics,
    specs,
    isPublished: Boolean(row.is_published),
    isFeaturedWheel: Boolean(row.is_featured_wheel),
    wheelOrder: row.wheel_order || 1,
    hasClientConsent: Boolean(row.has_client_consent),
    baseAngle,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}
function requireAdminAuth(req, res, next) {
  let token = null;
  if (req.cookies && req.cookies.admin_token) {
    token = req.cookies.admin_token;
  } else if (req.headers.authorization && req.headers.authorization.startsWith("Bearer ")) {
    token = req.headers.authorization.substring(7).trim();
  }
  if (!token) {
    return res.status(401).json({ error: "Unauthorized. Admin authentication token required." });
  }
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    const admin = db.prepare("SELECT id, username, email FROM admins WHERE id = ?").get(decoded.id);
    if (!admin) {
      return res.status(401).json({ error: "Unauthorized. Admin account not found." });
    }
    req.admin = admin;
    next();
  } catch (err) {
    return res.status(401).json({ error: "Unauthorized. Session expired or invalid token." });
  }
}
var app = express();
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));
app.use(cookieParser());
app.post("/api/admin/login", (req, res) => {
  const { username, password } = req.body || {};
  const ip = req.ip || req.headers["x-forwarded-for"] || req.socket.remoteAddress || "unknown";
  if (!username || !password) {
    return res.status(400).json({ error: "Username and password are required." });
  }
  const fifteenMinutesAgo = new Date(Date.now() - 15 * 60 * 1e3).toISOString();
  const failedAttempts = db.prepare("SELECT COUNT(*) as count FROM login_attempts WHERE ip = ? AND success = 0 AND attempted_at > ?").get(ip, fifteenMinutesAgo);
  if (failedAttempts && failedAttempts.count >= 5) {
    return res.status(429).json({
      error: "Too many failed login attempts. Please wait 15 minutes before trying again."
    });
  }
  const cleanUser = String(username).trim();
  const admin = db.prepare("SELECT * FROM admins WHERE username = ? OR email = ?").get(cleanUser, cleanUser);
  if (!admin || !bcrypt.compareSync(String(password), admin.password_hash)) {
    db.prepare("INSERT INTO login_attempts (ip, attempted_at, success) VALUES (?, ?, 0)").run(
      ip,
      (/* @__PURE__ */ new Date()).toISOString()
    );
    return res.status(401).json({ error: "Invalid administrator credentials." });
  }
  const now = (/* @__PURE__ */ new Date()).toISOString();
  db.prepare("INSERT INTO login_attempts (ip, attempted_at, success) VALUES (?, ?, 1)").run(ip, now);
  db.prepare("UPDATE admins SET last_login = ? WHERE id = ?").run(now, admin.id);
  const token = jwt.sign(
    { id: admin.id, username: admin.username, email: admin.email, role: "admin" },
    JWT_SECRET,
    { expiresIn: "8h" }
  );
  res.cookie("admin_token", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 8 * 60 * 60 * 1e3,
    path: "/"
  });
  return res.json({
    ok: true,
    token,
    admin: {
      id: admin.id,
      username: admin.username,
      email: admin.email,
      role: "admin"
    },
    message: "Authentication successful."
  });
});
app.get("/api/admin/me", requireAdminAuth, (req, res) => {
  return res.json({
    ok: true,
    admin: {
      id: req.admin.id,
      username: req.admin.username,
      email: req.admin.email,
      role: "admin"
    }
  });
});
app.post("/api/admin/logout", (req, res) => {
  res.clearCookie("admin_token", {
    httpOnly: true,
    sameSite: "lax",
    path: "/"
  });
  return res.json({ ok: true, message: "Logged out successfully." });
});
app.get("/api/admin/stats", requireAdminAuth, (req, res) => {
  const total = db.prepare("SELECT COUNT(*) as count FROM transformations").get().count;
  const published = db.prepare("SELECT COUNT(*) as count FROM transformations WHERE is_published = 1").get().count;
  const featured = db.prepare("SELECT COUNT(*) as count FROM transformations WHERE is_featured_wheel = 1").get().count;
  const drafts = db.prepare("SELECT COUNT(*) as count FROM transformations WHERE is_published = 0").get().count;
  return res.json({
    stats: {
      totalClients: total,
      publishedCount: published,
      featuredWheelCount: featured,
      draftCount: drafts
    }
  });
});
app.get("/api/admin/transformations", requireAdminAuth, (req, res) => {
  const { q, status, wheel } = req.query || {};
  let query = "SELECT * FROM transformations WHERE 1=1";
  const params = [];
  if (q && String(q).trim()) {
    query += " AND (client_name LIKE ? OR headline LIKE ? OR quote LIKE ? OR category LIKE ?)";
    const term = `%${String(q).trim()}%`;
    params.push(term, term, term, term);
  }
  if (status === "published") {
    query += " AND is_published = 1";
  } else if (status === "draft") {
    query += " AND is_published = 0";
  }
  if (wheel === "wheel") {
    query += " AND is_featured_wheel = 1";
  } else if (wheel === "not_wheel") {
    query += " AND is_featured_wheel = 0";
  }
  query += " ORDER BY wheel_order ASC, created_at DESC";
  const rows = db.prepare(query).all(...params);
  const clients = rows.map((r, i) => mapRowToClient(r, i));
  return res.json({ clients });
});
app.get("/api/admin/transformations/:id", requireAdminAuth, (req, res) => {
  const row = db.prepare("SELECT * FROM transformations WHERE id = ?").get(req.params.id);
  if (!row) {
    return res.status(404).json({ error: "Client transformation not found." });
  }
  return res.json({ client: mapRowToClient(row) });
});
app.post("/api/admin/transformations", requireAdminAuth, (req, res) => {
  const body = req.body || {};
  const clientName = (body.client_name || body.clientName || "").trim();
  if (!clientName) {
    return res.status(400).json({ error: "Client name is required." });
  }
  let id = (body.id || "").toLowerCase().replace(/[^a-z0-9]/g, "-").replace(/^-+|-+$/g, "");
  if (!id) {
    id = clientName.toLowerCase().replace(/[^a-z0-9]/g, "-").replace(/^-+|-+$/g, "");
  }
  let finalId = id;
  let count = 1;
  while (db.prepare("SELECT id FROM transformations WHERE id = ?").get(finalId)) {
    finalId = `${id}-${count++}`;
  }
  const now = (/* @__PURE__ */ new Date()).toISOString();
  const maxOrderRow = db.prepare("SELECT MAX(wheel_order) as maxOrder FROM transformations").get();
  const nextOrder = (maxOrderRow?.maxOrder || 0) + 1;
  const category = (body.category || "CLIENT TRANSFORMATION // RECOMP").trim();
  const eyebrow = (body.eyebrow || category).trim();
  const headline = (body.headline || `${clientName}'s Transformation`).trim();
  const headlineAccent = (body.headline_accent || body.headlineAccent || "").trim();
  const quote = (body.quote || "").trim();
  const fullStory = (body.full_story || body.fullStory || "").trim();
  const coachName = (body.coach_name || body.coachName || "Utsav").trim();
  const isSlider = body.is_slider !== void 0 ? body.is_slider ? 1 : 0 : 1;
  const beforeImage = body.before_image || body.beforeImage || "/images/prateek-before.jpg";
  const afterImage = body.after_image || body.afterImage || "/images/prateek-after.jpg";
  const beforeLabel = (body.before_label || body.beforeLabel || "INITIAL // START").trim();
  const afterLabel = (body.after_label || body.afterLabel || "CURRENT // RESULT").trim();
  const beforeCaption = (body.before_caption || body.beforeCaption || "BASELINE").trim();
  const afterCaption = (body.after_caption || body.afterCaption || "RESULT").trim();
  const duration = (body.duration || "12 WEEKS").trim();
  const podBadge = (body.pod_badge || body.podBadge || "TRANSFORMATION").trim();
  const timeline = (body.timeline || "").trim();
  const approach = (body.approach || "").trim();
  const foundation = (body.foundation || "").trim();
  const waistDrop = (body.waist_drop || body.waistDrop || "").trim();
  const adherence = (body.adherence || "").trim();
  let customMetricsStr = "[]";
  if (Array.isArray(body.custom_metrics || body.customMetrics)) {
    customMetricsStr = JSON.stringify(body.custom_metrics || body.customMetrics);
  } else if (body.specs && Array.isArray(body.specs)) {
    customMetricsStr = JSON.stringify(body.specs);
  }
  const isPublished = body.is_published !== void 0 ? body.is_published ? 1 : 0 : 1;
  const isFeaturedWheel = body.is_featured_wheel !== void 0 ? body.is_featured_wheel ? 1 : 0 : 1;
  const wheelOrder = typeof body.wheel_order === "number" ? body.wheel_order : nextOrder;
  const hasClientConsent = body.has_client_consent !== void 0 ? body.has_client_consent ? 1 : 0 : 1;
  db.prepare(`
    INSERT INTO transformations (
      id, client_name, category, eyebrow, headline, headline_accent, quote, full_story,
      coach_name, is_slider, before_image, after_image, before_label, after_label,
      before_caption, after_caption, duration, pod_badge, timeline, approach, foundation,
      waist_drop, adherence, custom_metrics, is_published, is_featured_wheel, wheel_order,
      has_client_consent, created_at, updated_at
    ) VALUES (
      ?, ?, ?, ?, ?, ?, ?, ?,
      ?, ?, ?, ?, ?, ?,
      ?, ?, ?, ?, ?, ?, ?,
      ?, ?, ?, ?, ?, ?,
      ?, ?, ?
    )
  `).run(
    finalId,
    clientName,
    category,
    eyebrow,
    headline,
    headlineAccent,
    quote,
    fullStory,
    coachName,
    isSlider,
    beforeImage,
    afterImage,
    beforeLabel,
    afterLabel,
    beforeCaption,
    afterCaption,
    duration,
    podBadge,
    timeline,
    approach,
    foundation,
    waistDrop,
    adherence,
    customMetricsStr,
    isPublished,
    isFeaturedWheel,
    wheelOrder,
    hasClientConsent,
    now,
    now
  );
  broadcastTransformationsUpdated();
  const created = db.prepare("SELECT * FROM transformations WHERE id = ?").get(finalId);
  return res.status(201).json({
    ok: true,
    message: "Transformation record added successfully!",
    client: mapRowToClient(created)
  });
});
app.put("/api/admin/transformations/:id", requireAdminAuth, (req, res) => {
  const existing = db.prepare("SELECT * FROM transformations WHERE id = ?").get(req.params.id);
  if (!existing) {
    return res.status(404).json({ error: "Client record not found." });
  }
  const body = req.body || {};
  const clientName = (body.client_name || body.clientName || existing.client_name).trim();
  const category = (body.category || existing.category).trim();
  const eyebrow = (body.eyebrow || existing.eyebrow || category).trim();
  const headline = (body.headline || existing.headline).trim();
  const headlineAccent = (body.headline_accent !== void 0 ? body.headline_accent : existing.headline_accent) || "";
  const quote = (body.quote !== void 0 ? body.quote : existing.quote).trim();
  const fullStory = (body.full_story !== void 0 ? body.full_story : existing.full_story) || "";
  const coachName = (body.coach_name || existing.coach_name || "Utsav").trim();
  const isSlider = body.is_slider !== void 0 ? body.is_slider ? 1 : 0 : existing.is_slider;
  const beforeImage = body.before_image || body.beforeImage || existing.before_image;
  const afterImage = body.after_image || body.afterImage || existing.after_image;
  const beforeLabel = (body.before_label || existing.before_label || "INITIAL // START").trim();
  const afterLabel = (body.after_label || existing.after_label || "CURRENT // RESULT").trim();
  const beforeCaption = (body.before_caption || existing.before_caption || "BASELINE").trim();
  const afterCaption = (body.after_caption || existing.after_caption || "RESULT").trim();
  const duration = (body.duration || existing.duration || "12 WEEKS").trim();
  const podBadge = (body.pod_badge || existing.pod_badge || "TRANSFORMATION").trim();
  const timeline = (body.timeline !== void 0 ? body.timeline : existing.timeline) || "";
  const approach = (body.approach !== void 0 ? body.approach : existing.approach) || "";
  const foundation = (body.foundation !== void 0 ? body.foundation : existing.foundation) || "";
  const waistDrop = (body.waist_drop !== void 0 ? body.waist_drop : existing.waist_drop) || "";
  const adherence = (body.adherence !== void 0 ? body.adherence : existing.adherence) || "";
  let customMetricsStr = existing.custom_metrics || "[]";
  if (Array.isArray(body.custom_metrics || body.customMetrics)) {
    customMetricsStr = JSON.stringify(body.custom_metrics || body.customMetrics);
  } else if (body.specs && Array.isArray(body.specs)) {
    customMetricsStr = JSON.stringify(body.specs);
  }
  const isPublished = body.is_published !== void 0 ? body.is_published ? 1 : 0 : existing.is_published;
  const isFeaturedWheel = body.is_featured_wheel !== void 0 ? body.is_featured_wheel ? 1 : 0 : existing.is_featured_wheel;
  const wheelOrder = typeof body.wheel_order === "number" ? body.wheel_order : existing.wheel_order;
  const hasClientConsent = body.has_client_consent !== void 0 ? body.has_client_consent ? 1 : 0 : existing.has_client_consent;
  const now = (/* @__PURE__ */ new Date()).toISOString();
  db.prepare(`
    UPDATE transformations SET
      client_name = ?, category = ?, eyebrow = ?, headline = ?, headline_accent = ?,
      quote = ?, full_story = ?, coach_name = ?, is_slider = ?, before_image = ?,
      after_image = ?, before_label = ?, after_label = ?, before_caption = ?,
      after_caption = ?, duration = ?, pod_badge = ?, timeline = ?, approach = ?,
      foundation = ?, waist_drop = ?, adherence = ?, custom_metrics = ?,
      is_published = ?, is_featured_wheel = ?, wheel_order = ?, has_client_consent = ?,
      updated_at = ?
    WHERE id = ?
  `).run(
    clientName,
    category,
    eyebrow,
    headline,
    headlineAccent,
    quote,
    fullStory,
    coachName,
    isSlider,
    beforeImage,
    afterImage,
    beforeLabel,
    afterLabel,
    beforeCaption,
    afterCaption,
    duration,
    podBadge,
    timeline,
    approach,
    foundation,
    waistDrop,
    adherence,
    customMetricsStr,
    isPublished,
    isFeaturedWheel,
    wheelOrder,
    hasClientConsent,
    now,
    req.params.id
  );
  broadcastTransformationsUpdated();
  return res.json({
    ok: true,
    message: "Transformation details updated successfully!"
  });
});
app.patch("/api/admin/transformations/:id/publish", requireAdminAuth, (req, res) => {
  const { is_published } = req.body || {};
  const status = is_published ? 1 : 0;
  const now = (/* @__PURE__ */ new Date()).toISOString();
  const info = db.prepare("UPDATE transformations SET is_published = ?, updated_at = ? WHERE id = ?").run(status, now, req.params.id);
  if (info.changes === 0) {
    return res.status(404).json({ error: "Client record not found." });
  }
  broadcastTransformationsUpdated();
  return res.json({
    ok: true,
    message: `Transformation ${status ? "published" : "moved to draft"} successfully.`
  });
});
app.patch("/api/admin/transformations/:id/wheel", requireAdminAuth, (req, res) => {
  const { is_featured_wheel } = req.body || {};
  const status = is_featured_wheel ? 1 : 0;
  const now = (/* @__PURE__ */ new Date()).toISOString();
  const info = db.prepare("UPDATE transformations SET is_featured_wheel = ?, updated_at = ? WHERE id = ?").run(status, now, req.params.id);
  if (info.changes === 0) {
    return res.status(404).json({ error: "Client record not found." });
  }
  broadcastTransformationsUpdated();
  return res.json({
    ok: true,
    message: `Transformation ${status ? "added to" : "removed from"} circular wheel.`
  });
});
app.put("/api/admin/transformations-reorder", requireAdminAuth, (req, res) => {
  const { items } = req.body || {};
  if (!Array.isArray(items)) {
    return res.status(400).json({ error: "Items array is required for reordering." });
  }
  const now = (/* @__PURE__ */ new Date()).toISOString();
  for (const item of items) {
    if (item.id && typeof item.wheel_order === "number") {
      db.prepare("UPDATE transformations SET wheel_order = ?, updated_at = ? WHERE id = ?").run(
        item.wheel_order,
        now,
        item.id
      );
    }
  }
  broadcastTransformationsUpdated();
  return res.json({ ok: true, message: "Wheel display order updated successfully." });
});
app.delete("/api/admin/transformations/:id", requireAdminAuth, (req, res) => {
  const info = db.prepare("DELETE FROM transformations WHERE id = ?").run(req.params.id);
  if (info.changes === 0) {
    return res.status(404).json({ error: "Client record not found." });
  }
  broadcastTransformationsUpdated();
  return res.json({ ok: true, message: "Client record permanently deleted." });
});
app.post("/api/admin/upload", requireAdminAuth, upload.single("photo"), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: "No photograph file was provided." });
  }
  const fileUrl = `/uploads/${req.file.filename}`;
  return res.json({
    ok: true,
    url: fileUrl,
    filename: req.file.filename,
    message: "Photograph uploaded successfully."
  });
});
app.get("/api/transformations/wheel", (req, res) => {
  const rows = db.prepare("SELECT * FROM transformations WHERE is_published = 1 AND is_featured_wheel = 1 ORDER BY wheel_order ASC").all();
  const clients = rows.map((r, i) => mapRowToClient(r, i));
  return res.json({ clients });
});
app.get("/api/transformations", (req, res) => {
  const rows = db.prepare("SELECT * FROM transformations WHERE is_published = 1 ORDER BY wheel_order ASC, created_at DESC").all();
  const clients = rows.map((r, i) => mapRowToClient(r, i));
  return res.json({ clients });
});
app.get("/api/transformations/events", (req, res) => {
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.flushHeaders?.();
  sseClients.add(res);
  res.write(`data: ${JSON.stringify({ type: "CONNECTED", timestamp: Date.now() })}

`);
  req.on("close", () => {
    sseClients.delete(res);
  });
});
registerProgramRoutes(app, db, requireAdminAuth, broadcastProgramsUpdated);
registerJourneyRoutes(app, db, requireAdminAuth, broadcastJourneyCardsUpdated);
var server_default = app;

// vite.config.js
var vite_config_default = defineConfig({
  plugins: [
    react(),
    {
      name: "api-server-middleware",
      configureServer(server) {
        server.middlewares.use((req, res, next) => {
          if (req.url && req.url.startsWith("/api")) {
            return server_default(req, res, next);
          }
          next();
        });
      }
    },
    {
      name: "video-range-server",
      configureServer(server) {
        server.middlewares.use((req, res, next) => {
          const rawUrl = req.url || "";
          if (rawUrl.startsWith("/video/") || rawUrl.startsWith("/videos/")) {
            const cleanUrl = rawUrl.startsWith("/videos/") ? rawUrl.replace("/videos/", "/public/videos/") : rawUrl;
            const decodedPath = decodeURIComponent(cleanUrl.split("?")[0]);
            const filePath = path2.join(process.cwd(), decodedPath);
            if (fs2.existsSync(filePath) && fs2.statSync(filePath).isFile()) {
              const stat = fs2.statSync(filePath);
              const fileSize = stat.size;
              const range = req.headers.range;
              let contentType = "application/octet-stream";
              if (filePath.endsWith(".mp4")) contentType = "video/mp4";
              else if (filePath.endsWith(".jpg") || filePath.endsWith(".jpeg")) contentType = "image/jpeg";
              else if (filePath.endsWith(".png")) contentType = "image/png";
              else if (filePath.endsWith(".webp")) contentType = "image/webp";
              res.setHeader("Access-Control-Allow-Origin", "*");
              res.setHeader("Accept-Ranges", "bytes");
              if (range) {
                const parts = range.replace(/bytes=/, "").split("-");
                const start = parseInt(parts[0], 10);
                const end = parts[1] ? parseInt(parts[1], 10) : fileSize - 1;
                if (start >= fileSize || end >= fileSize || start > end) {
                  res.writeHead(416, {
                    "Content-Range": `bytes */${fileSize}`
                  });
                  return res.end();
                }
                const chunksize = end - start + 1;
                const file = fs2.createReadStream(filePath, { start, end });
                res.writeHead(206, {
                  "Content-Range": `bytes ${start}-${end}/${fileSize}`,
                  "Accept-Ranges": "bytes",
                  "Content-Length": chunksize,
                  "Content-Type": contentType
                });
                file.pipe(res);
                return;
              } else {
                res.writeHead(200, {
                  "Content-Length": fileSize,
                  "Content-Type": contentType,
                  "Accept-Ranges": "bytes"
                });
                fs2.createReadStream(filePath).pipe(res);
                return;
              }
            }
          }
          next();
        });
      }
    }
  ],
  server: {
    port: 5173,
    host: true,
    watch: {
      ignored: ["**/video/**", "**/public/videos/**", "**/node_modules/**", "**/*.mp4"]
    }
  }
});
export {
  vite_config_default as default
};
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsidml0ZS5jb25maWcuanMiLCAic2VydmVyL3NlcnZlci5qcyIsICJzZXJ2ZXIvaW5pdC1kYi5qcyIsICJzZXJ2ZXIvY3VycmVuY3ktc2VydmljZS5qcyIsICJzZXJ2ZXIvcGF5bWVudC1zZXJ2aWNlLmpzIiwgInNlcnZlci9wcm9ncmFtcy1hcGkuanMiLCAic2VydmVyL2pvdXJuZXktYXBpLmpzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJjb25zdCBfX3ZpdGVfaW5qZWN0ZWRfb3JpZ2luYWxfZGlybmFtZSA9IFwiQzpcXFxcVXNlcnNcXFxcSFBcXFxcT25lRHJpdmVcXFxcRGVza3RvcFxcXFxOZXcgZm9sZGVyXCI7Y29uc3QgX192aXRlX2luamVjdGVkX29yaWdpbmFsX2ZpbGVuYW1lID0gXCJDOlxcXFxVc2Vyc1xcXFxIUFxcXFxPbmVEcml2ZVxcXFxEZXNrdG9wXFxcXE5ldyBmb2xkZXJcXFxcdml0ZS5jb25maWcuanNcIjtjb25zdCBfX3ZpdGVfaW5qZWN0ZWRfb3JpZ2luYWxfaW1wb3J0X21ldGFfdXJsID0gXCJmaWxlOi8vL0M6L1VzZXJzL0hQL09uZURyaXZlL0Rlc2t0b3AvTmV3JTIwZm9sZGVyL3ZpdGUuY29uZmlnLmpzXCI7aW1wb3J0IHsgZGVmaW5lQ29uZmlnIH0gZnJvbSAndml0ZSc7XG5pbXBvcnQgcmVhY3QgZnJvbSAnQHZpdGVqcy9wbHVnaW4tcmVhY3QnO1xuaW1wb3J0IGZzIGZyb20gJ2ZzJztcbmltcG9ydCBwYXRoIGZyb20gJ3BhdGgnO1xuaW1wb3J0IHNlcnZlckFwcCBmcm9tICcuL3NlcnZlci9zZXJ2ZXIuanMnO1xuXG5leHBvcnQgZGVmYXVsdCBkZWZpbmVDb25maWcoe1xuICBwbHVnaW5zOiBbXG4gICAgcmVhY3QoKSxcbiAgICB7XG4gICAgICBuYW1lOiAnYXBpLXNlcnZlci1taWRkbGV3YXJlJyxcbiAgICAgIGNvbmZpZ3VyZVNlcnZlcihzZXJ2ZXIpIHtcbiAgICAgICAgc2VydmVyLm1pZGRsZXdhcmVzLnVzZSgocmVxLCByZXMsIG5leHQpID0+IHtcbiAgICAgICAgICBpZiAocmVxLnVybCAmJiByZXEudXJsLnN0YXJ0c1dpdGgoJy9hcGknKSkge1xuICAgICAgICAgICAgcmV0dXJuIHNlcnZlckFwcChyZXEsIHJlcywgbmV4dCk7XG4gICAgICAgICAgfVxuICAgICAgICAgIG5leHQoKTtcbiAgICAgICAgfSk7XG4gICAgICB9LFxuICAgIH0sXG4gICAge1xuICAgICAgbmFtZTogJ3ZpZGVvLXJhbmdlLXNlcnZlcicsXG4gICAgICBjb25maWd1cmVTZXJ2ZXIoc2VydmVyKSB7XG4gICAgICAgIHNlcnZlci5taWRkbGV3YXJlcy51c2UoKHJlcSwgcmVzLCBuZXh0KSA9PiB7XG4gICAgICAgICAgY29uc3QgcmF3VXJsID0gcmVxLnVybCB8fCAnJztcbiAgICAgICAgICBpZiAocmF3VXJsLnN0YXJ0c1dpdGgoJy92aWRlby8nKSB8fCByYXdVcmwuc3RhcnRzV2l0aCgnL3ZpZGVvcy8nKSkge1xuICAgICAgICAgICAgY29uc3QgY2xlYW5VcmwgPSByYXdVcmwuc3RhcnRzV2l0aCgnL3ZpZGVvcy8nKSA/IHJhd1VybC5yZXBsYWNlKCcvdmlkZW9zLycsICcvcHVibGljL3ZpZGVvcy8nKSA6IHJhd1VybDtcbiAgICAgICAgICAgIGNvbnN0IGRlY29kZWRQYXRoID0gZGVjb2RlVVJJQ29tcG9uZW50KGNsZWFuVXJsLnNwbGl0KCc/JylbMF0pO1xuICAgICAgICAgICAgY29uc3QgZmlsZVBhdGggPSBwYXRoLmpvaW4ocHJvY2Vzcy5jd2QoKSwgZGVjb2RlZFBhdGgpO1xuXG4gICAgICAgICAgICBpZiAoZnMuZXhpc3RzU3luYyhmaWxlUGF0aCkgJiYgZnMuc3RhdFN5bmMoZmlsZVBhdGgpLmlzRmlsZSgpKSB7XG4gICAgICAgICAgICAgIGNvbnN0IHN0YXQgPSBmcy5zdGF0U3luYyhmaWxlUGF0aCk7XG4gICAgICAgICAgICAgIGNvbnN0IGZpbGVTaXplID0gc3RhdC5zaXplO1xuICAgICAgICAgICAgICBjb25zdCByYW5nZSA9IHJlcS5oZWFkZXJzLnJhbmdlO1xuXG4gICAgICAgICAgICAgIGxldCBjb250ZW50VHlwZSA9ICdhcHBsaWNhdGlvbi9vY3RldC1zdHJlYW0nO1xuICAgICAgICAgICAgICBpZiAoZmlsZVBhdGguZW5kc1dpdGgoJy5tcDQnKSkgY29udGVudFR5cGUgPSAndmlkZW8vbXA0JztcbiAgICAgICAgICAgICAgZWxzZSBpZiAoZmlsZVBhdGguZW5kc1dpdGgoJy5qcGcnKSB8fCBmaWxlUGF0aC5lbmRzV2l0aCgnLmpwZWcnKSkgY29udGVudFR5cGUgPSAnaW1hZ2UvanBlZyc7XG4gICAgICAgICAgICAgIGVsc2UgaWYgKGZpbGVQYXRoLmVuZHNXaXRoKCcucG5nJykpIGNvbnRlbnRUeXBlID0gJ2ltYWdlL3BuZyc7XG4gICAgICAgICAgICAgIGVsc2UgaWYgKGZpbGVQYXRoLmVuZHNXaXRoKCcud2VicCcpKSBjb250ZW50VHlwZSA9ICdpbWFnZS93ZWJwJztcblxuICAgICAgICAgICAgICAvLyBTZXQgY2FjaGUgJiBDT1JTIGhlYWRlcnNcbiAgICAgICAgICAgICAgcmVzLnNldEhlYWRlcignQWNjZXNzLUNvbnRyb2wtQWxsb3ctT3JpZ2luJywgJyonKTtcbiAgICAgICAgICAgICAgcmVzLnNldEhlYWRlcignQWNjZXB0LVJhbmdlcycsICdieXRlcycpO1xuXG4gICAgICAgICAgICAgIGlmIChyYW5nZSkge1xuICAgICAgICAgICAgICAgIGNvbnN0IHBhcnRzID0gcmFuZ2UucmVwbGFjZSgvYnl0ZXM9LywgJycpLnNwbGl0KCctJyk7XG4gICAgICAgICAgICAgICAgY29uc3Qgc3RhcnQgPSBwYXJzZUludChwYXJ0c1swXSwgMTApO1xuICAgICAgICAgICAgICAgIGNvbnN0IGVuZCA9IHBhcnRzWzFdID8gcGFyc2VJbnQocGFydHNbMV0sIDEwKSA6IGZpbGVTaXplIC0gMTtcblxuICAgICAgICAgICAgICAgIGlmIChzdGFydCA+PSBmaWxlU2l6ZSB8fCBlbmQgPj0gZmlsZVNpemUgfHwgc3RhcnQgPiBlbmQpIHtcbiAgICAgICAgICAgICAgICAgIHJlcy53cml0ZUhlYWQoNDE2LCB7XG4gICAgICAgICAgICAgICAgICAgICdDb250ZW50LVJhbmdlJzogYGJ5dGVzICovJHtmaWxlU2l6ZX1gLFxuICAgICAgICAgICAgICAgICAgfSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm4gcmVzLmVuZCgpO1xuICAgICAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgICAgIGNvbnN0IGNodW5rc2l6ZSA9IGVuZCAtIHN0YXJ0ICsgMTtcbiAgICAgICAgICAgICAgICBjb25zdCBmaWxlID0gZnMuY3JlYXRlUmVhZFN0cmVhbShmaWxlUGF0aCwgeyBzdGFydCwgZW5kIH0pO1xuICAgICAgICAgICAgICAgIHJlcy53cml0ZUhlYWQoMjA2LCB7XG4gICAgICAgICAgICAgICAgICAnQ29udGVudC1SYW5nZSc6IGBieXRlcyAke3N0YXJ0fS0ke2VuZH0vJHtmaWxlU2l6ZX1gLFxuICAgICAgICAgICAgICAgICAgJ0FjY2VwdC1SYW5nZXMnOiAnYnl0ZXMnLFxuICAgICAgICAgICAgICAgICAgJ0NvbnRlbnQtTGVuZ3RoJzogY2h1bmtzaXplLFxuICAgICAgICAgICAgICAgICAgJ0NvbnRlbnQtVHlwZSc6IGNvbnRlbnRUeXBlLFxuICAgICAgICAgICAgICAgIH0pO1xuICAgICAgICAgICAgICAgIGZpbGUucGlwZShyZXMpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgICByZXMud3JpdGVIZWFkKDIwMCwge1xuICAgICAgICAgICAgICAgICAgJ0NvbnRlbnQtTGVuZ3RoJzogZmlsZVNpemUsXG4gICAgICAgICAgICAgICAgICAnQ29udGVudC1UeXBlJzogY29udGVudFR5cGUsXG4gICAgICAgICAgICAgICAgICAnQWNjZXB0LVJhbmdlcyc6ICdieXRlcycsXG4gICAgICAgICAgICAgICAgfSk7XG4gICAgICAgICAgICAgICAgZnMuY3JlYXRlUmVhZFN0cmVhbShmaWxlUGF0aCkucGlwZShyZXMpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgICBuZXh0KCk7XG4gICAgICAgIH0pO1xuICAgICAgfSxcbiAgICB9LFxuICBdLFxuICBzZXJ2ZXI6IHtcbiAgICBwb3J0OiA1MTczLFxuICAgIGhvc3Q6IHRydWUsXG4gICAgd2F0Y2g6IHtcbiAgICAgIGlnbm9yZWQ6IFsnKiovdmlkZW8vKionLCAnKiovcHVibGljL3ZpZGVvcy8qKicsICcqKi9ub2RlX21vZHVsZXMvKionLCAnKiovKi5tcDQnXSxcbiAgICB9LFxuICB9LFxufSk7XG4iLCAiY29uc3QgX192aXRlX2luamVjdGVkX29yaWdpbmFsX2Rpcm5hbWUgPSBcIkM6XFxcXFVzZXJzXFxcXEhQXFxcXE9uZURyaXZlXFxcXERlc2t0b3BcXFxcTmV3IGZvbGRlclxcXFxzZXJ2ZXJcIjtjb25zdCBfX3ZpdGVfaW5qZWN0ZWRfb3JpZ2luYWxfZmlsZW5hbWUgPSBcIkM6XFxcXFVzZXJzXFxcXEhQXFxcXE9uZURyaXZlXFxcXERlc2t0b3BcXFxcTmV3IGZvbGRlclxcXFxzZXJ2ZXJcXFxcc2VydmVyLmpzXCI7Y29uc3QgX192aXRlX2luamVjdGVkX29yaWdpbmFsX2ltcG9ydF9tZXRhX3VybCA9IFwiZmlsZTovLy9DOi9Vc2Vycy9IUC9PbmVEcml2ZS9EZXNrdG9wL05ldyUyMGZvbGRlci9zZXJ2ZXIvc2VydmVyLmpzXCI7aW1wb3J0IGV4cHJlc3MgZnJvbSAnZXhwcmVzcyc7XG5pbXBvcnQgY29va2llUGFyc2VyIGZyb20gJ2Nvb2tpZS1wYXJzZXInO1xuaW1wb3J0IGp3dCBmcm9tICdqc29ud2VidG9rZW4nO1xuaW1wb3J0IGJjcnlwdCBmcm9tICdiY3J5cHRqcyc7XG5pbXBvcnQgbXVsdGVyIGZyb20gJ211bHRlcic7XG5pbXBvcnQgcGF0aCBmcm9tICdwYXRoJztcbmltcG9ydCBmcyBmcm9tICdmcyc7XG5pbXBvcnQgeyBEYXRhYmFzZVN5bmMgfSBmcm9tICdub2RlOnNxbGl0ZSc7XG5pbXBvcnQgeyBpbml0RGF0YWJhc2UgfSBmcm9tICcuL2luaXQtZGIuanMnO1xuaW1wb3J0IHsgcmVnaXN0ZXJQcm9ncmFtUm91dGVzIH0gZnJvbSAnLi9wcm9ncmFtcy1hcGkuanMnO1xuaW1wb3J0IHsgcmVnaXN0ZXJKb3VybmV5Um91dGVzIH0gZnJvbSAnLi9qb3VybmV5LWFwaS5qcyc7XG5cbi8vIExvYWQgLmVudlxuY29uc3QgZW52UGF0aCA9IHBhdGguam9pbihwcm9jZXNzLmN3ZCgpLCAnLmVudicpO1xuaWYgKGZzLmV4aXN0c1N5bmMoZW52UGF0aCkpIHtcbiAgY29uc3QgZW52Q29udGVudCA9IGZzLnJlYWRGaWxlU3luYyhlbnZQYXRoLCAndXRmOCcpO1xuICBlbnZDb250ZW50LnNwbGl0KCdcXG4nKS5mb3JFYWNoKChsaW5lKSA9PiB7XG4gICAgY29uc3QgdHJpbW1lZCA9IGxpbmUudHJpbSgpO1xuICAgIGlmICh0cmltbWVkICYmICF0cmltbWVkLnN0YXJ0c1dpdGgoJyMnKSkge1xuICAgICAgY29uc3QgW2tleSwgLi4udmFsc10gPSB0cmltbWVkLnNwbGl0KCc9Jyk7XG4gICAgICBpZiAoa2V5ICYmIHZhbHMubGVuZ3RoID4gMCkge1xuICAgICAgICBwcm9jZXNzLmVudltrZXkudHJpbSgpXSA9IHZhbHMuam9pbignPScpLnRyaW0oKTtcbiAgICAgIH1cbiAgICB9XG4gIH0pO1xufVxuXG5jb25zdCBKV1RfU0VDUkVUID0gcHJvY2Vzcy5lbnYuSldUX1NFQ1JFVCB8fCAndXRzYXZfYWRtaW5fand0X3NlY3JldF9rZXlfMjAyNl9maXRuZXNzX2RlZmF1bHQnO1xuXG4vLyBEYXRhYmFzZSBzZXR1cFxuY29uc3QgZGJEaXIgPSBwYXRoLmpvaW4ocHJvY2Vzcy5jd2QoKSwgJ3NlcnZlcicsICdkYXRhJyk7XG5pZiAoIWZzLmV4aXN0c1N5bmMoZGJEaXIpKSB7XG4gIGZzLm1rZGlyU3luYyhkYkRpciwgeyByZWN1cnNpdmU6IHRydWUgfSk7XG59XG5jb25zdCBkYlBhdGggPSBwYXRoLmpvaW4oZGJEaXIsICdmaXRuZXNzLmRiJyk7XG5leHBvcnQgY29uc3QgZGIgPSBuZXcgRGF0YWJhc2VTeW5jKGRiUGF0aCk7XG5pbml0RGF0YWJhc2UoZGIpO1xuXG4vLyBVcGxvYWRzIGNvbmZpZ3VyYXRpb25cbmNvbnN0IHVwbG9hZERpciA9IHBhdGguam9pbihwcm9jZXNzLmN3ZCgpLCAncHVibGljJywgJ3VwbG9hZHMnKTtcbmlmICghZnMuZXhpc3RzU3luYyh1cGxvYWREaXIpKSB7XG4gIGZzLm1rZGlyU3luYyh1cGxvYWREaXIsIHsgcmVjdXJzaXZlOiB0cnVlIH0pO1xufVxuXG5jb25zdCBzdG9yYWdlID0gbXVsdGVyLmRpc2tTdG9yYWdlKHtcbiAgZGVzdGluYXRpb246IChyZXEsIGZpbGUsIGNiKSA9PiB7XG4gICAgY2IobnVsbCwgdXBsb2FkRGlyKTtcbiAgfSxcbiAgZmlsZW5hbWU6IChyZXEsIGZpbGUsIGNiKSA9PiB7XG4gICAgY29uc3QgZXh0ID0gcGF0aC5leHRuYW1lKGZpbGUub3JpZ2luYWxuYW1lKS50b0xvd2VyQ2FzZSgpIHx8ICcuanBnJztcbiAgICBjb25zdCBjbGVhbkJhc2UgPSBwYXRoXG4gICAgICAuYmFzZW5hbWUoZmlsZS5vcmlnaW5hbG5hbWUsIGV4dClcbiAgICAgIC50b0xvd2VyQ2FzZSgpXG4gICAgICAucmVwbGFjZSgvW15hLXowLTlfLV0vZywgJy0nKTtcbiAgICBjb25zdCB1bmlxdWUgPSBgJHtEYXRlLm5vdygpfS0ke01hdGgucm91bmQoTWF0aC5yYW5kb20oKSAqIDFlNSl9YDtcbiAgICBjYihudWxsLCBgJHtjbGVhbkJhc2V9LSR7dW5pcXVlfSR7ZXh0fWApO1xuICB9LFxufSk7XG5cbmNvbnN0IHVwbG9hZCA9IG11bHRlcih7XG4gIHN0b3JhZ2UsXG4gIGxpbWl0czogeyBmaWxlU2l6ZTogMTAgKiAxMDI0ICogMTAyNCB9LCAvLyAxME1CIGxpbWl0XG4gIGZpbGVGaWx0ZXI6IChyZXEsIGZpbGUsIGNiKSA9PiB7XG4gICAgY29uc3QgYWxsb3dlZCA9IFsnaW1hZ2UvanBlZycsICdpbWFnZS9wbmcnLCAnaW1hZ2Uvd2VicCcsICdpbWFnZS9naWYnXTtcbiAgICBpZiAoYWxsb3dlZC5pbmNsdWRlcyhmaWxlLm1pbWV0eXBlKSkge1xuICAgICAgY2IobnVsbCwgdHJ1ZSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIGNiKG5ldyBFcnJvcignT25seSBKUEVHLCBQTkcsIFdFQlAsIGFuZCBHSUYgaW1hZ2VzIGFyZSBwZXJtaXR0ZWQuJykpO1xuICAgIH1cbiAgfSxcbn0pO1xuXG4vLyBTU0UgY29ubmVjdGlvbiBwb29sIGZvciByZWFsLXRpbWUgdXBkYXRlc1xuY29uc3Qgc3NlQ2xpZW50cyA9IG5ldyBTZXQoKTtcbmV4cG9ydCBmdW5jdGlvbiBicm9hZGNhc3RUcmFuc2Zvcm1hdGlvbnNVcGRhdGVkKCkge1xuICBjb25zdCBtZXNzYWdlID0gYGRhdGE6ICR7SlNPTi5zdHJpbmdpZnkoeyB0eXBlOiAnVFJBTlNGT1JNQVRJT05TX1VQREFURUQnLCB0aW1lc3RhbXA6IERhdGUubm93KCkgfSl9XFxuXFxuYDtcbiAgZm9yIChjb25zdCBjbGllbnQgb2Ygc3NlQ2xpZW50cykge1xuICAgIHRyeSB7XG4gICAgICBjbGllbnQud3JpdGUobWVzc2FnZSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICBzc2VDbGllbnRzLmRlbGV0ZShjbGllbnQpO1xuICAgIH1cbiAgfVxufVxuXG5leHBvcnQgZnVuY3Rpb24gYnJvYWRjYXN0UHJvZ3JhbXNVcGRhdGVkKCkge1xuICBjb25zdCBtZXNzYWdlID0gYGRhdGE6ICR7SlNPTi5zdHJpbmdpZnkoeyB0eXBlOiAnUFJPR1JBTVNfVVBEQVRFRCcsIHRpbWVzdGFtcDogRGF0ZS5ub3coKSB9KX1cXG5cXG5gO1xuICBmb3IgKGNvbnN0IGNsaWVudCBvZiBzc2VDbGllbnRzKSB7XG4gICAgdHJ5IHtcbiAgICAgIGNsaWVudC53cml0ZShtZXNzYWdlKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHNzZUNsaWVudHMuZGVsZXRlKGNsaWVudCk7XG4gICAgfVxuICB9XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBicm9hZGNhc3RKb3VybmV5Q2FyZHNVcGRhdGVkKCkge1xuICBjb25zdCBtZXNzYWdlID0gYGRhdGE6ICR7SlNPTi5zdHJpbmdpZnkoeyB0eXBlOiAnSk9VUk5FWV9DQVJEU19VUERBVEVEJywgdGltZXN0YW1wOiBEYXRlLm5vdygpIH0pfVxcblxcbmA7XG4gIGZvciAoY29uc3QgY2xpZW50IG9mIHNzZUNsaWVudHMpIHtcbiAgICB0cnkge1xuICAgICAgY2xpZW50LndyaXRlKG1lc3NhZ2UpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgc3NlQ2xpZW50cy5kZWxldGUoY2xpZW50KTtcbiAgICB9XG4gIH1cbn1cblxuLy8gSGVscGVycyB0byBtYXAgREIgcm93IHRvIGNsaWVudCBvYmplY3RcbmV4cG9ydCBmdW5jdGlvbiBtYXBSb3dUb0NsaWVudChyb3csIGluZGV4ID0gMCkge1xuICBsZXQgY3VzdG9tTWV0cmljcyA9IFtdO1xuICB0cnkge1xuICAgIGlmIChyb3cuY3VzdG9tX21ldHJpY3MpIHtcbiAgICAgIGN1c3RvbU1ldHJpY3MgPSBKU09OLnBhcnNlKHJvdy5jdXN0b21fbWV0cmljcyk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICBjdXN0b21NZXRyaWNzID0gW107XG4gIH1cblxuICBjb25zdCBzcGVjcyA9IGN1c3RvbU1ldHJpY3MubGVuZ3RoID4gMCA/IGN1c3RvbU1ldHJpY3MgOiBbXG4gICAgeyBsYWJlbDogJ0NPQUNIJywgdmFsdWU6IHJvdy5jb2FjaF9uYW1lIHx8ICdVdHNhdicgfSxcbiAgICB7IGxhYmVsOiAnVElNRUxJTkUnLCB2YWx1ZTogcm93LnRpbWVsaW5lIHx8ICcxMiBXZWVrcycsIGhpZ2hsaWdodDogJ2dvbGQnIH0sXG4gICAgeyBsYWJlbDogJ0FQUFJPQUNIJywgdmFsdWU6IHJvdy5hcHByb2FjaCB8fCAnUGVyc29uYWxpemVkIERpZXQgUGxhbicgfSxcbiAgICB7IGxhYmVsOiAnRk9VTkRBVElPTicsIHZhbHVlOiByb3cuZm91bmRhdGlvbiB8fCAnWmVybyBTdGFydmF0aW9uIFx1MjAyMiBJbmp1cnktQXdhcmUnLCBoaWdobGlnaHQ6ICdsaW1lJyB9LFxuICAgIHsgbGFiZWw6ICdXQUlTVCBEUk9QJywgdmFsdWU6IHJvdy53YWlzdF9kcm9wIHx8ICctMy41IEluY2hlcycgfSxcbiAgICB7IGxhYmVsOiAnQURIRVJFTkNFJywgdmFsdWU6IHJvdy5hZGhlcmVuY2UgfHwgJzk2JSBXZWVrbHkgTG9ncycgfSxcbiAgXTtcblxuICBjb25zdCBzbGlkZXJEYXRhID0ge1xuICAgIGJlZm9yZUltYWdlOiByb3cuYmVmb3JlX2ltYWdlLFxuICAgIGFmdGVySW1hZ2U6IHJvdy5hZnRlcl9pbWFnZSxcbiAgICBiZWZvcmVMYWJlbDogcm93LmJlZm9yZV9sYWJlbCB8fCAnSU5JVElBTCAvLyBTVEFSVCcsXG4gICAgYWZ0ZXJMYWJlbDogcm93LmFmdGVyX2xhYmVsIHx8ICdDVVJSRU5UIC8vIFJFU1VMVCcsXG4gICAgYmVmb3JlQ2FwdGlvbjogcm93LmJlZm9yZV9jYXB0aW9uIHx8ICdCQVNFTElORScsXG4gICAgYWZ0ZXJDYXB0aW9uOiByb3cuYWZ0ZXJfY2FwdGlvbiB8fCAnUkVTVUxUJyxcbiAgICBkdXJhdGlvbjogcm93LmR1cmF0aW9uIHx8ICcxMiBXRUVLUycsXG4gICAgY2xpZW50TmFtZTogcm93LmNsaWVudF9uYW1lLFxuICB9O1xuXG4gIGNvbnN0IHdoZWVsQW5nbGVzID0gWzE4MCwgMTM1LCA5MCwgNDUsIDAsIDMxNSwgMjcwLCAyMjVdO1xuICBjb25zdCBiYXNlQW5nbGUgPSB3aGVlbEFuZ2xlc1tpbmRleCAlIHdoZWVsQW5nbGVzLmxlbmd0aF0gPz8gMTgwO1xuXG4gIHJldHVybiB7XG4gICAgaWQ6IHJvdy5pZCxcbiAgICBpbmRleCxcbiAgICBudW1iZXI6IFN0cmluZyhpbmRleCArIDEpLnBhZFN0YXJ0KDIsICcwJyksXG4gICAgY2xpZW50TmFtZTogcm93LmNsaWVudF9uYW1lLFxuICAgIGNhdGVnb3J5OiByb3cuY2F0ZWdvcnksXG4gICAgZXllYnJvdzogcm93LmV5ZWJyb3cgfHwgcm93LmNhdGVnb3J5LFxuICAgIGhlYWRsaW5lOiByb3cuaGVhZGxpbmUsXG4gICAgaGVhZGxpbmVBY2NlbnQ6IHJvdy5oZWFkbGluZV9hY2NlbnQgfHwgJycsXG4gICAgcXVvdGU6IHJvdy5xdW90ZSxcbiAgICBmdWxsU3Rvcnk6IHJvdy5mdWxsX3N0b3J5IHx8ICcnLFxuICAgIGNvYWNoTmFtZTogcm93LmNvYWNoX25hbWUgfHwgJ1V0c2F2JyxcbiAgICBpc1NsaWRlcjogQm9vbGVhbihyb3cuaXNfc2xpZGVyKSxcbiAgICBzbGlkZXJEYXRhLFxuICAgIGJlZm9yZUltYWdlOiByb3cuYmVmb3JlX2ltYWdlLFxuICAgIGFmdGVySW1hZ2U6IHJvdy5hZnRlcl9pbWFnZSxcbiAgICB0aHVtYm5haWw6IHJvdy5hZnRlcl9pbWFnZSB8fCByb3cuYmVmb3JlX2ltYWdlLFxuICAgIHBvZEJhZGdlOiByb3cucG9kX2JhZGdlIHx8ICdUUkFOU0ZPUk1BVElPTicsXG4gICAgZHVyYXRpb246IHJvdy5kdXJhdGlvbiB8fCAnMTIgV0VFS1MnLFxuICAgIHRpbWVsaW5lOiByb3cudGltZWxpbmUgfHwgJycsXG4gICAgYXBwcm9hY2g6IHJvdy5hcHByb2FjaCB8fCAnJyxcbiAgICBmb3VuZGF0aW9uOiByb3cuZm91bmRhdGlvbiB8fCAnJyxcbiAgICB3YWlzdERyb3A6IHJvdy53YWlzdF9kcm9wIHx8ICcnLFxuICAgIGFkaGVyZW5jZTogcm93LmFkaGVyZW5jZSB8fCAnJyxcbiAgICBjdXN0b21NZXRyaWNzLFxuICAgIHNwZWNzLFxuICAgIGlzUHVibGlzaGVkOiBCb29sZWFuKHJvdy5pc19wdWJsaXNoZWQpLFxuICAgIGlzRmVhdHVyZWRXaGVlbDogQm9vbGVhbihyb3cuaXNfZmVhdHVyZWRfd2hlZWwpLFxuICAgIHdoZWVsT3JkZXI6IHJvdy53aGVlbF9vcmRlciB8fCAxLFxuICAgIGhhc0NsaWVudENvbnNlbnQ6IEJvb2xlYW4ocm93Lmhhc19jbGllbnRfY29uc2VudCksXG4gICAgYmFzZUFuZ2xlLFxuICAgIGNyZWF0ZWRBdDogcm93LmNyZWF0ZWRfYXQsXG4gICAgdXBkYXRlZEF0OiByb3cudXBkYXRlZF9hdCxcbiAgfTtcbn1cblxuLy8gQXV0aGVudGljYXRpb24gbWlkZGxld2FyZVxuZXhwb3J0IGZ1bmN0aW9uIHJlcXVpcmVBZG1pbkF1dGgocmVxLCByZXMsIG5leHQpIHtcbiAgbGV0IHRva2VuID0gbnVsbDtcblxuICBpZiAocmVxLmNvb2tpZXMgJiYgcmVxLmNvb2tpZXMuYWRtaW5fdG9rZW4pIHtcbiAgICB0b2tlbiA9IHJlcS5jb29raWVzLmFkbWluX3Rva2VuO1xuICB9IGVsc2UgaWYgKHJlcS5oZWFkZXJzLmF1dGhvcml6YXRpb24gJiYgcmVxLmhlYWRlcnMuYXV0aG9yaXphdGlvbi5zdGFydHNXaXRoKCdCZWFyZXIgJykpIHtcbiAgICB0b2tlbiA9IHJlcS5oZWFkZXJzLmF1dGhvcml6YXRpb24uc3Vic3RyaW5nKDcpLnRyaW0oKTtcbiAgfVxuXG4gIGlmICghdG9rZW4pIHtcbiAgICByZXR1cm4gcmVzLnN0YXR1cyg0MDEpLmpzb24oeyBlcnJvcjogJ1VuYXV0aG9yaXplZC4gQWRtaW4gYXV0aGVudGljYXRpb24gdG9rZW4gcmVxdWlyZWQuJyB9KTtcbiAgfVxuXG4gIHRyeSB7XG4gICAgY29uc3QgZGVjb2RlZCA9IGp3dC52ZXJpZnkodG9rZW4sIEpXVF9TRUNSRVQpO1xuICAgIGNvbnN0IGFkbWluID0gZGIucHJlcGFyZSgnU0VMRUNUIGlkLCB1c2VybmFtZSwgZW1haWwgRlJPTSBhZG1pbnMgV0hFUkUgaWQgPSA/JykuZ2V0KGRlY29kZWQuaWQpO1xuXG4gICAgaWYgKCFhZG1pbikge1xuICAgICAgcmV0dXJuIHJlcy5zdGF0dXMoNDAxKS5qc29uKHsgZXJyb3I6ICdVbmF1dGhvcml6ZWQuIEFkbWluIGFjY291bnQgbm90IGZvdW5kLicgfSk7XG4gICAgfVxuXG4gICAgcmVxLmFkbWluID0gYWRtaW47XG4gICAgbmV4dCgpO1xuICB9IGNhdGNoIChlcnIpIHtcbiAgICByZXR1cm4gcmVzLnN0YXR1cyg0MDEpLmpzb24oeyBlcnJvcjogJ1VuYXV0aG9yaXplZC4gU2Vzc2lvbiBleHBpcmVkIG9yIGludmFsaWQgdG9rZW4uJyB9KTtcbiAgfVxufVxuXG4vLyBFeHByZXNzIEFwcFxuZXhwb3J0IGNvbnN0IGFwcCA9IGV4cHJlc3MoKTtcblxuYXBwLnVzZShleHByZXNzLmpzb24oeyBsaW1pdDogJzEwbWInIH0pKTtcbmFwcC51c2UoZXhwcmVzcy51cmxlbmNvZGVkKHsgZXh0ZW5kZWQ6IHRydWUsIGxpbWl0OiAnMTBtYicgfSkpO1xuYXBwLnVzZShjb29raWVQYXJzZXIoKSk7XG5cbi8vID09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cbi8vIDEuIEFVVEhFTlRJQ0FUSU9OIEVORFBPSU5UU1xuLy8gPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PVxuXG4vLyBQT1NUIC9hcGkvYWRtaW4vbG9naW5cbmFwcC5wb3N0KCcvYXBpL2FkbWluL2xvZ2luJywgKHJlcSwgcmVzKSA9PiB7XG4gIGNvbnN0IHsgdXNlcm5hbWUsIHBhc3N3b3JkIH0gPSByZXEuYm9keSB8fCB7fTtcbiAgY29uc3QgaXAgPSByZXEuaXAgfHwgcmVxLmhlYWRlcnNbJ3gtZm9yd2FyZGVkLWZvciddIHx8IHJlcS5zb2NrZXQucmVtb3RlQWRkcmVzcyB8fCAndW5rbm93bic7XG5cbiAgaWYgKCF1c2VybmFtZSB8fCAhcGFzc3dvcmQpIHtcbiAgICByZXR1cm4gcmVzLnN0YXR1cyg0MDApLmpzb24oeyBlcnJvcjogJ1VzZXJuYW1lIGFuZCBwYXNzd29yZCBhcmUgcmVxdWlyZWQuJyB9KTtcbiAgfVxuXG4gIC8vIFJhdGUgTGltaXRpbmc6IE1heCA1IGZhaWxlZCBhdHRlbXB0cyBpbiB0aGUgbGFzdCAxNSBtaW51dGVzXG4gIGNvbnN0IGZpZnRlZW5NaW51dGVzQWdvID0gbmV3IERhdGUoRGF0ZS5ub3coKSAtIDE1ICogNjAgKiAxMDAwKS50b0lTT1N0cmluZygpO1xuICBjb25zdCBmYWlsZWRBdHRlbXB0cyA9IGRiXG4gICAgLnByZXBhcmUoJ1NFTEVDVCBDT1VOVCgqKSBhcyBjb3VudCBGUk9NIGxvZ2luX2F0dGVtcHRzIFdIRVJFIGlwID0gPyBBTkQgc3VjY2VzcyA9IDAgQU5EIGF0dGVtcHRlZF9hdCA+ID8nKVxuICAgIC5nZXQoaXAsIGZpZnRlZW5NaW51dGVzQWdvKTtcblxuICBpZiAoZmFpbGVkQXR0ZW1wdHMgJiYgZmFpbGVkQXR0ZW1wdHMuY291bnQgPj0gNSkge1xuICAgIHJldHVybiByZXMuc3RhdHVzKDQyOSkuanNvbih7XG4gICAgICBlcnJvcjogJ1RvbyBtYW55IGZhaWxlZCBsb2dpbiBhdHRlbXB0cy4gUGxlYXNlIHdhaXQgMTUgbWludXRlcyBiZWZvcmUgdHJ5aW5nIGFnYWluLicsXG4gICAgfSk7XG4gIH1cblxuICBjb25zdCBjbGVhblVzZXIgPSBTdHJpbmcodXNlcm5hbWUpLnRyaW0oKTtcbiAgY29uc3QgYWRtaW4gPSBkYlxuICAgIC5wcmVwYXJlKCdTRUxFQ1QgKiBGUk9NIGFkbWlucyBXSEVSRSB1c2VybmFtZSA9ID8gT1IgZW1haWwgPSA/JylcbiAgICAuZ2V0KGNsZWFuVXNlciwgY2xlYW5Vc2VyKTtcblxuICBpZiAoIWFkbWluIHx8ICFiY3J5cHQuY29tcGFyZVN5bmMoU3RyaW5nKHBhc3N3b3JkKSwgYWRtaW4ucGFzc3dvcmRfaGFzaCkpIHtcbiAgICAvLyBSZWNvcmQgZmFpbGVkIGF0dGVtcHRcbiAgICBkYi5wcmVwYXJlKCdJTlNFUlQgSU5UTyBsb2dpbl9hdHRlbXB0cyAoaXAsIGF0dGVtcHRlZF9hdCwgc3VjY2VzcykgVkFMVUVTICg/LCA/LCAwKScpLnJ1bihcbiAgICAgIGlwLFxuICAgICAgbmV3IERhdGUoKS50b0lTT1N0cmluZygpXG4gICAgKTtcbiAgICByZXR1cm4gcmVzLnN0YXR1cyg0MDEpLmpzb24oeyBlcnJvcjogJ0ludmFsaWQgYWRtaW5pc3RyYXRvciBjcmVkZW50aWFscy4nIH0pO1xuICB9XG5cbiAgLy8gUmVjb3JkIHN1Y2Nlc3NmdWwgYXR0ZW1wdCAmIHVwZGF0ZSBsYXN0X2xvZ2luXG4gIGNvbnN0IG5vdyA9IG5ldyBEYXRlKCkudG9JU09TdHJpbmcoKTtcbiAgZGIucHJlcGFyZSgnSU5TRVJUIElOVE8gbG9naW5fYXR0ZW1wdHMgKGlwLCBhdHRlbXB0ZWRfYXQsIHN1Y2Nlc3MpIFZBTFVFUyAoPywgPywgMSknKS5ydW4oaXAsIG5vdyk7XG4gIGRiLnByZXBhcmUoJ1VQREFURSBhZG1pbnMgU0VUIGxhc3RfbG9naW4gPSA/IFdIRVJFIGlkID0gPycpLnJ1bihub3csIGFkbWluLmlkKTtcblxuICAvLyBHZW5lcmF0ZSBzaG9ydC1saXZlZCBKV1QgKDggaG91cnMpXG4gIGNvbnN0IHRva2VuID0gand0LnNpZ24oXG4gICAgeyBpZDogYWRtaW4uaWQsIHVzZXJuYW1lOiBhZG1pbi51c2VybmFtZSwgZW1haWw6IGFkbWluLmVtYWlsLCByb2xlOiAnYWRtaW4nIH0sXG4gICAgSldUX1NFQ1JFVCxcbiAgICB7IGV4cGlyZXNJbjogJzhoJyB9XG4gICk7XG5cbiAgLy8gU2V0IHNlY3VyZSBIVFRQLW9ubHkgY29va2llXG4gIHJlcy5jb29raWUoJ2FkbWluX3Rva2VuJywgdG9rZW4sIHtcbiAgICBodHRwT25seTogdHJ1ZSxcbiAgICBzZWN1cmU6IHByb2Nlc3MuZW52Lk5PREVfRU5WID09PSAncHJvZHVjdGlvbicsXG4gICAgc2FtZVNpdGU6ICdsYXgnLFxuICAgIG1heEFnZTogOCAqIDYwICogNjAgKiAxMDAwLFxuICAgIHBhdGg6ICcvJyxcbiAgfSk7XG5cbiAgcmV0dXJuIHJlcy5qc29uKHtcbiAgICBvazogdHJ1ZSxcbiAgICB0b2tlbixcbiAgICBhZG1pbjoge1xuICAgICAgaWQ6IGFkbWluLmlkLFxuICAgICAgdXNlcm5hbWU6IGFkbWluLnVzZXJuYW1lLFxuICAgICAgZW1haWw6IGFkbWluLmVtYWlsLFxuICAgICAgcm9sZTogJ2FkbWluJyxcbiAgICB9LFxuICAgIG1lc3NhZ2U6ICdBdXRoZW50aWNhdGlvbiBzdWNjZXNzZnVsLicsXG4gIH0pO1xufSk7XG5cbi8vIEdFVCAvYXBpL2FkbWluL21lXG5hcHAuZ2V0KCcvYXBpL2FkbWluL21lJywgcmVxdWlyZUFkbWluQXV0aCwgKHJlcSwgcmVzKSA9PiB7XG4gIHJldHVybiByZXMuanNvbih7XG4gICAgb2s6IHRydWUsXG4gICAgYWRtaW46IHtcbiAgICAgIGlkOiByZXEuYWRtaW4uaWQsXG4gICAgICB1c2VybmFtZTogcmVxLmFkbWluLnVzZXJuYW1lLFxuICAgICAgZW1haWw6IHJlcS5hZG1pbi5lbWFpbCxcbiAgICAgIHJvbGU6ICdhZG1pbicsXG4gICAgfSxcbiAgfSk7XG59KTtcblxuLy8gUE9TVCAvYXBpL2FkbWluL2xvZ291dFxuYXBwLnBvc3QoJy9hcGkvYWRtaW4vbG9nb3V0JywgKHJlcSwgcmVzKSA9PiB7XG4gIHJlcy5jbGVhckNvb2tpZSgnYWRtaW5fdG9rZW4nLCB7XG4gICAgaHR0cE9ubHk6IHRydWUsXG4gICAgc2FtZVNpdGU6ICdsYXgnLFxuICAgIHBhdGg6ICcvJyxcbiAgfSk7XG4gIHJldHVybiByZXMuanNvbih7IG9rOiB0cnVlLCBtZXNzYWdlOiAnTG9nZ2VkIG91dCBzdWNjZXNzZnVsbHkuJyB9KTtcbn0pO1xuXG4vLyA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09XG4vLyAyLiBBRE1JTiBTVEFUUyAmIENMSUVOVCBNQU5BR0VNRU5UIChQUk9URUNURUQpXG4vLyA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09XG5cbi8vIEdFVCAvYXBpL2FkbWluL3N0YXRzXG5hcHAuZ2V0KCcvYXBpL2FkbWluL3N0YXRzJywgcmVxdWlyZUFkbWluQXV0aCwgKHJlcSwgcmVzKSA9PiB7XG4gIGNvbnN0IHRvdGFsID0gZGIucHJlcGFyZSgnU0VMRUNUIENPVU5UKCopIGFzIGNvdW50IEZST00gdHJhbnNmb3JtYXRpb25zJykuZ2V0KCkuY291bnQ7XG4gIGNvbnN0IHB1Ymxpc2hlZCA9IGRiLnByZXBhcmUoJ1NFTEVDVCBDT1VOVCgqKSBhcyBjb3VudCBGUk9NIHRyYW5zZm9ybWF0aW9ucyBXSEVSRSBpc19wdWJsaXNoZWQgPSAxJykuZ2V0KCkuY291bnQ7XG4gIGNvbnN0IGZlYXR1cmVkID0gZGIucHJlcGFyZSgnU0VMRUNUIENPVU5UKCopIGFzIGNvdW50IEZST00gdHJhbnNmb3JtYXRpb25zIFdIRVJFIGlzX2ZlYXR1cmVkX3doZWVsID0gMScpLmdldCgpLmNvdW50O1xuICBjb25zdCBkcmFmdHMgPSBkYi5wcmVwYXJlKCdTRUxFQ1QgQ09VTlQoKikgYXMgY291bnQgRlJPTSB0cmFuc2Zvcm1hdGlvbnMgV0hFUkUgaXNfcHVibGlzaGVkID0gMCcpLmdldCgpLmNvdW50O1xuXG4gIHJldHVybiByZXMuanNvbih7XG4gICAgc3RhdHM6IHtcbiAgICAgIHRvdGFsQ2xpZW50czogdG90YWwsXG4gICAgICBwdWJsaXNoZWRDb3VudDogcHVibGlzaGVkLFxuICAgICAgZmVhdHVyZWRXaGVlbENvdW50OiBmZWF0dXJlZCxcbiAgICAgIGRyYWZ0Q291bnQ6IGRyYWZ0cyxcbiAgICB9LFxuICB9KTtcbn0pO1xuXG4vLyBHRVQgL2FwaS9hZG1pbi90cmFuc2Zvcm1hdGlvbnNcbmFwcC5nZXQoJy9hcGkvYWRtaW4vdHJhbnNmb3JtYXRpb25zJywgcmVxdWlyZUFkbWluQXV0aCwgKHJlcSwgcmVzKSA9PiB7XG4gIGNvbnN0IHsgcSwgc3RhdHVzLCB3aGVlbCB9ID0gcmVxLnF1ZXJ5IHx8IHt9O1xuXG4gIGxldCBxdWVyeSA9ICdTRUxFQ1QgKiBGUk9NIHRyYW5zZm9ybWF0aW9ucyBXSEVSRSAxPTEnO1xuICBjb25zdCBwYXJhbXMgPSBbXTtcblxuICBpZiAocSAmJiBTdHJpbmcocSkudHJpbSgpKSB7XG4gICAgcXVlcnkgKz0gJyBBTkQgKGNsaWVudF9uYW1lIExJS0UgPyBPUiBoZWFkbGluZSBMSUtFID8gT1IgcXVvdGUgTElLRSA/IE9SIGNhdGVnb3J5IExJS0UgPyknO1xuICAgIGNvbnN0IHRlcm0gPSBgJSR7U3RyaW5nKHEpLnRyaW0oKX0lYDtcbiAgICBwYXJhbXMucHVzaCh0ZXJtLCB0ZXJtLCB0ZXJtLCB0ZXJtKTtcbiAgfVxuXG4gIGlmIChzdGF0dXMgPT09ICdwdWJsaXNoZWQnKSB7XG4gICAgcXVlcnkgKz0gJyBBTkQgaXNfcHVibGlzaGVkID0gMSc7XG4gIH0gZWxzZSBpZiAoc3RhdHVzID09PSAnZHJhZnQnKSB7XG4gICAgcXVlcnkgKz0gJyBBTkQgaXNfcHVibGlzaGVkID0gMCc7XG4gIH1cblxuICBpZiAod2hlZWwgPT09ICd3aGVlbCcpIHtcbiAgICBxdWVyeSArPSAnIEFORCBpc19mZWF0dXJlZF93aGVlbCA9IDEnO1xuICB9IGVsc2UgaWYgKHdoZWVsID09PSAnbm90X3doZWVsJykge1xuICAgIHF1ZXJ5ICs9ICcgQU5EIGlzX2ZlYXR1cmVkX3doZWVsID0gMCc7XG4gIH1cblxuICBxdWVyeSArPSAnIE9SREVSIEJZIHdoZWVsX29yZGVyIEFTQywgY3JlYXRlZF9hdCBERVNDJztcblxuICBjb25zdCByb3dzID0gZGIucHJlcGFyZShxdWVyeSkuYWxsKC4uLnBhcmFtcyk7XG4gIGNvbnN0IGNsaWVudHMgPSByb3dzLm1hcCgociwgaSkgPT4gbWFwUm93VG9DbGllbnQociwgaSkpO1xuXG4gIHJldHVybiByZXMuanNvbih7IGNsaWVudHMgfSk7XG59KTtcblxuLy8gR0VUIC9hcGkvYWRtaW4vdHJhbnNmb3JtYXRpb25zLzppZFxuYXBwLmdldCgnL2FwaS9hZG1pbi90cmFuc2Zvcm1hdGlvbnMvOmlkJywgcmVxdWlyZUFkbWluQXV0aCwgKHJlcSwgcmVzKSA9PiB7XG4gIGNvbnN0IHJvdyA9IGRiLnByZXBhcmUoJ1NFTEVDVCAqIEZST00gdHJhbnNmb3JtYXRpb25zIFdIRVJFIGlkID0gPycpLmdldChyZXEucGFyYW1zLmlkKTtcbiAgaWYgKCFyb3cpIHtcbiAgICByZXR1cm4gcmVzLnN0YXR1cyg0MDQpLmpzb24oeyBlcnJvcjogJ0NsaWVudCB0cmFuc2Zvcm1hdGlvbiBub3QgZm91bmQuJyB9KTtcbiAgfVxuICByZXR1cm4gcmVzLmpzb24oeyBjbGllbnQ6IG1hcFJvd1RvQ2xpZW50KHJvdykgfSk7XG59KTtcblxuLy8gUE9TVCAvYXBpL2FkbWluL3RyYW5zZm9ybWF0aW9uc1xuYXBwLnBvc3QoJy9hcGkvYWRtaW4vdHJhbnNmb3JtYXRpb25zJywgcmVxdWlyZUFkbWluQXV0aCwgKHJlcSwgcmVzKSA9PiB7XG4gIGNvbnN0IGJvZHkgPSByZXEuYm9keSB8fCB7fTtcbiAgY29uc3QgY2xpZW50TmFtZSA9IChib2R5LmNsaWVudF9uYW1lIHx8IGJvZHkuY2xpZW50TmFtZSB8fCAnJykudHJpbSgpO1xuXG4gIGlmICghY2xpZW50TmFtZSkge1xuICAgIHJldHVybiByZXMuc3RhdHVzKDQwMCkuanNvbih7IGVycm9yOiAnQ2xpZW50IG5hbWUgaXMgcmVxdWlyZWQuJyB9KTtcbiAgfVxuXG4gIC8vIEdlbmVyYXRlIElEIC8gU2x1Z1xuICBsZXQgaWQgPSAoYm9keS5pZCB8fCAnJylcbiAgICAudG9Mb3dlckNhc2UoKVxuICAgIC5yZXBsYWNlKC9bXmEtejAtOV0vZywgJy0nKVxuICAgIC5yZXBsYWNlKC9eLSt8LSskL2csICcnKTtcbiAgaWYgKCFpZCkge1xuICAgIGlkID0gY2xpZW50TmFtZS50b0xvd2VyQ2FzZSgpLnJlcGxhY2UoL1teYS16MC05XS9nLCAnLScpLnJlcGxhY2UoL14tK3wtKyQvZywgJycpO1xuICB9XG4gIC8vIEVuc3VyZSB1bmlxdWVuZXNzXG4gIGxldCBmaW5hbElkID0gaWQ7XG4gIGxldCBjb3VudCA9IDE7XG4gIHdoaWxlIChkYi5wcmVwYXJlKCdTRUxFQ1QgaWQgRlJPTSB0cmFuc2Zvcm1hdGlvbnMgV0hFUkUgaWQgPSA/JykuZ2V0KGZpbmFsSWQpKSB7XG4gICAgZmluYWxJZCA9IGAke2lkfS0ke2NvdW50Kyt9YDtcbiAgfVxuXG4gIGNvbnN0IG5vdyA9IG5ldyBEYXRlKCkudG9JU09TdHJpbmcoKTtcbiAgY29uc3QgbWF4T3JkZXJSb3cgPSBkYi5wcmVwYXJlKCdTRUxFQ1QgTUFYKHdoZWVsX29yZGVyKSBhcyBtYXhPcmRlciBGUk9NIHRyYW5zZm9ybWF0aW9ucycpLmdldCgpO1xuICBjb25zdCBuZXh0T3JkZXIgPSAobWF4T3JkZXJSb3c/Lm1heE9yZGVyIHx8IDApICsgMTtcblxuICBjb25zdCBjYXRlZ29yeSA9IChib2R5LmNhdGVnb3J5IHx8ICdDTElFTlQgVFJBTlNGT1JNQVRJT04gLy8gUkVDT01QJykudHJpbSgpO1xuICBjb25zdCBleWVicm93ID0gKGJvZHkuZXllYnJvdyB8fCBjYXRlZ29yeSkudHJpbSgpO1xuICBjb25zdCBoZWFkbGluZSA9IChib2R5LmhlYWRsaW5lIHx8IGAke2NsaWVudE5hbWV9J3MgVHJhbnNmb3JtYXRpb25gKS50cmltKCk7XG4gIGNvbnN0IGhlYWRsaW5lQWNjZW50ID0gKGJvZHkuaGVhZGxpbmVfYWNjZW50IHx8IGJvZHkuaGVhZGxpbmVBY2NlbnQgfHwgJycpLnRyaW0oKTtcbiAgY29uc3QgcXVvdGUgPSAoYm9keS5xdW90ZSB8fCAnJykudHJpbSgpO1xuICBjb25zdCBmdWxsU3RvcnkgPSAoYm9keS5mdWxsX3N0b3J5IHx8IGJvZHkuZnVsbFN0b3J5IHx8ICcnKS50cmltKCk7XG4gIGNvbnN0IGNvYWNoTmFtZSA9IChib2R5LmNvYWNoX25hbWUgfHwgYm9keS5jb2FjaE5hbWUgfHwgJ1V0c2F2JykudHJpbSgpO1xuICBjb25zdCBpc1NsaWRlciA9IGJvZHkuaXNfc2xpZGVyICE9PSB1bmRlZmluZWQgPyAoYm9keS5pc19zbGlkZXIgPyAxIDogMCkgOiAxO1xuICBjb25zdCBiZWZvcmVJbWFnZSA9IGJvZHkuYmVmb3JlX2ltYWdlIHx8IGJvZHkuYmVmb3JlSW1hZ2UgfHwgJy9pbWFnZXMvcHJhdGVlay1iZWZvcmUuanBnJztcbiAgY29uc3QgYWZ0ZXJJbWFnZSA9IGJvZHkuYWZ0ZXJfaW1hZ2UgfHwgYm9keS5hZnRlckltYWdlIHx8ICcvaW1hZ2VzL3ByYXRlZWstYWZ0ZXIuanBnJztcbiAgY29uc3QgYmVmb3JlTGFiZWwgPSAoYm9keS5iZWZvcmVfbGFiZWwgfHwgYm9keS5iZWZvcmVMYWJlbCB8fCAnSU5JVElBTCAvLyBTVEFSVCcpLnRyaW0oKTtcbiAgY29uc3QgYWZ0ZXJMYWJlbCA9IChib2R5LmFmdGVyX2xhYmVsIHx8IGJvZHkuYWZ0ZXJMYWJlbCB8fCAnQ1VSUkVOVCAvLyBSRVNVTFQnKS50cmltKCk7XG4gIGNvbnN0IGJlZm9yZUNhcHRpb24gPSAoYm9keS5iZWZvcmVfY2FwdGlvbiB8fCBib2R5LmJlZm9yZUNhcHRpb24gfHwgJ0JBU0VMSU5FJykudHJpbSgpO1xuICBjb25zdCBhZnRlckNhcHRpb24gPSAoYm9keS5hZnRlcl9jYXB0aW9uIHx8IGJvZHkuYWZ0ZXJDYXB0aW9uIHx8ICdSRVNVTFQnKS50cmltKCk7XG4gIGNvbnN0IGR1cmF0aW9uID0gKGJvZHkuZHVyYXRpb24gfHwgJzEyIFdFRUtTJykudHJpbSgpO1xuICBjb25zdCBwb2RCYWRnZSA9IChib2R5LnBvZF9iYWRnZSB8fCBib2R5LnBvZEJhZGdlIHx8ICdUUkFOU0ZPUk1BVElPTicpLnRyaW0oKTtcbiAgY29uc3QgdGltZWxpbmUgPSAoYm9keS50aW1lbGluZSB8fCAnJykudHJpbSgpO1xuICBjb25zdCBhcHByb2FjaCA9IChib2R5LmFwcHJvYWNoIHx8ICcnKS50cmltKCk7XG4gIGNvbnN0IGZvdW5kYXRpb24gPSAoYm9keS5mb3VuZGF0aW9uIHx8ICcnKS50cmltKCk7XG4gIGNvbnN0IHdhaXN0RHJvcCA9IChib2R5LndhaXN0X2Ryb3AgfHwgYm9keS53YWlzdERyb3AgfHwgJycpLnRyaW0oKTtcbiAgY29uc3QgYWRoZXJlbmNlID0gKGJvZHkuYWRoZXJlbmNlIHx8ICcnKS50cmltKCk7XG5cbiAgbGV0IGN1c3RvbU1ldHJpY3NTdHIgPSAnW10nO1xuICBpZiAoQXJyYXkuaXNBcnJheShib2R5LmN1c3RvbV9tZXRyaWNzIHx8IGJvZHkuY3VzdG9tTWV0cmljcykpIHtcbiAgICBjdXN0b21NZXRyaWNzU3RyID0gSlNPTi5zdHJpbmdpZnkoYm9keS5jdXN0b21fbWV0cmljcyB8fCBib2R5LmN1c3RvbU1ldHJpY3MpO1xuICB9IGVsc2UgaWYgKGJvZHkuc3BlY3MgJiYgQXJyYXkuaXNBcnJheShib2R5LnNwZWNzKSkge1xuICAgIGN1c3RvbU1ldHJpY3NTdHIgPSBKU09OLnN0cmluZ2lmeShib2R5LnNwZWNzKTtcbiAgfVxuXG4gIGNvbnN0IGlzUHVibGlzaGVkID0gYm9keS5pc19wdWJsaXNoZWQgIT09IHVuZGVmaW5lZCA/IChib2R5LmlzX3B1Ymxpc2hlZCA/IDEgOiAwKSA6IDE7XG4gIGNvbnN0IGlzRmVhdHVyZWRXaGVlbCA9IGJvZHkuaXNfZmVhdHVyZWRfd2hlZWwgIT09IHVuZGVmaW5lZCA/IChib2R5LmlzX2ZlYXR1cmVkX3doZWVsID8gMSA6IDApIDogMTtcbiAgY29uc3Qgd2hlZWxPcmRlciA9IHR5cGVvZiBib2R5LndoZWVsX29yZGVyID09PSAnbnVtYmVyJyA/IGJvZHkud2hlZWxfb3JkZXIgOiBuZXh0T3JkZXI7XG4gIGNvbnN0IGhhc0NsaWVudENvbnNlbnQgPSBib2R5Lmhhc19jbGllbnRfY29uc2VudCAhPT0gdW5kZWZpbmVkID8gKGJvZHkuaGFzX2NsaWVudF9jb25zZW50ID8gMSA6IDApIDogMTtcblxuICBkYi5wcmVwYXJlKGBcbiAgICBJTlNFUlQgSU5UTyB0cmFuc2Zvcm1hdGlvbnMgKFxuICAgICAgaWQsIGNsaWVudF9uYW1lLCBjYXRlZ29yeSwgZXllYnJvdywgaGVhZGxpbmUsIGhlYWRsaW5lX2FjY2VudCwgcXVvdGUsIGZ1bGxfc3RvcnksXG4gICAgICBjb2FjaF9uYW1lLCBpc19zbGlkZXIsIGJlZm9yZV9pbWFnZSwgYWZ0ZXJfaW1hZ2UsIGJlZm9yZV9sYWJlbCwgYWZ0ZXJfbGFiZWwsXG4gICAgICBiZWZvcmVfY2FwdGlvbiwgYWZ0ZXJfY2FwdGlvbiwgZHVyYXRpb24sIHBvZF9iYWRnZSwgdGltZWxpbmUsIGFwcHJvYWNoLCBmb3VuZGF0aW9uLFxuICAgICAgd2Fpc3RfZHJvcCwgYWRoZXJlbmNlLCBjdXN0b21fbWV0cmljcywgaXNfcHVibGlzaGVkLCBpc19mZWF0dXJlZF93aGVlbCwgd2hlZWxfb3JkZXIsXG4gICAgICBoYXNfY2xpZW50X2NvbnNlbnQsIGNyZWF0ZWRfYXQsIHVwZGF0ZWRfYXRcbiAgICApIFZBTFVFUyAoXG4gICAgICA/LCA/LCA/LCA/LCA/LCA/LCA/LCA/LFxuICAgICAgPywgPywgPywgPywgPywgPyxcbiAgICAgID8sID8sID8sID8sID8sID8sID8sXG4gICAgICA/LCA/LCA/LCA/LCA/LCA/LFxuICAgICAgPywgPywgP1xuICAgIClcbiAgYCkucnVuKFxuICAgIGZpbmFsSWQsIGNsaWVudE5hbWUsIGNhdGVnb3J5LCBleWVicm93LCBoZWFkbGluZSwgaGVhZGxpbmVBY2NlbnQsIHF1b3RlLCBmdWxsU3RvcnksXG4gICAgY29hY2hOYW1lLCBpc1NsaWRlciwgYmVmb3JlSW1hZ2UsIGFmdGVySW1hZ2UsIGJlZm9yZUxhYmVsLCBhZnRlckxhYmVsLFxuICAgIGJlZm9yZUNhcHRpb24sIGFmdGVyQ2FwdGlvbiwgZHVyYXRpb24sIHBvZEJhZGdlLCB0aW1lbGluZSwgYXBwcm9hY2gsIGZvdW5kYXRpb24sXG4gICAgd2Fpc3REcm9wLCBhZGhlcmVuY2UsIGN1c3RvbU1ldHJpY3NTdHIsIGlzUHVibGlzaGVkLCBpc0ZlYXR1cmVkV2hlZWwsIHdoZWVsT3JkZXIsXG4gICAgaGFzQ2xpZW50Q29uc2VudCwgbm93LCBub3dcbiAgKTtcblxuICBicm9hZGNhc3RUcmFuc2Zvcm1hdGlvbnNVcGRhdGVkKCk7XG5cbiAgY29uc3QgY3JlYXRlZCA9IGRiLnByZXBhcmUoJ1NFTEVDVCAqIEZST00gdHJhbnNmb3JtYXRpb25zIFdIRVJFIGlkID0gPycpLmdldChmaW5hbElkKTtcbiAgcmV0dXJuIHJlcy5zdGF0dXMoMjAxKS5qc29uKHtcbiAgICBvazogdHJ1ZSxcbiAgICBtZXNzYWdlOiAnVHJhbnNmb3JtYXRpb24gcmVjb3JkIGFkZGVkIHN1Y2Nlc3NmdWxseSEnLFxuICAgIGNsaWVudDogbWFwUm93VG9DbGllbnQoY3JlYXRlZCksXG4gIH0pO1xufSk7XG5cbi8vIFBVVCAvYXBpL2FkbWluL3RyYW5zZm9ybWF0aW9ucy86aWRcbmFwcC5wdXQoJy9hcGkvYWRtaW4vdHJhbnNmb3JtYXRpb25zLzppZCcsIHJlcXVpcmVBZG1pbkF1dGgsIChyZXEsIHJlcykgPT4ge1xuICBjb25zdCBleGlzdGluZyA9IGRiLnByZXBhcmUoJ1NFTEVDVCAqIEZST00gdHJhbnNmb3JtYXRpb25zIFdIRVJFIGlkID0gPycpLmdldChyZXEucGFyYW1zLmlkKTtcbiAgaWYgKCFleGlzdGluZykge1xuICAgIHJldHVybiByZXMuc3RhdHVzKDQwNCkuanNvbih7IGVycm9yOiAnQ2xpZW50IHJlY29yZCBub3QgZm91bmQuJyB9KTtcbiAgfVxuXG4gIGNvbnN0IGJvZHkgPSByZXEuYm9keSB8fCB7fTtcbiAgY29uc3QgY2xpZW50TmFtZSA9IChib2R5LmNsaWVudF9uYW1lIHx8IGJvZHkuY2xpZW50TmFtZSB8fCBleGlzdGluZy5jbGllbnRfbmFtZSkudHJpbSgpO1xuICBjb25zdCBjYXRlZ29yeSA9IChib2R5LmNhdGVnb3J5IHx8IGV4aXN0aW5nLmNhdGVnb3J5KS50cmltKCk7XG4gIGNvbnN0IGV5ZWJyb3cgPSAoYm9keS5leWVicm93IHx8IGV4aXN0aW5nLmV5ZWJyb3cgfHwgY2F0ZWdvcnkpLnRyaW0oKTtcbiAgY29uc3QgaGVhZGxpbmUgPSAoYm9keS5oZWFkbGluZSB8fCBleGlzdGluZy5oZWFkbGluZSkudHJpbSgpO1xuICBjb25zdCBoZWFkbGluZUFjY2VudCA9IChib2R5LmhlYWRsaW5lX2FjY2VudCAhPT0gdW5kZWZpbmVkID8gYm9keS5oZWFkbGluZV9hY2NlbnQgOiBleGlzdGluZy5oZWFkbGluZV9hY2NlbnQpIHx8ICcnO1xuICBjb25zdCBxdW90ZSA9IChib2R5LnF1b3RlICE9PSB1bmRlZmluZWQgPyBib2R5LnF1b3RlIDogZXhpc3RpbmcucXVvdGUpLnRyaW0oKTtcbiAgY29uc3QgZnVsbFN0b3J5ID0gKGJvZHkuZnVsbF9zdG9yeSAhPT0gdW5kZWZpbmVkID8gYm9keS5mdWxsX3N0b3J5IDogZXhpc3RpbmcuZnVsbF9zdG9yeSkgfHwgJyc7XG4gIGNvbnN0IGNvYWNoTmFtZSA9IChib2R5LmNvYWNoX25hbWUgfHwgZXhpc3RpbmcuY29hY2hfbmFtZSB8fCAnVXRzYXYnKS50cmltKCk7XG4gIGNvbnN0IGlzU2xpZGVyID0gYm9keS5pc19zbGlkZXIgIT09IHVuZGVmaW5lZCA/IChib2R5LmlzX3NsaWRlciA/IDEgOiAwKSA6IGV4aXN0aW5nLmlzX3NsaWRlcjtcbiAgY29uc3QgYmVmb3JlSW1hZ2UgPSBib2R5LmJlZm9yZV9pbWFnZSB8fCBib2R5LmJlZm9yZUltYWdlIHx8IGV4aXN0aW5nLmJlZm9yZV9pbWFnZTtcbiAgY29uc3QgYWZ0ZXJJbWFnZSA9IGJvZHkuYWZ0ZXJfaW1hZ2UgfHwgYm9keS5hZnRlckltYWdlIHx8IGV4aXN0aW5nLmFmdGVyX2ltYWdlO1xuICBjb25zdCBiZWZvcmVMYWJlbCA9IChib2R5LmJlZm9yZV9sYWJlbCB8fCBleGlzdGluZy5iZWZvcmVfbGFiZWwgfHwgJ0lOSVRJQUwgLy8gU1RBUlQnKS50cmltKCk7XG4gIGNvbnN0IGFmdGVyTGFiZWwgPSAoYm9keS5hZnRlcl9sYWJlbCB8fCBleGlzdGluZy5hZnRlcl9sYWJlbCB8fCAnQ1VSUkVOVCAvLyBSRVNVTFQnKS50cmltKCk7XG4gIGNvbnN0IGJlZm9yZUNhcHRpb24gPSAoYm9keS5iZWZvcmVfY2FwdGlvbiB8fCBleGlzdGluZy5iZWZvcmVfY2FwdGlvbiB8fCAnQkFTRUxJTkUnKS50cmltKCk7XG4gIGNvbnN0IGFmdGVyQ2FwdGlvbiA9IChib2R5LmFmdGVyX2NhcHRpb24gfHwgZXhpc3RpbmcuYWZ0ZXJfY2FwdGlvbiB8fCAnUkVTVUxUJykudHJpbSgpO1xuICBjb25zdCBkdXJhdGlvbiA9IChib2R5LmR1cmF0aW9uIHx8IGV4aXN0aW5nLmR1cmF0aW9uIHx8ICcxMiBXRUVLUycpLnRyaW0oKTtcbiAgY29uc3QgcG9kQmFkZ2UgPSAoYm9keS5wb2RfYmFkZ2UgfHwgZXhpc3RpbmcucG9kX2JhZGdlIHx8ICdUUkFOU0ZPUk1BVElPTicpLnRyaW0oKTtcbiAgY29uc3QgdGltZWxpbmUgPSAoYm9keS50aW1lbGluZSAhPT0gdW5kZWZpbmVkID8gYm9keS50aW1lbGluZSA6IGV4aXN0aW5nLnRpbWVsaW5lKSB8fCAnJztcbiAgY29uc3QgYXBwcm9hY2ggPSAoYm9keS5hcHByb2FjaCAhPT0gdW5kZWZpbmVkID8gYm9keS5hcHByb2FjaCA6IGV4aXN0aW5nLmFwcHJvYWNoKSB8fCAnJztcbiAgY29uc3QgZm91bmRhdGlvbiA9IChib2R5LmZvdW5kYXRpb24gIT09IHVuZGVmaW5lZCA/IGJvZHkuZm91bmRhdGlvbiA6IGV4aXN0aW5nLmZvdW5kYXRpb24pIHx8ICcnO1xuICBjb25zdCB3YWlzdERyb3AgPSAoYm9keS53YWlzdF9kcm9wICE9PSB1bmRlZmluZWQgPyBib2R5LndhaXN0X2Ryb3AgOiBleGlzdGluZy53YWlzdF9kcm9wKSB8fCAnJztcbiAgY29uc3QgYWRoZXJlbmNlID0gKGJvZHkuYWRoZXJlbmNlICE9PSB1bmRlZmluZWQgPyBib2R5LmFkaGVyZW5jZSA6IGV4aXN0aW5nLmFkaGVyZW5jZSkgfHwgJyc7XG5cbiAgbGV0IGN1c3RvbU1ldHJpY3NTdHIgPSBleGlzdGluZy5jdXN0b21fbWV0cmljcyB8fCAnW10nO1xuICBpZiAoQXJyYXkuaXNBcnJheShib2R5LmN1c3RvbV9tZXRyaWNzIHx8IGJvZHkuY3VzdG9tTWV0cmljcykpIHtcbiAgICBjdXN0b21NZXRyaWNzU3RyID0gSlNPTi5zdHJpbmdpZnkoYm9keS5jdXN0b21fbWV0cmljcyB8fCBib2R5LmN1c3RvbU1ldHJpY3MpO1xuICB9IGVsc2UgaWYgKGJvZHkuc3BlY3MgJiYgQXJyYXkuaXNBcnJheShib2R5LnNwZWNzKSkge1xuICAgIGN1c3RvbU1ldHJpY3NTdHIgPSBKU09OLnN0cmluZ2lmeShib2R5LnNwZWNzKTtcbiAgfVxuXG4gIGNvbnN0IGlzUHVibGlzaGVkID0gYm9keS5pc19wdWJsaXNoZWQgIT09IHVuZGVmaW5lZCA/IChib2R5LmlzX3B1Ymxpc2hlZCA/IDEgOiAwKSA6IGV4aXN0aW5nLmlzX3B1Ymxpc2hlZDtcbiAgY29uc3QgaXNGZWF0dXJlZFdoZWVsID0gYm9keS5pc19mZWF0dXJlZF93aGVlbCAhPT0gdW5kZWZpbmVkID8gKGJvZHkuaXNfZmVhdHVyZWRfd2hlZWwgPyAxIDogMCkgOiBleGlzdGluZy5pc19mZWF0dXJlZF93aGVlbDtcbiAgY29uc3Qgd2hlZWxPcmRlciA9IHR5cGVvZiBib2R5LndoZWVsX29yZGVyID09PSAnbnVtYmVyJyA/IGJvZHkud2hlZWxfb3JkZXIgOiBleGlzdGluZy53aGVlbF9vcmRlcjtcbiAgY29uc3QgaGFzQ2xpZW50Q29uc2VudCA9IGJvZHkuaGFzX2NsaWVudF9jb25zZW50ICE9PSB1bmRlZmluZWQgPyAoYm9keS5oYXNfY2xpZW50X2NvbnNlbnQgPyAxIDogMCkgOiBleGlzdGluZy5oYXNfY2xpZW50X2NvbnNlbnQ7XG4gIGNvbnN0IG5vdyA9IG5ldyBEYXRlKCkudG9JU09TdHJpbmcoKTtcblxuICBkYi5wcmVwYXJlKGBcbiAgICBVUERBVEUgdHJhbnNmb3JtYXRpb25zIFNFVFxuICAgICAgY2xpZW50X25hbWUgPSA/LCBjYXRlZ29yeSA9ID8sIGV5ZWJyb3cgPSA/LCBoZWFkbGluZSA9ID8sIGhlYWRsaW5lX2FjY2VudCA9ID8sXG4gICAgICBxdW90ZSA9ID8sIGZ1bGxfc3RvcnkgPSA/LCBjb2FjaF9uYW1lID0gPywgaXNfc2xpZGVyID0gPywgYmVmb3JlX2ltYWdlID0gPyxcbiAgICAgIGFmdGVyX2ltYWdlID0gPywgYmVmb3JlX2xhYmVsID0gPywgYWZ0ZXJfbGFiZWwgPSA/LCBiZWZvcmVfY2FwdGlvbiA9ID8sXG4gICAgICBhZnRlcl9jYXB0aW9uID0gPywgZHVyYXRpb24gPSA/LCBwb2RfYmFkZ2UgPSA/LCB0aW1lbGluZSA9ID8sIGFwcHJvYWNoID0gPyxcbiAgICAgIGZvdW5kYXRpb24gPSA/LCB3YWlzdF9kcm9wID0gPywgYWRoZXJlbmNlID0gPywgY3VzdG9tX21ldHJpY3MgPSA/LFxuICAgICAgaXNfcHVibGlzaGVkID0gPywgaXNfZmVhdHVyZWRfd2hlZWwgPSA/LCB3aGVlbF9vcmRlciA9ID8sIGhhc19jbGllbnRfY29uc2VudCA9ID8sXG4gICAgICB1cGRhdGVkX2F0ID0gP1xuICAgIFdIRVJFIGlkID0gP1xuICBgKS5ydW4oXG4gICAgY2xpZW50TmFtZSwgY2F0ZWdvcnksIGV5ZWJyb3csIGhlYWRsaW5lLCBoZWFkbGluZUFjY2VudCxcbiAgICBxdW90ZSwgZnVsbFN0b3J5LCBjb2FjaE5hbWUsIGlzU2xpZGVyLCBiZWZvcmVJbWFnZSxcbiAgICBhZnRlckltYWdlLCBiZWZvcmVMYWJlbCwgYWZ0ZXJMYWJlbCwgYmVmb3JlQ2FwdGlvbixcbiAgICBhZnRlckNhcHRpb24sIGR1cmF0aW9uLCBwb2RCYWRnZSwgdGltZWxpbmUsIGFwcHJvYWNoLFxuICAgIGZvdW5kYXRpb24sIHdhaXN0RHJvcCwgYWRoZXJlbmNlLCBjdXN0b21NZXRyaWNzU3RyLFxuICAgIGlzUHVibGlzaGVkLCBpc0ZlYXR1cmVkV2hlZWwsIHdoZWVsT3JkZXIsIGhhc0NsaWVudENvbnNlbnQsXG4gICAgbm93LCByZXEucGFyYW1zLmlkXG4gICk7XG5cbiAgYnJvYWRjYXN0VHJhbnNmb3JtYXRpb25zVXBkYXRlZCgpO1xuXG4gIHJldHVybiByZXMuanNvbih7XG4gICAgb2s6IHRydWUsXG4gICAgbWVzc2FnZTogJ1RyYW5zZm9ybWF0aW9uIGRldGFpbHMgdXBkYXRlZCBzdWNjZXNzZnVsbHkhJyxcbiAgfSk7XG59KTtcblxuLy8gUEFUQ0ggL2FwaS9hZG1pbi90cmFuc2Zvcm1hdGlvbnMvOmlkL3B1Ymxpc2hcbmFwcC5wYXRjaCgnL2FwaS9hZG1pbi90cmFuc2Zvcm1hdGlvbnMvOmlkL3B1Ymxpc2gnLCByZXF1aXJlQWRtaW5BdXRoLCAocmVxLCByZXMpID0+IHtcbiAgY29uc3QgeyBpc19wdWJsaXNoZWQgfSA9IHJlcS5ib2R5IHx8IHt9O1xuICBjb25zdCBzdGF0dXMgPSBpc19wdWJsaXNoZWQgPyAxIDogMDtcbiAgY29uc3Qgbm93ID0gbmV3IERhdGUoKS50b0lTT1N0cmluZygpO1xuXG4gIGNvbnN0IGluZm8gPSBkYlxuICAgIC5wcmVwYXJlKCdVUERBVEUgdHJhbnNmb3JtYXRpb25zIFNFVCBpc19wdWJsaXNoZWQgPSA/LCB1cGRhdGVkX2F0ID0gPyBXSEVSRSBpZCA9ID8nKVxuICAgIC5ydW4oc3RhdHVzLCBub3csIHJlcS5wYXJhbXMuaWQpO1xuXG4gIGlmIChpbmZvLmNoYW5nZXMgPT09IDApIHtcbiAgICByZXR1cm4gcmVzLnN0YXR1cyg0MDQpLmpzb24oeyBlcnJvcjogJ0NsaWVudCByZWNvcmQgbm90IGZvdW5kLicgfSk7XG4gIH1cblxuICBicm9hZGNhc3RUcmFuc2Zvcm1hdGlvbnNVcGRhdGVkKCk7XG5cbiAgcmV0dXJuIHJlcy5qc29uKHtcbiAgICBvazogdHJ1ZSxcbiAgICBtZXNzYWdlOiBgVHJhbnNmb3JtYXRpb24gJHtzdGF0dXMgPyAncHVibGlzaGVkJyA6ICdtb3ZlZCB0byBkcmFmdCd9IHN1Y2Nlc3NmdWxseS5gLFxuICB9KTtcbn0pO1xuXG4vLyBQQVRDSCAvYXBpL2FkbWluL3RyYW5zZm9ybWF0aW9ucy86aWQvd2hlZWxcbmFwcC5wYXRjaCgnL2FwaS9hZG1pbi90cmFuc2Zvcm1hdGlvbnMvOmlkL3doZWVsJywgcmVxdWlyZUFkbWluQXV0aCwgKHJlcSwgcmVzKSA9PiB7XG4gIGNvbnN0IHsgaXNfZmVhdHVyZWRfd2hlZWwgfSA9IHJlcS5ib2R5IHx8IHt9O1xuICBjb25zdCBzdGF0dXMgPSBpc19mZWF0dXJlZF93aGVlbCA/IDEgOiAwO1xuICBjb25zdCBub3cgPSBuZXcgRGF0ZSgpLnRvSVNPU3RyaW5nKCk7XG5cbiAgY29uc3QgaW5mbyA9IGRiXG4gICAgLnByZXBhcmUoJ1VQREFURSB0cmFuc2Zvcm1hdGlvbnMgU0VUIGlzX2ZlYXR1cmVkX3doZWVsID0gPywgdXBkYXRlZF9hdCA9ID8gV0hFUkUgaWQgPSA/JylcbiAgICAucnVuKHN0YXR1cywgbm93LCByZXEucGFyYW1zLmlkKTtcblxuICBpZiAoaW5mby5jaGFuZ2VzID09PSAwKSB7XG4gICAgcmV0dXJuIHJlcy5zdGF0dXMoNDA0KS5qc29uKHsgZXJyb3I6ICdDbGllbnQgcmVjb3JkIG5vdCBmb3VuZC4nIH0pO1xuICB9XG5cbiAgYnJvYWRjYXN0VHJhbnNmb3JtYXRpb25zVXBkYXRlZCgpO1xuXG4gIHJldHVybiByZXMuanNvbih7XG4gICAgb2s6IHRydWUsXG4gICAgbWVzc2FnZTogYFRyYW5zZm9ybWF0aW9uICR7c3RhdHVzID8gJ2FkZGVkIHRvJyA6ICdyZW1vdmVkIGZyb20nfSBjaXJjdWxhciB3aGVlbC5gLFxuICB9KTtcbn0pO1xuXG4vLyBQVVQgL2FwaS9hZG1pbi90cmFuc2Zvcm1hdGlvbnMtcmVvcmRlclxuYXBwLnB1dCgnL2FwaS9hZG1pbi90cmFuc2Zvcm1hdGlvbnMtcmVvcmRlcicsIHJlcXVpcmVBZG1pbkF1dGgsIChyZXEsIHJlcykgPT4ge1xuICBjb25zdCB7IGl0ZW1zIH0gPSByZXEuYm9keSB8fCB7fTtcbiAgaWYgKCFBcnJheS5pc0FycmF5KGl0ZW1zKSkge1xuICAgIHJldHVybiByZXMuc3RhdHVzKDQwMCkuanNvbih7IGVycm9yOiAnSXRlbXMgYXJyYXkgaXMgcmVxdWlyZWQgZm9yIHJlb3JkZXJpbmcuJyB9KTtcbiAgfVxuXG4gIGNvbnN0IG5vdyA9IG5ldyBEYXRlKCkudG9JU09TdHJpbmcoKTtcbiAgZm9yIChjb25zdCBpdGVtIG9mIGl0ZW1zKSB7XG4gICAgaWYgKGl0ZW0uaWQgJiYgdHlwZW9mIGl0ZW0ud2hlZWxfb3JkZXIgPT09ICdudW1iZXInKSB7XG4gICAgICBkYi5wcmVwYXJlKCdVUERBVEUgdHJhbnNmb3JtYXRpb25zIFNFVCB3aGVlbF9vcmRlciA9ID8sIHVwZGF0ZWRfYXQgPSA/IFdIRVJFIGlkID0gPycpLnJ1bihcbiAgICAgICAgaXRlbS53aGVlbF9vcmRlcixcbiAgICAgICAgbm93LFxuICAgICAgICBpdGVtLmlkXG4gICAgICApO1xuICAgIH1cbiAgfVxuXG4gIGJyb2FkY2FzdFRyYW5zZm9ybWF0aW9uc1VwZGF0ZWQoKTtcblxuICByZXR1cm4gcmVzLmpzb24oeyBvazogdHJ1ZSwgbWVzc2FnZTogJ1doZWVsIGRpc3BsYXkgb3JkZXIgdXBkYXRlZCBzdWNjZXNzZnVsbHkuJyB9KTtcbn0pO1xuXG4vLyBERUxFVEUgL2FwaS9hZG1pbi90cmFuc2Zvcm1hdGlvbnMvOmlkXG5hcHAuZGVsZXRlKCcvYXBpL2FkbWluL3RyYW5zZm9ybWF0aW9ucy86aWQnLCByZXF1aXJlQWRtaW5BdXRoLCAocmVxLCByZXMpID0+IHtcbiAgY29uc3QgaW5mbyA9IGRiLnByZXBhcmUoJ0RFTEVURSBGUk9NIHRyYW5zZm9ybWF0aW9ucyBXSEVSRSBpZCA9ID8nKS5ydW4ocmVxLnBhcmFtcy5pZCk7XG5cbiAgaWYgKGluZm8uY2hhbmdlcyA9PT0gMCkge1xuICAgIHJldHVybiByZXMuc3RhdHVzKDQwNCkuanNvbih7IGVycm9yOiAnQ2xpZW50IHJlY29yZCBub3QgZm91bmQuJyB9KTtcbiAgfVxuXG4gIGJyb2FkY2FzdFRyYW5zZm9ybWF0aW9uc1VwZGF0ZWQoKTtcblxuICByZXR1cm4gcmVzLmpzb24oeyBvazogdHJ1ZSwgbWVzc2FnZTogJ0NsaWVudCByZWNvcmQgcGVybWFuZW50bHkgZGVsZXRlZC4nIH0pO1xufSk7XG5cbi8vIFBPU1QgL2FwaS9hZG1pbi91cGxvYWRcbmFwcC5wb3N0KCcvYXBpL2FkbWluL3VwbG9hZCcsIHJlcXVpcmVBZG1pbkF1dGgsIHVwbG9hZC5zaW5nbGUoJ3Bob3RvJyksIChyZXEsIHJlcykgPT4ge1xuICBpZiAoIXJlcS5maWxlKSB7XG4gICAgcmV0dXJuIHJlcy5zdGF0dXMoNDAwKS5qc29uKHsgZXJyb3I6ICdObyBwaG90b2dyYXBoIGZpbGUgd2FzIHByb3ZpZGVkLicgfSk7XG4gIH1cblxuICBjb25zdCBmaWxlVXJsID0gYC91cGxvYWRzLyR7cmVxLmZpbGUuZmlsZW5hbWV9YDtcbiAgcmV0dXJuIHJlcy5qc29uKHtcbiAgICBvazogdHJ1ZSxcbiAgICB1cmw6IGZpbGVVcmwsXG4gICAgZmlsZW5hbWU6IHJlcS5maWxlLmZpbGVuYW1lLFxuICAgIG1lc3NhZ2U6ICdQaG90b2dyYXBoIHVwbG9hZGVkIHN1Y2Nlc3NmdWxseS4nLFxuICB9KTtcbn0pO1xuXG4vLyA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09XG4vLyAzLiBQVUJMSUMgVFJBTlNGT1JNQVRJT04gRU5EUE9JTlRTIChGT1IgQ0xJRU5UIFNUT1JJRVMgJiBXSEVFTClcbi8vID09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cblxuLy8gR0VUIC9hcGkvdHJhbnNmb3JtYXRpb25zL3doZWVsXG5hcHAuZ2V0KCcvYXBpL3RyYW5zZm9ybWF0aW9ucy93aGVlbCcsIChyZXEsIHJlcykgPT4ge1xuICBjb25zdCByb3dzID0gZGJcbiAgICAucHJlcGFyZSgnU0VMRUNUICogRlJPTSB0cmFuc2Zvcm1hdGlvbnMgV0hFUkUgaXNfcHVibGlzaGVkID0gMSBBTkQgaXNfZmVhdHVyZWRfd2hlZWwgPSAxIE9SREVSIEJZIHdoZWVsX29yZGVyIEFTQycpXG4gICAgLmFsbCgpO1xuXG4gIGNvbnN0IGNsaWVudHMgPSByb3dzLm1hcCgociwgaSkgPT4gbWFwUm93VG9DbGllbnQociwgaSkpO1xuICByZXR1cm4gcmVzLmpzb24oeyBjbGllbnRzIH0pO1xufSk7XG5cbi8vIEdFVCAvYXBpL3RyYW5zZm9ybWF0aW9uc1xuYXBwLmdldCgnL2FwaS90cmFuc2Zvcm1hdGlvbnMnLCAocmVxLCByZXMpID0+IHtcbiAgY29uc3Qgcm93cyA9IGRiXG4gICAgLnByZXBhcmUoJ1NFTEVDVCAqIEZST00gdHJhbnNmb3JtYXRpb25zIFdIRVJFIGlzX3B1Ymxpc2hlZCA9IDEgT1JERVIgQlkgd2hlZWxfb3JkZXIgQVNDLCBjcmVhdGVkX2F0IERFU0MnKVxuICAgIC5hbGwoKTtcblxuICBjb25zdCBjbGllbnRzID0gcm93cy5tYXAoKHIsIGkpID0+IG1hcFJvd1RvQ2xpZW50KHIsIGkpKTtcbiAgcmV0dXJuIHJlcy5qc29uKHsgY2xpZW50cyB9KTtcbn0pO1xuXG4vLyBHRVQgL2FwaS90cmFuc2Zvcm1hdGlvbnMvZXZlbnRzIChTZXJ2ZXItU2VudCBFdmVudHMpXG5hcHAuZ2V0KCcvYXBpL3RyYW5zZm9ybWF0aW9ucy9ldmVudHMnLCAocmVxLCByZXMpID0+IHtcbiAgcmVzLnNldEhlYWRlcignQ29udGVudC1UeXBlJywgJ3RleHQvZXZlbnQtc3RyZWFtJyk7XG4gIHJlcy5zZXRIZWFkZXIoJ0NhY2hlLUNvbnRyb2wnLCAnbm8tY2FjaGUnKTtcbiAgcmVzLnNldEhlYWRlcignQ29ubmVjdGlvbicsICdrZWVwLWFsaXZlJyk7XG4gIHJlcy5mbHVzaEhlYWRlcnM/LigpO1xuXG4gIHNzZUNsaWVudHMuYWRkKHJlcyk7XG5cbiAgLy8gU2VuZCBpbml0aWFsIHBpbmdcbiAgcmVzLndyaXRlKGBkYXRhOiAke0pTT04uc3RyaW5naWZ5KHsgdHlwZTogJ0NPTk5FQ1RFRCcsIHRpbWVzdGFtcDogRGF0ZS5ub3coKSB9KX1cXG5cXG5gKTtcblxuICByZXEub24oJ2Nsb3NlJywgKCkgPT4ge1xuICAgIHNzZUNsaWVudHMuZGVsZXRlKHJlcyk7XG4gIH0pO1xufSk7XG5cbi8vIFJlZ2lzdGVyIFByb2dyYW0gTWFuYWdlbWVudCAmIE11bHRpLUN1cnJlbmN5IENoZWNrb3V0IEVuZHBvaW50c1xucmVnaXN0ZXJQcm9ncmFtUm91dGVzKGFwcCwgZGIsIHJlcXVpcmVBZG1pbkF1dGgsIGJyb2FkY2FzdFByb2dyYW1zVXBkYXRlZCk7XG5cbi8vIFJlZ2lzdGVyIENvYWNoIEpvdXJuZXkgTWlsZXN0b25lIENhcmRzIE1hbmFnZW1lbnQgRW5kcG9pbnRzXG5yZWdpc3RlckpvdXJuZXlSb3V0ZXMoYXBwLCBkYiwgcmVxdWlyZUFkbWluQXV0aCwgYnJvYWRjYXN0Sm91cm5leUNhcmRzVXBkYXRlZCk7XG5cbmV4cG9ydCBkZWZhdWx0IGFwcDtcbiIsICJjb25zdCBfX3ZpdGVfaW5qZWN0ZWRfb3JpZ2luYWxfZGlybmFtZSA9IFwiQzpcXFxcVXNlcnNcXFxcSFBcXFxcT25lRHJpdmVcXFxcRGVza3RvcFxcXFxOZXcgZm9sZGVyXFxcXHNlcnZlclwiO2NvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9maWxlbmFtZSA9IFwiQzpcXFxcVXNlcnNcXFxcSFBcXFxcT25lRHJpdmVcXFxcRGVza3RvcFxcXFxOZXcgZm9sZGVyXFxcXHNlcnZlclxcXFxpbml0LWRiLmpzXCI7Y29uc3QgX192aXRlX2luamVjdGVkX29yaWdpbmFsX2ltcG9ydF9tZXRhX3VybCA9IFwiZmlsZTovLy9DOi9Vc2Vycy9IUC9PbmVEcml2ZS9EZXNrdG9wL05ldyUyMGZvbGRlci9zZXJ2ZXIvaW5pdC1kYi5qc1wiO2ltcG9ydCBmcyBmcm9tICdmcyc7XG5pbXBvcnQgcGF0aCBmcm9tICdwYXRoJztcblxuZXhwb3J0IGNvbnN0IElOSVRJQUxfUFJPR1JBTVMgPSBbXG4gIHtcbiAgICBpZDogJ3RyaWFsJyxcbiAgICBuYW1lOiAnVGhlIFRyaWFsJyxcbiAgICBleWVicm93OiAnU1RBUlQgSEVSRScsXG4gICAgYmFkZ2U6IG51bGwsXG4gICAgZGVzY3JpcHRpb246ICdPbmUgd2Vlay4gU2VlIGlmIHdlIHdvcmsuJyxcbiAgICBkZXRhaWxlZF9kZXNjcmlwdGlvbjogJ0FuIGludGVuc2l2ZSA3LWRheSBjb2FjaGluZyB0cmlhbCBkZXNpZ25lZCB0byBhdWRpdCB5b3VyIGJhc2VsaW5lIG51dHJpdGlvbiwgdGVzdCBvdXIgY29tbXVuaWNhdGlvbiByaHl0aG0sIGFuZCBidWlsZCBpbml0aWFsIHRyYWluaW5nIG1vbWVudHVtIHdpdGggemVybyBsb25nLXRlcm0gY29tbWl0bWVudC4nLFxuICAgIGJhc2VfcHJpY2U6IDY5LFxuICAgIGJhc2VfY3VycmVuY3k6ICdBVUQnLFxuICAgIGJpbGxpbmdfcGVyaW9kOiAnRm9yIDEgd2VlaycsXG4gICAgYmlsbGluZ190eXBlOiAnb25lX3RpbWUnLFxuICAgIGZlYXR1cmVzOiBKU09OLnN0cmluZ2lmeShbXG4gICAgICAnQ3VzdG9tIDctZGF5IHdvcmtvdXQgcGxhbicsXG4gICAgICAnTnV0cml0aW9uIGZyYW1ld29yayB5b3UgY2FuIHN1c3RhaW4nLFxuICAgICAgJ1doYXRzQXBwIHN1cHBvcnQgZm9yIHRoZSB3ZWVrJyxcbiAgICAgICdIb25lc3QgYXNzZXNzbWVudCBhdCB0aGUgZW5kJyxcbiAgICAgICdObyBsb25nLXRlcm0gY29tbWl0bWVudCcsXG4gICAgXSksXG4gICAgZ3VhcmFudGVlX2F2YWlsYWJsZTogMCxcbiAgICBndWFyYW50ZWVfc3RhdHVzOiAnUmVzdWx0cyBHdWFyYW50ZWUgbm90IGF2YWlsYWJsZSAoZHVyYXRpb24gdG9vIHNob3J0KScsXG4gICAgY3RhX3RleHQ6ICdTdGFydCBUaGUgVHJpYWwnLFxuICAgIGN0YV9hY3Rpb246ICdjaGVja291dCcsXG4gICAgaXNfcG9wdWxhcjogMCxcbiAgICBpc19ibHVlcHJpbnQ6IDAsXG4gICAgZGlzcGxheV9vcmRlcjogMSxcbiAgICBpc19wdWJsaXNoZWQ6IDEsXG4gICAgaXNfYXJjaGl2ZWQ6IDAsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2ZyYW1ld29yaycsXG4gICAgbmFtZTogJ1RoZSBGcmFtZXdvcmsnLFxuICAgIGV5ZWJyb3c6IG51bGwsXG4gICAgYmFkZ2U6ICdNT1NUIFBPUFVMQVInLFxuICAgIGRlc2NyaXB0aW9uOiAnQSBtb250aCBhdCBhIHRpbWUuIEJ1aWxkIHRoZSBoYWJpdC4nLFxuICAgIGRldGFpbGVkX2Rlc2NyaXB0aW9uOiAnVGhlIGZvdW5kYXRpb24gb2YgbG9uZy10ZXJtIHBoeXNpcXVlIHRyYW5zZm9ybWF0aW9uLiBQZXJpb2RpemVkIHRyYWluaW5nLCBmdWxseSBwZXJzb25hbGl6ZWQgbnV0cml0aW9uYWwgcHJvdG9jb2xzLCB3ZWVrbHkgdmlkZW8gZm9ybSByZXZpZXdzLCBhbmQgZGFpbHkgYWNjb3VudGFiaWxpdHkgZGlyZWN0bHkgd2l0aCBVdHNhdi4nLFxuICAgIGJhc2VfcHJpY2U6IDI0OSxcbiAgICBiYXNlX2N1cnJlbmN5OiAnQVVEJyxcbiAgICBiaWxsaW5nX3BlcmlvZDogJ1BlciBtb250aCcsXG4gICAgYmlsbGluZ190eXBlOiAncmVjdXJyaW5nJyxcbiAgICBmZWF0dXJlczogSlNPTi5zdHJpbmdpZnkoW1xuICAgICAgJ0N1c3RvbSB3b3Jrb3V0IHBsYW4sIHVwZGF0ZWQgbW9udGhseScsXG4gICAgICAnQ3VzdG9tIG51dHJpdGlvbiBwbGFuIHdpdGggZ3JvY2VyeSBsaXN0JyxcbiAgICAgICdGb3JtIGNoZWNrIHZpYSB2aWRlbywgd2Vla2x5JyxcbiAgICAgICdXZWVrbHkgd3JpdHRlbiBjaGVjay1pbnMnLFxuICAgICAgJ1doYXRzQXBwIHN1cHBvcnQsIGRhaWx5JyxcbiAgICAgICdSZXN1bHRzIEd1YXJhbnRlZSBhdmFpbGFibGUgYXMgYWRkLW9uJyxcbiAgICBdKSxcbiAgICBndWFyYW50ZWVfYXZhaWxhYmxlOiAxLFxuICAgIGd1YXJhbnRlZV9zdGF0dXM6ICdSZXN1bHRzIEd1YXJhbnRlZSBhdmFpbGFibGUgYXMgYWRkLW9uJyxcbiAgICBjdGFfdGV4dDogJ0FwcGx5IGZvciBUaGUgRnJhbWV3b3JrJyxcbiAgICBjdGFfYWN0aW9uOiAnY2hlY2tvdXQnLFxuICAgIGlzX3BvcHVsYXI6IDEsXG4gICAgaXNfYmx1ZXByaW50OiAwLFxuICAgIGRpc3BsYXlfb3JkZXI6IDIsXG4gICAgaXNfcHVibGlzaGVkOiAxLFxuICAgIGlzX2FyY2hpdmVkOiAwLFxuICB9LFxuICB7XG4gICAgaWQ6ICdibHVlcHJpbnQnLFxuICAgIG5hbWU6ICdUaGUgQmx1ZXByaW50JyxcbiAgICBleWVicm93OiBudWxsLFxuICAgIGJhZGdlOiAnU0VSSU9VUyBUUkFOU0ZPUk1BVElPTlMnLFxuICAgIGRlc2NyaXB0aW9uOiAnVGhlIGZ1bGwgc3lzdGVtLiBUaGUgd2hvbGUgbWUuJyxcbiAgICBkZXRhaWxlZF9kZXNjcmlwdGlvbjogJ0VsaXRlIDEtb24tMSBjb2FjaGluZyBmb3IgYW1iaXRpb3VzIGluZGl2aWR1YWxzLiBJbmNsdWRlcyB3ZWVrbHkgcHJpdmF0ZSB2aWRlbyBjb25zdWx0YXRpb25zLCBjdXN0b20gc3VwcGxlbWVudGF0aW9uIHByb3RvY29scywgcmVjb3ZlcnkgbGlmZXN0eWxlIG9wdGltaXphdGlvbiwgYW5kIHByaW9yaXR5IFdoYXRzQXBwIGFjY2Vzcy4nLFxuICAgIGJhc2VfcHJpY2U6IDM5OSxcbiAgICBiYXNlX2N1cnJlbmN5OiAnQVVEJyxcbiAgICBiaWxsaW5nX3BlcmlvZDogJ1BlciBtb250aCcsXG4gICAgYmlsbGluZ190eXBlOiAncmVjdXJyaW5nJyxcbiAgICBmZWF0dXJlczogSlNPTi5zdHJpbmdpZnkoW1xuICAgICAgJ0V2ZXJ5dGhpbmcgaW4gVGhlIEZyYW1ld29yaycsXG4gICAgICAnV2Vla2x5IDMwLW1pbnV0ZSAxLW9uLTEgdmlkZW8gY2FsbCcsXG4gICAgICAnU3VwcGxlbWVudCBwcm90b2NvbCwgcGVyc29uYWxpc2VkJyxcbiAgICAgICdMaWZlc3R5bGUgYW5kIHJlY292ZXJ5IHByb3RvY29sJyxcbiAgICAgICdQcmlvcml0eSBXaGF0c0FwcCBhY2Nlc3MnLFxuICAgICAgJ1Jlc3VsdHMgR3VhcmFudGVlIGF2YWlsYWJsZSBhcyBhZGQtb24nLFxuICAgIF0pLFxuICAgIGd1YXJhbnRlZV9hdmFpbGFibGU6IDEsXG4gICAgZ3VhcmFudGVlX3N0YXR1czogJ1Jlc3VsdHMgR3VhcmFudGVlIGF2YWlsYWJsZSBhcyBhZGQtb24nLFxuICAgIGN0YV90ZXh0OiAnQXBwbHkgZm9yIFRoZSBCbHVlcHJpbnQnLFxuICAgIGN0YV9hY3Rpb246ICdjaGVja291dCcsXG4gICAgaXNfcG9wdWxhcjogMCxcbiAgICBpc19ibHVlcHJpbnQ6IDEsXG4gICAgZGlzcGxheV9vcmRlcjogMyxcbiAgICBpc19wdWJsaXNoZWQ6IDEsXG4gICAgaXNfYXJjaGl2ZWQ6IDAsXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgQkFTRUxJTkVfUkFURVMgPSB7XG4gIEFVRDogMS4wLFxuICBJTlI6IDU1LjQsXG4gIFVTRDogMC42NSxcbiAgR0JQOiAwLjUxLFxuICBFVVI6IDAuNjEsXG4gIENBRDogMC44OSxcbiAgU0dEOiAwLjg3LFxufTtcblxuZXhwb3J0IGNvbnN0IFNVUFBPUlRFRF9DVVJSRU5DSUVTID0gWydBVUQnLCAnSU5SJywgJ1VTRCcsICdHQlAnLCAnRVVSJywgJ0NBRCcsICdTR0QnXTtcblxuZXhwb3J0IGZ1bmN0aW9uIGluaXREYXRhYmFzZShkYikge1xuICAvLyAxLiBQcm9ncmFtcyBUYWJsZVxuICBkYi5leGVjKGBcbiAgICBDUkVBVEUgVEFCTEUgSUYgTk9UIEVYSVNUUyBwcm9ncmFtcyAoXG4gICAgICBpZCBURVhUIFBSSU1BUlkgS0VZLFxuICAgICAgbmFtZSBURVhUIE5PVCBOVUxMLFxuICAgICAgZXllYnJvdyBURVhULFxuICAgICAgYmFkZ2UgVEVYVCxcbiAgICAgIGRlc2NyaXB0aW9uIFRFWFQsXG4gICAgICBkZXRhaWxlZF9kZXNjcmlwdGlvbiBURVhULFxuICAgICAgYmFzZV9wcmljZSBSRUFMIE5PVCBOVUxMLFxuICAgICAgYmFzZV9jdXJyZW5jeSBURVhUIE5PVCBOVUxMIERFRkFVTFQgJ0FVRCcsXG4gICAgICBiaWxsaW5nX3BlcmlvZCBURVhUIE5PVCBOVUxMLFxuICAgICAgYmlsbGluZ190eXBlIFRFWFQgTk9UIE5VTEwgREVGQVVMVCAnb25lX3RpbWUnLFxuICAgICAgZmVhdHVyZXMgVEVYVCBOT1QgTlVMTCxcbiAgICAgIGd1YXJhbnRlZV9hdmFpbGFibGUgSU5URUdFUiBOT1QgTlVMTCBERUZBVUxUIDAsXG4gICAgICBndWFyYW50ZWVfc3RhdHVzIFRFWFQsXG4gICAgICBjdGFfdGV4dCBURVhUIE5PVCBOVUxMIERFRkFVTFQgJ0dldCBTdGFydGVkJyxcbiAgICAgIGN0YV9hY3Rpb24gVEVYVCBOT1QgTlVMTCBERUZBVUxUICdjaGVja291dCcsXG4gICAgICBpc19wb3B1bGFyIElOVEVHRVIgTk9UIE5VTEwgREVGQVVMVCAwLFxuICAgICAgaXNfYmx1ZXByaW50IElOVEVHRVIgTk9UIE5VTEwgREVGQVVMVCAwLFxuICAgICAgZGlzcGxheV9vcmRlciBJTlRFR0VSIE5PVCBOVUxMIERFRkFVTFQgMSxcbiAgICAgIGlzX3B1Ymxpc2hlZCBJTlRFR0VSIE5PVCBOVUxMIERFRkFVTFQgMSxcbiAgICAgIGlzX2FyY2hpdmVkIElOVEVHRVIgTk9UIE5VTEwgREVGQVVMVCAwLFxuICAgICAgY3JlYXRlZF9hdCBURVhUIE5PVCBOVUxMLFxuICAgICAgdXBkYXRlZF9hdCBURVhUIE5PVCBOVUxMXG4gICAgKTtcbiAgYCk7XG5cbiAgLy8gMi4gQ3VycmVuY3kgU2V0dGluZ3MgVGFibGVcbiAgZGIuZXhlYyhgXG4gICAgQ1JFQVRFIFRBQkxFIElGIE5PVCBFWElTVFMgY3VycmVuY3lfc2V0dGluZ3MgKFxuICAgICAgaWQgSU5URUdFUiBQUklNQVJZIEtFWSBDSEVDSyAoaWQgPSAxKSxcbiAgICAgIGRlZmF1bHRfY3VycmVuY3kgVEVYVCBOT1QgTlVMTCBERUZBVUxUICdBVUQnLFxuICAgICAgc3VwcG9ydGVkX2N1cnJlbmNpZXMgVEVYVCBOT1QgTlVMTCxcbiAgICAgIHN1cHBvcnRlZF9jaGVja291dF9jdXJyZW5jaWVzIFRFWFQgTk9UIE5VTEwsXG4gICAgICByYXRlc19jYWNoZSBURVhUIE5PVCBOVUxMLFxuICAgICAgbWFya3VwX3BlcmNlbnQgUkVBTCBOT1QgTlVMTCBERUZBVUxUIDAuMCxcbiAgICAgIHJlZnJlc2hfaW50ZXJ2YWxfaG91cnMgSU5URUdFUiBOT1QgTlVMTCBERUZBVUxUIDEyLFxuICAgICAgbGFzdF9yYXRlc191cGRhdGUgVEVYVCBOT1QgTlVMTCxcbiAgICAgIHByb3ZpZGVyX3N0YXR1cyBURVhUIE5PVCBOVUxMIERFRkFVTFQgJ2FjdGl2ZSdcbiAgICApO1xuICBgKTtcblxuICAvLyAzLiBPcmRlcnMgJiBUcmFuc2FjdGlvbnMgVGFibGVcbiAgZGIuZXhlYyhgXG4gICAgQ1JFQVRFIFRBQkxFIElGIE5PVCBFWElTVFMgb3JkZXJzIChcbiAgICAgIGlkIFRFWFQgUFJJTUFSWSBLRVksXG4gICAgICBwcm9ncmFtX2lkIFRFWFQgTk9UIE5VTEwsXG4gICAgICBwcm9ncmFtX25hbWUgVEVYVCBOT1QgTlVMTCxcbiAgICAgIGNsaWVudF9uYW1lIFRFWFQgTk9UIE5VTEwsXG4gICAgICBjbGllbnRfZW1haWwgVEVYVCBOT1QgTlVMTCxcbiAgICAgIGNsaWVudF9waG9uZSBURVhUIE5PVCBOVUxMLFxuICAgICAgYmFzZV9wcmljZSBSRUFMIE5PVCBOVUxMLFxuICAgICAgYmFzZV9jdXJyZW5jeSBURVhUIE5PVCBOVUxMLFxuICAgICAgY2hhcmdlZF9hbW91bnQgUkVBTCBOT1QgTlVMTCxcbiAgICAgIGNoYXJnZWRfY3VycmVuY3kgVEVYVCBOT1QgTlVMTCxcbiAgICAgIGV4Y2hhbmdlX3JhdGUgUkVBTCBOT1QgTlVMTCxcbiAgICAgIGJpbGxpbmdfcGVyaW9kIFRFWFQgTk9UIE5VTEwsXG4gICAgICBnYXRld2F5X25hbWUgVEVYVCBOT1QgTlVMTCBERUZBVUxUICdUZXN0IE1vZGUnLFxuICAgICAgZ2F0ZXdheV9vcmRlcl9pZCBURVhULFxuICAgICAgZ2F0ZXdheV9wYXltZW50X2lkIFRFWFQsXG4gICAgICBwYXltZW50X3N0YXR1cyBURVhUIE5PVCBOVUxMIERFRkFVTFQgJ3BlbmRpbmcnLFxuICAgICAgd2hhdHNhcHBfbm90aWZpZWQgSU5URUdFUiBOT1QgTlVMTCBERUZBVUxUIDAsXG4gICAgICB3aGF0c2FwcF9ub3RpZmljYXRpb25fbG9nIFRFWFQsXG4gICAgICBjcmVhdGVkX2F0IFRFWFQgTk9UIE5VTEwsXG4gICAgICBwYWlkX2F0IFRFWFQsXG4gICAgICBGT1JFSUdOIEtFWSAocHJvZ3JhbV9pZCkgUkVGRVJFTkNFUyBwcm9ncmFtcyhpZClcbiAgICApO1xuICBgKTtcblxuICAvLyBTZWVkIGRlZmF1bHQgcHJvZ3JhbXMgaWYgbm9uZSBleGlzdFxuICBjb25zdCBleGlzdGluZ1Byb2dyYW1zID0gZGIucHJlcGFyZSgnU0VMRUNUIENPVU5UKCopIGFzIGNvdW50IEZST00gcHJvZ3JhbXMgV0hFUkUgaXNfYXJjaGl2ZWQgPSAwJykuZ2V0KCk7XG4gIGlmIChleGlzdGluZ1Byb2dyYW1zLmNvdW50ID09PSAwKSB7XG4gICAgY29uc3Qgbm93ID0gbmV3IERhdGUoKS50b0lTT1N0cmluZygpO1xuICAgIGNvbnN0IGluc2VydFN0bXQgPSBkYi5wcmVwYXJlKGBcbiAgICAgIElOU0VSVCBJTlRPIHByb2dyYW1zIChcbiAgICAgICAgaWQsIG5hbWUsIGV5ZWJyb3csIGJhZGdlLCBkZXNjcmlwdGlvbiwgZGV0YWlsZWRfZGVzY3JpcHRpb24sXG4gICAgICAgIGJhc2VfcHJpY2UsIGJhc2VfY3VycmVuY3ksIGJpbGxpbmdfcGVyaW9kLCBiaWxsaW5nX3R5cGUsXG4gICAgICAgIGZlYXR1cmVzLCBndWFyYW50ZWVfYXZhaWxhYmxlLCBndWFyYW50ZWVfc3RhdHVzLCBjdGFfdGV4dCxcbiAgICAgICAgY3RhX2FjdGlvbiwgaXNfcG9wdWxhciwgaXNfYmx1ZXByaW50LCBkaXNwbGF5X29yZGVyLFxuICAgICAgICBpc19wdWJsaXNoZWQsIGlzX2FyY2hpdmVkLCBjcmVhdGVkX2F0LCB1cGRhdGVkX2F0XG4gICAgICApIFZBTFVFUyAoXG4gICAgICAgID8sID8sID8sID8sID8sID8sXG4gICAgICAgID8sID8sID8sID8sXG4gICAgICAgID8sID8sID8sID8sXG4gICAgICAgID8sID8sID8sID8sXG4gICAgICAgID8sID8sID8sID9cbiAgICAgIClcbiAgICBgKTtcblxuICAgIGZvciAoY29uc3QgcHJvZyBvZiBJTklUSUFMX1BST0dSQU1TKSB7XG4gICAgICBpbnNlcnRTdG10LnJ1bihcbiAgICAgICAgcHJvZy5pZCxcbiAgICAgICAgcHJvZy5uYW1lLFxuICAgICAgICBwcm9nLmV5ZWJyb3csXG4gICAgICAgIHByb2cuYmFkZ2UsXG4gICAgICAgIHByb2cuZGVzY3JpcHRpb24sXG4gICAgICAgIHByb2cuZGV0YWlsZWRfZGVzY3JpcHRpb24sXG4gICAgICAgIHByb2cuYmFzZV9wcmljZSxcbiAgICAgICAgcHJvZy5iYXNlX2N1cnJlbmN5LFxuICAgICAgICBwcm9nLmJpbGxpbmdfcGVyaW9kLFxuICAgICAgICBwcm9nLmJpbGxpbmdfdHlwZSxcbiAgICAgICAgcHJvZy5mZWF0dXJlcyxcbiAgICAgICAgcHJvZy5ndWFyYW50ZWVfYXZhaWxhYmxlLFxuICAgICAgICBwcm9nLmd1YXJhbnRlZV9zdGF0dXMsXG4gICAgICAgIHByb2cuY3RhX3RleHQsXG4gICAgICAgIHByb2cuY3RhX2FjdGlvbixcbiAgICAgICAgcHJvZy5pc19wb3B1bGFyLFxuICAgICAgICBwcm9nLmlzX2JsdWVwcmludCxcbiAgICAgICAgcHJvZy5kaXNwbGF5X29yZGVyLFxuICAgICAgICBwcm9nLmlzX3B1Ymxpc2hlZCxcbiAgICAgICAgcHJvZy5pc19hcmNoaXZlZCxcbiAgICAgICAgbm93LFxuICAgICAgICBub3dcbiAgICAgICk7XG4gICAgfVxuICAgIGNvbnNvbGUubG9nKCdbREIgSW5pdF0gSW5pdGlhbGl6ZWQgMyBkZWZhdWx0IHByb2dyYW1zIGludG8gU1FMaXRlLicpO1xuICB9XG5cbiAgLy8gU2VlZCBkZWZhdWx0IGN1cnJlbmN5IHNldHRpbmdzIGlmIG5vbmUgZXhpc3RcbiAgY29uc3QgZXhpc3RpbmdTZXR0aW5ncyA9IGRiLnByZXBhcmUoJ1NFTEVDVCBDT1VOVCgqKSBhcyBjb3VudCBGUk9NIGN1cnJlbmN5X3NldHRpbmdzIFdIRVJFIGlkID0gMScpLmdldCgpO1xuICBpZiAoZXhpc3RpbmdTZXR0aW5ncy5jb3VudCA9PT0gMCkge1xuICAgIGNvbnN0IG5vdyA9IG5ldyBEYXRlKCkudG9JU09TdHJpbmcoKTtcbiAgICBkYi5wcmVwYXJlKGBcbiAgICAgIElOU0VSVCBJTlRPIGN1cnJlbmN5X3NldHRpbmdzIChcbiAgICAgICAgaWQsIGRlZmF1bHRfY3VycmVuY3ksIHN1cHBvcnRlZF9jdXJyZW5jaWVzLCBzdXBwb3J0ZWRfY2hlY2tvdXRfY3VycmVuY2llcyxcbiAgICAgICAgcmF0ZXNfY2FjaGUsIG1hcmt1cF9wZXJjZW50LCByZWZyZXNoX2ludGVydmFsX2hvdXJzLCBsYXN0X3JhdGVzX3VwZGF0ZSwgcHJvdmlkZXJfc3RhdHVzXG4gICAgICApIFZBTFVFUyAoXG4gICAgICAgIDEsICdBVUQnLCA/LCA/LCA/LCAwLjAsIDEyLCA/LCAnYWN0aXZlJ1xuICAgICAgKVxuICAgIGApLnJ1bihcbiAgICAgIEpTT04uc3RyaW5naWZ5KFNVUFBPUlRFRF9DVVJSRU5DSUVTKSxcbiAgICAgIEpTT04uc3RyaW5naWZ5KFNVUFBPUlRFRF9DVVJSRU5DSUVTKSxcbiAgICAgIEpTT04uc3RyaW5naWZ5KEJBU0VMSU5FX1JBVEVTKSxcbiAgICAgIG5vd1xuICAgICk7XG4gICAgY29uc29sZS5sb2coJ1tEQiBJbml0XSBJbml0aWFsaXplZCBkZWZhdWx0IG11bHRpLWN1cnJlbmN5IHNldHRpbmdzIGludG8gU1FMaXRlLicpO1xuICB9XG5cbiAgLy8gNC4gSm91cm5leSBDYXJkcyBUYWJsZVxuICBkYi5leGVjKGBcbiAgICBDUkVBVEUgVEFCTEUgSUYgTk9UIEVYSVNUUyBqb3VybmV5X2NhcmRzIChcbiAgICAgIGlkIFRFWFQgUFJJTUFSWSBLRVksXG4gICAgICBudW1iZXIgVEVYVCBOT1QgTlVMTCxcbiAgICAgIHBoYXNlIFRFWFQgTk9UIE5VTEwsXG4gICAgICB0aXRsZSBURVhUIE5PVCBOVUxMLFxuICAgICAgcXVvdGUgVEVYVCBOT1QgTlVMTCxcbiAgICAgIHN0b3J5IFRFWFQgTk9UIE5VTEwsXG4gICAgICBpbWFnZSBURVhUIE5PVCBOVUxMLFxuICAgICAgZGlzcGxheV9vcmRlciBJTlRFR0VSIE5PVCBOVUxMIERFRkFVTFQgMSxcbiAgICAgIGlzX3B1Ymxpc2hlZCBJTlRFR0VSIE5PVCBOVUxMIERFRkFVTFQgMSxcbiAgICAgIGNyZWF0ZWRfYXQgVEVYVCBOT1QgTlVMTCxcbiAgICAgIHVwZGF0ZWRfYXQgVEVYVCBOT1QgTlVMTFxuICAgICk7XG4gIGApO1xuXG4gIC8vIFNlZWQgZGVmYXVsdCBqb3VybmV5IGNhcmRzIGlmIG5vbmUgZXhpc3RcbiAgY29uc3QgZXhpc3RpbmdKb3VybmV5Q2FyZHMgPSBkYi5wcmVwYXJlKCdTRUxFQ1QgQ09VTlQoKikgYXMgY291bnQgRlJPTSBqb3VybmV5X2NhcmRzJykuZ2V0KCk7XG4gIGlmIChleGlzdGluZ0pvdXJuZXlDYXJkcy5jb3VudCA9PT0gMCkge1xuICAgIGNvbnN0IG5vdyA9IG5ldyBEYXRlKCkudG9JU09TdHJpbmcoKTtcbiAgICBjb25zdCBpbnNlcnRTdG10ID0gZGIucHJlcGFyZShgXG4gICAgICBJTlNFUlQgSU5UTyBqb3VybmV5X2NhcmRzIChcbiAgICAgICAgaWQsIG51bWJlciwgcGhhc2UsIHRpdGxlLCBxdW90ZSwgc3RvcnksIGltYWdlLFxuICAgICAgICBkaXNwbGF5X29yZGVyLCBpc19wdWJsaXNoZWQsIGNyZWF0ZWRfYXQsIHVwZGF0ZWRfYXRcbiAgICAgICkgVkFMVUVTIChcbiAgICAgICAgPywgPywgPywgPywgPywgPywgPyxcbiAgICAgICAgPywgPywgPywgP1xuICAgICAgKVxuICAgIGApO1xuXG4gICAgZm9yIChjb25zdCBjYXJkIG9mIElOSVRJQUxfSk9VUk5FWV9DQVJEUykge1xuICAgICAgaW5zZXJ0U3RtdC5ydW4oXG4gICAgICAgIGNhcmQuaWQsXG4gICAgICAgIGNhcmQubnVtYmVyIHx8IGNhcmQuY2FyZF9udW1iZXIsXG4gICAgICAgIGNhcmQucGhhc2UsXG4gICAgICAgIGNhcmQudGl0bGUsXG4gICAgICAgIGNhcmQucXVvdGUsXG4gICAgICAgIGNhcmQuc3RvcnksXG4gICAgICAgIGNhcmQuaW1hZ2UsXG4gICAgICAgIGNhcmQuZGlzcGxheV9vcmRlcixcbiAgICAgICAgY2FyZC5pc19wdWJsaXNoZWQsXG4gICAgICAgIG5vdyxcbiAgICAgICAgbm93XG4gICAgICApO1xuICAgIH1cbiAgICBjb25zb2xlLmxvZygnW0RCIEluaXRdIEluaXRpYWxpemVkIDEwIGRlZmF1bHQgY29hY2ggam91cm5leSBjYXJkcyBpbnRvIFNRTGl0ZS4nKTtcbiAgfVxufVxuXG5leHBvcnQgY29uc3QgSU5JVElBTF9KT1VSTkVZX0NBUkRTID0gW1xuICB7XG4gICAgaWQ6ICdjYXJkLTAxJyxcbiAgICBjYXJkX251bWJlcjogJzAxJyxcbiAgICBwaGFzZTogJ09SSUdJTicsXG4gICAgdGl0bGU6ICdUSEUgQkVHSU5OSU5HJyxcbiAgICBxdW90ZTogJ0V2ZXJ5IGNoYW1waW9uIG9uY2Ugc3Rvb2Qgb3V0c2lkZSBhIHF1aWV0IHJvb20gZnVsbCBvZiBjb2xkIGlyb24uJyxcbiAgICBzdG9yeTpcbiAgICAgICdUaGUgam91cm5leSBuZXZlciBzdGFydHMgd2l0aCBhcHBsYXVzZSBvciBjZXJ0YWludHkuIEl0IGJlZ2lucyBpbiBhbiBlbXB0eSByb29tLCBzdGFuZGluZyBiZWZvcmUgdGhlIHJhY2ssIHJlYWxpemluZyB0aGF0IGxhc3RpbmcgdHJhbnNmb3JtYXRpb24gYmVnaW5zIHRoZSBtb21lbnQgeW91IGRlY2lkZSB0byBzdGVwIHRocm91Z2ggdGhlIGRvb3IuJyxcbiAgICBpbWFnZTogJy9pbWFnZXMvam91cm5leS9jYXJkLTAxLmpwZycsXG4gICAgZGlzcGxheV9vcmRlcjogMSxcbiAgICBpc19wdWJsaXNoZWQ6IDEsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2NhcmQtMDInLFxuICAgIGNhcmRfbnVtYmVyOiAnMDInLFxuICAgIHBoYXNlOiAnUkVTT0xWRScsXG4gICAgdGl0bGU6ICdUSEUgREVDSVNJT04nLFxuICAgIHF1b3RlOiAnQ29tbWl0bWVudCBpcyBob25vcmluZyB3aGF0IHlvdSBwcm9taXNlZCwgbG9uZyBhZnRlciB0aGUgZW1vdGlvbiBmYWRlcy4nLFxuICAgIHN0b3J5OlxuICAgICAgJ1dyYXBwaW5nIHRoZSB3cmlzdHMsIGNpbmNoaW5nIHRoZSBiZWx0LCBhbmQgc2lsZW5jaW5nIHRoZSBpbnRlcm5hbCBuZWdvdGlhdGlvbnMuIFRoZSBkZWNpc2lvbiBpc25cdTIwMTl0IG1hZGUgb25jZVx1MjAxNGl0IGlzIHJlbmV3ZWQgZXZlcnkgc2luZ2xlIGRheSB5b3UgY2hvb3NlIGVmZm9ydCBvdmVyIGNvbWZvcnQuJyxcbiAgICBpbWFnZTogJy9pbWFnZXMvam91cm5leS9jYXJkLTAyLmpwZycsXG4gICAgZGlzcGxheV9vcmRlcjogMixcbiAgICBpc19wdWJsaXNoZWQ6IDEsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2NhcmQtMDMnLFxuICAgIGNhcmRfbnVtYmVyOiAnMDMnLFxuICAgIHBoYXNlOiAnSU5JVElBVElPTicsXG4gICAgdGl0bGU6ICdUSEUgRklSU1QgUkVQJyxcbiAgICBxdW90ZTogJ1RoZSBiYXIgbmV2ZXIgbGllcy4gSXQgd2VpZ2hzIGV4YWN0bHkgd2hhdCBpdCB3ZWlnaHMuJyxcbiAgICBzdG9yeTpcbiAgICAgICdIYW5kcyBvbiB0aGUgY29sZCBzdGVlbCBrbnVybGluZy4gQ2hhbGsgaGFuZ2luZyBzdXNwZW5kZWQgaW4gdGhlIGJlYW0gb2YgbGlnaHQuIFRoYXQgZmlyc3QgY2xlYW4gbGlmdCB0aGF0IGVzdGFibGlzaGVzIHRoZSBzdGFuZGFyZDogaG9uZXN0IGVmZm9ydCwgemVybyBzaG9ydGN1dHMuJyxcbiAgICBpbWFnZTogJy9pbWFnZXMvam91cm5leS9jYXJkLTAzLmpwZycsXG4gICAgZGlzcGxheV9vcmRlcjogMyxcbiAgICBpc19wdWJsaXNoZWQ6IDEsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2NhcmQtMDQnLFxuICAgIGNhcmRfbnVtYmVyOiAnMDQnLFxuICAgIHBoYXNlOiAnU1RBTkRBUkQnLFxuICAgIHRpdGxlOiAnRElTQ0lQTElORSBPVkVSIE1PVElWQVRJT04nLFxuICAgIHF1b3RlOiAnTW90aXZhdGlvbiBpcyBhIHRyYW5zaWVudCBzcGFyazsgZGlzY2lwbGluZSBpcyB0aGUgdHJhaW5lZCBmaXJlLicsXG4gICAgc3Rvcnk6XG4gICAgICAnV2hlbiBmYXRpZ3VlIHdoaXNwZXJzIHRvIGN1dCB0aGUgc2V0IHNob3J0LCBkaXNjaXBsaW5lIGNvbW1hbmRzIHlvdSB0byBmaW5pc2guIEluIHRoZSBzb2xpdHVkZSBvZiB0aGUgZ3ltLCBjaGFyYWN0ZXIgaXMgZm9yZ2VkIHJlcGV0aXRpb24gYnkgcmVwZXRpdGlvbi4nLFxuICAgIGltYWdlOiAnL2ltYWdlcy9qb3VybmV5L2NhcmQtMDQuanBnJyxcbiAgICBkaXNwbGF5X29yZGVyOiA0LFxuICAgIGlzX3B1Ymxpc2hlZDogMSxcbiAgfSxcbiAge1xuICAgIGlkOiAnY2FyZC0wNScsXG4gICAgY2FyZF9udW1iZXI6ICcwNScsXG4gICAgcGhhc2U6ICdGT1VOREFUSU9OJyxcbiAgICB0aXRsZTogJ0JVSUxESU5HIENPTlNJU1RFTkNZJyxcbiAgICBxdW90ZTogJ1NtYWxsLCB1bmdsYW1vcm91cyBkaXNjaXBsaW5lcyByZXBlYXRlZCBkYWlseSB5aWVsZCBleHRyYW9yZGluYXJ5IGNoYW5nZS4nLFxuICAgIHN0b3J5OlxuICAgICAgJ1JlY29yZGluZyBldmVyeSBsb2FkLCB0cmFja2luZyByZWNvdmVyeSwgdGltaW5nIHJlc3QgaW50ZXJ2YWxzIHdpdGggY2xvY2t3b3JrIHByZWNpc2lvbi4gR3JlYXQgcGh5c2lxdWVzIGFyZW5cdTIwMTl0IG1hZGUgaW4gYSB3ZWVrZW5kOyB0aGV5IGFyZSBhc3NlbWJsZWQgZGF5IGJ5IHBhdGllbnQgZGF5LicsXG4gICAgaW1hZ2U6ICcvaW1hZ2VzL2pvdXJuZXkvY2FyZC0wNS5qcGcnLFxuICAgIGRpc3BsYXlfb3JkZXI6IDUsXG4gICAgaXNfcHVibGlzaGVkOiAxLFxuICB9LFxuICB7XG4gICAgaWQ6ICdjYXJkLTA2JyxcbiAgICBjYXJkX251bWJlcjogJzA2JyxcbiAgICBwaGFzZTogJ01BU1RFUlknLFxuICAgIHRpdGxlOiAnTEVBUk5JTkcgVEhFIENSQUZUJyxcbiAgICBxdW90ZTogJ1N0cmVuZ3RoIHdpdGhvdXQgbWFzdGVyeSBvZiB0ZWNobmlxdWUgaXMgb25seSBib3Jyb3dlZCBwb3dlci4nLFxuICAgIHN0b3J5OlxuICAgICAgJ1VuZGVyc3RhbmRpbmcgbGV2ZXJhZ2UsIHRvcnF1ZSwgdGVuc2lvbiwgYW5kIGJpb21lY2hhbmljcy4gUmVzcGVjdGluZyB0aGUgYmFyYmVsbCBhcyBhbiBpbnN0cnVtZW50IG9mIHByZWNpc2lvbiByYXRoZXIgdGhhbiBtZXJlbHkgaGVhdnkgaXJvbi4nLFxuICAgIGltYWdlOiAnL2ltYWdlcy9qb3VybmV5L2NhcmQtMDYuanBnJyxcbiAgICBkaXNwbGF5X29yZGVyOiA2LFxuICAgIGlzX3B1Ymxpc2hlZDogMSxcbiAgfSxcbiAge1xuICAgIGlkOiAnY2FyZC0wNycsXG4gICAgY2FyZF9udW1iZXI6ICcwNycsXG4gICAgcGhhc2U6ICdDUlVDSUJMRScsXG4gICAgdGl0bGU6ICdUSFJPVUdIIFRIRSBTRVRCQUNLUycsXG4gICAgcXVvdGU6ICdUaGUgd2VpZ2h0IHRlYWNoZXMgeW91IGh1bWlsaXR5IGJlZm9yZSBpdCBncmFudHMgeW91IGF1dGhvcml0eS4nLFxuICAgIHN0b3J5OlxuICAgICAgJ1RvdWdoIGRheXMgaW4gdGhlIHNoYWRvd3MsIHBsYXRlYXVzLCBhbmQgbW9tZW50cyB3aGVyZSBwcm9ncmVzcyBzZWVtcyBzdGFsbGVkLiBUaGUgdHJ1ZSB0ZXN0IG9mIGFuIGF0aGxldGUgaXMgY2F0Y2hpbmcgeW91ciBicmVhdGggYW5kIHN0ZXBwaW5nIGJhY2sgdXAgdG9tb3Jyb3cuJyxcbiAgICBpbWFnZTogJy9pbWFnZXMvam91cm5leS9jYXJkLTA3LmpwZycsXG4gICAgZGlzcGxheV9vcmRlcjogNyxcbiAgICBpc19wdWJsaXNoZWQ6IDEsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2NhcmQtMDgnLFxuICAgIGNhcmRfbnVtYmVyOiAnMDgnLFxuICAgIHBoYXNlOiAnRVZPTFVUSU9OJyxcbiAgICB0aXRsZTogJ1JFRklOSU5HIFRIRSBQUk9DRVNTJyxcbiAgICBxdW90ZTogJ1N0cmlwIGF3YXkgdGhlIG5vaXNlIHVudGlsIG9ubHkgd2hhdCBwcm9kdWNlcyByZXN1bHRzIHJlbWFpbnMuJyxcbiAgICBzdG9yeTpcbiAgICAgICdPcHRpbWl6aW5nIG51dHJpdGlvbiwgdGFpbG9yaW5nIHJlY292ZXJ5IHByb3RvY29scywgYW5kIGRlc2lnbmluZyBzdHJ1Y3R1cmVkIHN5c3RlbXMuIFdoZW4gc2NpZW5jZSBhbmQgcmVsZW50bGVzcyBleGVjdXRpb24gbWVldCwgcHJvZ3Jlc3MgYmVjb21lcyBwcmVkaWN0YWJsZS4nLFxuICAgIGltYWdlOiAnL2ltYWdlcy9qb3VybmV5L2NhcmQtMDguanBnJyxcbiAgICBkaXNwbGF5X29yZGVyOiA4LFxuICAgIGlzX3B1Ymxpc2hlZDogMSxcbiAgfSxcbiAge1xuICAgIGlkOiAnY2FyZC0wOScsXG4gICAgY2FyZF9udW1iZXI6ICcwOScsXG4gICAgcGhhc2U6ICdFTEVWQVRJT04nLFxuICAgIHRpdGxlOiAnU1RST05HRVIgRVZFUlkgREFZJyxcbiAgICBxdW90ZTogJ1RydWUgcG93ZXIgaXMgYnVpbHQgaW4gcXVpZXQgZ3JpdCBhbmQgcHJvdmVuIHVuZGVyIG1heGltdW0gcHJlc3N1cmUuJyxcbiAgICBzdG9yeTpcbiAgICAgICdVbmRlciB0aGUgaGVhdnkgYmFyIHdpdGggdGhlIGNoYWlucyByYXR0bGluZy4gTG9va2luZyBiYWNrIGF0IHdoZXJlIHlvdSBzdGFydGVkIGFuZCByZWFsaXppbmcgdGhhdCB5b3VyIGxpbWl0cyB3ZXJlIG1lcmVseSBzZWxmLWltcG9zZWQgbWlsZXN0b25lcy4nLFxuICAgIGltYWdlOiAnL2ltYWdlcy9qb3VybmV5L2NhcmQtMDkuanBnJyxcbiAgICBkaXNwbGF5X29yZGVyOiA5LFxuICAgIGlzX3B1Ymxpc2hlZDogMSxcbiAgfSxcbiAge1xuICAgIGlkOiAnY2FyZC0xMCcsXG4gICAgY2FyZF9udW1iZXI6ICcxMCcsXG4gICAgcGhhc2U6ICdIT1JJWk9OJyxcbiAgICB0aXRsZTogJ1RIRSBKT1VSTkVZIENPTlRJTlVFUycsXG4gICAgcXVvdGU6ICdUaGVyZSBpcyBubyBmaW5hbCBmaW5pc2ggbGluZS4gVGhlIHN0YW5kYXJkIG9ubHkgZWxldmF0ZXMuJyxcbiAgICBzdG9yeTpcbiAgICAgICdFdmVyeSBwZWFrIHJlYWNoZWQgcmV2ZWFscyBhIGhpZ2hlciBzdW1taXQuIFRoZSBqb3VybmV5IG9mIGRpc2NpcGxpbmUgZG9lcyBub3QgZW5kIHdpdGggYSBzaW5nbGUgdmljdG9yeTsgaXQgYmVjb21lcyBhIGxpZmVsb25nIHdheSBvZiBsaXZpbmcgYW5kIGNvYWNoaW5nLicsXG4gICAgaW1hZ2U6ICcvaW1hZ2VzL2pvdXJuZXkvY2FyZC0xMC5qcGcnLFxuICAgIGRpc3BsYXlfb3JkZXI6IDEwLFxuICAgIGlzX3B1Ymxpc2hlZDogMSxcbiAgfSxcbl07XG4iLCAiY29uc3QgX192aXRlX2luamVjdGVkX29yaWdpbmFsX2Rpcm5hbWUgPSBcIkM6XFxcXFVzZXJzXFxcXEhQXFxcXE9uZURyaXZlXFxcXERlc2t0b3BcXFxcTmV3IGZvbGRlclxcXFxzZXJ2ZXJcIjtjb25zdCBfX3ZpdGVfaW5qZWN0ZWRfb3JpZ2luYWxfZmlsZW5hbWUgPSBcIkM6XFxcXFVzZXJzXFxcXEhQXFxcXE9uZURyaXZlXFxcXERlc2t0b3BcXFxcTmV3IGZvbGRlclxcXFxzZXJ2ZXJcXFxcY3VycmVuY3ktc2VydmljZS5qc1wiO2NvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9pbXBvcnRfbWV0YV91cmwgPSBcImZpbGU6Ly8vQzovVXNlcnMvSFAvT25lRHJpdmUvRGVza3RvcC9OZXclMjBmb2xkZXIvc2VydmVyL2N1cnJlbmN5LXNlcnZpY2UuanNcIjtpbXBvcnQgeyBCQVNFTElORV9SQVRFUywgU1VQUE9SVEVEX0NVUlJFTkNJRVMgfSBmcm9tICcuL2luaXQtZGIuanMnO1xuZXhwb3J0IHsgU1VQUE9SVEVEX0NVUlJFTkNJRVMgfTtcblxuZXhwb3J0IGNvbnN0IENVUlJFTkNZX1NZTUJPTFMgPSB7XG4gIEFVRDogJ0EkJyxcbiAgSU5SOiAnXHUyMEI5JyxcbiAgVVNEOiAnJCcsXG4gIEdCUDogJ1x1MDBBMycsXG4gIEVVUjogJ1x1MjBBQycsXG4gIENBRDogJ0MkJyxcbiAgU0dEOiAnUyQnLFxufTtcblxuZXhwb3J0IGNvbnN0IENVUlJFTkNZX0xBQkVMUyA9IHtcbiAgQVVEOiAnQXVzdHJhbGlhbiBEb2xsYXIgKEEkKScsXG4gIElOUjogJ0luZGlhbiBSdXBlZSAoXHUyMEI5KScsXG4gIFVTRDogJ1VTIERvbGxhciAoJCknLFxuICBHQlA6ICdCcml0aXNoIFBvdW5kIChcdTAwQTMpJyxcbiAgRVVSOiAnRXVybyAoXHUyMEFDKScsXG4gIENBRDogJ0NhbmFkaWFuIERvbGxhciAoQyQpJyxcbiAgU0dEOiAnU2luZ2Fwb3JlIERvbGxhciAoUyQpJyxcbn07XG5cbi8qKlxuICogRmV0Y2hlcyBsYXRlc3QgZXhjaGFuZ2UgcmF0ZXMgZnJvbSBvcGVuIGV4Y2hhbmdlIHJhdGUgcHJvdmlkZXIuXG4gKiBGYWxscyBiYWNrIGdyYWNlZnVsbHkgdG8gYmFzZWxpbmUgcmF0ZXMgaWYgb2ZmbGluZSBvciBuZXR3b3JrIGVycm9yLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZmV0Y2hMaXZlUmF0ZXMoYmFzZSA9ICdBVUQnKSB7XG4gIHRyeSB7XG4gICAgY29uc3QgY29udHJvbGxlciA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgICBjb25zdCB0aW1lb3V0SWQgPSBzZXRUaW1lb3V0KCgpID0+IGNvbnRyb2xsZXIuYWJvcnQoKSwgNDAwMCk7XG5cbiAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChgaHR0cHM6Ly9vcGVuLmVyLWFwaS5jb20vdjYvbGF0ZXN0LyR7YmFzZX1gLCB7XG4gICAgICBzaWduYWw6IGNvbnRyb2xsZXIuc2lnbmFsLFxuICAgIH0pO1xuICAgIGNsZWFyVGltZW91dCh0aW1lb3V0SWQpO1xuXG4gICAgaWYgKHJlcy5vaykge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IHJlcy5qc29uKCk7XG4gICAgICBpZiAoZGF0YSAmJiBkYXRhLnJhdGVzKSB7XG4gICAgICAgIGNvbnN0IGZpbHRlcmVkID0ge307XG4gICAgICAgIGZvciAoY29uc3QgY3VyciBvZiBTVVBQT1JURURfQ1VSUkVOQ0lFUykge1xuICAgICAgICAgIGZpbHRlcmVkW2N1cnJdID0gZGF0YS5yYXRlc1tjdXJyXSB8fCBCQVNFTElORV9SQVRFU1tjdXJyXSB8fCAxLjA7XG4gICAgICAgIH1cbiAgICAgICAgcmV0dXJuIHtcbiAgICAgICAgICByYXRlczogZmlsdGVyZWQsXG4gICAgICAgICAgc291cmNlOiAnbGl2ZS1hcGknLFxuICAgICAgICAgIHRpbWVzdGFtcDogbmV3IERhdGUoKS50b0lTT1N0cmluZygpLFxuICAgICAgICB9O1xuICAgICAgfVxuICAgIH1cbiAgfSBjYXRjaCAoZXJyKSB7XG4gICAgLy8gR3JhY2VmdWwgZmFsbGJhY2sgdG8gYmFzZWxpbmVcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgcmF0ZXM6IHsgLi4uQkFTRUxJTkVfUkFURVMgfSxcbiAgICBzb3VyY2U6ICdiYXNlbGluZS1mYWxsYmFjaycsXG4gICAgdGltZXN0YW1wOiBuZXcgRGF0ZSgpLnRvSVNPU3RyaW5nKCksXG4gIH07XG59XG5cbi8qKlxuICogUmV0cmlldmVzIGV4Y2hhbmdlIHJhdGVzIGZyb20gZGF0YWJhc2UgY2FjaGUsIGNoZWNraW5nIHJlZnJlc2ggaW50ZXJ2YWwuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBnZXRFeGNoYW5nZVJhdGVzKGRiLCBmb3JjZVJlZnJlc2ggPSBmYWxzZSkge1xuICBjb25zdCByb3cgPSBkYi5wcmVwYXJlKCdTRUxFQ1QgKiBGUk9NIGN1cnJlbmN5X3NldHRpbmdzIFdIRVJFIGlkID0gMScpLmdldCgpO1xuICBpZiAoIXJvdykge1xuICAgIHJldHVybiB7XG4gICAgICByYXRlczogQkFTRUxJTkVfUkFURVMsXG4gICAgICBkZWZhdWx0Q3VycmVuY3k6ICdBVUQnLFxuICAgICAgc3VwcG9ydGVkQ3VycmVuY2llczogU1VQUE9SVEVEX0NVUlJFTkNJRVMsXG4gICAgICBzdXBwb3J0ZWRDaGVja291dEN1cnJlbmNpZXM6IFNVUFBPUlRFRF9DVVJSRU5DSUVTLFxuICAgICAgbWFya3VwUGVyY2VudDogMCxcbiAgICAgIGxhc3RVcGRhdGVkOiBuZXcgRGF0ZSgpLnRvSVNPU3RyaW5nKCksXG4gICAgICBwcm92aWRlclN0YXR1czogJ2Jhc2VsaW5lJyxcbiAgICB9O1xuICB9XG5cbiAgbGV0IGNhY2hlZFJhdGVzID0gQkFTRUxJTkVfUkFURVM7XG4gIHRyeSB7XG4gICAgY2FjaGVkUmF0ZXMgPSBKU09OLnBhcnNlKHJvdy5yYXRlc19jYWNoZSk7XG4gIH0gY2F0Y2gge1xuICAgIGNhY2hlZFJhdGVzID0gQkFTRUxJTkVfUkFURVM7XG4gIH1cblxuICBsZXQgc3VwcG9ydGVkID0gU1VQUE9SVEVEX0NVUlJFTkNJRVM7XG4gIHRyeSB7XG4gICAgc3VwcG9ydGVkID0gSlNPTi5wYXJzZShyb3cuc3VwcG9ydGVkX2N1cnJlbmNpZXMpO1xuICB9IGNhdGNoIHtcbiAgICBzdXBwb3J0ZWQgPSBTVVBQT1JURURfQ1VSUkVOQ0lFUztcbiAgfVxuXG4gIGxldCBzdXBwb3J0ZWRDaGVja291dCA9IFNVUFBPUlRFRF9DVVJSRU5DSUVTO1xuICB0cnkge1xuICAgIHN1cHBvcnRlZENoZWNrb3V0ID0gSlNPTi5wYXJzZShyb3cuc3VwcG9ydGVkX2NoZWNrb3V0X2N1cnJlbmNpZXMpO1xuICB9IGNhdGNoIHtcbiAgICBzdXBwb3J0ZWRDaGVja291dCA9IFNVUFBPUlRFRF9DVVJSRU5DSUVTO1xuICB9XG5cbiAgY29uc3QgbGFzdFVwZGF0ZSA9IG5ldyBEYXRlKHJvdy5sYXN0X3JhdGVzX3VwZGF0ZSB8fCAwKTtcbiAgY29uc3QgaW50ZXJ2YWxIb3VycyA9IHJvdy5yZWZyZXNoX2ludGVydmFsX2hvdXJzIHx8IDEyO1xuICBjb25zdCBpc1N0YWxlID0gRGF0ZS5ub3coKSAtIGxhc3RVcGRhdGUuZ2V0VGltZSgpID4gaW50ZXJ2YWxIb3VycyAqIDYwICogNjAgKiAxMDAwO1xuXG4gIGlmIChmb3JjZVJlZnJlc2ggfHwgaXNTdGFsZSkge1xuICAgIGNvbnN0IGxpdmUgPSBhd2FpdCBmZXRjaExpdmVSYXRlcyhyb3cuZGVmYXVsdF9jdXJyZW5jeSB8fCAnQVVEJyk7XG4gICAgaWYgKGxpdmUgJiYgbGl2ZS5yYXRlcykge1xuICAgICAgY2FjaGVkUmF0ZXMgPSBsaXZlLnJhdGVzO1xuICAgICAgY29uc3Qgbm93ID0gbmV3IERhdGUoKS50b0lTT1N0cmluZygpO1xuICAgICAgZGIucHJlcGFyZShgXG4gICAgICAgIFVQREFURSBjdXJyZW5jeV9zZXR0aW5ncyBTRVRcbiAgICAgICAgICByYXRlc19jYWNoZSA9ID8sXG4gICAgICAgICAgbGFzdF9yYXRlc191cGRhdGUgPSA/LFxuICAgICAgICAgIHByb3ZpZGVyX3N0YXR1cyA9ID9cbiAgICAgICAgV0hFUkUgaWQgPSAxXG4gICAgICBgKS5ydW4oSlNPTi5zdHJpbmdpZnkoY2FjaGVkUmF0ZXMpLCBub3csIGxpdmUuc291cmNlKTtcbiAgICB9XG4gIH1cblxuICByZXR1cm4ge1xuICAgIHJhdGVzOiBjYWNoZWRSYXRlcyxcbiAgICBkZWZhdWx0Q3VycmVuY3k6IHJvdy5kZWZhdWx0X2N1cnJlbmN5IHx8ICdBVUQnLFxuICAgIHN1cHBvcnRlZEN1cnJlbmNpZXM6IHN1cHBvcnRlZCxcbiAgICBzdXBwb3J0ZWRDaGVja291dEN1cnJlbmNpZXM6IHN1cHBvcnRlZENoZWNrb3V0LFxuICAgIG1hcmt1cFBlcmNlbnQ6IE51bWJlcihyb3cubWFya3VwX3BlcmNlbnQpIHx8IDAsXG4gICAgbGFzdFVwZGF0ZWQ6IHJvdy5sYXN0X3JhdGVzX3VwZGF0ZSB8fCBuZXcgRGF0ZSgpLnRvSVNPU3RyaW5nKCksXG4gICAgcHJvdmlkZXJTdGF0dXM6IHJvdy5wcm92aWRlcl9zdGF0dXMgfHwgJ2FjdGl2ZScsXG4gIH07XG59XG5cbi8qKlxuICogQ29udmVydHMgYSBiYXNlIHByaWNlIHRvIGEgdGFyZ2V0IGN1cnJlbmN5IHdpdGggb3B0aW9uYWwgbWFya3VwLlxuICovXG5leHBvcnQgZnVuY3Rpb24gY29udmVydEN1cnJlbmN5KGFtb3VudCwgZnJvbUN1cnJlbmN5LCB0b0N1cnJlbmN5LCByYXRlcywgbWFya3VwUGVyY2VudCA9IDApIHtcbiAgY29uc3QgZnJvbSA9IChmcm9tQ3VycmVuY3kgfHwgJ0FVRCcpLnRvVXBwZXJDYXNlKCk7XG4gIGNvbnN0IHRvID0gKHRvQ3VycmVuY3kgfHwgJ0FVRCcpLnRvVXBwZXJDYXNlKCk7XG5cbiAgaWYgKGZyb20gPT09IHRvKSB7XG4gICAgcmV0dXJuIHtcbiAgICAgIGFtb3VudDogTnVtYmVyKGFtb3VudCksXG4gICAgICByYXRlOiAxLjAsXG4gICAgICBmb3JtYXR0ZWQ6IGZvcm1hdEN1cnJlbmN5KGFtb3VudCwgdG8pLFxuICAgICAgaXNFc3RpbWF0ZTogZmFsc2UsXG4gICAgfTtcbiAgfVxuXG4gIGNvbnN0IGZyb21SYXRlID0gcmF0ZXNbZnJvbV0gfHwgMS4wO1xuICBjb25zdCB0b1JhdGUgPSByYXRlc1t0b10gfHwgMS4wO1xuICBjb25zdCByYXdSYXRpbyA9IHRvUmF0ZSAvIGZyb21SYXRlO1xuICBjb25zdCBtYXJrdXBSYXRpbyA9IHJhd1JhdGlvICogKDEgKyAoTnVtYmVyKG1hcmt1cFBlcmNlbnQpIHx8IDApIC8gMTAwKTtcbiAgY29uc3QgY29udmVydGVkID0gTnVtYmVyKGFtb3VudCkgKiBtYXJrdXBSYXRpbztcblxuICBsZXQgZmluYWxBbW91bnQgPSBjb252ZXJ0ZWQ7XG4gIGlmICh0byA9PT0gJ0lOUicpIHtcbiAgICAvLyBMdXh1cnkgY2xlYW4gSU5SIHJvdW5kaW5nIHRvIG5lYXJlc3Qgd2hvbGUgaW50ZWdlclxuICAgIGZpbmFsQW1vdW50ID0gTWF0aC5yb3VuZChjb252ZXJ0ZWQpO1xuICB9IGVsc2Uge1xuICAgIC8vIFR3byBkZWNpbWFsIHByZWNpc2lvbiBvciBpbnRlZ2VyIGlmIGNsZWFuXG4gICAgZmluYWxBbW91bnQgPSBNYXRoLnJvdW5kKGNvbnZlcnRlZCAqIDEwMCkgLyAxMDA7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGFtb3VudDogZmluYWxBbW91bnQsXG4gICAgcmF0ZTogTWF0aC5yb3VuZChtYXJrdXBSYXRpbyAqIDEwMDAwKSAvIDEwMDAwLFxuICAgIGZvcm1hdHRlZDogZm9ybWF0Q3VycmVuY3koZmluYWxBbW91bnQsIHRvKSxcbiAgICBpc0VzdGltYXRlOiB0cnVlLFxuICB9O1xufVxuXG4vKipcbiAqIEZvcm1hdHMgYSBudW1lcmljIHByaWNlIGludG8gYSBodW1hbi1mcmllbmRseSBjdXJyZW5jeSBzdHJpbmcgd2l0aCBzeW1ib2wuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBmb3JtYXRDdXJyZW5jeShhbW91bnQsIGN1cnJlbmN5KSB7XG4gIGNvbnN0IGN1cnIgPSAoY3VycmVuY3kgfHwgJ0FVRCcpLnRvVXBwZXJDYXNlKCk7XG4gIGNvbnN0IG51bSA9IE51bWJlcihhbW91bnQpIHx8IDA7XG5cbiAgc3dpdGNoIChjdXJyKSB7XG4gICAgY2FzZSAnSU5SJzpcbiAgICAgIHJldHVybiBgXHUyMEI5JHtudW0udG9Mb2NhbGVTdHJpbmcoJ2VuLUlOJyl9YDtcbiAgICBjYXNlICdBVUQnOlxuICAgICAgcmV0dXJuIGBBJCR7bnVtICUgMSA9PT0gMCA/IG51bSA6IG51bS50b0ZpeGVkKDIpfWA7XG4gICAgY2FzZSAnVVNEJzpcbiAgICAgIHJldHVybiBgJCR7bnVtICUgMSA9PT0gMCA/IG51bSA6IG51bS50b0ZpeGVkKDIpfWA7XG4gICAgY2FzZSAnR0JQJzpcbiAgICAgIHJldHVybiBgXHUwMEEzJHtudW0gJSAxID09PSAwID8gbnVtIDogbnVtLnRvRml4ZWQoMil9YDtcbiAgICBjYXNlICdFVVInOlxuICAgICAgcmV0dXJuIGBcdTIwQUMke251bSAlIDEgPT09IDAgPyBudW0gOiBudW0udG9GaXhlZCgyKX1gO1xuICAgIGNhc2UgJ0NBRCc6XG4gICAgICByZXR1cm4gYEMkJHtudW0gJSAxID09PSAwID8gbnVtIDogbnVtLnRvRml4ZWQoMil9YDtcbiAgICBjYXNlICdTR0QnOlxuICAgICAgcmV0dXJuIGBTJCR7bnVtICUgMSA9PT0gMCA/IG51bSA6IG51bS50b0ZpeGVkKDIpfWA7XG4gICAgZGVmYXVsdDpcbiAgICAgIHJldHVybiBgJHtjdXJyfSAke251bS50b0ZpeGVkKDIpfWA7XG4gIH1cbn1cbiIsICJjb25zdCBfX3ZpdGVfaW5qZWN0ZWRfb3JpZ2luYWxfZGlybmFtZSA9IFwiQzpcXFxcVXNlcnNcXFxcSFBcXFxcT25lRHJpdmVcXFxcRGVza3RvcFxcXFxOZXcgZm9sZGVyXFxcXHNlcnZlclwiO2NvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9maWxlbmFtZSA9IFwiQzpcXFxcVXNlcnNcXFxcSFBcXFxcT25lRHJpdmVcXFxcRGVza3RvcFxcXFxOZXcgZm9sZGVyXFxcXHNlcnZlclxcXFxwYXltZW50LXNlcnZpY2UuanNcIjtjb25zdCBfX3ZpdGVfaW5qZWN0ZWRfb3JpZ2luYWxfaW1wb3J0X21ldGFfdXJsID0gXCJmaWxlOi8vL0M6L1VzZXJzL0hQL09uZURyaXZlL0Rlc2t0b3AvTmV3JTIwZm9sZGVyL3NlcnZlci9wYXltZW50LXNlcnZpY2UuanNcIjtpbXBvcnQgY3J5cHRvIGZyb20gJ2NyeXB0byc7XG5cbmV4cG9ydCBjb25zdCBDT0FDSF9XSEFUU0FQUF9OVU1CRVIgPSBwcm9jZXNzLmVudi5WSVRFX1dIQVRTQVBQX05VTUJFUiB8fCAnOTE5NTA5OTc0OTAwJztcblxuLyoqXG4gKiBHZW5lcmF0ZXMgYSB1bmlxdWUsIHByb2Zlc3Npb25hbCBPcmRlciBSZWZlcmVuY2UgSUQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBnZW5lcmF0ZU9yZGVySWQoKSB7XG4gIGNvbnN0IHllYXIgPSBuZXcgRGF0ZSgpLmdldEZ1bGxZZWFyKCk7XG4gIGNvbnN0IHJhbmRvbUhleCA9IGNyeXB0by5yYW5kb21CeXRlcyg0KS50b1N0cmluZygnaGV4JykudG9VcHBlckNhc2UoKTtcbiAgcmV0dXJuIGBPUkQtJHt5ZWFyfS0ke3JhbmRvbUhleH1gO1xufVxuXG4vKipcbiAqIEZvcm1hdHMgYSB2ZXJpZmllZCBXaGF0c0FwcCBub3RpZmljYXRpb24gbWVzc2FnZSBmb3IgQ29hY2ggVXRzYXYuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBmb3JtYXRPcmRlcldoYXRzQXBwTWVzc2FnZShvcmRlcikge1xuICBjb25zdCBkYXRlU3RyID0gbmV3IERhdGUob3JkZXIucGFpZF9hdCB8fCBvcmRlci5jcmVhdGVkX2F0KS50b0xvY2FsZVN0cmluZygnZW4tSU4nLCB7XG4gICAgdGltZVpvbmU6ICdBc2lhL0tvbGthdGEnLFxuICAgIGRhdGVTdHlsZTogJ21lZGl1bScsXG4gICAgdGltZVN0eWxlOiAnc2hvcnQnLFxuICB9KTtcblxuICByZXR1cm4gW1xuICAgIGBcdUQ4M0RcdUREMjUgKk5FVyBDT0FDSElORyBPUkRFUiBDT05GSVJNRUQqYCxcbiAgICBgXHUyNTAxXHUyNTAxXHUyNTAxXHUyNTAxXHUyNTAxXHUyNTAxXHUyNTAxXHUyNTAxXHUyNTAxXHUyNTAxXHUyNTAxXHUyNTAxXHUyNTAxXHUyNTAxXHUyNTAxXHUyNTAxXHUyNTAxXHUyNTAxXHUyNTAxXHUyNTAxYCxcbiAgICBgKk9yZGVyIFJlZmVyZW5jZToqICR7b3JkZXIuaWR9YCxcbiAgICBgKlN0YXR1czoqIFx1MjcwNSBWRVJJRklFRCAmIFBBSURgLFxuICAgIGBgLFxuICAgIGAqUHJvZ3JhbToqICR7b3JkZXIucHJvZ3JhbV9uYW1lfWAsXG4gICAgYCpBbW91bnQgUGFpZDoqICR7b3JkZXIuY2hhcmdlZF9jdXJyZW5jeX0gJHtvcmRlci5jaGFyZ2VkX2Ftb3VudC50b0xvY2FsZVN0cmluZygpfWAsXG4gICAgYCpCaWxsaW5nIFBlcmlvZDoqICR7b3JkZXIuYmlsbGluZ19wZXJpb2R9YCxcbiAgICBgKkJhc2UgUGxhbjoqICR7b3JkZXIuYmFzZV9jdXJyZW5jeX0gJHtvcmRlci5iYXNlX3ByaWNlfWAsXG4gICAgYGAsXG4gICAgYCpDbGllbnQgUHJvZmlsZToqYCxcbiAgICBgXHUyMDIyIE5hbWU6ICR7b3JkZXIuY2xpZW50X25hbWV9YCxcbiAgICBgXHUyMDIyIFdoYXRzQXBwOiAke29yZGVyLmNsaWVudF9waG9uZX1gLFxuICAgIGBcdTIwMjIgRW1haWw6ICR7b3JkZXIuY2xpZW50X2VtYWlsfWAsXG4gICAgYGAsXG4gICAgYCpHYXRld2F5OiogJHtvcmRlci5nYXRld2F5X25hbWV9YCxcbiAgICBgKlBheW1lbnQgSUQ6KiAke29yZGVyLmdhdGV3YXlfcGF5bWVudF9pZCB8fCAnTi9BJ31gLFxuICAgIGAqVGltZToqICR7ZGF0ZVN0cn0gSVNUYCxcbiAgICBgXHUyNTAxXHUyNTAxXHUyNTAxXHUyNTAxXHUyNTAxXHUyNTAxXHUyNTAxXHUyNTAxXHUyNTAxXHUyNTAxXHUyNTAxXHUyNTAxXHUyNTAxXHUyNTAxXHUyNTAxXHUyNTAxXHUyNTAxXHUyNTAxXHUyNTAxXHUyNTAxYCxcbiAgICBgX0FudGlncmF2aXR5IEZpdG5lc3MgQ2xvdWQgRW5naW5lX2AsXG4gIF0uam9pbignXFxuJyk7XG59XG5cbi8qKlxuICogR2VuZXJhdGVzIGRpcmVjdCB3YS5tZSBsaW5rIHdpdGggcHJlZmlsbGVkIG9yZGVyIG5vdGlmaWNhdGlvbi5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGdlbmVyYXRlV2hhdHNBcHBVcmwob3JkZXIpIHtcbiAgY29uc3QgdGV4dCA9IGVuY29kZVVSSUNvbXBvbmVudChmb3JtYXRPcmRlcldoYXRzQXBwTWVzc2FnZShvcmRlcikpO1xuICBjb25zdCBwaG9uZSA9IENPQUNIX1dIQVRTQVBQX05VTUJFUi5yZXBsYWNlKC9cXEQvZywgJycpO1xuICByZXR1cm4gYGh0dHBzOi8vd2EubWUvJHtwaG9uZX0/dGV4dD0ke3RleHR9YDtcbn1cblxuLyoqXG4gKiBEaXNwYXRjaGVzIG5vdGlmaWNhdGlvbiB0byBDb2FjaCBVdHNhdidzIGNvbmZpZ3VyZWQgV2hhdHNBcHAgbnVtYmVyLlxuICogSWYgZXh0ZXJuYWwgQVBJIGNyZWRlbnRpYWxzIGFyZSBwcm92aWRlZCwgY2FsbHMgdGhlIEFQSTsgb3RoZXJ3aXNlIGxvZ3MgY2xlYXJseSBhbmQgcmV0dXJucyB3YS5tZSB1cmwuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBkaXNwYXRjaFdoYXRzQXBwTm90aWZpY2F0aW9uKG9yZGVyKSB7XG4gIGNvbnN0IG1lc3NhZ2UgPSBmb3JtYXRPcmRlcldoYXRzQXBwTWVzc2FnZShvcmRlcik7XG4gIGNvbnN0IHdhVXJsID0gZ2VuZXJhdGVXaGF0c0FwcFVybChvcmRlcik7XG5cbiAgLy8gQ2hlY2sgaWYgV2hhdHNBcHAgQ2xvdWQgQVBJIGlzIGNvbmZpZ3VyZWRcbiAgY29uc3QgYXBpVG9rZW4gPSBwcm9jZXNzLmVudi5XSEFUU0FQUF9BUElfVE9LRU47XG4gIGNvbnN0IHBob25lSWQgPSBwcm9jZXNzLmVudi5XSEFUU0FQUF9QSE9ORV9JRDtcblxuICBpZiAoYXBpVG9rZW4gJiYgcGhvbmVJZCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCByZXNwb25zZSA9IGF3YWl0IGZldGNoKGBodHRwczovL2dyYXBoLmZhY2Vib29rLmNvbS92MTkuMC8ke3Bob25lSWR9L21lc3NhZ2VzYCwge1xuICAgICAgICBtZXRob2Q6ICdQT1NUJyxcbiAgICAgICAgaGVhZGVyczoge1xuICAgICAgICAgIEF1dGhvcml6YXRpb246IGBCZWFyZXIgJHthcGlUb2tlbn1gLFxuICAgICAgICAgICdDb250ZW50LVR5cGUnOiAnYXBwbGljYXRpb24vanNvbicsXG4gICAgICAgIH0sXG4gICAgICAgIGJvZHk6IEpTT04uc3RyaW5naWZ5KHtcbiAgICAgICAgICBtZXNzYWdpbmdfcHJvZHVjdDogJ3doYXRzYXBwJyxcbiAgICAgICAgICB0bzogQ09BQ0hfV0hBVFNBUFBfTlVNQkVSLnJlcGxhY2UoL1xcRC9nLCAnJyksXG4gICAgICAgICAgdHlwZTogJ3RleHQnLFxuICAgICAgICAgIHRleHQ6IHsgYm9keTogbWVzc2FnZSB9LFxuICAgICAgICB9KSxcbiAgICAgIH0pO1xuXG4gICAgICBpZiAocmVzcG9uc2Uub2spIHtcbiAgICAgICAgcmV0dXJuIHsgc3VjY2VzczogdHJ1ZSwgY2hhbm5lbDogJ2Nsb3VkLWFwaScsIG1lc3NhZ2UsIHdhVXJsIH07XG4gICAgICB9XG4gICAgfSBjYXRjaCAoZXJyKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbV2hhdHNBcHAgQ2xvdWQgQVBJIEVycm9yXTonLCBlcnIubWVzc2FnZSk7XG4gICAgfVxuICB9XG5cbiAgLy8gR3JhY2VmdWwgZmFsbGJhY2s6IHZlcmlmaWVkIGRpcmVjdCBVUkwgYW5kIGNvbnNvbGUgYXVkaXQgbG9nXG4gIGNvbnNvbGUubG9nKCctLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLScpO1xuICBjb25zb2xlLmxvZyhgW1doYXRzQXBwIE5vdGlmaWNhdGlvbiBMb2cgZm9yICR7Q09BQ0hfV0hBVFNBUFBfTlVNQkVSfV06YCk7XG4gIGNvbnNvbGUubG9nKG1lc3NhZ2UpO1xuICBjb25zb2xlLmxvZygnLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0nKTtcblxuICByZXR1cm4geyBzdWNjZXNzOiB0cnVlLCBjaGFubmVsOiAnZGlyZWN0LWxpbmstYW5kLWxvZycsIG1lc3NhZ2UsIHdhVXJsIH07XG59XG4iLCAiY29uc3QgX192aXRlX2luamVjdGVkX29yaWdpbmFsX2Rpcm5hbWUgPSBcIkM6XFxcXFVzZXJzXFxcXEhQXFxcXE9uZURyaXZlXFxcXERlc2t0b3BcXFxcTmV3IGZvbGRlclxcXFxzZXJ2ZXJcIjtjb25zdCBfX3ZpdGVfaW5qZWN0ZWRfb3JpZ2luYWxfZmlsZW5hbWUgPSBcIkM6XFxcXFVzZXJzXFxcXEhQXFxcXE9uZURyaXZlXFxcXERlc2t0b3BcXFxcTmV3IGZvbGRlclxcXFxzZXJ2ZXJcXFxccHJvZ3JhbXMtYXBpLmpzXCI7Y29uc3QgX192aXRlX2luamVjdGVkX29yaWdpbmFsX2ltcG9ydF9tZXRhX3VybCA9IFwiZmlsZTovLy9DOi9Vc2Vycy9IUC9PbmVEcml2ZS9EZXNrdG9wL05ldyUyMGZvbGRlci9zZXJ2ZXIvcHJvZ3JhbXMtYXBpLmpzXCI7aW1wb3J0IHsgZ2V0RXhjaGFuZ2VSYXRlcywgY29udmVydEN1cnJlbmN5LCBmb3JtYXRDdXJyZW5jeSwgZmV0Y2hMaXZlUmF0ZXMsIFNVUFBPUlRFRF9DVVJSRU5DSUVTIH0gZnJvbSAnLi9jdXJyZW5jeS1zZXJ2aWNlLmpzJztcbmltcG9ydCB7IGdlbmVyYXRlT3JkZXJJZCwgZGlzcGF0Y2hXaGF0c0FwcE5vdGlmaWNhdGlvbiwgZ2VuZXJhdGVXaGF0c0FwcFVybCB9IGZyb20gJy4vcGF5bWVudC1zZXJ2aWNlLmpzJztcblxuZXhwb3J0IGZ1bmN0aW9uIG1hcFJvd1RvUHJvZ3JhbShyb3csIHRhcmdldEN1cnJlbmN5ID0gbnVsbCwgcmF0ZXMgPSBudWxsLCBtYXJrdXBQZXJjZW50ID0gMCkge1xuICBsZXQgZmVhdHVyZXMgPSBbXTtcbiAgdHJ5IHtcbiAgICBmZWF0dXJlcyA9IEpTT04ucGFyc2Uocm93LmZlYXR1cmVzKTtcbiAgfSBjYXRjaCB7XG4gICAgZmVhdHVyZXMgPSBbXTtcbiAgfVxuXG4gIGNvbnN0IGJhc2VDdXJyZW5jeSA9IChyb3cuYmFzZV9jdXJyZW5jeSB8fCAnQVVEJykudG9VcHBlckNhc2UoKTtcbiAgY29uc3QgYmFzZVByaWNlID0gTnVtYmVyKHJvdy5iYXNlX3ByaWNlKSB8fCAwO1xuICBsZXQgZGlzcGxheVByaWNlID0gYCR7YmFzZUN1cnJlbmN5fSAke2Jhc2VQcmljZX1gO1xuICBsZXQgaW5yRXN0aW1hdGUgPSBudWxsO1xuICBsZXQgY29udmVydGVkUHJpY2UgPSBiYXNlUHJpY2U7XG4gIGxldCBhY3RpdmVDdXJyZW5jeSA9IGJhc2VDdXJyZW5jeTtcbiAgbGV0IGlzRXN0aW1hdGUgPSBmYWxzZTtcblxuICBpZiAodGFyZ2V0Q3VycmVuY3kgJiYgcmF0ZXMpIHtcbiAgICBjb25zdCBjb252ID0gY29udmVydEN1cnJlbmN5KGJhc2VQcmljZSwgYmFzZUN1cnJlbmN5LCB0YXJnZXRDdXJyZW5jeSwgcmF0ZXMsIG1hcmt1cFBlcmNlbnQpO1xuICAgIGRpc3BsYXlQcmljZSA9IGNvbnYuZm9ybWF0dGVkO1xuICAgIGNvbnZlcnRlZFByaWNlID0gY29udi5hbW91bnQ7XG4gICAgYWN0aXZlQ3VycmVuY3kgPSB0YXJnZXRDdXJyZW5jeS50b1VwcGVyQ2FzZSgpO1xuICAgIGlzRXN0aW1hdGUgPSBjb252LmlzRXN0aW1hdGU7XG4gIH0gZWxzZSB7XG4gICAgZGlzcGxheVByaWNlID0gZm9ybWF0Q3VycmVuY3koYmFzZVByaWNlLCBiYXNlQ3VycmVuY3kpO1xuICB9XG5cbiAgLy8gQ2FsY3VsYXRlIElOUiBlc3RpbWF0ZVxuICBpZiAocmF0ZXMgJiYgcmF0ZXMuSU5SKSB7XG4gICAgY29uc3QgaW5yQ29udiA9IGNvbnZlcnRDdXJyZW5jeShiYXNlUHJpY2UsIGJhc2VDdXJyZW5jeSwgJ0lOUicsIHJhdGVzLCBtYXJrdXBQZXJjZW50KTtcbiAgICBpbnJFc3RpbWF0ZSA9IGAke2luckNvbnYuZm9ybWF0dGVkfSBhcHByb3guYDtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgaWQ6IHJvdy5pZCxcbiAgICBuYW1lOiByb3cubmFtZSxcbiAgICBleWVicm93OiByb3cuZXllYnJvdyB8fCBudWxsLFxuICAgIGJhZGdlOiByb3cuYmFkZ2UgfHwgbnVsbCxcbiAgICBkZXNjcmlwdGlvbjogcm93LmRlc2NyaXB0aW9uIHx8ICcnLFxuICAgIGRldGFpbGVkRGVzY3JpcHRpb246IHJvdy5kZXRhaWxlZF9kZXNjcmlwdGlvbiB8fCAnJyxcbiAgICBiYXNlUHJpY2UsXG4gICAgYmFzZUN1cnJlbmN5LFxuICAgIGRpc3BsYXlQcmljZSxcbiAgICBjb252ZXJ0ZWRQcmljZSxcbiAgICBhY3RpdmVDdXJyZW5jeSxcbiAgICBpc0VzdGltYXRlLFxuICAgIGluckVzdGltYXRlLFxuICAgIGJpbGxpbmdQZXJpb2Q6IHJvdy5iaWxsaW5nX3BlcmlvZCxcbiAgICBiaWxsaW5nVHlwZTogcm93LmJpbGxpbmdfdHlwZSB8fCAnb25lX3RpbWUnLFxuICAgIGZlYXR1cmVzLFxuICAgIGd1YXJhbnRlZUF2YWlsYWJsZTogQm9vbGVhbihyb3cuZ3VhcmFudGVlX2F2YWlsYWJsZSksXG4gICAgZ3VhcmFudGVlU3RhdHVzOiByb3cuZ3VhcmFudGVlX3N0YXR1cyB8fCAocm93Lmd1YXJhbnRlZV9hdmFpbGFibGUgPyAnUmVzdWx0cyBHdWFyYW50ZWUgYXZhaWxhYmxlIGFzIGFkZC1vbicgOiAnUmVzdWx0cyBHdWFyYW50ZWUgbm90IGF2YWlsYWJsZScpLFxuICAgIGN0YTogcm93LmN0YV90ZXh0IHx8ICdHZXQgU3RhcnRlZCcsXG4gICAgY3RhQWN0aW9uOiByb3cuY3RhX2FjdGlvbiB8fCAnY2hlY2tvdXQnLFxuICAgIGlzUG9wdWxhcjogQm9vbGVhbihyb3cuaXNfcG9wdWxhciksXG4gICAgaXNCbHVlcHJpbnQ6IEJvb2xlYW4ocm93LmlzX2JsdWVwcmludCksXG4gICAgZGlzcGxheU9yZGVyOiByb3cuZGlzcGxheV9vcmRlciB8fCAxLFxuICAgIGlzUHVibGlzaGVkOiBCb29sZWFuKHJvdy5pc19wdWJsaXNoZWQpLFxuICAgIGlzQXJjaGl2ZWQ6IEJvb2xlYW4ocm93LmlzX2FyY2hpdmVkKSxcbiAgICBjcmVhdGVkQXQ6IHJvdy5jcmVhdGVkX2F0LFxuICAgIHVwZGF0ZWRBdDogcm93LnVwZGF0ZWRfYXQsXG4gIH07XG59XG5cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlclByb2dyYW1Sb3V0ZXMoYXBwLCBkYiwgcmVxdWlyZUFkbWluQXV0aCwgYnJvYWRjYXN0UHJvZ3JhbXNVcGRhdGVkKSB7XG4gIC8vID09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cbiAgLy8gUFVCTElDIFBST0dSQU0gJiBDVVJSRU5DWSBBUElTXG4gIC8vID09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cblxuICAvLyBHRVQgL2FwaS9wcm9ncmFtcyAtIFB1YmxpYyBsaXN0IG9mIHB1Ymxpc2hlZCBwcm9ncmFtc1xuICBhcHAuZ2V0KCcvYXBpL3Byb2dyYW1zJywgYXN5bmMgKHJlcSwgcmVzKSA9PiB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHsgY3VycmVuY3kgfSA9IHJlcS5xdWVyeSB8fCB7fTtcbiAgICAgIGNvbnN0IGN1cnJlbmN5RGF0YSA9IGF3YWl0IGdldEV4Y2hhbmdlUmF0ZXMoZGIpO1xuICAgICAgY29uc3QgdGFyZ2V0Q3VycmVuY3kgPSBjdXJyZW5jeSA/IFN0cmluZyhjdXJyZW5jeSkudG9VcHBlckNhc2UoKSA6IGN1cnJlbmN5RGF0YS5kZWZhdWx0Q3VycmVuY3k7XG5cbiAgICAgIGNvbnN0IHJvd3MgPSBkYlxuICAgICAgICAucHJlcGFyZSgnU0VMRUNUICogRlJPTSBwcm9ncmFtcyBXSEVSRSBpc19hcmNoaXZlZCA9IDAgQU5EIGlzX3B1Ymxpc2hlZCA9IDEgT1JERVIgQlkgZGlzcGxheV9vcmRlciBBU0MsIGNyZWF0ZWRfYXQgQVNDJylcbiAgICAgICAgLmFsbCgpO1xuXG4gICAgICBjb25zdCBwcm9ncmFtcyA9IHJvd3MubWFwKChyKSA9PlxuICAgICAgICBtYXBSb3dUb1Byb2dyYW0ociwgdGFyZ2V0Q3VycmVuY3ksIGN1cnJlbmN5RGF0YS5yYXRlcywgY3VycmVuY3lEYXRhLm1hcmt1cFBlcmNlbnQpXG4gICAgICApO1xuXG4gICAgICByZXR1cm4gcmVzLmpzb24oe1xuICAgICAgICBvazogdHJ1ZSxcbiAgICAgICAgcHJvZ3JhbXMsXG4gICAgICAgIHNlbGVjdGVkQ3VycmVuY3k6IHRhcmdldEN1cnJlbmN5LFxuICAgICAgICBkZWZhdWx0Q3VycmVuY3k6IGN1cnJlbmN5RGF0YS5kZWZhdWx0Q3VycmVuY3ksXG4gICAgICAgIHN1cHBvcnRlZEN1cnJlbmNpZXM6IGN1cnJlbmN5RGF0YS5zdXBwb3J0ZWRDdXJyZW5jaWVzLFxuICAgICAgICBzdXBwb3J0ZWRDaGVja291dEN1cnJlbmNpZXM6IGN1cnJlbmN5RGF0YS5zdXBwb3J0ZWRDaGVja291dEN1cnJlbmNpZXMsXG4gICAgICAgIHJhdGVzTGFzdFVwZGF0ZWQ6IGN1cnJlbmN5RGF0YS5sYXN0VXBkYXRlZCxcbiAgICAgIH0pO1xuICAgIH0gY2F0Y2ggKGVycikge1xuICAgICAgY29uc29sZS5lcnJvcignW0dFVCAvYXBpL3Byb2dyYW1zIGVycm9yXTonLCBlcnIpO1xuICAgICAgcmV0dXJuIHJlcy5zdGF0dXMoNTAwKS5qc29uKHsgZXJyb3I6ICdGYWlsZWQgdG8gcmV0cmlldmUgY29hY2hpbmcgcHJvZ3JhbXMuJyB9KTtcbiAgICB9XG4gIH0pO1xuXG4gIC8vIEdFVCAvYXBpL3Byb2dyYW1zLzppZCAtIFB1YmxpYyBzaW5nbGUgcHJvZ3JhbVxuICBhcHAuZ2V0KCcvYXBpL3Byb2dyYW1zLzppZCcsIGFzeW5jIChyZXEsIHJlcykgPT4ge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB7IGN1cnJlbmN5IH0gPSByZXEucXVlcnkgfHwge307XG4gICAgICBjb25zdCBjdXJyZW5jeURhdGEgPSBhd2FpdCBnZXRFeGNoYW5nZVJhdGVzKGRiKTtcbiAgICAgIGNvbnN0IHRhcmdldEN1cnJlbmN5ID0gY3VycmVuY3kgPyBTdHJpbmcoY3VycmVuY3kpLnRvVXBwZXJDYXNlKCkgOiBjdXJyZW5jeURhdGEuZGVmYXVsdEN1cnJlbmN5O1xuXG4gICAgICBjb25zdCByb3cgPSBkYlxuICAgICAgICAucHJlcGFyZSgnU0VMRUNUICogRlJPTSBwcm9ncmFtcyBXSEVSRSBpZCA9ID8gQU5EIGlzX2FyY2hpdmVkID0gMCBBTkQgaXNfcHVibGlzaGVkID0gMScpXG4gICAgICAgIC5nZXQocmVxLnBhcmFtcy5pZCk7XG5cbiAgICAgIGlmICghcm93KSB7XG4gICAgICAgIHJldHVybiByZXMuc3RhdHVzKDQwNCkuanNvbih7IGVycm9yOiAnUHJvZ3JhbSBub3QgZm91bmQgb3Igbm90IGN1cnJlbnRseSBwdWJsaXNoZWQuJyB9KTtcbiAgICAgIH1cblxuICAgICAgY29uc3QgcHJvZ3JhbSA9IG1hcFJvd1RvUHJvZ3JhbShyb3csIHRhcmdldEN1cnJlbmN5LCBjdXJyZW5jeURhdGEucmF0ZXMsIGN1cnJlbmN5RGF0YS5tYXJrdXBQZXJjZW50KTtcbiAgICAgIHJldHVybiByZXMuanNvbih7IG9rOiB0cnVlLCBwcm9ncmFtIH0pO1xuICAgIH0gY2F0Y2ggKGVycikge1xuICAgICAgcmV0dXJuIHJlcy5zdGF0dXMoNTAwKS5qc29uKHsgZXJyb3I6ICdGYWlsZWQgdG8gcmV0cmlldmUgcHJvZ3JhbSBkZXRhaWxzLicgfSk7XG4gICAgfVxuICB9KTtcblxuICAvLyBHRVQgL2FwaS9jdXJyZW5jeS9yYXRlcyAtIFB1YmxpYyBjdXJyZW5jeSBleGNoYW5nZSByYXRlc1xuICBhcHAuZ2V0KCcvYXBpL2N1cnJlbmN5L3JhdGVzJywgYXN5bmMgKHJlcSwgcmVzKSA9PiB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBnZXRFeGNoYW5nZVJhdGVzKGRiKTtcbiAgICAgIHJldHVybiByZXMuanNvbih7IG9rOiB0cnVlLCAuLi5kYXRhIH0pO1xuICAgIH0gY2F0Y2ggKGVycikge1xuICAgICAgcmV0dXJuIHJlcy5zdGF0dXMoNTAwKS5qc29uKHsgZXJyb3I6ICdGYWlsZWQgdG8gbG9hZCBleGNoYW5nZSByYXRlcy4nIH0pO1xuICAgIH1cbiAgfSk7XG5cbiAgLy8gUE9TVCAvYXBpL3BheW1lbnRzL2NyZWF0ZS1vcmRlciAtIEF1dGhvcml0YXRpdmUgb3JkZXIgY3JlYXRpb25cbiAgYXBwLnBvc3QoJy9hcGkvcGF5bWVudHMvY3JlYXRlLW9yZGVyJywgYXN5bmMgKHJlcSwgcmVzKSA9PiB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGJvZHkgPSByZXEuYm9keSB8fCB7fTtcbiAgICAgIGNvbnN0IHByb2dyYW1JZCA9IGJvZHkucHJvZ3JhbUlkIHx8IGJvZHkucHJvZ3JhbV9pZDtcbiAgICAgIGNvbnN0IHJlcXVlc3RlZEN1cnJlbmN5ID0gYm9keS5yZXF1ZXN0ZWRDdXJyZW5jeSB8fCBib2R5LmN1cnJlbmN5O1xuICAgICAgY29uc3QgY2xpZW50TmFtZSA9IChib2R5LmNsaWVudE5hbWUgfHwgYm9keS5jdXN0b21lck5hbWUgfHwgYm9keS5uYW1lIHx8ICcnKS50cmltKCk7XG4gICAgICBjb25zdCBjbGllbnRQaG9uZSA9IChib2R5LmNsaWVudFBob25lIHx8IGJvZHkuY3VzdG9tZXJQaG9uZSB8fCBib2R5LnBob25lIHx8ICcnKS50cmltKCk7XG4gICAgICBjb25zdCBjbGllbnRFbWFpbCA9IChib2R5LmNsaWVudEVtYWlsIHx8IGJvZHkuY3VzdG9tZXJFbWFpbCB8fCBib2R5LmVtYWlsIHx8ICdOb3QgcHJvdmlkZWQnKS50cmltKCk7XG5cbiAgICAgIGlmICghcHJvZ3JhbUlkKSB7XG4gICAgICAgIHJldHVybiByZXMuc3RhdHVzKDQwMCkuanNvbih7IGVycm9yOiAnUHJvZ3JhbSBJRCBpcyByZXF1aXJlZC4nIH0pO1xuICAgICAgfVxuICAgICAgaWYgKCFjbGllbnROYW1lIHx8ICFjbGllbnRQaG9uZSkge1xuICAgICAgICByZXR1cm4gcmVzLnN0YXR1cyg0MDApLmpzb24oeyBlcnJvcjogJ0NsaWVudCBmdWxsIG5hbWUgYW5kIFdoYXRzQXBwIHBob25lIG51bWJlciBhcmUgcmVxdWlyZWQuJyB9KTtcbiAgICAgIH1cblxuICAgICAgLy8gMS4gQXV0aG9yaXRhdGl2ZSBwcm9ncmFtIHZlcmlmaWNhdGlvblxuICAgICAgY29uc3QgcHJvZ3JhbSA9IGRiXG4gICAgICAgIC5wcmVwYXJlKCdTRUxFQ1QgKiBGUk9NIHByb2dyYW1zIFdIRVJFIGlkID0gPyBBTkQgaXNfYXJjaGl2ZWQgPSAwIEFORCBpc19wdWJsaXNoZWQgPSAxJylcbiAgICAgICAgLmdldChwcm9ncmFtSWQpO1xuXG4gICAgICBpZiAoIXByb2dyYW0pIHtcbiAgICAgICAgcmV0dXJuIHJlcy5zdGF0dXMoNDA0KS5qc29uKHsgZXJyb3I6ICdTZWxlY3RlZCBwcm9ncmFtIGlzIG5vIGxvbmdlciBhdmFpbGFibGUgb3IgcHVibGlzaGVkLicgfSk7XG4gICAgICB9XG5cbiAgICAgIC8vIDIuIEF1dGhvcml0YXRpdmUgY3VycmVuY3kgJiBwcmljZSBjYWxjdWxhdGlvblxuICAgICAgY29uc3QgY3VycmVuY3lEYXRhID0gYXdhaXQgZ2V0RXhjaGFuZ2VSYXRlcyhkYik7XG4gICAgICBjb25zdCB0YXJnZXRDdXJyID0gKHJlcXVlc3RlZEN1cnJlbmN5IHx8IGN1cnJlbmN5RGF0YS5kZWZhdWx0Q3VycmVuY3kpLnRvVXBwZXJDYXNlKCk7XG5cbiAgICAgIGlmICghY3VycmVuY3lEYXRhLnN1cHBvcnRlZENoZWNrb3V0Q3VycmVuY2llcy5pbmNsdWRlcyh0YXJnZXRDdXJyKSkge1xuICAgICAgICByZXR1cm4gcmVzLnN0YXR1cyg0MDApLmpzb24oe1xuICAgICAgICAgIGVycm9yOiBgQ3VycmVuY3kgJHt0YXJnZXRDdXJyfSBpcyBub3Qgc3VwcG9ydGVkIGZvciBvbmxpbmUgY2hlY2tvdXQuIFBsZWFzZSBzZWxlY3Qgb25lIG9mOiAke2N1cnJlbmN5RGF0YS5zdXBwb3J0ZWRDaGVja291dEN1cnJlbmNpZXMuam9pbignLCAnKX1gLFxuICAgICAgICB9KTtcbiAgICAgIH1cblxuICAgICAgY29uc3QgY29udmVyc2lvbiA9IGNvbnZlcnRDdXJyZW5jeShcbiAgICAgICAgcHJvZ3JhbS5iYXNlX3ByaWNlLFxuICAgICAgICBwcm9ncmFtLmJhc2VfY3VycmVuY3ksXG4gICAgICAgIHRhcmdldEN1cnIsXG4gICAgICAgIGN1cnJlbmN5RGF0YS5yYXRlcyxcbiAgICAgICAgY3VycmVuY3lEYXRhLm1hcmt1cFBlcmNlbnRcbiAgICAgICk7XG5cbiAgICAgIGNvbnN0IG9yZGVySWQgPSBnZW5lcmF0ZU9yZGVySWQoKTtcbiAgICAgIGNvbnN0IG5vdyA9IG5ldyBEYXRlKCkudG9JU09TdHJpbmcoKTtcblxuICAgICAgZGIucHJlcGFyZShgXG4gICAgICAgIElOU0VSVCBJTlRPIG9yZGVycyAoXG4gICAgICAgICAgaWQsIHByb2dyYW1faWQsIHByb2dyYW1fbmFtZSwgY2xpZW50X25hbWUsIGNsaWVudF9lbWFpbCwgY2xpZW50X3Bob25lLFxuICAgICAgICAgIGJhc2VfcHJpY2UsIGJhc2VfY3VycmVuY3ksIGNoYXJnZWRfYW1vdW50LCBjaGFyZ2VkX2N1cnJlbmN5LCBleGNoYW5nZV9yYXRlLFxuICAgICAgICAgIGJpbGxpbmdfcGVyaW9kLCBnYXRld2F5X25hbWUsIHBheW1lbnRfc3RhdHVzLCB3aGF0c2FwcF9ub3RpZmllZCwgY3JlYXRlZF9hdFxuICAgICAgICApIFZBTFVFUyAoXG4gICAgICAgICAgPywgPywgPywgPywgPywgPyxcbiAgICAgICAgICA/LCA/LCA/LCA/LCA/LFxuICAgICAgICAgID8sICdUZXN0IE1vZGUnLCAncGVuZGluZycsIDAsID9cbiAgICAgICAgKVxuICAgICAgYCkucnVuKFxuICAgICAgICBvcmRlcklkLFxuICAgICAgICBwcm9ncmFtLmlkLFxuICAgICAgICBwcm9ncmFtLm5hbWUsXG4gICAgICAgIGNsaWVudE5hbWUsXG4gICAgICAgIGNsaWVudEVtYWlsLFxuICAgICAgICBjbGllbnRQaG9uZSxcbiAgICAgICAgcHJvZ3JhbS5iYXNlX3ByaWNlLFxuICAgICAgICBwcm9ncmFtLmJhc2VfY3VycmVuY3ksXG4gICAgICAgIGNvbnZlcnNpb24uYW1vdW50LFxuICAgICAgICB0YXJnZXRDdXJyLFxuICAgICAgICBjb252ZXJzaW9uLnJhdGUsXG4gICAgICAgIHByb2dyYW0uYmlsbGluZ19wZXJpb2QsXG4gICAgICAgIG5vd1xuICAgICAgKTtcblxuICAgICAgY29uc3Qgb3JkZXJQYXlsb2FkID0ge1xuICAgICAgICBpZDogb3JkZXJJZCxcbiAgICAgICAgb3JkZXJJZDogb3JkZXJJZCxcbiAgICAgICAgb3JkZXJSZWY6IG9yZGVySWQsXG4gICAgICAgIHByb2dyYW1JZDogcHJvZ3JhbS5pZCxcbiAgICAgICAgcHJvZ3JhbU5hbWU6IHByb2dyYW0ubmFtZSxcbiAgICAgICAgYW1vdW50OiBjb252ZXJzaW9uLmFtb3VudCxcbiAgICAgICAgY3VycmVuY3k6IHRhcmdldEN1cnIsXG4gICAgICAgIGZvcm1hdHRlZEFtb3VudDogY29udmVyc2lvbi5mb3JtYXR0ZWQsXG4gICAgICAgIGJhc2VQcmljZTogcHJvZ3JhbS5iYXNlX3ByaWNlLFxuICAgICAgICBiYXNlQ3VycmVuY3k6IHByb2dyYW0uYmFzZV9jdXJyZW5jeSxcbiAgICAgICAgYmlsbGluZ1BlcmlvZDogcHJvZ3JhbS5iaWxsaW5nX3BlcmlvZCxcbiAgICAgICAgY2xpZW50TmFtZTogY2xpZW50TmFtZSxcbiAgICAgICAgY2xpZW50RW1haWw6IGNsaWVudEVtYWlsLFxuICAgICAgICBjbGllbnRQaG9uZTogY2xpZW50UGhvbmUsXG4gICAgICAgIGdhdGV3YXk6ICdUZXN0IE1vZGUgKFNhbmRib3ggLyBWZXJpZmllZCBHYXRld2F5KScsXG4gICAgICAgIGNyZWF0ZWRBdDogbm93LFxuICAgICAgfTtcblxuICAgICAgcmV0dXJuIHJlcy5zdGF0dXMoMjAxKS5qc29uKHtcbiAgICAgICAgb2s6IHRydWUsXG4gICAgICAgIG9yZGVySWQ6IG9yZGVySWQsXG4gICAgICAgIG9yZGVyUmVmOiBvcmRlcklkLFxuICAgICAgICBvcmRlcjogb3JkZXJQYXlsb2FkLFxuICAgICAgICAuLi5vcmRlclBheWxvYWQsXG4gICAgICB9KTtcbiAgICB9IGNhdGNoIChlcnIpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ1tDcmVhdGUgT3JkZXIgRXJyb3JdOicsIGVycik7XG4gICAgICByZXR1cm4gcmVzLnN0YXR1cyg1MDApLmpzb24oeyBlcnJvcjogJ0ZhaWxlZCB0byBjcmVhdGUgcGF5bWVudCBvcmRlci4nIH0pO1xuICAgIH1cbiAgfSk7XG5cbiAgLy8gUE9TVCAvYXBpL3BheW1lbnRzL3ZlcmlmeSAtIFNlcnZlci1zaWRlIHBheW1lbnQgdmVyaWZpY2F0aW9uICYgV2hhdHNBcHAgdHJpZ2dlclxuICBhcHAucG9zdCgnL2FwaS9wYXltZW50cy92ZXJpZnknLCBhc3luYyAocmVxLCByZXMpID0+IHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgYm9keSA9IHJlcS5ib2R5IHx8IHt9O1xuICAgICAgY29uc3Qgb3JkZXJJZCA9IGJvZHkub3JkZXJJZCB8fCBib2R5Lm9yZGVyX2lkO1xuICAgICAgY29uc3QgcGF5bWVudElkID0gYm9keS50cmFuc2FjdGlvblJlZiB8fCBib2R5LnBheW1lbnRJZCB8fCBib2R5LnBheW1lbnRfaWQ7XG5cbiAgICAgIGlmICghb3JkZXJJZCkge1xuICAgICAgICByZXR1cm4gcmVzLnN0YXR1cyg0MDApLmpzb24oeyBlcnJvcjogJ09yZGVyIHJlZmVyZW5jZSBJRCBpcyByZXF1aXJlZC4nIH0pO1xuICAgICAgfVxuXG4gICAgICBjb25zdCBvcmRlciA9IGRiLnByZXBhcmUoJ1NFTEVDVCAqIEZST00gb3JkZXJzIFdIRVJFIGlkID0gPycpLmdldChvcmRlcklkKTtcbiAgICAgIGlmICghb3JkZXIpIHtcbiAgICAgICAgcmV0dXJuIHJlcy5zdGF0dXMoNDA0KS5qc29uKHsgZXJyb3I6ICdPcmRlciBub3QgZm91bmQuJyB9KTtcbiAgICAgIH1cblxuICAgICAgaWYgKG9yZGVyLnBheW1lbnRfc3RhdHVzID09PSAncGFpZCcpIHtcbiAgICAgICAgY29uc3Qgd2FVcmwgPSBnZW5lcmF0ZVdoYXRzQXBwVXJsKG9yZGVyKTtcbiAgICAgICAgcmV0dXJuIHJlcy5qc29uKHtcbiAgICAgICAgICBvazogdHJ1ZSxcbiAgICAgICAgICBtZXNzYWdlOiAnT3JkZXIgYWxyZWFkeSB2ZXJpZmllZCBhcyBwYWlkLicsXG4gICAgICAgICAgb3JkZXIsXG4gICAgICAgICAgd2hhdHNhcHBVcmw6IHdhVXJsLFxuICAgICAgICB9KTtcbiAgICAgIH1cblxuICAgICAgY29uc3Qgbm93ID0gbmV3IERhdGUoKS50b0lTT1N0cmluZygpO1xuICAgICAgY29uc3QgdmVyaWZpZWRQYXltZW50SWQgPSBwYXltZW50SWQgfHwgYFBBWS0ke0RhdGUubm93KCkudG9TdHJpbmcoMzYpLnRvVXBwZXJDYXNlKCl9YDtcblxuICAgICAgZGIucHJlcGFyZShgXG4gICAgICAgIFVQREFURSBvcmRlcnMgU0VUXG4gICAgICAgICAgcGF5bWVudF9zdGF0dXMgPSAncGFpZCcsXG4gICAgICAgICAgZ2F0ZXdheV9wYXltZW50X2lkID0gPyxcbiAgICAgICAgICBwYWlkX2F0ID0gP1xuICAgICAgICBXSEVSRSBpZCA9ID9cbiAgICAgIGApLnJ1bih2ZXJpZmllZFBheW1lbnRJZCwgbm93LCBvcmRlcklkKTtcblxuICAgICAgY29uc3QgdXBkYXRlZE9yZGVyID0gZGIucHJlcGFyZSgnU0VMRUNUICogRlJPTSBvcmRlcnMgV0hFUkUgaWQgPSA/JykuZ2V0KG9yZGVySWQpO1xuXG4gICAgICAvLyBUcmlnZ2VyIHZlcmlmaWVkIFdoYXRzQXBwIG5vdGlmaWNhdGlvblxuICAgICAgbGV0IG5vdGlmeVJlc3VsdCA9IHsgc3VjY2VzczogZmFsc2UgfTtcbiAgICAgIHRyeSB7XG4gICAgICAgIG5vdGlmeVJlc3VsdCA9IGF3YWl0IGRpc3BhdGNoV2hhdHNBcHBOb3RpZmljYXRpb24odXBkYXRlZE9yZGVyKTtcbiAgICAgICAgZGIucHJlcGFyZSgnVVBEQVRFIG9yZGVycyBTRVQgd2hhdHNhcHBfbm90aWZpZWQgPSAxLCB3aGF0c2FwcF9ub3RpZmljYXRpb25fbG9nID0gPyBXSEVSRSBpZCA9ID8nKS5ydW4oXG4gICAgICAgICAgSlNPTi5zdHJpbmdpZnkobm90aWZ5UmVzdWx0KSxcbiAgICAgICAgICBvcmRlcklkXG4gICAgICAgICk7XG4gICAgICB9IGNhdGNoIChub3RpZnlFcnIpIHtcbiAgICAgICAgY29uc29sZS5lcnJvcignW1doYXRzQXBwIE5vdGlmaWNhdGlvbiBFcnJvcl06Jywgbm90aWZ5RXJyLm1lc3NhZ2UpO1xuICAgICAgfVxuXG4gICAgICBjb25zdCB3YVVybCA9IGdlbmVyYXRlV2hhdHNBcHBVcmwodXBkYXRlZE9yZGVyKTtcblxuICAgICAgcmV0dXJuIHJlcy5qc29uKHtcbiAgICAgICAgb2s6IHRydWUsXG4gICAgICAgIG1lc3NhZ2U6ICdQYXltZW50IHN1Y2Nlc3NmdWxseSB2ZXJpZmllZCBhbmQgb3JkZXIgcmVjb3JkZWQhJyxcbiAgICAgICAgb3JkZXI6IHVwZGF0ZWRPcmRlcixcbiAgICAgICAgd2hhdHNhcHBVcmw6IHdhVXJsLFxuICAgICAgICB3aGF0c2FwcE5vdGlmaWVkOiBub3RpZnlSZXN1bHQuc3VjY2VzcyxcbiAgICAgIH0pO1xuICAgIH0gY2F0Y2ggKGVycikge1xuICAgICAgY29uc29sZS5lcnJvcignW1ZlcmlmeSBQYXltZW50IEVycm9yXTonLCBlcnIpO1xuICAgICAgcmV0dXJuIHJlcy5zdGF0dXMoNTAwKS5qc29uKHsgZXJyb3I6ICdQYXltZW50IHZlcmlmaWNhdGlvbiBmYWlsZWQuJyB9KTtcbiAgICB9XG4gIH0pO1xuXG4gIC8vID09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cbiAgLy8gQURNSU4gUFJPR1JBTSBNQU5BR0VNRU5UIEVORFBPSU5UUyAoUFJPVEVDVEVEKVxuICAvLyA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09XG5cbiAgLy8gR0VUIC9hcGkvYWRtaW4vcHJvZ3JhbXMgLSBBbGwgcHJvZ3JhbXMgaW5jbHVkaW5nIGRyYWZ0cyAmIGFyY2hpdmVkIHN0YXR1c1xuICBhcHAuZ2V0KCcvYXBpL2FkbWluL3Byb2dyYW1zJywgcmVxdWlyZUFkbWluQXV0aCwgYXN5bmMgKHJlcSwgcmVzKSA9PiB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHJvd3MgPSBkYlxuICAgICAgICAucHJlcGFyZSgnU0VMRUNUICogRlJPTSBwcm9ncmFtcyBXSEVSRSBpc19hcmNoaXZlZCA9IDAgT1JERVIgQlkgZGlzcGxheV9vcmRlciBBU0MsIGNyZWF0ZWRfYXQgQVNDJylcbiAgICAgICAgLmFsbCgpO1xuXG4gICAgICBjb25zdCBjdXJyZW5jeURhdGEgPSBhd2FpdCBnZXRFeGNoYW5nZVJhdGVzKGRiKTtcbiAgICAgIGNvbnN0IHByb2dyYW1zID0gcm93cy5tYXAoKHIpID0+IG1hcFJvd1RvUHJvZ3JhbShyLCBudWxsLCBjdXJyZW5jeURhdGEucmF0ZXMpKTtcblxuICAgICAgLy8gQ2FsY3VsYXRlIGJyaWVmIHN0YXRzXG4gICAgICBjb25zdCB0b3RhbENvdW50ID0gcm93cy5sZW5ndGg7XG4gICAgICBjb25zdCBwdWJsaXNoZWRDb3VudCA9IHJvd3MuZmlsdGVyKChyKSA9PiByLmlzX3B1Ymxpc2hlZCA9PT0gMSkubGVuZ3RoO1xuICAgICAgY29uc3QgZHJhZnRDb3VudCA9IHJvd3MuZmlsdGVyKChyKSA9PiByLmlzX3B1Ymxpc2hlZCA9PT0gMCkubGVuZ3RoO1xuXG4gICAgICByZXR1cm4gcmVzLmpzb24oe1xuICAgICAgICBvazogdHJ1ZSxcbiAgICAgICAgcHJvZ3JhbXMsXG4gICAgICAgIHN0YXRzOiB7XG4gICAgICAgICAgdG90YWxDb3VudCxcbiAgICAgICAgICBwdWJsaXNoZWRDb3VudCxcbiAgICAgICAgICBkcmFmdENvdW50LFxuICAgICAgICB9LFxuICAgICAgfSk7XG4gICAgfSBjYXRjaCAoZXJyKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbQWRtaW4gR0VUIC9hcGkvYWRtaW4vcHJvZ3JhbXMgZXJyb3JdOicsIGVycik7XG4gICAgICByZXR1cm4gcmVzLnN0YXR1cyg1MDApLmpzb24oeyBlcnJvcjogJ0ZhaWxlZCB0byBsb2FkIGFkbWluaXN0cmF0b3IgcHJvZ3JhbXMuJyB9KTtcbiAgICB9XG4gIH0pO1xuXG4gIC8vIEdFVCAvYXBpL2FkbWluL3Byb2dyYW1zLzppZCAtIFNpbmdsZSBwcm9ncmFtIGZvciBlZGl0aW5nXG4gIGFwcC5nZXQoJy9hcGkvYWRtaW4vcHJvZ3JhbXMvOmlkJywgcmVxdWlyZUFkbWluQXV0aCwgKHJlcSwgcmVzKSA9PiB7XG4gICAgY29uc3Qgcm93ID0gZGIucHJlcGFyZSgnU0VMRUNUICogRlJPTSBwcm9ncmFtcyBXSEVSRSBpZCA9ID8nKS5nZXQocmVxLnBhcmFtcy5pZCk7XG4gICAgaWYgKCFyb3cpIHtcbiAgICAgIHJldHVybiByZXMuc3RhdHVzKDQwNCkuanNvbih7IGVycm9yOiAnUHJvZ3JhbSBub3QgZm91bmQuJyB9KTtcbiAgICB9XG4gICAgcmV0dXJuIHJlcy5qc29uKHsgb2s6IHRydWUsIHByb2dyYW06IG1hcFJvd1RvUHJvZ3JhbShyb3cpIH0pO1xuICB9KTtcblxuICAvLyBQT1NUIC9hcGkvYWRtaW4vcHJvZ3JhbXMgLSBDcmVhdGUgbmV3IHByb2dyYW1cbiAgYXBwLnBvc3QoJy9hcGkvYWRtaW4vcHJvZ3JhbXMnLCByZXF1aXJlQWRtaW5BdXRoLCAocmVxLCByZXMpID0+IHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgYm9keSA9IHJlcS5ib2R5IHx8IHt9O1xuICAgICAgY29uc3QgbmFtZSA9IChib2R5Lm5hbWUgfHwgJycpLnRyaW0oKTtcblxuICAgICAgaWYgKCFuYW1lKSB7XG4gICAgICAgIHJldHVybiByZXMuc3RhdHVzKDQwMCkuanNvbih7IGVycm9yOiAnUHJvZ3JhbSBuYW1lIGlzIHJlcXVpcmVkLicgfSk7XG4gICAgICB9XG5cbiAgICAgIGNvbnN0IGJhc2VQcmljZSA9IE51bWJlcihib2R5LmJhc2VfcHJpY2UgPz8gYm9keS5iYXNlUHJpY2UpO1xuICAgICAgaWYgKGlzTmFOKGJhc2VQcmljZSkgfHwgYmFzZVByaWNlIDwgMCkge1xuICAgICAgICByZXR1cm4gcmVzLnN0YXR1cyg0MDApLmpzb24oeyBlcnJvcjogJ0EgdmFsaWQgbm9uLW5lZ2F0aXZlIGJhc2UgcHJpY2UgaXMgcmVxdWlyZWQuJyB9KTtcbiAgICAgIH1cblxuICAgICAgY29uc3QgYmlsbGluZ1BlcmlvZCA9IChib2R5LmJpbGxpbmdfcGVyaW9kIHx8IGJvZHkuYmlsbGluZ1BlcmlvZCB8fCAnUGVyIG1vbnRoJykudHJpbSgpO1xuICAgICAgY29uc3QgYmFzZUN1cnJlbmN5ID0gKGJvZHkuYmFzZV9jdXJyZW5jeSB8fCBib2R5LmJhc2VDdXJyZW5jeSB8fCAnQVVEJykudHJpbSgpLnRvVXBwZXJDYXNlKCk7XG5cbiAgICAgIC8vIEdlbmVyYXRlIGNsZWFuIHVuaXF1ZSBJRFxuICAgICAgbGV0IGlkID0gKGJvZHkuaWQgfHwgbmFtZSlcbiAgICAgICAgLnRvTG93ZXJDYXNlKClcbiAgICAgICAgLnJlcGxhY2UoL1teYS16MC05XS9nLCAnLScpXG4gICAgICAgIC5yZXBsYWNlKC9eLSt8LSskL2csICcnKTtcbiAgICAgIGlmICghaWQpIGlkID0gYHByb2ctJHtEYXRlLm5vdygpLnRvU3RyaW5nKDM2KX1gO1xuXG4gICAgICBsZXQgZmluYWxJZCA9IGlkO1xuICAgICAgbGV0IGNvdW50ID0gMTtcbiAgICAgIHdoaWxlIChkYi5wcmVwYXJlKCdTRUxFQ1QgaWQgRlJPTSBwcm9ncmFtcyBXSEVSRSBpZCA9ID8nKS5nZXQoZmluYWxJZCkpIHtcbiAgICAgICAgZmluYWxJZCA9IGAke2lkfS0ke2NvdW50Kyt9YDtcbiAgICAgIH1cblxuICAgICAgY29uc3QgbWF4T3JkZXJSb3cgPSBkYi5wcmVwYXJlKCdTRUxFQ1QgTUFYKGRpc3BsYXlfb3JkZXIpIGFzIG1heE9yZGVyIEZST00gcHJvZ3JhbXMgV0hFUkUgaXNfYXJjaGl2ZWQgPSAwJykuZ2V0KCk7XG4gICAgICBjb25zdCBuZXh0T3JkZXIgPSAobWF4T3JkZXJSb3c/Lm1heE9yZGVyIHx8IDApICsgMTtcbiAgICAgIGNvbnN0IGRpc3BsYXlPcmRlciA9IHR5cGVvZiBib2R5LmRpc3BsYXlfb3JkZXIgPT09ICdudW1iZXInID8gYm9keS5kaXNwbGF5X29yZGVyIDogKHR5cGVvZiBib2R5LmRpc3BsYXlPcmRlciA9PT0gJ251bWJlcicgPyBib2R5LmRpc3BsYXlPcmRlciA6IG5leHRPcmRlcik7XG5cbiAgICAgIGNvbnN0IGV5ZWJyb3cgPSAoYm9keS5leWVicm93IHx8ICcnKS50cmltKCkgfHwgbnVsbDtcbiAgICAgIGNvbnN0IGJhZGdlID0gKGJvZHkuYmFkZ2UgfHwgJycpLnRyaW0oKSB8fCBudWxsO1xuICAgICAgY29uc3QgZGVzY3JpcHRpb24gPSAoYm9keS5kZXNjcmlwdGlvbiB8fCAnJykudHJpbSgpO1xuICAgICAgY29uc3QgZGV0YWlsZWREZXNjcmlwdGlvbiA9IChib2R5LmRldGFpbGVkX2Rlc2NyaXB0aW9uIHx8IGJvZHkuZGV0YWlsZWREZXNjcmlwdGlvbiB8fCAnJykudHJpbSgpO1xuICAgICAgY29uc3QgYmlsbGluZ1R5cGUgPSBib2R5LmJpbGxpbmdfdHlwZSB8fCBib2R5LmJpbGxpbmdUeXBlIHx8ICdvbmVfdGltZSc7XG5cbiAgICAgIGxldCBmZWF0dXJlcyA9IFtdO1xuICAgICAgaWYgKEFycmF5LmlzQXJyYXkoYm9keS5mZWF0dXJlcykpIHtcbiAgICAgICAgZmVhdHVyZXMgPSBib2R5LmZlYXR1cmVzLmZpbHRlcigoZikgPT4gdHlwZW9mIGYgPT09ICdzdHJpbmcnICYmIGYudHJpbSgpLmxlbmd0aCA+IDApLm1hcCgoZikgPT4gZi50cmltKCkpO1xuICAgICAgfVxuXG4gICAgICBjb25zdCBndWFyYW50ZWVBdmFpbGFibGUgPSBib2R5Lmd1YXJhbnRlZV9hdmFpbGFibGUgPz8gYm9keS5ndWFyYW50ZWVBdmFpbGFibGUgPyAxIDogMDtcbiAgICAgIGNvbnN0IGd1YXJhbnRlZVN0YXR1cyA9IChib2R5Lmd1YXJhbnRlZV9zdGF0dXMgfHwgYm9keS5ndWFyYW50ZWVTdGF0dXMgfHwgJycpLnRyaW0oKSB8fCBudWxsO1xuICAgICAgY29uc3QgY3RhVGV4dCA9IChib2R5LmN0YV90ZXh0IHx8IGJvZHkuY3RhIHx8IGJvZHkuY3RhVGV4dCB8fCAnR2V0IFN0YXJ0ZWQnKS50cmltKCk7XG4gICAgICBjb25zdCBjdGFBY3Rpb24gPSAoYm9keS5jdGFfYWN0aW9uIHx8IGJvZHkuY3RhQWN0aW9uIHx8ICdjaGVja291dCcpLnRyaW0oKTtcbiAgICAgIGNvbnN0IGlzUG9wdWxhciA9IGJvZHkuaXNfcG9wdWxhciA/PyBib2R5LmlzUG9wdWxhciA/IDEgOiAwO1xuICAgICAgY29uc3QgaXNCbHVlcHJpbnQgPSBib2R5LmlzX2JsdWVwcmludCA/PyBib2R5LmlzQmx1ZXByaW50ID8gMSA6IDA7XG4gICAgICBjb25zdCBpc1B1Ymxpc2hlZCA9IGJvZHkuaXNfcHVibGlzaGVkICE9PSB1bmRlZmluZWQgPyAoYm9keS5pc19wdWJsaXNoZWQgPyAxIDogMCkgOiAxO1xuXG4gICAgICBjb25zdCBub3cgPSBuZXcgRGF0ZSgpLnRvSVNPU3RyaW5nKCk7XG5cbiAgICAgIGRiLnByZXBhcmUoYFxuICAgICAgICBJTlNFUlQgSU5UTyBwcm9ncmFtcyAoXG4gICAgICAgICAgaWQsIG5hbWUsIGV5ZWJyb3csIGJhZGdlLCBkZXNjcmlwdGlvbiwgZGV0YWlsZWRfZGVzY3JpcHRpb24sXG4gICAgICAgICAgYmFzZV9wcmljZSwgYmFzZV9jdXJyZW5jeSwgYmlsbGluZ19wZXJpb2QsIGJpbGxpbmdfdHlwZSxcbiAgICAgICAgICBmZWF0dXJlcywgZ3VhcmFudGVlX2F2YWlsYWJsZSwgZ3VhcmFudGVlX3N0YXR1cywgY3RhX3RleHQsXG4gICAgICAgICAgY3RhX2FjdGlvbiwgaXNfcG9wdWxhciwgaXNfYmx1ZXByaW50LCBkaXNwbGF5X29yZGVyLFxuICAgICAgICAgIGlzX3B1Ymxpc2hlZCwgaXNfYXJjaGl2ZWQsIGNyZWF0ZWRfYXQsIHVwZGF0ZWRfYXRcbiAgICAgICAgKSBWQUxVRVMgKFxuICAgICAgICAgID8sID8sID8sID8sID8sID8sXG4gICAgICAgICAgPywgPywgPywgPyxcbiAgICAgICAgICA/LCA/LCA/LCA/LFxuICAgICAgICAgID8sID8sID8sID8sXG4gICAgICAgICAgPywgMCwgPywgP1xuICAgICAgICApXG4gICAgICBgKS5ydW4oXG4gICAgICAgIGZpbmFsSWQsXG4gICAgICAgIG5hbWUsXG4gICAgICAgIGV5ZWJyb3csXG4gICAgICAgIGJhZGdlLFxuICAgICAgICBkZXNjcmlwdGlvbixcbiAgICAgICAgZGV0YWlsZWREZXNjcmlwdGlvbixcbiAgICAgICAgYmFzZVByaWNlLFxuICAgICAgICBiYXNlQ3VycmVuY3ksXG4gICAgICAgIGJpbGxpbmdQZXJpb2QsXG4gICAgICAgIGJpbGxpbmdUeXBlLFxuICAgICAgICBKU09OLnN0cmluZ2lmeShmZWF0dXJlcyksXG4gICAgICAgIGd1YXJhbnRlZUF2YWlsYWJsZSxcbiAgICAgICAgZ3VhcmFudGVlU3RhdHVzLFxuICAgICAgICBjdGFUZXh0LFxuICAgICAgICBjdGFBY3Rpb24sXG4gICAgICAgIGlzUG9wdWxhcixcbiAgICAgICAgaXNCbHVlcHJpbnQsXG4gICAgICAgIGRpc3BsYXlPcmRlcixcbiAgICAgICAgaXNQdWJsaXNoZWQsXG4gICAgICAgIG5vdyxcbiAgICAgICAgbm93XG4gICAgICApO1xuXG4gICAgICBicm9hZGNhc3RQcm9ncmFtc1VwZGF0ZWQoKTtcblxuICAgICAgY29uc3QgY3JlYXRlZCA9IGRiLnByZXBhcmUoJ1NFTEVDVCAqIEZST00gcHJvZ3JhbXMgV0hFUkUgaWQgPSA/JykuZ2V0KGZpbmFsSWQpO1xuICAgICAgcmV0dXJuIHJlcy5zdGF0dXMoMjAxKS5qc29uKHtcbiAgICAgICAgb2s6IHRydWUsXG4gICAgICAgIG1lc3NhZ2U6ICdQcm9ncmFtIGNyZWF0ZWQgc3VjY2Vzc2Z1bGx5IScsXG4gICAgICAgIHByb2dyYW06IG1hcFJvd1RvUHJvZ3JhbShjcmVhdGVkKSxcbiAgICAgIH0pO1xuICAgIH0gY2F0Y2ggKGVycikge1xuICAgICAgY29uc29sZS5lcnJvcignW0NyZWF0ZSBQcm9ncmFtIEVycm9yXTonLCBlcnIpO1xuICAgICAgcmV0dXJuIHJlcy5zdGF0dXMoNTAwKS5qc29uKHsgZXJyb3I6ICdGYWlsZWQgdG8gY3JlYXRlIHByb2dyYW0uJyB9KTtcbiAgICB9XG4gIH0pO1xuXG4gIC8vIFBVVCAvYXBpL2FkbWluL3Byb2dyYW1zLzppZCAtIFVwZGF0ZSBleGlzdGluZyBwcm9ncmFtXG4gIGFwcC5wdXQoJy9hcGkvYWRtaW4vcHJvZ3JhbXMvOmlkJywgcmVxdWlyZUFkbWluQXV0aCwgKHJlcSwgcmVzKSA9PiB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGV4aXN0aW5nID0gZGIucHJlcGFyZSgnU0VMRUNUICogRlJPTSBwcm9ncmFtcyBXSEVSRSBpZCA9ID8nKS5nZXQocmVxLnBhcmFtcy5pZCk7XG4gICAgICBpZiAoIWV4aXN0aW5nKSB7XG4gICAgICAgIHJldHVybiByZXMuc3RhdHVzKDQwNCkuanNvbih7IGVycm9yOiAnUHJvZ3JhbSByZWNvcmQgbm90IGZvdW5kLicgfSk7XG4gICAgICB9XG5cbiAgICAgIGNvbnN0IGJvZHkgPSByZXEuYm9keSB8fCB7fTtcbiAgICAgIGNvbnN0IG5hbWUgPSAoYm9keS5uYW1lICE9PSB1bmRlZmluZWQgPyBib2R5Lm5hbWUgOiBleGlzdGluZy5uYW1lKS50cmltKCk7XG4gICAgICBpZiAoIW5hbWUpIHtcbiAgICAgICAgcmV0dXJuIHJlcy5zdGF0dXMoNDAwKS5qc29uKHsgZXJyb3I6ICdQcm9ncmFtIG5hbWUgY2Fubm90IGJlIGVtcHR5LicgfSk7XG4gICAgICB9XG5cbiAgICAgIGNvbnN0IGJhc2VQcmljZSA9IGJvZHkuYmFzZV9wcmljZSAhPT0gdW5kZWZpbmVkID8gTnVtYmVyKGJvZHkuYmFzZV9wcmljZSkgOiAoYm9keS5iYXNlUHJpY2UgIT09IHVuZGVmaW5lZCA/IE51bWJlcihib2R5LmJhc2VQcmljZSkgOiBleGlzdGluZy5iYXNlX3ByaWNlKTtcbiAgICAgIGlmIChpc05hTihiYXNlUHJpY2UpIHx8IGJhc2VQcmljZSA8IDApIHtcbiAgICAgICAgcmV0dXJuIHJlcy5zdGF0dXMoNDAwKS5qc29uKHsgZXJyb3I6ICdBIHZhbGlkIG5vbi1uZWdhdGl2ZSBiYXNlIHByaWNlIGlzIHJlcXVpcmVkLicgfSk7XG4gICAgICB9XG5cbiAgICAgIGNvbnN0IGV5ZWJyb3cgPSBib2R5LmV5ZWJyb3cgIT09IHVuZGVmaW5lZCA/IChib2R5LmV5ZWJyb3cgPyBTdHJpbmcoYm9keS5leWVicm93KS50cmltKCkgOiBudWxsKSA6IGV4aXN0aW5nLmV5ZWJyb3c7XG4gICAgICBjb25zdCBiYWRnZSA9IGJvZHkuYmFkZ2UgIT09IHVuZGVmaW5lZCA/IChib2R5LmJhZGdlID8gU3RyaW5nKGJvZHkuYmFkZ2UpLnRyaW0oKSA6IG51bGwpIDogZXhpc3RpbmcuYmFkZ2U7XG4gICAgICBjb25zdCBkZXNjcmlwdGlvbiA9IGJvZHkuZGVzY3JpcHRpb24gIT09IHVuZGVmaW5lZCA/IFN0cmluZyhib2R5LmRlc2NyaXB0aW9uKS50cmltKCkgOiBleGlzdGluZy5kZXNjcmlwdGlvbjtcbiAgICAgIGNvbnN0IGRldGFpbGVkRGVzY3JpcHRpb24gPSBib2R5LmRldGFpbGVkX2Rlc2NyaXB0aW9uICE9PSB1bmRlZmluZWQgPyBTdHJpbmcoYm9keS5kZXRhaWxlZF9kZXNjcmlwdGlvbikudHJpbSgpIDogKGJvZHkuZGV0YWlsZWREZXNjcmlwdGlvbiAhPT0gdW5kZWZpbmVkID8gU3RyaW5nKGJvZHkuZGV0YWlsZWREZXNjcmlwdGlvbikudHJpbSgpIDogZXhpc3RpbmcuZGV0YWlsZWRfZGVzY3JpcHRpb24pO1xuICAgICAgY29uc3QgYmFzZUN1cnJlbmN5ID0gKGJvZHkuYmFzZV9jdXJyZW5jeSB8fCBib2R5LmJhc2VDdXJyZW5jeSB8fCBleGlzdGluZy5iYXNlX2N1cnJlbmN5KS50cmltKCkudG9VcHBlckNhc2UoKTtcbiAgICAgIGNvbnN0IGJpbGxpbmdQZXJpb2QgPSAoYm9keS5iaWxsaW5nX3BlcmlvZCB8fCBib2R5LmJpbGxpbmdQZXJpb2QgfHwgZXhpc3RpbmcuYmlsbGluZ19wZXJpb2QpLnRyaW0oKTtcbiAgICAgIGNvbnN0IGJpbGxpbmdUeXBlID0gYm9keS5iaWxsaW5nX3R5cGUgfHwgYm9keS5iaWxsaW5nVHlwZSB8fCBleGlzdGluZy5iaWxsaW5nX3R5cGU7XG5cbiAgICAgIGxldCBmZWF0dXJlcyA9IGV4aXN0aW5nLmZlYXR1cmVzO1xuICAgICAgaWYgKEFycmF5LmlzQXJyYXkoYm9keS5mZWF0dXJlcykpIHtcbiAgICAgICAgZmVhdHVyZXMgPSBKU09OLnN0cmluZ2lmeShib2R5LmZlYXR1cmVzLmZpbHRlcigoZikgPT4gdHlwZW9mIGYgPT09ICdzdHJpbmcnICYmIGYudHJpbSgpLmxlbmd0aCA+IDApLm1hcCgoZikgPT4gZi50cmltKCkpKTtcbiAgICAgIH1cblxuICAgICAgY29uc3QgZ3VhcmFudGVlQXZhaWxhYmxlID0gYm9keS5ndWFyYW50ZWVfYXZhaWxhYmxlICE9PSB1bmRlZmluZWQgPyAoYm9keS5ndWFyYW50ZWVfYXZhaWxhYmxlID8gMSA6IDApIDogKGJvZHkuZ3VhcmFudGVlQXZhaWxhYmxlICE9PSB1bmRlZmluZWQgPyAoYm9keS5ndWFyYW50ZWVBdmFpbGFibGUgPyAxIDogMCkgOiBleGlzdGluZy5ndWFyYW50ZWVfYXZhaWxhYmxlKTtcbiAgICAgIGNvbnN0IGd1YXJhbnRlZVN0YXR1cyA9IGJvZHkuZ3VhcmFudGVlX3N0YXR1cyAhPT0gdW5kZWZpbmVkID8gKGJvZHkuZ3VhcmFudGVlX3N0YXR1cyA/IFN0cmluZyhib2R5Lmd1YXJhbnRlZV9zdGF0dXMpLnRyaW0oKSA6IG51bGwpIDogKGJvZHkuZ3VhcmFudGVlU3RhdHVzICE9PSB1bmRlZmluZWQgPyAoYm9keS5ndWFyYW50ZWVTdGF0dXMgPyBTdHJpbmcoYm9keS5ndWFyYW50ZWVTdGF0dXMpLnRyaW0oKSA6IG51bGwpIDogZXhpc3RpbmcuZ3VhcmFudGVlX3N0YXR1cyk7XG4gICAgICBjb25zdCBjdGFUZXh0ID0gKGJvZHkuY3RhX3RleHQgfHwgYm9keS5jdGEgfHwgYm9keS5jdGFUZXh0IHx8IGV4aXN0aW5nLmN0YV90ZXh0KS50cmltKCk7XG4gICAgICBjb25zdCBjdGFBY3Rpb24gPSAoYm9keS5jdGFfYWN0aW9uIHx8IGJvZHkuY3RhQWN0aW9uIHx8IGV4aXN0aW5nLmN0YV9hY3Rpb24pLnRyaW0oKTtcbiAgICAgIGNvbnN0IGlzUG9wdWxhciA9IGJvZHkuaXNfcG9wdWxhciAhPT0gdW5kZWZpbmVkID8gKGJvZHkuaXNfcG9wdWxhciA/IDEgOiAwKSA6IChib2R5LmlzUG9wdWxhciAhPT0gdW5kZWZpbmVkID8gKGJvZHkuaXNQb3B1bGFyID8gMSA6IDApIDogZXhpc3RpbmcuaXNfcG9wdWxhcik7XG4gICAgICBjb25zdCBpc0JsdWVwcmludCA9IGJvZHkuaXNfYmx1ZXByaW50ICE9PSB1bmRlZmluZWQgPyAoYm9keS5pc19ibHVlcHJpbnQgPyAxIDogMCkgOiAoYm9keS5pc0JsdWVwcmludCAhPT0gdW5kZWZpbmVkID8gKGJvZHkuaXNCbHVlcHJpbnQgPyAxIDogMCkgOiBleGlzdGluZy5pc19ibHVlcHJpbnQpO1xuICAgICAgY29uc3QgZGlzcGxheU9yZGVyID0gdHlwZW9mIGJvZHkuZGlzcGxheV9vcmRlciA9PT0gJ251bWJlcicgPyBib2R5LmRpc3BsYXlfb3JkZXIgOiAodHlwZW9mIGJvZHkuZGlzcGxheU9yZGVyID09PSAnbnVtYmVyJyA/IGJvZHkuZGlzcGxheU9yZGVyIDogZXhpc3RpbmcuZGlzcGxheV9vcmRlcik7XG4gICAgICBjb25zdCBpc1B1Ymxpc2hlZCA9IGJvZHkuaXNfcHVibGlzaGVkICE9PSB1bmRlZmluZWQgPyAoYm9keS5pc19wdWJsaXNoZWQgPyAxIDogMCkgOiAoYm9keS5pc1B1Ymxpc2hlZCAhPT0gdW5kZWZpbmVkID8gKGJvZHkuaXNQdWJsaXNoZWQgPyAxIDogMCkgOiBleGlzdGluZy5pc19wdWJsaXNoZWQpO1xuXG4gICAgICBjb25zdCBub3cgPSBuZXcgRGF0ZSgpLnRvSVNPU3RyaW5nKCk7XG5cbiAgICAgIGRiLnByZXBhcmUoYFxuICAgICAgICBVUERBVEUgcHJvZ3JhbXMgU0VUXG4gICAgICAgICAgbmFtZSA9ID8sIGV5ZWJyb3cgPSA/LCBiYWRnZSA9ID8sIGRlc2NyaXB0aW9uID0gPywgZGV0YWlsZWRfZGVzY3JpcHRpb24gPSA/LFxuICAgICAgICAgIGJhc2VfcHJpY2UgPSA/LCBiYXNlX2N1cnJlbmN5ID0gPywgYmlsbGluZ19wZXJpb2QgPSA/LCBiaWxsaW5nX3R5cGUgPSA/LFxuICAgICAgICAgIGZlYXR1cmVzID0gPywgZ3VhcmFudGVlX2F2YWlsYWJsZSA9ID8sIGd1YXJhbnRlZV9zdGF0dXMgPSA/LCBjdGFfdGV4dCA9ID8sXG4gICAgICAgICAgY3RhX2FjdGlvbiA9ID8sIGlzX3BvcHVsYXIgPSA/LCBpc19ibHVlcHJpbnQgPSA/LCBkaXNwbGF5X29yZGVyID0gPyxcbiAgICAgICAgICBpc19wdWJsaXNoZWQgPSA/LCB1cGRhdGVkX2F0ID0gP1xuICAgICAgICBXSEVSRSBpZCA9ID9cbiAgICAgIGApLnJ1bihcbiAgICAgICAgbmFtZSxcbiAgICAgICAgZXllYnJvdyxcbiAgICAgICAgYmFkZ2UsXG4gICAgICAgIGRlc2NyaXB0aW9uLFxuICAgICAgICBkZXRhaWxlZERlc2NyaXB0aW9uLFxuICAgICAgICBiYXNlUHJpY2UsXG4gICAgICAgIGJhc2VDdXJyZW5jeSxcbiAgICAgICAgYmlsbGluZ1BlcmlvZCxcbiAgICAgICAgYmlsbGluZ1R5cGUsXG4gICAgICAgIGZlYXR1cmVzLFxuICAgICAgICBndWFyYW50ZWVBdmFpbGFibGUsXG4gICAgICAgIGd1YXJhbnRlZVN0YXR1cyxcbiAgICAgICAgY3RhVGV4dCxcbiAgICAgICAgY3RhQWN0aW9uLFxuICAgICAgICBpc1BvcHVsYXIsXG4gICAgICAgIGlzQmx1ZXByaW50LFxuICAgICAgICBkaXNwbGF5T3JkZXIsXG4gICAgICAgIGlzUHVibGlzaGVkLFxuICAgICAgICBub3csXG4gICAgICAgIHJlcS5wYXJhbXMuaWRcbiAgICAgICk7XG5cbiAgICAgIGJyb2FkY2FzdFByb2dyYW1zVXBkYXRlZCgpO1xuXG4gICAgICBjb25zdCB1cGRhdGVkID0gZGIucHJlcGFyZSgnU0VMRUNUICogRlJPTSBwcm9ncmFtcyBXSEVSRSBpZCA9ID8nKS5nZXQocmVxLnBhcmFtcy5pZCk7XG4gICAgICByZXR1cm4gcmVzLmpzb24oe1xuICAgICAgICBvazogdHJ1ZSxcbiAgICAgICAgbWVzc2FnZTogJ1Byb2dyYW0gZGV0YWlscyB1cGRhdGVkIHN1Y2Nlc3NmdWxseSEnLFxuICAgICAgICBwcm9ncmFtOiBtYXBSb3dUb1Byb2dyYW0odXBkYXRlZCksXG4gICAgICB9KTtcbiAgICB9IGNhdGNoIChlcnIpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ1tVcGRhdGUgUHJvZ3JhbSBFcnJvcl06JywgZXJyKTtcbiAgICAgIHJldHVybiByZXMuc3RhdHVzKDUwMCkuanNvbih7IGVycm9yOiAnRmFpbGVkIHRvIHVwZGF0ZSBwcm9ncmFtIGRldGFpbHMuJyB9KTtcbiAgICB9XG4gIH0pO1xuXG4gIC8vIFBBVENIIC9hcGkvYWRtaW4vcHJvZ3JhbXMvOmlkL3B1Ymxpc2ggLSBUb2dnbGUgcHVibGlzaGVkIHN0YXR1c1xuICBhcHAucGF0Y2goJy9hcGkvYWRtaW4vcHJvZ3JhbXMvOmlkL3B1Ymxpc2gnLCByZXF1aXJlQWRtaW5BdXRoLCAocmVxLCByZXMpID0+IHtcbiAgICBjb25zdCB7IGlzX3B1Ymxpc2hlZCB9ID0gcmVxLmJvZHkgfHwge307XG4gICAgY29uc3Qgc3RhdHVzID0gaXNfcHVibGlzaGVkID8gMSA6IDA7XG4gICAgY29uc3Qgbm93ID0gbmV3IERhdGUoKS50b0lTT1N0cmluZygpO1xuXG4gICAgY29uc3QgaW5mbyA9IGRiXG4gICAgICAucHJlcGFyZSgnVVBEQVRFIHByb2dyYW1zIFNFVCBpc19wdWJsaXNoZWQgPSA/LCB1cGRhdGVkX2F0ID0gPyBXSEVSRSBpZCA9ID8nKVxuICAgICAgLnJ1bihzdGF0dXMsIG5vdywgcmVxLnBhcmFtcy5pZCk7XG5cbiAgICBpZiAoaW5mby5jaGFuZ2VzID09PSAwKSB7XG4gICAgICByZXR1cm4gcmVzLnN0YXR1cyg0MDQpLmpzb24oeyBlcnJvcjogJ1Byb2dyYW0gcmVjb3JkIG5vdCBmb3VuZC4nIH0pO1xuICAgIH1cblxuICAgIGJyb2FkY2FzdFByb2dyYW1zVXBkYXRlZCgpO1xuXG4gICAgcmV0dXJuIHJlcy5qc29uKHtcbiAgICAgIG9rOiB0cnVlLFxuICAgICAgbWVzc2FnZTogYFByb2dyYW0gJHtzdGF0dXMgPyAncHVibGlzaGVkIHRvIGxpdmUgc2l0ZScgOiAnbW92ZWQgdG8gZHJhZnQnfSBzdWNjZXNzZnVsbHkuYCxcbiAgICAgIGlzUHVibGlzaGVkOiBCb29sZWFuKHN0YXR1cyksXG4gICAgfSk7XG4gIH0pO1xuXG4gIC8vIFBVVCAvYXBpL2FkbWluL3Byb2dyYW1zLXJlb3JkZXIgLSBVcGRhdGUgZGlzcGxheSBvcmRlclxuICBhcHAucHV0KCcvYXBpL2FkbWluL3Byb2dyYW1zLXJlb3JkZXInLCByZXF1aXJlQWRtaW5BdXRoLCAocmVxLCByZXMpID0+IHtcbiAgICBjb25zdCB7IGl0ZW1zIH0gPSByZXEuYm9keSB8fCB7fTtcbiAgICBpZiAoIUFycmF5LmlzQXJyYXkoaXRlbXMpKSB7XG4gICAgICByZXR1cm4gcmVzLnN0YXR1cyg0MDApLmpzb24oeyBlcnJvcjogJ0l0ZW1zIGFycmF5IGlzIHJlcXVpcmVkIGZvciByZW9yZGVyaW5nLicgfSk7XG4gICAgfVxuXG4gICAgY29uc3Qgbm93ID0gbmV3IERhdGUoKS50b0lTT1N0cmluZygpO1xuICAgIGZvciAoY29uc3QgaXRlbSBvZiBpdGVtcykge1xuICAgICAgaWYgKGl0ZW0uaWQgJiYgdHlwZW9mIGl0ZW0uZGlzcGxheV9vcmRlciA9PT0gJ251bWJlcicpIHtcbiAgICAgICAgZGIucHJlcGFyZSgnVVBEQVRFIHByb2dyYW1zIFNFVCBkaXNwbGF5X29yZGVyID0gPywgdXBkYXRlZF9hdCA9ID8gV0hFUkUgaWQgPSA/JykucnVuKFxuICAgICAgICAgIGl0ZW0uZGlzcGxheV9vcmRlcixcbiAgICAgICAgICBub3csXG4gICAgICAgICAgaXRlbS5pZFxuICAgICAgICApO1xuICAgICAgfVxuICAgIH1cblxuICAgIGJyb2FkY2FzdFByb2dyYW1zVXBkYXRlZCgpO1xuXG4gICAgcmV0dXJuIHJlcy5qc29uKHsgb2s6IHRydWUsIG1lc3NhZ2U6ICdQcm9ncmFtcyBkaXNwbGF5IG9yZGVyIHVwZGF0ZWQgc3VjY2Vzc2Z1bGx5LicgfSk7XG4gIH0pO1xuXG4gIC8vIERFTEVURSAvYXBpL2FkbWluL3Byb2dyYW1zLzppZCAtIFNhZmUgcmVtb3ZhbFxuICBhcHAuZGVsZXRlKCcvYXBpL2FkbWluL3Byb2dyYW1zLzppZCcsIHJlcXVpcmVBZG1pbkF1dGgsIChyZXEsIHJlcykgPT4ge1xuICAgIGNvbnN0IHByb2dyYW1JZCA9IHJlcS5wYXJhbXMuaWQ7XG4gICAgY29uc3QgZXhpc3RpbmcgPSBkYi5wcmVwYXJlKCdTRUxFQ1QgKiBGUk9NIHByb2dyYW1zIFdIRVJFIGlkID0gPycpLmdldChwcm9ncmFtSWQpO1xuXG4gICAgaWYgKCFleGlzdGluZykge1xuICAgICAgcmV0dXJuIHJlcy5zdGF0dXMoNDA0KS5qc29uKHsgZXJyb3I6ICdQcm9ncmFtIG5vdCBmb3VuZC4nIH0pO1xuICAgIH1cblxuICAgIC8vIENoZWNrIGlmIHBhc3Qgb3JkZXJzIGV4aXN0IGZvciBhY2NvdW50aW5nICYgYXVkaXRpbmcgc2FmZXR5XG4gICAgY29uc3Qgb3JkZXJDb3VudCA9IGRiLnByZXBhcmUoJ1NFTEVDVCBDT1VOVCgqKSBhcyBjb3VudCBGUk9NIG9yZGVycyBXSEVSRSBwcm9ncmFtX2lkID0gPycpLmdldChwcm9ncmFtSWQpPy5jb3VudCB8fCAwO1xuXG4gICAgaWYgKG9yZGVyQ291bnQgPiAwKSB7XG4gICAgICAvLyBTYWZlIGFyY2hpdmFsIHByZXNlcnZpbmcgaGlzdG9yaWNhbCBwdXJjaGFzZSByZWZlcmVuY2VzXG4gICAgICBjb25zdCBub3cgPSBuZXcgRGF0ZSgpLnRvSVNPU3RyaW5nKCk7XG4gICAgICBkYi5wcmVwYXJlKCdVUERBVEUgcHJvZ3JhbXMgU0VUIGlzX2FyY2hpdmVkID0gMSwgaXNfcHVibGlzaGVkID0gMCwgdXBkYXRlZF9hdCA9ID8gV0hFUkUgaWQgPSA/JykucnVuKG5vdywgcHJvZ3JhbUlkKTtcbiAgICAgIGJyb2FkY2FzdFByb2dyYW1zVXBkYXRlZCgpO1xuICAgICAgcmV0dXJuIHJlcy5qc29uKHtcbiAgICAgICAgb2s6IHRydWUsXG4gICAgICAgIG1lc3NhZ2U6IGBQcm9ncmFtICcke2V4aXN0aW5nLm5hbWV9JyBoYXMgYmVlbiBhcmNoaXZlZCBhbmQgcmVtb3ZlZCBmcm9tIHB1YmxpYyBsaXN0aW5ncyAoaGlzdG9yaWNhbCBwdXJjaGFzZSByZWNvcmRzIHByZXNlcnZlZCkuYCxcbiAgICAgICAgYXJjaGl2ZWQ6IHRydWUsXG4gICAgICB9KTtcbiAgICB9IGVsc2Uge1xuICAgICAgLy8gSGFyZCBkZWxldGUgaWYgbm8gb3JkZXJzIGhhdmUgZXZlciBiZWVuIHBsYWNlZFxuICAgICAgZGIucHJlcGFyZSgnREVMRVRFIEZST00gcHJvZ3JhbXMgV0hFUkUgaWQgPSA/JykucnVuKHByb2dyYW1JZCk7XG4gICAgICBicm9hZGNhc3RQcm9ncmFtc1VwZGF0ZWQoKTtcbiAgICAgIHJldHVybiByZXMuanNvbih7XG4gICAgICAgIG9rOiB0cnVlLFxuICAgICAgICBtZXNzYWdlOiBgUHJvZ3JhbSAnJHtleGlzdGluZy5uYW1lfScgaGFzIGJlZW4gcGVybWFuZW50bHkgZGVsZXRlZC5gLFxuICAgICAgICBkZWxldGVkOiB0cnVlLFxuICAgICAgfSk7XG4gICAgfVxuICB9KTtcblxuICAvLyA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09XG4gIC8vIEFETUlOIENVUlJFTkNZIFNFVFRJTkdTICYgT1JERVJTXG4gIC8vID09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cblxuICAvLyBHRVQgL2FwaS9hZG1pbi9jdXJyZW5jeS1zZXR0aW5nc1xuICBhcHAuZ2V0KCcvYXBpL2FkbWluL2N1cnJlbmN5LXNldHRpbmdzJywgcmVxdWlyZUFkbWluQXV0aCwgYXN5bmMgKHJlcSwgcmVzKSA9PiB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBnZXRFeGNoYW5nZVJhdGVzKGRiKTtcbiAgICAgIHJldHVybiByZXMuanNvbih7IG9rOiB0cnVlLCAuLi5kYXRhIH0pO1xuICAgIH0gY2F0Y2ggKGVycikge1xuICAgICAgcmV0dXJuIHJlcy5zdGF0dXMoNTAwKS5qc29uKHsgZXJyb3I6ICdGYWlsZWQgdG8gcmV0cmlldmUgY3VycmVuY3kgY29uZmlndXJhdGlvbi4nIH0pO1xuICAgIH1cbiAgfSk7XG5cbiAgLy8gUFVUIC9hcGkvYWRtaW4vY3VycmVuY3ktc2V0dGluZ3NcbiAgYXBwLnB1dCgnL2FwaS9hZG1pbi9jdXJyZW5jeS1zZXR0aW5ncycsIHJlcXVpcmVBZG1pbkF1dGgsIGFzeW5jIChyZXEsIHJlcykgPT4ge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB7XG4gICAgICAgIGRlZmF1bHRDdXJyZW5jeSxcbiAgICAgICAgc3VwcG9ydGVkQ3VycmVuY2llcyxcbiAgICAgICAgc3VwcG9ydGVkQ2hlY2tvdXRDdXJyZW5jaWVzLFxuICAgICAgICBtYXJrdXBQZXJjZW50LFxuICAgICAgICByZWZyZXNoSW50ZXJ2YWxIb3VycyxcbiAgICAgIH0gPSByZXEuYm9keSB8fCB7fTtcblxuICAgICAgY29uc3Qgbm93ID0gbmV3IERhdGUoKS50b0lTT1N0cmluZygpO1xuICAgICAgY29uc3QgZXhpc3RpbmcgPSBkYi5wcmVwYXJlKCdTRUxFQ1QgKiBGUk9NIGN1cnJlbmN5X3NldHRpbmdzIFdIRVJFIGlkID0gMScpLmdldCgpO1xuXG4gICAgICBjb25zdCBkZWZDdXJyID0gKGRlZmF1bHRDdXJyZW5jeSB8fCBleGlzdGluZz8uZGVmYXVsdF9jdXJyZW5jeSB8fCAnQVVEJykudG9VcHBlckNhc2UoKTtcbiAgICAgIGNvbnN0IHN1cHBDdXJyID0gQXJyYXkuaXNBcnJheShzdXBwb3J0ZWRDdXJyZW5jaWVzKSA/IEpTT04uc3RyaW5naWZ5KHN1cHBvcnRlZEN1cnJlbmNpZXMpIDogZXhpc3Rpbmc/LnN1cHBvcnRlZF9jdXJyZW5jaWVzO1xuICAgICAgY29uc3Qgc3VwcENoZWNrb3V0ID0gQXJyYXkuaXNBcnJheShzdXBwb3J0ZWRDaGVja291dEN1cnJlbmNpZXMpID8gSlNPTi5zdHJpbmdpZnkoc3VwcG9ydGVkQ2hlY2tvdXRDdXJyZW5jaWVzKSA6IGV4aXN0aW5nPy5zdXBwb3J0ZWRfY2hlY2tvdXRfY3VycmVuY2llcztcbiAgICAgIGNvbnN0IG1hcmt1cCA9IHR5cGVvZiBtYXJrdXBQZXJjZW50ID09PSAnbnVtYmVyJyA/IG1hcmt1cFBlcmNlbnQgOiAoZXhpc3Rpbmc/Lm1hcmt1cF9wZXJjZW50IHx8IDAuMCk7XG4gICAgICBjb25zdCBpbnRlcnZhbCA9IHR5cGVvZiByZWZyZXNoSW50ZXJ2YWxIb3VycyA9PT0gJ251bWJlcicgPyByZWZyZXNoSW50ZXJ2YWxIb3VycyA6IChleGlzdGluZz8ucmVmcmVzaF9pbnRlcnZhbF9ob3VycyB8fCAxMik7XG5cbiAgICAgIGRiLnByZXBhcmUoYFxuICAgICAgICBVUERBVEUgY3VycmVuY3lfc2V0dGluZ3MgU0VUXG4gICAgICAgICAgZGVmYXVsdF9jdXJyZW5jeSA9ID8sXG4gICAgICAgICAgc3VwcG9ydGVkX2N1cnJlbmNpZXMgPSA/LFxuICAgICAgICAgIHN1cHBvcnRlZF9jaGVja291dF9jdXJyZW5jaWVzID0gPyxcbiAgICAgICAgICBtYXJrdXBfcGVyY2VudCA9ID8sXG4gICAgICAgICAgcmVmcmVzaF9pbnRlcnZhbF9ob3VycyA9ID9cbiAgICAgICAgV0hFUkUgaWQgPSAxXG4gICAgICBgKS5ydW4oZGVmQ3Vyciwgc3VwcEN1cnIsIHN1cHBDaGVja291dCwgbWFya3VwLCBpbnRlcnZhbCk7XG5cbiAgICAgIGJyb2FkY2FzdFByb2dyYW1zVXBkYXRlZCgpO1xuXG4gICAgICBjb25zdCB1cGRhdGVkID0gYXdhaXQgZ2V0RXhjaGFuZ2VSYXRlcyhkYik7XG4gICAgICByZXR1cm4gcmVzLmpzb24oe1xuICAgICAgICBvazogdHJ1ZSxcbiAgICAgICAgbWVzc2FnZTogJ0N1cnJlbmN5IHNldHRpbmdzIHNhdmVkIHN1Y2Nlc3NmdWxseSEnLFxuICAgICAgICAuLi51cGRhdGVkLFxuICAgICAgfSk7XG4gICAgfSBjYXRjaCAoZXJyKSB7XG4gICAgICByZXR1cm4gcmVzLnN0YXR1cyg1MDApLmpzb24oeyBlcnJvcjogJ0ZhaWxlZCB0byB1cGRhdGUgY3VycmVuY3kgc2V0dGluZ3MuJyB9KTtcbiAgICB9XG4gIH0pO1xuXG4gIC8vIFBPU1QgL2FwaS9hZG1pbi9jdXJyZW5jeS9yZWZyZXNoLXJhdGVzIC0gRm9yY2UgZmV0Y2ggbGl2ZSByYXRlc1xuICBhcHAucG9zdCgnL2FwaS9hZG1pbi9jdXJyZW5jeS9yZWZyZXNoLXJhdGVzJywgcmVxdWlyZUFkbWluQXV0aCwgYXN5bmMgKHJlcSwgcmVzKSA9PiB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHVwZGF0ZWQgPSBhd2FpdCBnZXRFeGNoYW5nZVJhdGVzKGRiLCB0cnVlKTtcbiAgICAgIGJyb2FkY2FzdFByb2dyYW1zVXBkYXRlZCgpO1xuICAgICAgcmV0dXJuIHJlcy5qc29uKHtcbiAgICAgICAgb2s6IHRydWUsXG4gICAgICAgIG1lc3NhZ2U6ICdMaXZlIGV4Y2hhbmdlIHJhdGVzIGZldGNoZWQgYW5kIGNhY2hlZCBzdWNjZXNzZnVsbHkuJyxcbiAgICAgICAgLi4udXBkYXRlZCxcbiAgICAgIH0pO1xuICAgIH0gY2F0Y2ggKGVycikge1xuICAgICAgcmV0dXJuIHJlcy5zdGF0dXMoNTAwKS5qc29uKHsgZXJyb3I6ICdGYWlsZWQgdG8gcmVmcmVzaCBleGNoYW5nZSByYXRlcy4nIH0pO1xuICAgIH1cbiAgfSk7XG5cbiAgLy8gR0VUIC9hcGkvYWRtaW4vb3JkZXJzIC0gVmlldyBhbGwgY3VzdG9tZXIgdHJhbnNhY3Rpb25zICYgbWV0cmljc1xuICBhcHAuZ2V0KCcvYXBpL2FkbWluL29yZGVycycsIHJlcXVpcmVBZG1pbkF1dGgsIChyZXEsIHJlcykgPT4ge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBvcmRlcnMgPSBkYi5wcmVwYXJlKCdTRUxFQ1QgKiBGUk9NIG9yZGVycyBPUkRFUiBCWSBjcmVhdGVkX2F0IERFU0MgTElNSVQgMTAwJykuYWxsKCk7XG4gICAgICBjb25zdCB0b3RhbFBhaWQgPSBkYi5wcmVwYXJlKFwiU0VMRUNUIENPVU5UKCopIGFzIGNvdW50LCBTVU0oY2hhcmdlZF9hbW91bnQpIGFzIHRvdGFsIEZST00gb3JkZXJzIFdIRVJFIHBheW1lbnRfc3RhdHVzID0gJ3BhaWQnXCIpLmdldCgpO1xuICAgICAgY29uc3QgcGVuZGluZ0NvdW50ID0gZGIucHJlcGFyZShcIlNFTEVDVCBDT1VOVCgqKSBhcyBjb3VudCBGUk9NIG9yZGVycyBXSEVSRSBwYXltZW50X3N0YXR1cyA9ICdwZW5kaW5nJ1wiKS5nZXQoKS5jb3VudDtcblxuICAgICAgcmV0dXJuIHJlcy5qc29uKHtcbiAgICAgICAgb2s6IHRydWUsXG4gICAgICAgIG9yZGVycyxcbiAgICAgICAgc3RhdHM6IHtcbiAgICAgICAgICBwYWlkQ291bnQ6IHRvdGFsUGFpZC5jb3VudCB8fCAwLFxuICAgICAgICAgIHBlbmRpbmdDb3VudDogcGVuZGluZ0NvdW50IHx8IDAsXG4gICAgICAgICAgdG90YWxSZXZlbnVlOiB0b3RhbFBhaWQudG90YWwgfHwgMCxcbiAgICAgICAgfSxcbiAgICAgIH0pO1xuICAgIH0gY2F0Y2ggKGVycikge1xuICAgICAgcmV0dXJuIHJlcy5zdGF0dXMoNTAwKS5qc29uKHsgZXJyb3I6ICdGYWlsZWQgdG8gcmV0cmlldmUgdHJhbnNhY3Rpb25zLicgfSk7XG4gICAgfVxuICB9KTtcbn1cbiIsICJjb25zdCBfX3ZpdGVfaW5qZWN0ZWRfb3JpZ2luYWxfZGlybmFtZSA9IFwiQzpcXFxcVXNlcnNcXFxcSFBcXFxcT25lRHJpdmVcXFxcRGVza3RvcFxcXFxOZXcgZm9sZGVyXFxcXHNlcnZlclwiO2NvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9maWxlbmFtZSA9IFwiQzpcXFxcVXNlcnNcXFxcSFBcXFxcT25lRHJpdmVcXFxcRGVza3RvcFxcXFxOZXcgZm9sZGVyXFxcXHNlcnZlclxcXFxqb3VybmV5LWFwaS5qc1wiO2NvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9pbXBvcnRfbWV0YV91cmwgPSBcImZpbGU6Ly8vQzovVXNlcnMvSFAvT25lRHJpdmUvRGVza3RvcC9OZXclMjBmb2xkZXIvc2VydmVyL2pvdXJuZXktYXBpLmpzXCI7ZXhwb3J0IGZ1bmN0aW9uIG1hcFJvd1RvSm91cm5leUNhcmQocm93KSB7XG4gIHJldHVybiB7XG4gICAgaWQ6IHJvdy5pZCxcbiAgICBudW1iZXI6IHJvdy5udW1iZXIgfHwgcm93LmNhcmRfbnVtYmVyIHx8ICcwMScsXG4gICAgcGhhc2U6IHJvdy5waGFzZSB8fCAnT1JJR0lOJyxcbiAgICB0aXRsZTogcm93LnRpdGxlIHx8ICcnLFxuICAgIHF1b3RlOiByb3cucXVvdGUgfHwgJycsXG4gICAgc3Rvcnk6IHJvdy5zdG9yeSB8fCAnJyxcbiAgICBpbWFnZTogcm93LmltYWdlIHx8ICcvaW1hZ2VzL2pvdXJuZXkvY2FyZC0wMS5qcGcnLFxuICAgIGRpc3BsYXlPcmRlcjogTnVtYmVyKHJvdy5kaXNwbGF5X29yZGVyKSB8fCAxLFxuICAgIGlzUHVibGlzaGVkOiBCb29sZWFuKHJvdy5pc19wdWJsaXNoZWQpLFxuICAgIGNyZWF0ZWRBdDogcm93LmNyZWF0ZWRfYXQsXG4gICAgdXBkYXRlZEF0OiByb3cudXBkYXRlZF9hdCxcbiAgfTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVySm91cm5leVJvdXRlcyhhcHAsIGRiLCByZXF1aXJlQWRtaW5BdXRoLCBicm9hZGNhc3RKb3VybmV5Q2FyZHNVcGRhdGVkKSB7XG4gIC8vID09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cbiAgLy8gUFVCTElDIEpPVVJORVkgQ0FSRFMgQVBJXG4gIC8vID09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cblxuICAvLyBHRVQgL2FwaS9qb3VybmV5LWNhcmRzIC0gUHVibGljIGxpc3Qgb2YgcHVibGlzaGVkIGpvdXJuZXkgbWlsZXN0b25lIGNhcmRzXG4gIGFwcC5nZXQoJy9hcGkvam91cm5leS1jYXJkcycsIChyZXEsIHJlcykgPT4ge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCByb3dzID0gZGJcbiAgICAgICAgLnByZXBhcmUoJ1NFTEVDVCAqIEZST00gam91cm5leV9jYXJkcyBXSEVSRSBpc19wdWJsaXNoZWQgPSAxIE9SREVSIEJZIGRpc3BsYXlfb3JkZXIgQVNDLCBjcmVhdGVkX2F0IEFTQycpXG4gICAgICAgIC5hbGwoKTtcblxuICAgICAgY29uc3QgY2FyZHMgPSByb3dzLm1hcCgocikgPT4gbWFwUm93VG9Kb3VybmV5Q2FyZChyKSk7XG4gICAgICByZXR1cm4gcmVzLmpzb24oeyBvazogdHJ1ZSwgY2FyZHMgfSk7XG4gICAgfSBjYXRjaCAoZXJyKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbR0VUIC9hcGkvam91cm5leS1jYXJkcyBlcnJvcl06JywgZXJyKTtcbiAgICAgIHJldHVybiByZXMuc3RhdHVzKDUwMCkuanNvbih7IGVycm9yOiAnRmFpbGVkIHRvIHJldHJpZXZlIGNvYWNoIGpvdXJuZXkgY2FyZHMuJyB9KTtcbiAgICB9XG4gIH0pO1xuXG4gIC8vIEdFVCAvYXBpL2pvdXJuZXktY2FyZHMvOmlkIC0gUHVibGljIHNpbmdsZSBjYXJkXG4gIGFwcC5nZXQoJy9hcGkvam91cm5leS1jYXJkcy86aWQnLCAocmVxLCByZXMpID0+IHtcbiAgICB0cnkge1xuICAgICAgY29uc3Qgcm93ID0gZGJcbiAgICAgICAgLnByZXBhcmUoJ1NFTEVDVCAqIEZST00gam91cm5leV9jYXJkcyBXSEVSRSBpZCA9ID8gQU5EIGlzX3B1Ymxpc2hlZCA9IDEnKVxuICAgICAgICAuZ2V0KHJlcS5wYXJhbXMuaWQpO1xuXG4gICAgICBpZiAoIXJvdykge1xuICAgICAgICByZXR1cm4gcmVzLnN0YXR1cyg0MDQpLmpzb24oeyBlcnJvcjogJ01pbGVzdG9uZSBjYXJkIG5vdCBmb3VuZCBvciBub3QgcHVibGlzaGVkLicgfSk7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiByZXMuanNvbih7IG9rOiB0cnVlLCBjYXJkOiBtYXBSb3dUb0pvdXJuZXlDYXJkKHJvdykgfSk7XG4gICAgfSBjYXRjaCAoZXJyKSB7XG4gICAgICByZXR1cm4gcmVzLnN0YXR1cyg1MDApLmpzb24oeyBlcnJvcjogJ0ZhaWxlZCB0byByZXRyaWV2ZSBtaWxlc3RvbmUgY2FyZC4nIH0pO1xuICAgIH1cbiAgfSk7XG5cbiAgLy8gPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PVxuICAvLyBBRE1JTiBKT1VSTkVZIENBUkRTIE1BTkFHRU1FTlQgQVBJU1xuICAvLyA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09XG5cbiAgLy8gR0VUIC9hcGkvYWRtaW4vam91cm5leS1jYXJkcyAtIEFsbCBjYXJkcyBpbmNsdWRpbmcgZHJhZnRzXG4gIGFwcC5nZXQoJy9hcGkvYWRtaW4vam91cm5leS1jYXJkcycsIHJlcXVpcmVBZG1pbkF1dGgsIChyZXEsIHJlcykgPT4ge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCByb3dzID0gZGJcbiAgICAgICAgLnByZXBhcmUoJ1NFTEVDVCAqIEZST00gam91cm5leV9jYXJkcyBPUkRFUiBCWSBkaXNwbGF5X29yZGVyIEFTQywgY3JlYXRlZF9hdCBBU0MnKVxuICAgICAgICAuYWxsKCk7XG5cbiAgICAgIGNvbnN0IGNhcmRzID0gcm93cy5tYXAoKHIpID0+IG1hcFJvd1RvSm91cm5leUNhcmQocikpO1xuXG4gICAgICBjb25zdCB0b3RhbENvdW50ID0gY2FyZHMubGVuZ3RoO1xuICAgICAgY29uc3QgcHVibGlzaGVkQ291bnQgPSBjYXJkcy5maWx0ZXIoKGMpID0+IGMuaXNQdWJsaXNoZWQpLmxlbmd0aDtcbiAgICAgIGNvbnN0IGRyYWZ0Q291bnQgPSB0b3RhbENvdW50IC0gcHVibGlzaGVkQ291bnQ7XG5cbiAgICAgIHJldHVybiByZXMuanNvbih7XG4gICAgICAgIG9rOiB0cnVlLFxuICAgICAgICBjYXJkcyxcbiAgICAgICAgc3RhdHM6IHtcbiAgICAgICAgICB0b3RhbENvdW50LFxuICAgICAgICAgIHB1Ymxpc2hlZENvdW50LFxuICAgICAgICAgIGRyYWZ0Q291bnQsXG4gICAgICAgIH0sXG4gICAgICB9KTtcbiAgICB9IGNhdGNoIChlcnIpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ1tBZG1pbiBHRVQgL2FwaS9hZG1pbi9qb3VybmV5LWNhcmRzIGVycm9yXTonLCBlcnIpO1xuICAgICAgcmV0dXJuIHJlcy5zdGF0dXMoNTAwKS5qc29uKHsgZXJyb3I6ICdGYWlsZWQgdG8gZmV0Y2ggam91cm5leSBjYXJkcy4nIH0pO1xuICAgIH1cbiAgfSk7XG5cbiAgLy8gR0VUIC9hcGkvYWRtaW4vam91cm5leS1jYXJkcy86aWQgLSBTaW5nbGUgY2FyZCBmb3IgZWRpdGluZ1xuICBhcHAuZ2V0KCcvYXBpL2FkbWluL2pvdXJuZXktY2FyZHMvOmlkJywgcmVxdWlyZUFkbWluQXV0aCwgKHJlcSwgcmVzKSA9PiB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHJvdyA9IGRiLnByZXBhcmUoJ1NFTEVDVCAqIEZST00gam91cm5leV9jYXJkcyBXSEVSRSBpZCA9ID8nKS5nZXQocmVxLnBhcmFtcy5pZCk7XG4gICAgICBpZiAoIXJvdykge1xuICAgICAgICByZXR1cm4gcmVzLnN0YXR1cyg0MDQpLmpzb24oeyBlcnJvcjogJ01pbGVzdG9uZSBjYXJkIG5vdCBmb3VuZC4nIH0pO1xuICAgICAgfVxuICAgICAgcmV0dXJuIHJlcy5qc29uKHsgb2s6IHRydWUsIGNhcmQ6IG1hcFJvd1RvSm91cm5leUNhcmQocm93KSB9KTtcbiAgICB9IGNhdGNoIChlcnIpIHtcbiAgICAgIHJldHVybiByZXMuc3RhdHVzKDUwMCkuanNvbih7IGVycm9yOiAnRmFpbGVkIHRvIGxvYWQgbWlsZXN0b25lIGNhcmQuJyB9KTtcbiAgICB9XG4gIH0pO1xuXG4gIC8vIFBPU1QgL2FwaS9hZG1pbi9qb3VybmV5LWNhcmRzIC0gQ3JlYXRlIG5ldyBtaWxlc3RvbmUgY2FyZFxuICBhcHAucG9zdCgnL2FwaS9hZG1pbi9qb3VybmV5LWNhcmRzJywgcmVxdWlyZUFkbWluQXV0aCwgKHJlcSwgcmVzKSA9PiB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGIgPSByZXEuYm9keSB8fCB7fTtcblxuICAgICAgY29uc3QgdGl0bGUgPSAoYi50aXRsZSB8fCAnJykudHJpbSgpO1xuICAgICAgY29uc3QgcGhhc2UgPSAoYi5waGFzZSB8fCAnJykudHJpbSgpLnRvVXBwZXJDYXNlKCk7XG4gICAgICBjb25zdCBxdW90ZSA9IChiLnF1b3RlIHx8ICcnKS50cmltKCk7XG4gICAgICBjb25zdCBzdG9yeSA9IChiLnN0b3J5IHx8ICcnKS50cmltKCk7XG4gICAgICBsZXQgaW1hZ2UgPSAoYi5pbWFnZSB8fCAnJykudHJpbSgpO1xuICAgICAgbGV0IGNhcmROdW1iZXIgPSAoYi5udW1iZXIgfHwgYi5jYXJkX251bWJlciB8fCAnJykudHJpbSgpO1xuXG4gICAgICBpZiAoIXRpdGxlKSB7XG4gICAgICAgIHJldHVybiByZXMuc3RhdHVzKDQwMCkuanNvbih7IGVycm9yOiAnTWlsZXN0b25lIGNhcmQgdGl0bGUgaXMgcmVxdWlyZWQuJyB9KTtcbiAgICAgIH1cbiAgICAgIGlmICghcGhhc2UpIHtcbiAgICAgICAgcmV0dXJuIHJlcy5zdGF0dXMoNDAwKS5qc29uKHsgZXJyb3I6ICdNaWxlc3RvbmUgcGhhc2UgaXMgcmVxdWlyZWQgKGUuZy4sIE9SSUdJTiwgUkVTT0xWRSkuJyB9KTtcbiAgICAgIH1cbiAgICAgIGlmICghcXVvdGUpIHtcbiAgICAgICAgcmV0dXJuIHJlcy5zdGF0dXMoNDAwKS5qc29uKHsgZXJyb3I6ICdNaWxlc3RvbmUgZ29sZGVuIHF1b3RlIGlzIHJlcXVpcmVkLicgfSk7XG4gICAgICB9XG4gICAgICBpZiAoIXN0b3J5KSB7XG4gICAgICAgIHJldHVybiByZXMuc3RhdHVzKDQwMCkuanNvbih7IGVycm9yOiAnTWlsZXN0b25lIG5hcnJhdGl2ZSBzdG9yeSBpcyByZXF1aXJlZC4nIH0pO1xuICAgICAgfVxuXG4gICAgICBpZiAoIWltYWdlKSB7XG4gICAgICAgIGltYWdlID0gJy9pbWFnZXMvam91cm5leS9jYXJkLTAxLmpwZyc7XG4gICAgICB9XG5cbiAgICAgIC8vIEF1dG8tYXNzaWduIGRpc3BsYXkgb3JkZXJcbiAgICAgIGNvbnN0IG1heE9yZGVyUm93ID0gZGIucHJlcGFyZSgnU0VMRUNUIE1BWChkaXNwbGF5X29yZGVyKSBhcyBtYXhPcmRlciBGUk9NIGpvdXJuZXlfY2FyZHMnKS5nZXQoKTtcbiAgICAgIGNvbnN0IG5leHRPcmRlciA9IChtYXhPcmRlclJvdz8ubWF4T3JkZXIgfHwgMCkgKyAxO1xuICAgICAgY29uc3QgZGlzcGxheU9yZGVyID0gYi5kaXNwbGF5X29yZGVyICE9PSB1bmRlZmluZWQgPyBOdW1iZXIoYi5kaXNwbGF5X29yZGVyKSA6IG5leHRPcmRlcjtcblxuICAgICAgLy8gQXV0by1hc3NpZ24gY2FyZCBudW1iZXIgaWYgZW1wdHlcbiAgICAgIGlmICghY2FyZE51bWJlcikge1xuICAgICAgICBjYXJkTnVtYmVyID0gZGlzcGxheU9yZGVyIDwgMTAgPyBgMCR7ZGlzcGxheU9yZGVyfWAgOiBgJHtkaXNwbGF5T3JkZXJ9YDtcbiAgICAgIH1cblxuICAgICAgLy8gR2VuZXJhdGUgdW5pcXVlIElEXG4gICAgICBjb25zdCBjYXJkSWQgPSBiLmlkICYmIGIuaWQudHJpbSgpXG4gICAgICAgID8gYi5pZC50cmltKCkudG9Mb3dlckNhc2UoKS5yZXBsYWNlKC9bXmEtejAtOV8tXS9nLCAnLScpXG4gICAgICAgIDogYGNhcmQtJHtEYXRlLm5vdygpLnRvU3RyaW5nKDM2KX0tJHtNYXRoLnJhbmRvbSgpLnRvU3RyaW5nKDM2KS5zdWJzdHJpbmcoMiwgNil9YDtcblxuICAgICAgY29uc3QgaXNQdWJsaXNoZWQgPSBiLmlzX3B1Ymxpc2hlZCAhPT0gdW5kZWZpbmVkID8gKGIuaXNfcHVibGlzaGVkID8gMSA6IDApIDogMTtcbiAgICAgIGNvbnN0IG5vdyA9IG5ldyBEYXRlKCkudG9JU09TdHJpbmcoKTtcblxuICAgICAgZGIucHJlcGFyZShgXG4gICAgICAgIElOU0VSVCBJTlRPIGpvdXJuZXlfY2FyZHMgKFxuICAgICAgICAgIGlkLCBudW1iZXIsIHBoYXNlLCB0aXRsZSwgcXVvdGUsIHN0b3J5LCBpbWFnZSxcbiAgICAgICAgICBkaXNwbGF5X29yZGVyLCBpc19wdWJsaXNoZWQsIGNyZWF0ZWRfYXQsIHVwZGF0ZWRfYXRcbiAgICAgICAgKSBWQUxVRVMgKFxuICAgICAgICAgID8sID8sID8sID8sID8sID8sID8sXG4gICAgICAgICAgPywgPywgPywgP1xuICAgICAgICApXG4gICAgICBgKS5ydW4oXG4gICAgICAgIGNhcmRJZCxcbiAgICAgICAgY2FyZE51bWJlcixcbiAgICAgICAgcGhhc2UsXG4gICAgICAgIHRpdGxlLFxuICAgICAgICBxdW90ZSxcbiAgICAgICAgc3RvcnksXG4gICAgICAgIGltYWdlLFxuICAgICAgICBkaXNwbGF5T3JkZXIsXG4gICAgICAgIGlzUHVibGlzaGVkLFxuICAgICAgICBub3csXG4gICAgICAgIG5vd1xuICAgICAgKTtcblxuICAgICAgY29uc3QgY3JlYXRlZFJvdyA9IGRiLnByZXBhcmUoJ1NFTEVDVCAqIEZST00gam91cm5leV9jYXJkcyBXSEVSRSBpZCA9ID8nKS5nZXQoY2FyZElkKTtcbiAgICAgIGJyb2FkY2FzdEpvdXJuZXlDYXJkc1VwZGF0ZWQ/LigpO1xuXG4gICAgICByZXR1cm4gcmVzLnN0YXR1cygyMDEpLmpzb24oe1xuICAgICAgICBvazogdHJ1ZSxcbiAgICAgICAgY2FyZDogbWFwUm93VG9Kb3VybmV5Q2FyZChjcmVhdGVkUm93KSxcbiAgICAgICAgbWVzc2FnZTogJ0NvYWNoIGpvdXJuZXkgbWlsZXN0b25lIGNhcmQgY3JlYXRlZCBzdWNjZXNzZnVsbHkuJyxcbiAgICAgIH0pO1xuICAgIH0gY2F0Y2ggKGVycikge1xuICAgICAgY29uc29sZS5lcnJvcignW1BPU1QgL2FwaS9hZG1pbi9qb3VybmV5LWNhcmRzIGVycm9yXTonLCBlcnIpO1xuICAgICAgcmV0dXJuIHJlcy5zdGF0dXMoNTAwKS5qc29uKHsgZXJyb3I6ICdGYWlsZWQgdG8gY3JlYXRlIGpvdXJuZXkgbWlsZXN0b25lIGNhcmQuJyB9KTtcbiAgICB9XG4gIH0pO1xuXG4gIC8vIFBVVCAvYXBpL2FkbWluL2pvdXJuZXktY2FyZHMvOmlkIC0gVXBkYXRlIGV4aXN0aW5nIG1pbGVzdG9uZSBjYXJkXG4gIGFwcC5wdXQoJy9hcGkvYWRtaW4vam91cm5leS1jYXJkcy86aWQnLCByZXF1aXJlQWRtaW5BdXRoLCAocmVxLCByZXMpID0+IHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgY2FyZElkID0gcmVxLnBhcmFtcy5pZDtcbiAgICAgIGNvbnN0IGV4aXN0aW5nID0gZGIucHJlcGFyZSgnU0VMRUNUICogRlJPTSBqb3VybmV5X2NhcmRzIFdIRVJFIGlkID0gPycpLmdldChjYXJkSWQpO1xuXG4gICAgICBpZiAoIWV4aXN0aW5nKSB7XG4gICAgICAgIHJldHVybiByZXMuc3RhdHVzKDQwNCkuanNvbih7IGVycm9yOiAnTWlsZXN0b25lIGNhcmQgbm90IGZvdW5kLicgfSk7XG4gICAgICB9XG5cbiAgICAgIGNvbnN0IGIgPSByZXEuYm9keSB8fCB7fTtcbiAgICAgIGNvbnN0IHRpdGxlID0gYi50aXRsZSAhPT0gdW5kZWZpbmVkID8gU3RyaW5nKGIudGl0bGUpLnRyaW0oKSA6IGV4aXN0aW5nLnRpdGxlO1xuICAgICAgY29uc3QgcGhhc2UgPSBiLnBoYXNlICE9PSB1bmRlZmluZWQgPyBTdHJpbmcoYi5waGFzZSkudHJpbSgpLnRvVXBwZXJDYXNlKCkgOiBleGlzdGluZy5waGFzZTtcbiAgICAgIGNvbnN0IHF1b3RlID0gYi5xdW90ZSAhPT0gdW5kZWZpbmVkID8gU3RyaW5nKGIucXVvdGUpLnRyaW0oKSA6IGV4aXN0aW5nLnF1b3RlO1xuICAgICAgY29uc3Qgc3RvcnkgPSBiLnN0b3J5ICE9PSB1bmRlZmluZWQgPyBTdHJpbmcoYi5zdG9yeSkudHJpbSgpIDogZXhpc3Rpbmcuc3Rvcnk7XG4gICAgICBjb25zdCBpbWFnZSA9IGIuaW1hZ2UgIT09IHVuZGVmaW5lZCA/IFN0cmluZyhiLmltYWdlKS50cmltKCkgOiBleGlzdGluZy5pbWFnZTtcbiAgICAgIGNvbnN0IGNhcmROdW1iZXIgPSBiLm51bWJlciAhPT0gdW5kZWZpbmVkIHx8IGIuY2FyZF9udW1iZXIgIT09IHVuZGVmaW5lZFxuICAgICAgICA/IFN0cmluZyhiLm51bWJlciB8fCBiLmNhcmRfbnVtYmVyKS50cmltKClcbiAgICAgICAgOiAoZXhpc3RpbmcubnVtYmVyIHx8IGV4aXN0aW5nLmNhcmRfbnVtYmVyIHx8ICcwMScpO1xuICAgICAgY29uc3QgZGlzcGxheU9yZGVyID0gYi5kaXNwbGF5X29yZGVyICE9PSB1bmRlZmluZWQgPyBOdW1iZXIoYi5kaXNwbGF5X29yZGVyKSA6IGV4aXN0aW5nLmRpc3BsYXlfb3JkZXI7XG4gICAgICBjb25zdCBpc1B1Ymxpc2hlZCA9IGIuaXNfcHVibGlzaGVkICE9PSB1bmRlZmluZWQgPyAoYi5pc19wdWJsaXNoZWQgPyAxIDogMCkgOiBleGlzdGluZy5pc19wdWJsaXNoZWQ7XG4gICAgICBjb25zdCBub3cgPSBuZXcgRGF0ZSgpLnRvSVNPU3RyaW5nKCk7XG5cbiAgICAgIGlmICghdGl0bGUgfHwgIXBoYXNlIHx8ICFxdW90ZSB8fCAhc3RvcnkpIHtcbiAgICAgICAgcmV0dXJuIHJlcy5zdGF0dXMoNDAwKS5qc29uKHsgZXJyb3I6ICdUaXRsZSwgcGhhc2UsIHF1b3RlLCBhbmQgc3RvcnkgY2Fubm90IGJlIGJsYW5rLicgfSk7XG4gICAgICB9XG5cbiAgICAgIGRiLnByZXBhcmUoYFxuICAgICAgICBVUERBVEUgam91cm5leV9jYXJkcyBTRVRcbiAgICAgICAgICBudW1iZXIgPSA/LFxuICAgICAgICAgIHBoYXNlID0gPyxcbiAgICAgICAgICB0aXRsZSA9ID8sXG4gICAgICAgICAgcXVvdGUgPSA/LFxuICAgICAgICAgIHN0b3J5ID0gPyxcbiAgICAgICAgICBpbWFnZSA9ID8sXG4gICAgICAgICAgZGlzcGxheV9vcmRlciA9ID8sXG4gICAgICAgICAgaXNfcHVibGlzaGVkID0gPyxcbiAgICAgICAgICB1cGRhdGVkX2F0ID0gP1xuICAgICAgICBXSEVSRSBpZCA9ID9cbiAgICAgIGApLnJ1bihcbiAgICAgICAgY2FyZE51bWJlcixcbiAgICAgICAgcGhhc2UsXG4gICAgICAgIHRpdGxlLFxuICAgICAgICBxdW90ZSxcbiAgICAgICAgc3RvcnksXG4gICAgICAgIGltYWdlLFxuICAgICAgICBkaXNwbGF5T3JkZXIsXG4gICAgICAgIGlzUHVibGlzaGVkLFxuICAgICAgICBub3csXG4gICAgICAgIGNhcmRJZFxuICAgICAgKTtcblxuICAgICAgY29uc3QgdXBkYXRlZFJvdyA9IGRiLnByZXBhcmUoJ1NFTEVDVCAqIEZST00gam91cm5leV9jYXJkcyBXSEVSRSBpZCA9ID8nKS5nZXQoY2FyZElkKTtcbiAgICAgIGJyb2FkY2FzdEpvdXJuZXlDYXJkc1VwZGF0ZWQ/LigpO1xuXG4gICAgICByZXR1cm4gcmVzLmpzb24oe1xuICAgICAgICBvazogdHJ1ZSxcbiAgICAgICAgY2FyZDogbWFwUm93VG9Kb3VybmV5Q2FyZCh1cGRhdGVkUm93KSxcbiAgICAgICAgbWVzc2FnZTogJ0NvYWNoIGpvdXJuZXkgbWlsZXN0b25lIGNhcmQgdXBkYXRlZCBzdWNjZXNzZnVsbHkuJyxcbiAgICAgIH0pO1xuICAgIH0gY2F0Y2ggKGVycikge1xuICAgICAgY29uc29sZS5lcnJvcignW1BVVCAvYXBpL2FkbWluL2pvdXJuZXktY2FyZHMvOmlkIGVycm9yXTonLCBlcnIpO1xuICAgICAgcmV0dXJuIHJlcy5zdGF0dXMoNTAwKS5qc29uKHsgZXJyb3I6ICdGYWlsZWQgdG8gdXBkYXRlIGpvdXJuZXkgbWlsZXN0b25lIGNhcmQuJyB9KTtcbiAgICB9XG4gIH0pO1xuXG4gIC8vIFBBVENIIC9hcGkvYWRtaW4vam91cm5leS1jYXJkcy86aWQvcHVibGlzaCAtIFRvZ2dsZSBwdWJsaXNoZWQgc3RhdHVzXG4gIGFwcC5wYXRjaCgnL2FwaS9hZG1pbi9qb3VybmV5LWNhcmRzLzppZC9wdWJsaXNoJywgcmVxdWlyZUFkbWluQXV0aCwgKHJlcSwgcmVzKSA9PiB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGNhcmRJZCA9IHJlcS5wYXJhbXMuaWQ7XG4gICAgICBjb25zdCBleGlzdGluZyA9IGRiLnByZXBhcmUoJ1NFTEVDVCAqIEZST00gam91cm5leV9jYXJkcyBXSEVSRSBpZCA9ID8nKS5nZXQoY2FyZElkKTtcblxuICAgICAgaWYgKCFleGlzdGluZykge1xuICAgICAgICByZXR1cm4gcmVzLnN0YXR1cyg0MDQpLmpzb24oeyBlcnJvcjogJ01pbGVzdG9uZSBjYXJkIG5vdCBmb3VuZC4nIH0pO1xuICAgICAgfVxuXG4gICAgICBjb25zdCBuZXh0U3RhdHVzID0gcmVxLmJvZHk/LmlzX3B1Ymxpc2hlZCAhPT0gdW5kZWZpbmVkXG4gICAgICAgID8gKHJlcS5ib2R5LmlzX3B1Ymxpc2hlZCA/IDEgOiAwKVxuICAgICAgICA6IChleGlzdGluZy5pc19wdWJsaXNoZWQgPyAwIDogMSk7XG5cbiAgICAgIGNvbnN0IG5vdyA9IG5ldyBEYXRlKCkudG9JU09TdHJpbmcoKTtcblxuICAgICAgZGIucHJlcGFyZSgnVVBEQVRFIGpvdXJuZXlfY2FyZHMgU0VUIGlzX3B1Ymxpc2hlZCA9ID8sIHVwZGF0ZWRfYXQgPSA/IFdIRVJFIGlkID0gPycpXG4gICAgICAgIC5ydW4obmV4dFN0YXR1cywgbm93LCBjYXJkSWQpO1xuXG4gICAgICBicm9hZGNhc3RKb3VybmV5Q2FyZHNVcGRhdGVkPy4oKTtcblxuICAgICAgcmV0dXJuIHJlcy5qc29uKHtcbiAgICAgICAgb2s6IHRydWUsXG4gICAgICAgIGlzUHVibGlzaGVkOiBCb29sZWFuKG5leHRTdGF0dXMpLFxuICAgICAgICBtZXNzYWdlOiBgTWlsZXN0b25lIGNhcmQgJHtuZXh0U3RhdHVzID8gJ3B1Ymxpc2hlZCBsaXZlJyA6ICdzYXZlZCB0byBkcmFmdCd9LmAsXG4gICAgICB9KTtcbiAgICB9IGNhdGNoIChlcnIpIHtcbiAgICAgIHJldHVybiByZXMuc3RhdHVzKDUwMCkuanNvbih7IGVycm9yOiAnRmFpbGVkIHRvIHVwZGF0ZSBwdWJsaXNoIHN0YXR1cy4nIH0pO1xuICAgIH1cbiAgfSk7XG5cbiAgLy8gUFVUIC9hcGkvYWRtaW4vam91cm5leS1jYXJkcy1yZW9yZGVyIC0gUmVvcmRlciBkaXNwbGF5IG9yZGVyXG4gIGFwcC5wdXQoJy9hcGkvYWRtaW4vam91cm5leS1jYXJkcy1yZW9yZGVyJywgcmVxdWlyZUFkbWluQXV0aCwgKHJlcSwgcmVzKSA9PiB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHsgY2FyZElkcyB9ID0gcmVxLmJvZHkgfHwge307XG4gICAgICBpZiAoIUFycmF5LmlzQXJyYXkoY2FyZElkcykgfHwgY2FyZElkcy5sZW5ndGggPT09IDApIHtcbiAgICAgICAgcmV0dXJuIHJlcy5zdGF0dXMoNDAwKS5qc29uKHsgZXJyb3I6ICdMaXN0IG9mIGNhcmQgSURzIGlzIHJlcXVpcmVkIGZvciByZW9yZGVyaW5nLicgfSk7XG4gICAgICB9XG5cbiAgICAgIGNvbnN0IHVwZGF0ZVN0bXQgPSBkYi5wcmVwYXJlKCdVUERBVEUgam91cm5leV9jYXJkcyBTRVQgZGlzcGxheV9vcmRlciA9ID8sIHVwZGF0ZWRfYXQgPSA/IFdIRVJFIGlkID0gPycpO1xuICAgICAgY29uc3Qgbm93ID0gbmV3IERhdGUoKS50b0lTT1N0cmluZygpO1xuXG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IGNhcmRJZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgdXBkYXRlU3RtdC5ydW4oaSArIDEsIG5vdywgY2FyZElkc1tpXSk7XG4gICAgICB9XG5cbiAgICAgIGJyb2FkY2FzdEpvdXJuZXlDYXJkc1VwZGF0ZWQ/LigpO1xuXG4gICAgICByZXR1cm4gcmVzLmpzb24oeyBvazogdHJ1ZSwgbWVzc2FnZTogJ01pbGVzdG9uZSBjYXJkIG9yZGVyIHVwZGF0ZWQgc3VjY2Vzc2Z1bGx5LicgfSk7XG4gICAgfSBjYXRjaCAoZXJyKSB7XG4gICAgICByZXR1cm4gcmVzLnN0YXR1cyg1MDApLmpzb24oeyBlcnJvcjogJ0ZhaWxlZCB0byByZW9yZGVyIG1pbGVzdG9uZSBjYXJkcy4nIH0pO1xuICAgIH1cbiAgfSk7XG5cbiAgLy8gREVMRVRFIC9hcGkvYWRtaW4vam91cm5leS1jYXJkcy86aWQgLSBEZWxldGUgY2FyZFxuICBhcHAuZGVsZXRlKCcvYXBpL2FkbWluL2pvdXJuZXktY2FyZHMvOmlkJywgcmVxdWlyZUFkbWluQXV0aCwgKHJlcSwgcmVzKSA9PiB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGNhcmRJZCA9IHJlcS5wYXJhbXMuaWQ7XG4gICAgICBjb25zdCBleGlzdGluZyA9IGRiLnByZXBhcmUoJ1NFTEVDVCAqIEZST00gam91cm5leV9jYXJkcyBXSEVSRSBpZCA9ID8nKS5nZXQoY2FyZElkKTtcblxuICAgICAgaWYgKCFleGlzdGluZykge1xuICAgICAgICByZXR1cm4gcmVzLnN0YXR1cyg0MDQpLmpzb24oeyBlcnJvcjogJ01pbGVzdG9uZSBjYXJkIG5vdCBmb3VuZC4nIH0pO1xuICAgICAgfVxuXG4gICAgICBkYi5wcmVwYXJlKCdERUxFVEUgRlJPTSBqb3VybmV5X2NhcmRzIFdIRVJFIGlkID0gPycpLnJ1bihjYXJkSWQpO1xuICAgICAgYnJvYWRjYXN0Sm91cm5leUNhcmRzVXBkYXRlZD8uKCk7XG5cbiAgICAgIHJldHVybiByZXMuanNvbih7IG9rOiB0cnVlLCBtZXNzYWdlOiAnTWlsZXN0b25lIGNhcmQgZGVsZXRlZCBzdWNjZXNzZnVsbHkuJyB9KTtcbiAgICB9IGNhdGNoIChlcnIpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ1tERUxFVEUgL2FwaS9hZG1pbi9qb3VybmV5LWNhcmRzLzppZCBlcnJvcl06JywgZXJyKTtcbiAgICAgIHJldHVybiByZXMuc3RhdHVzKDUwMCkuanNvbih7IGVycm9yOiAnRmFpbGVkIHRvIGRlbGV0ZSBtaWxlc3RvbmUgY2FyZC4nIH0pO1xuICAgIH1cbiAgfSk7XG59XG4iXSwKICAibWFwcGluZ3MiOiAiO0FBQXFULFNBQVMsb0JBQW9CO0FBQ2xWLE9BQU8sV0FBVztBQUNsQixPQUFPQSxTQUFRO0FBQ2YsT0FBT0MsV0FBVTs7O0FDSGlULE9BQU8sYUFBYTtBQUN0VixPQUFPLGtCQUFrQjtBQUN6QixPQUFPLFNBQVM7QUFDaEIsT0FBTyxZQUFZO0FBQ25CLE9BQU8sWUFBWTtBQUNuQixPQUFPLFVBQVU7QUFDakIsT0FBTyxRQUFRO0FBQ2YsU0FBUyxvQkFBb0I7OztBQ0p0QixJQUFNLG1CQUFtQjtBQUFBLEVBQzlCO0FBQUEsSUFDRSxJQUFJO0FBQUEsSUFDSixNQUFNO0FBQUEsSUFDTixTQUFTO0FBQUEsSUFDVCxPQUFPO0FBQUEsSUFDUCxhQUFhO0FBQUEsSUFDYixzQkFBc0I7QUFBQSxJQUN0QixZQUFZO0FBQUEsSUFDWixlQUFlO0FBQUEsSUFDZixnQkFBZ0I7QUFBQSxJQUNoQixjQUFjO0FBQUEsSUFDZCxVQUFVLEtBQUssVUFBVTtBQUFBLE1BQ3ZCO0FBQUEsTUFDQTtBQUFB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LElBQUk7QUFBQSxJQUNKLGFBQWE7QUFBQSxJQUNiLE9BQU87QUFBQSxJQUNQLE9BQU87QUFBQSxJQUNQLE9BQU87QUFBQSxJQUNQLE9BQ0U7QUFBQSxJQUNGLE9BQU87QUFBQSxJQUNQLGVBQWU7QUFBQSxJQUNmLGNBQWM7QUFBQSxFQUNoQjtBQUFBLEVBQ0E7QUFBQSxJQUNFLElBQUk7QUFBQSxJQUNKLGFBQWE7QUFBQSxJQUNiLE9BQU87QUFBQSxJQUNQLE9BQU87QUFBQSxJQUNQLE9BQU87QUFBQSxJQUNQLE9BQ0U7QUFBQSxJQUNGLE9BQU87QUFBQSxJQUNQLGVBQWU7QUFBQSxJQUNmLGNBQWM7QUFBQSxFQUNoQjtBQUFBLEVBQ0E7QUFBQSxJQUNFLElBQUk7QUFBQSxJQUNKLGFBQWE7QUFBQSxJQUNiLE9BQU87QUFBQSxJQUNQLE9BQU87QUFBQSxJQUNQLE9BQU87QUFBQSxJQUNQLE9BQ0U7QUFBQSxJQUNGLE9BQU87QUFBQSxJQUNQLGVBQWU7QUFBQSxJQUNmLGNBQWM7QUFBQSxFQUNoQjtBQUFBLEVBQ0E7QUFBQSxJQUNFLElBQUk7QUFBQSxJQUNKLGFBQWE7QUFBQSxJQUNiLE9BQU87QUFBQSxJQUNQLE9BQU87QUFBQSxJQUNQLE9BQU87QUFBQSxJQUNQLE9BQ0U7QUFBQSxJQUNGLE9BQU87QUFBQSxJQUNQLGVBQWU7QUFBQSxJQUNmLGNBQWM7QUFBQSxFQUNoQjtBQUFBLEVBQ0E7QUFBQSxJQUNFLElBQUk7QUFBQSxJQUNKLGFBQWE7QUFBQSxJQUNiLE9BQU87QUFBQSxJQUNQLE9BQU87QUFBQSxJQUNQLE9BQU87QUFBQSxJQUNQLE9BQ0U7QUFBQSxJQUNGLE9BQU87QUFBQSxJQUNQLGVBQWU7QUFBQSxJQUNmLGNBQWM7QUFBQSxFQUNoQjtBQUFBLEVBQ0E7QUFBQSxJQUNFLElBQUk7QUFBQSxJQUNKLGFBQWE7QUFBQSxJQUNiLE9BQU87QUFBQSxJQUNQLE9BQU87QUFBQSxJQUNQLE9BQU87QUFBQSxJQUNQLE9BQ0U7QUFBQSxJQUNGLE9BQU87QUFBQSxJQUNQLGVBQWU7QUFBQSxJQUNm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RztBQUNuRCxzQkFBTSxRQUFRLFNBQVMsTUFBTSxDQUFDLEdBQUcsRUFBRTtBQUNuQyxzQkFBTSxNQUFNLE1BQU0sQ0FBQyxJQUFJLFNBQVMsTUFBTSxDQUFDLEdBQUcsRUFBRSxJQUFJLFdBQVc7QUFFM0Qsb0JBQUksU0FBUyxZQUFZLE9BQU8sWUFBWSxRQUFRLEtBQUs7QUFDdkQsc0JBQUksVUFBVSxLQUFLO0FBQUEsb0JBQ2pCLGlCQUFpQixXQUFXLFFBQVE7QUFBQSxrQkFDdEMsQ0FBQztBQUNELHlCQUFPLElBQUksSUFBSTtBQUFBLGdCQUNqQjtBQUVBLHNCQUFNLFlBQVksTUFBTSxRQUFRO0FBQ2hDLHNCQUFNLE9BQU9BLElBQUcsaUJBQWlCLFVBQVUsRUFBRSxPQUFPLElBQUksQ0FBQztBQUN6RCxvQkFBSSxVQUFVLEtBQUs7QUFBQSxrQkFDakIsaUJBQWlCLFNBQVMsS0FBSyxJQUFJLEdBQUcsSUFBSSxRQUFRO0FBQUEsa0JBQ2xELGlCQUFpQjtBQUFBLGtCQUNqQixrQkFBa0I7QUFBQSxrQkFDbEIsZ0JBQWdCO0FBQUEsZ0JBQ2xCLENBQUM7QUFDRCxxQkFBSyxLQUFLLEdBQUc7QUFDYjtBQUFBLGNBQ0YsT0FBTztBQUNMLG9CQUFJLFVBQVUsS0FBSztBQUFBLGtCQUNqQixrQkFBa0I7QUFBQSxrQkFDbEIsZ0JBQWdCO0FBQUEsa0JBQ2hCLGlCQUFpQjtBQUFBLGdCQUNuQixDQUFDO0FBQ0QsZ0JBQUFBLElBQUcsaUJBQWlCLFFBQVEsRUFBRSxLQUFLLEdBQUc7QUFDdEM7QUFBQSxjQUNGO0FBQUEsWUFDRjtBQUFBLFVBQ0Y7QUFDQSxlQUFLO0FBQUEsUUFDUCxDQUFDO0FBQUEsTUFDSDtBQUFBLElBQ0Y7QUFBQSxFQUNGO0FBQUEsRUFDQSxRQUFRO0FBQUEsSUFDTixNQUFNO0FBQUEsSUFDTixNQUFNO0FBQUEsSUFDTixPQUFPO0FBQUEsTUFDTCxTQUFTLENBQUMsZUFBZSx1QkFBdUIsc0JBQXNCLFVBQVU7QUFBQSxJQUNsRjtBQUFBLEVBQ0Y7QUFDRixDQUFDOyIsCiAgIm5hbWVzIjogWyJmcyIsICJwYXRoIiwgImRiIiwgImRiIiwgImFwcCIsICJkYiIsICJyZXF1aXJlQWRtaW5BdXRoIiwgImJyb2FkY2FzdFByb2dyYW1zVXBkYXRlZCIsICJ3YVVybCIsICJhcHAiLCAiZGIiLCAicmVxdWlyZUFkbWluQXV0aCIsICJicm9hZGNhc3RKb3VybmV5Q2FyZHNVcGRhdGVkIiwgInBhdGgiLCAiZnMiXQp9Cg==
