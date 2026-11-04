import { BASELINE_RATES, SUPPORTED_CURRENCIES } from './init-db.js';
export { SUPPORTED_CURRENCIES };

export const CURRENCY_SYMBOLS = {
  AUD: 'A$',
  INR: '₹',
  USD: '$',
  GBP: '£',
  EUR: '€',
  CAD: 'C$',
  SGD: 'S$',
};

export const CURRENCY_LABELS = {
  AUD: 'Australian Dollar (A$)',
  INR: 'Indian Rupee (₹)',
  USD: 'US Dollar ($)',
  GBP: 'British Pound (£)',
  EUR: 'Euro (€)',
  CAD: 'Canadian Dollar (C$)',
  SGD: 'Singapore Dollar (S$)',
};

/**
 * Fetches latest exchange rates from open exchange rate provider.
 * Falls back gracefully to baseline rates if offline or network error.
 */
export async function fetchLiveRates(base = 'AUD') {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 4000);

    const res = await fetch(`https://open.er-api.com/v6/latest/${base}`, {
      signal: controller.signal,
    });
    clearTimeout(timeoutId);

    if (res.ok) {
      const data = await res.json();
      if (data && data.rates) {
        const filtered = {};
        for (const curr of SUPPORTED_CURRENCIES) {
          filtered[curr] = data.rates[curr] || BASELINE_RATES[curr] || 1.0;
        }
        return {
          rates: filtered,
          source: 'live-api',
          timestamp: new Date().toISOString(),
        };
      }
    }
  } catch (err) {
    // Graceful fallback to baseline
  }

  return {
    rates: { ...BASELINE_RATES },
    source: 'baseline-fallback',
    timestamp: new Date().toISOString(),
  };
}

/**
 * Retrieves exchange rates from database cache, checking refresh interval.
 */
export async function getExchangeRates(db, forceRefresh = false) {
  const row = db.prepare('SELECT * FROM currency_settings WHERE id = 1').get();
  if (!row) {
    return {
      rates: BASELINE_RATES,
      defaultCurrency: 'AUD',
      supportedCurrencies: SUPPORTED_CURRENCIES,
      supportedCheckoutCurrencies: SUPPORTED_CURRENCIES,
      markupPercent: 0,
      lastUpdated: new Date().toISOString(),
      providerStatus: 'baseline',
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
  const isStale = Date.now() - lastUpdate.getTime() > intervalHours * 60 * 60 * 1000;

  if (forceRefresh || isStale) {
    const live = await fetchLiveRates(row.default_currency || 'AUD');
    if (live && live.rates) {
      cachedRates = live.rates;
      const now = new Date().toISOString();
      db.prepare(`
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
    defaultCurrency: row.default_currency || 'AUD',
    supportedCurrencies: supported,
    supportedCheckoutCurrencies: supportedCheckout,
    markupPercent: Number(row.markup_percent) || 0,
    lastUpdated: row.last_rates_update || new Date().toISOString(),
    providerStatus: row.provider_status || 'active',
  };
}

/**
 * Converts a base price to a target currency with optional markup.
 */
export function convertCurrency(amount, fromCurrency, toCurrency, rates, markupPercent = 0) {
  const from = (fromCurrency || 'AUD').toUpperCase();
  const to = (toCurrency || 'AUD').toUpperCase();

  if (from === to) {
    return {
      amount: Number(amount),
      rate: 1.0,
      formatted: formatCurrency(amount, to),
      isEstimate: false,
    };
  }

  const fromRate = rates[from] || 1.0;
  const toRate = rates[to] || 1.0;
  const rawRatio = toRate / fromRate;
  const markupRatio = rawRatio * (1 + (Number(markupPercent) || 0) / 100);
  const converted = Number(amount) * markupRatio;

  let finalAmount = converted;
  if (to === 'INR') {
    // Luxury clean INR rounding to nearest whole integer
    finalAmount = Math.round(converted);
  } else {
    // Two decimal precision or integer if clean
    finalAmount = Math.round(converted * 100) / 100;
  }

  return {
    amount: finalAmount,
    rate: Math.round(markupRatio * 10000) / 10000,
    formatted: formatCurrency(finalAmount, to),
    isEstimate: true,
  };
}

/**
 * Formats a numeric price into a human-friendly currency string with symbol.
 */
export function formatCurrency(amount, currency) {
  const curr = (currency || 'AUD').toUpperCase();
  const num = Number(amount) || 0;

  switch (curr) {
    case 'INR':
      return `₹${num.toLocaleString('en-IN')}`;
    case 'AUD':
      return `A$${num % 1 === 0 ? num : num.toFixed(2)}`;
    case 'USD':
      return `$${num % 1 === 0 ? num : num.toFixed(2)}`;
    case 'GBP':
      return `£${num % 1 === 0 ? num : num.toFixed(2)}`;
    case 'EUR':
      return `€${num % 1 === 0 ? num : num.toFixed(2)}`;
    case 'CAD':
      return `C$${num % 1 === 0 ? num : num.toFixed(2)}`;
    case 'SGD':
      return `S$${num % 1 === 0 ? num : num.toFixed(2)}`;
    default:
      return `${curr} ${num.toFixed(2)}`;
  }
}
