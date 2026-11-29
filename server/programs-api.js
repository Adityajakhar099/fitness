import { getExchangeRates, convertCurrency, formatCurrency, fetchLiveRates, SUPPORTED_CURRENCIES } from './currency-service.js';
import { generateOrderId, dispatchWhatsAppNotification, generateWhatsAppUrl } from './payment-service.js';

export function mapRowToProgram(row, targetCurrency = null, rates = null, markupPercent = 0) {
  let features = [];
  try {
    features = JSON.parse(row.features);
  } catch {
    features = [];
  }

  const baseCurrency = (row.base_currency || 'AUD').toUpperCase();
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

  // Calculate INR estimate
  if (rates && rates.INR) {
    const inrConv = convertCurrency(basePrice, baseCurrency, 'INR', rates, markupPercent);
    inrEstimate = `${inrConv.formatted} approx.`;
  }

  return {
    id: row.id,
    name: row.name,
    eyebrow: row.eyebrow || null,
    badge: row.badge || null,
    description: row.description || '',
    detailedDescription: row.detailed_description || '',
    basePrice,
    baseCurrency,
    displayPrice,
    convertedPrice,
    activeCurrency,
    isEstimate,
    inrEstimate,
    billingPeriod: row.billing_period,
    billingType: row.billing_type || 'one_time',
    features,
    guaranteeAvailable: Boolean(row.guarantee_available),
    guaranteeStatus: row.guarantee_status || (row.guarantee_available ? 'Results Guarantee available as add-on' : 'Results Guarantee not available'),
    cta: row.cta_text || 'Get Started',
    ctaAction: row.cta_action || 'checkout',
    isPopular: Boolean(row.is_popular),
    isBlueprint: Boolean(row.is_blueprint),
    displayOrder: row.display_order || 1,
    isPublished: Boolean(row.is_published),
    isArchived: Boolean(row.is_archived),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function registerProgramRoutes(app, db, requireAdminAuth, broadcastProgramsUpdated) {
  // ============================================================================
  // PUBLIC PROGRAM & CURRENCY APIS
  // ============================================================================

  // GET /api/programs - Public list of published programs
  app.get('/api/programs', async (req, res) => {
    try {
      const { currency } = req.query || {};
      const currencyData = await getExchangeRates(db);
      const targetCurrency = currency ? String(currency).toUpperCase() : currencyData.defaultCurrency;

      const rows = db
        .prepare('SELECT * FROM programs WHERE is_archived = 0 AND is_published = 1 ORDER BY display_order ASC, created_at ASC')
        .all();

      const programs = rows.map((r) =>
        mapRowToProgram(r, targetCurrency, currencyData.rates, currencyData.markupPercent)
      );

      return res.json({
        ok: true,
        programs,
        selectedCurrency: targetCurrency,
        defaultCurrency: currencyData.defaultCurrency,
        supportedCurrencies: currencyData.supportedCurrencies,
        supportedCheckoutCurrencies: currencyData.supportedCheckoutCurrencies,
        ratesLastUpdated: currencyData.lastUpdated,
      });
    } catch (err) {
      console.error('[GET /api/programs error]:', err);
      return res.status(500).json({ error: 'Failed to retrieve coaching programs.' });
    }
  });

  // GET /api/programs/:id - Public single program
  app.get('/api/programs/:id', async (req, res) => {
    try {
      const { currency } = req.query || {};
      const currencyData = await getExchangeRates(db);
      const targetCurrency = currency ? String(currency).toUpperCase() : currencyData.defaultCurrency;

      const row = db
        .prepare('SELECT * FROM programs WHERE id = ? AND is_archived = 0 AND is_published = 1')
        .get(req.params.id);

      if (!row) {
        return res.status(404).json({ error: 'Program not found or not currently published.' });
      }

      const program = mapRowToProgram(row, targetCurrency, currencyData.rates, currencyData.markupPercent);
      return res.json({ ok: true, program });
    } catch (err) {
      return res.status(500).json({ error: 'Failed to retrieve program details.' });
    }
  });

  // GET /api/currency/rates - Public currency exchange rates
  app.get('/api/currency/rates', async (req, res) => {
    try {
      const data = await getExchangeRates(db);
      return res.json({ ok: true, ...data });
    } catch (err) {
      return res.status(500).json({ error: 'Failed to load exchange rates.' });
    }
  });

  // POST /api/payments/create-order - Authoritative order creation
  app.post('/api/payments/create-order', async (req, res) => {
    try {
      const body = req.body || {};
      const programId = body.programId || body.program_id;
      const requestedCurrency = body.requestedCurrency || body.currency;
      const clientName = (body.clientName || body.customerName || body.name || '').trim();
      const clientPhone = (body.clientPhone || body.customerPhone || body.phone || '').trim();
      const clientEmail = (body.clientEmail || body.customerEmail || body.email || 'Not provided').trim();

      if (!programId) {
        return res.status(400).json({ error: 'Program ID is required.' });
      }
      if (!clientName || !clientPhone) {
        return res.status(400).json({ error: 'Client full name and WhatsApp phone number are required.' });
      }

      // 1. Authoritative program verification
      const program = db
        .prepare('SELECT * FROM programs WHERE id = ? AND is_archived = 0 AND is_published = 1')
        .get(programId);

      if (!program) {
        return res.status(404).json({ error: 'Selected program is no longer available or published.' });
      }

      // 2. Authoritative currency & price calculation
      const currencyData = await getExchangeRates(db);
      const targetCurr = (requestedCurrency || currencyData.defaultCurrency).toUpperCase();

      if (!currencyData.supportedCheckoutCurrencies.includes(targetCurr)) {
        return res.status(400).json({
          error: `Currency ${targetCurr} is not supported for online checkout. Please select one of: ${currencyData.supportedCheckoutCurrencies.join(', ')}`,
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
      const now = new Date().toISOString();

      db.prepare(`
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
        orderId: orderId,
        orderRef: orderId,
        programId: program.id,
        programName: program.name,
        amount: conversion.amount,
        currency: targetCurr,
        formattedAmount: conversion.formatted,
        basePrice: program.base_price,
        baseCurrency: program.base_currency,
        billingPeriod: program.billing_period,
        clientName: clientName,
        clientEmail: clientEmail,
        clientPhone: clientPhone,
        gateway: 'Test Mode (Sandbox / Verified Gateway)',
        createdAt: now,
      };

      return res.status(201).json({
        ok: true,
        orderId: orderId,
        orderRef: orderId,
        order: orderPayload,
        ...orderPayload,
      });
    } catch (err) {
      console.error('[Create Order Error]:', err);
      return res.status(500).json({ error: 'Failed to create payment order.' });
    }
  });

  // POST /api/payments/verify - Mark an order as paid & trigger WhatsApp notification.
  // No payment gateway is integrated (orders are 'Test Mode'), so nothing here can prove a
  // customer actually paid. Only a logged-in admin may confirm payment after receiving it.
  app.post('/api/payments/verify', requireAdminAuth, async (req, res) => {
    try {
      const body = req.body || {};
      const orderId = body.orderId || body.order_id;
      const paymentId = body.transactionRef || body.paymentId || body.payment_id;

      if (!orderId) {
        return res.status(400).json({ error: 'Order reference ID is required.' });
      }

      const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(orderId);
      if (!order) {
        return res.status(404).json({ error: 'Order not found.' });
      }

      if (order.payment_status === 'paid') {
        const waUrl = generateWhatsAppUrl(order);
        return res.json({
          ok: true,
          message: 'Order already verified as paid.',
          order,
          whatsappUrl: waUrl,
        });
      }

      const now = new Date().toISOString();
      const verifiedPaymentId = paymentId || `PAY-${Date.now().toString(36).toUpperCase()}`;

      db.prepare(`
        UPDATE orders SET
          payment_status = 'paid',
          gateway_payment_id = ?,
          paid_at = ?
        WHERE id = ?
      `).run(verifiedPaymentId, now, orderId);

      const updatedOrder = db.prepare('SELECT * FROM orders WHERE id = ?').get(orderId);

      // Trigger verified WhatsApp notification
      let notifyResult = { success: false };
      try {
        notifyResult = await dispatchWhatsAppNotification(updatedOrder);
        db.prepare('UPDATE orders SET whatsapp_notified = 1, whatsapp_notification_log = ? WHERE id = ?').run(
          JSON.stringify(notifyResult),
          orderId
        );
      } catch (notifyErr) {
        console.error('[WhatsApp Notification Error]:', notifyErr.message);
      }

      const waUrl = generateWhatsAppUrl(updatedOrder);

      return res.json({
        ok: true,
        message: 'Payment successfully verified and order recorded!',
        order: updatedOrder,
        whatsappUrl: waUrl,
        whatsappNotified: notifyResult.success,
      });
    } catch (err) {
      console.error('[Verify Payment Error]:', err);
      return res.status(500).json({ error: 'Payment verification failed.' });
    }
  });

  // ============================================================================
  // ADMIN PROGRAM MANAGEMENT ENDPOINTS (PROTECTED)
  // ============================================================================

  // GET /api/admin/programs - All programs including drafts & archived status
  app.get('/api/admin/programs', requireAdminAuth, async (req, res) => {
    try {
      const rows = db
        .prepare('SELECT * FROM programs WHERE is_archived = 0 ORDER BY display_order ASC, created_at ASC')
        .all();

      const currencyData = await getExchangeRates(db);
      const programs = rows.map((r) => mapRowToProgram(r, null, currencyData.rates));

      // Calculate brief stats
      const totalCount = rows.length;
      const publishedCount = rows.filter((r) => r.is_published === 1).length;
      const draftCount = rows.filter((r) => r.is_published === 0).length;

      return res.json({
        ok: true,
        programs,
        stats: {
          totalCount,
          publishedCount,
          draftCount,
        },
      });
    } catch (err) {
      console.error('[Admin GET /api/admin/programs error]:', err);
      return res.status(500).json({ error: 'Failed to load administrator programs.' });
    }
  });

  // GET /api/admin/programs/:id - Single program for editing
  app.get('/api/admin/programs/:id', requireAdminAuth, (req, res) => {
    const row = db.prepare('SELECT * FROM programs WHERE id = ?').get(req.params.id);
    if (!row) {
      return res.status(404).json({ error: 'Program not found.' });
    }
    return res.json({ ok: true, program: mapRowToProgram(row) });
  });

  // POST /api/admin/programs - Create new program
  app.post('/api/admin/programs', requireAdminAuth, (req, res) => {
    try {
      const body = req.body || {};
      const name = (body.name || '').trim();

      if (!name) {
        return res.status(400).json({ error: 'Program name is required.' });
      }

      const basePrice = Number(body.base_price ?? body.basePrice);
      if (isNaN(basePrice) || basePrice < 0) {
        return res.status(400).json({ error: 'A valid non-negative base price is required.' });
      }

      const billingPeriod = (body.billing_period || body.billingPeriod || 'Per month').trim();
      const baseCurrency = (body.base_currency || body.baseCurrency || 'AUD').trim().toUpperCase();

      // Generate clean unique ID
      let id = (body.id || name)
        .toLowerCase()
        .replace(/[^a-z0-9]/g, '-')
        .replace(/^-+|-+$/g, '');
      if (!id) id = `prog-${Date.now().toString(36)}`;

      let finalId = id;
      let count = 1;
      while (db.prepare('SELECT id FROM programs WHERE id = ?').get(finalId)) {
        finalId = `${id}-${count++}`;
      }

      const maxOrderRow = db.prepare('SELECT MAX(display_order) as maxOrder FROM programs WHERE is_archived = 0').get();
      const nextOrder = (maxOrderRow?.maxOrder || 0) + 1;
      const displayOrder = typeof body.display_order === 'number' ? body.display_order : (typeof body.displayOrder === 'number' ? body.displayOrder : nextOrder);

      const eyebrow = (body.eyebrow || '').trim() || null;
      const badge = (body.badge || '').trim() || null;
      const description = (body.description || '').trim();
      const detailedDescription = (body.detailed_description || body.detailedDescription || '').trim();
      const billingType = body.billing_type || body.billingType || 'one_time';

      let features = [];
      if (Array.isArray(body.features)) {
        features = body.features.filter((f) => typeof f === 'string' && f.trim().length > 0).map((f) => f.trim());
      }

      const guaranteeAvailable = body.guarantee_available ?? body.guaranteeAvailable ? 1 : 0;
      const guaranteeStatus = (body.guarantee_status || body.guaranteeStatus || '').trim() || null;
      const ctaText = (body.cta_text || body.cta || body.ctaText || 'Get Started').trim();
      const ctaAction = (body.cta_action || body.ctaAction || 'checkout').trim();
      const isPopular = body.is_popular ?? body.isPopular ? 1 : 0;
      const isBlueprint = body.is_blueprint ?? body.isBlueprint ? 1 : 0;
      const isPublished = body.is_published !== undefined ? (body.is_published ? 1 : 0) : 1;

      const now = new Date().toISOString();

      db.prepare(`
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

      broadcastProgramsUpdated();

      const created = db.prepare('SELECT * FROM programs WHERE id = ?').get(finalId);
      return res.status(201).json({
        ok: true,
        message: 'Program created successfully!',
        program: mapRowToProgram(created),
      });
    } catch (err) {
      console.error('[Create Program Error]:', err);
      return res.status(500).json({ error: 'Failed to create program.' });
    }
  });

  // PUT /api/admin/programs/:id - Update existing program
  app.put('/api/admin/programs/:id', requireAdminAuth, (req, res) => {
    try {
      const existing = db.prepare('SELECT * FROM programs WHERE id = ?').get(req.params.id);
      if (!existing) {
        return res.status(404).json({ error: 'Program record not found.' });
      }

      const body = req.body || {};
      const name = (body.name !== undefined ? body.name : existing.name).trim();
      if (!name) {
        return res.status(400).json({ error: 'Program name cannot be empty.' });
      }

      const basePrice = body.base_price !== undefined ? Number(body.base_price) : (body.basePrice !== undefined ? Number(body.basePrice) : existing.base_price);
      if (isNaN(basePrice) || basePrice < 0) {
        return res.status(400).json({ error: 'A valid non-negative base price is required.' });
      }

      const eyebrow = body.eyebrow !== undefined ? (body.eyebrow ? String(body.eyebrow).trim() : null) : existing.eyebrow;
      const badge = body.badge !== undefined ? (body.badge ? String(body.badge).trim() : null) : existing.badge;
      const description = body.description !== undefined ? String(body.description).trim() : existing.description;
      const detailedDescription = body.detailed_description !== undefined ? String(body.detailed_description).trim() : (body.detailedDescription !== undefined ? String(body.detailedDescription).trim() : existing.detailed_description);
      const baseCurrency = (body.base_currency || body.baseCurrency || existing.base_currency).trim().toUpperCase();
      const billingPeriod = (body.billing_period || body.billingPeriod || existing.billing_period).trim();
      const billingType = body.billing_type || body.billingType || existing.billing_type;

      let features = existing.features;
      if (Array.isArray(body.features)) {
        features = JSON.stringify(body.features.filter((f) => typeof f === 'string' && f.trim().length > 0).map((f) => f.trim()));
      }

      const guaranteeAvailable = body.guarantee_available !== undefined ? (body.guarantee_available ? 1 : 0) : (body.guaranteeAvailable !== undefined ? (body.guaranteeAvailable ? 1 : 0) : existing.guarantee_available);
      const guaranteeStatus = body.guarantee_status !== undefined ? (body.guarantee_status ? String(body.guarantee_status).trim() : null) : (body.guaranteeStatus !== undefined ? (body.guaranteeStatus ? String(body.guaranteeStatus).trim() : null) : existing.guarantee_status);
      const ctaText = (body.cta_text || body.cta || body.ctaText || existing.cta_text).trim();
      const ctaAction = (body.cta_action || body.ctaAction || existing.cta_action).trim();
      const isPopular = body.is_popular !== undefined ? (body.is_popular ? 1 : 0) : (body.isPopular !== undefined ? (body.isPopular ? 1 : 0) : existing.is_popular);
      const isBlueprint = body.is_blueprint !== undefined ? (body.is_blueprint ? 1 : 0) : (body.isBlueprint !== undefined ? (body.isBlueprint ? 1 : 0) : existing.is_blueprint);
      const displayOrder = typeof body.display_order === 'number' ? body.display_order : (typeof body.displayOrder === 'number' ? body.displayOrder : existing.display_order);
      const isPublished = body.is_published !== undefined ? (body.is_published ? 1 : 0) : (body.isPublished !== undefined ? (body.isPublished ? 1 : 0) : existing.is_published);

      const now = new Date().toISOString();

      db.prepare(`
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

      broadcastProgramsUpdated();

      const updated = db.prepare('SELECT * FROM programs WHERE id = ?').get(req.params.id);
      return res.json({
        ok: true,
        message: 'Program details updated successfully!',
        program: mapRowToProgram(updated),
      });
    } catch (err) {
      console.error('[Update Program Error]:', err);
      return res.status(500).json({ error: 'Failed to update program details.' });
    }
  });

  // PATCH /api/admin/programs/:id/publish - Toggle published status
  app.patch('/api/admin/programs/:id/publish', requireAdminAuth, (req, res) => {
    const { is_published } = req.body || {};
    const status = is_published ? 1 : 0;
    const now = new Date().toISOString();

    const info = db
      .prepare('UPDATE programs SET is_published = ?, updated_at = ? WHERE id = ?')
      .run(status, now, req.params.id);

    if (info.changes === 0) {
      return res.status(404).json({ error: 'Program record not found.' });
    }

    broadcastProgramsUpdated();

    return res.json({
      ok: true,
      message: `Program ${status ? 'published to live site' : 'moved to draft'} successfully.`,
      isPublished: Boolean(status),
    });
  });

  // PUT /api/admin/programs-reorder - Update display order
  app.put('/api/admin/programs-reorder', requireAdminAuth, (req, res) => {
    const { items } = req.body || {};
    if (!Array.isArray(items)) {
      return res.status(400).json({ error: 'Items array is required for reordering.' });
    }

    const now = new Date().toISOString();
    for (const item of items) {
      if (item.id && typeof item.display_order === 'number') {
        db.prepare('UPDATE programs SET display_order = ?, updated_at = ? WHERE id = ?').run(
          item.display_order,
          now,
          item.id
        );
      }
    }

    broadcastProgramsUpdated();

    return res.json({ ok: true, message: 'Programs display order updated successfully.' });
  });

  // DELETE /api/admin/programs/:id - Safe removal
  app.delete('/api/admin/programs/:id', requireAdminAuth, (req, res) => {
    const programId = req.params.id;
    const existing = db.prepare('SELECT * FROM programs WHERE id = ?').get(programId);

    if (!existing) {
      return res.status(404).json({ error: 'Program not found.' });
    }

    // Check if past orders exist for accounting & auditing safety
    const orderCount = db.prepare('SELECT COUNT(*) as count FROM orders WHERE program_id = ?').get(programId)?.count || 0;

    if (orderCount > 0) {
      // Safe archival preserving historical purchase references
      const now = new Date().toISOString();
      db.prepare('UPDATE programs SET is_archived = 1, is_published = 0, updated_at = ? WHERE id = ?').run(now, programId);
      broadcastProgramsUpdated();
      return res.json({
        ok: true,
        message: `Program '${existing.name}' has been archived and removed from public listings (historical purchase records preserved).`,
        archived: true,
      });
    } else {
      // Hard delete if no orders have ever been placed
      db.prepare('DELETE FROM programs WHERE id = ?').run(programId);
      broadcastProgramsUpdated();
      return res.json({
        ok: true,
        message: `Program '${existing.name}' has been permanently deleted.`,
        deleted: true,
      });
    }
  });

  // ============================================================================
  // ADMIN CURRENCY SETTINGS & ORDERS
  // ============================================================================

  // GET /api/admin/currency-settings
  app.get('/api/admin/currency-settings', requireAdminAuth, async (req, res) => {
    try {
      const data = await getExchangeRates(db);
      return res.json({ ok: true, ...data });
    } catch (err) {
      return res.status(500).json({ error: 'Failed to retrieve currency configuration.' });
    }
  });

  // PUT /api/admin/currency-settings
  app.put('/api/admin/currency-settings', requireAdminAuth, async (req, res) => {
    try {
      const {
        defaultCurrency,
        supportedCurrencies,
        supportedCheckoutCurrencies,
        markupPercent,
        refreshIntervalHours,
      } = req.body || {};

      const now = new Date().toISOString();
      const existing = db.prepare('SELECT * FROM currency_settings WHERE id = 1').get();

      const defCurr = (defaultCurrency || existing?.default_currency || 'AUD').toUpperCase();
      const suppCurr = Array.isArray(supportedCurrencies) ? JSON.stringify(supportedCurrencies) : existing?.supported_currencies;
      const suppCheckout = Array.isArray(supportedCheckoutCurrencies) ? JSON.stringify(supportedCheckoutCurrencies) : existing?.supported_checkout_currencies;
      const markup = typeof markupPercent === 'number' ? markupPercent : (existing?.markup_percent || 0.0);
      const interval = typeof refreshIntervalHours === 'number' ? refreshIntervalHours : (existing?.refresh_interval_hours || 12);

      db.prepare(`
        UPDATE currency_settings SET
          default_currency = ?,
          supported_currencies = ?,
          supported_checkout_currencies = ?,
          markup_percent = ?,
          refresh_interval_hours = ?
        WHERE id = 1
      `).run(defCurr, suppCurr, suppCheckout, markup, interval);

      broadcastProgramsUpdated();

      const updated = await getExchangeRates(db);
      return res.json({
        ok: true,
        message: 'Currency settings saved successfully!',
        ...updated,
      });
    } catch (err) {
      return res.status(500).json({ error: 'Failed to update currency settings.' });
    }
  });

  // POST /api/admin/currency/refresh-rates - Force fetch live rates
  app.post('/api/admin/currency/refresh-rates', requireAdminAuth, async (req, res) => {
    try {
      const updated = await getExchangeRates(db, true);
      broadcastProgramsUpdated();
      return res.json({
        ok: true,
        message: 'Live exchange rates fetched and cached successfully.',
        ...updated,
      });
    } catch (err) {
      return res.status(500).json({ error: 'Failed to refresh exchange rates.' });
    }
  });

  // GET /api/admin/orders - View all customer transactions & metrics
  app.get('/api/admin/orders', requireAdminAuth, (req, res) => {
    try {
      const orders = db.prepare('SELECT * FROM orders ORDER BY created_at DESC LIMIT 100').all();
      const totalPaid = db.prepare("SELECT COUNT(*) as count, SUM(charged_amount) as total FROM orders WHERE payment_status = 'paid'").get();
      const pendingCount = db.prepare("SELECT COUNT(*) as count FROM orders WHERE payment_status = 'pending'").get().count;

      return res.json({
        ok: true,
        orders,
        stats: {
          paidCount: totalPaid.count || 0,
          pendingCount: pendingCount || 0,
          totalRevenue: totalPaid.total || 0,
        },
      });
    } catch (err) {
      return res.status(500).json({ error: 'Failed to retrieve transactions.' });
    }
  });
}
