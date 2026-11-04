export function mapRowToJourneyCard(row) {
  return {
    id: row.id,
    number: row.number || row.card_number || '01',
    phase: row.phase || 'ORIGIN',
    title: row.title || '',
    quote: row.quote || '',
    story: row.story || '',
    image: row.image || '/images/journey/card-01.jpg',
    displayOrder: Number(row.display_order) || 1,
    isPublished: Boolean(row.is_published),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function registerJourneyRoutes(app, db, requireAdminAuth, broadcastJourneyCardsUpdated) {
  // ============================================================================
  // PUBLIC JOURNEY CARDS API
  // ============================================================================

  // GET /api/journey-cards - Public list of published journey milestone cards
  app.get('/api/journey-cards', (req, res) => {
    try {
      const rows = db
        .prepare('SELECT * FROM journey_cards WHERE is_published = 1 ORDER BY display_order ASC, created_at ASC')
        .all();

      const cards = rows.map((r) => mapRowToJourneyCard(r));
      return res.json({ ok: true, cards });
    } catch (err) {
      console.error('[GET /api/journey-cards error]:', err);
      return res.status(500).json({ error: 'Failed to retrieve coach journey cards.' });
    }
  });

  // GET /api/journey-cards/:id - Public single card
  app.get('/api/journey-cards/:id', (req, res) => {
    try {
      const row = db
        .prepare('SELECT * FROM journey_cards WHERE id = ? AND is_published = 1')
        .get(req.params.id);

      if (!row) {
        return res.status(404).json({ error: 'Milestone card not found or not published.' });
      }

      return res.json({ ok: true, card: mapRowToJourneyCard(row) });
    } catch (err) {
      return res.status(500).json({ error: 'Failed to retrieve milestone card.' });
    }
  });

  // ============================================================================
  // ADMIN JOURNEY CARDS MANAGEMENT APIS
  // ============================================================================

  // GET /api/admin/journey-cards - All cards including drafts
  app.get('/api/admin/journey-cards', requireAdminAuth, (req, res) => {
    try {
      const rows = db
        .prepare('SELECT * FROM journey_cards ORDER BY display_order ASC, created_at ASC')
        .all();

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
          draftCount,
        },
      });
    } catch (err) {
      console.error('[Admin GET /api/admin/journey-cards error]:', err);
      return res.status(500).json({ error: 'Failed to fetch journey cards.' });
    }
  });

  // GET /api/admin/journey-cards/:id - Single card for editing
  app.get('/api/admin/journey-cards/:id', requireAdminAuth, (req, res) => {
    try {
      const row = db.prepare('SELECT * FROM journey_cards WHERE id = ?').get(req.params.id);
      if (!row) {
        return res.status(404).json({ error: 'Milestone card not found.' });
      }
      return res.json({ ok: true, card: mapRowToJourneyCard(row) });
    } catch (err) {
      return res.status(500).json({ error: 'Failed to load milestone card.' });
    }
  });

  // POST /api/admin/journey-cards - Create new milestone card
  app.post('/api/admin/journey-cards', requireAdminAuth, (req, res) => {
    try {
      const b = req.body || {};

      const title = (b.title || '').trim();
      const phase = (b.phase || '').trim().toUpperCase();
      const quote = (b.quote || '').trim();
      const story = (b.story || '').trim();
      let image = (b.image || '').trim();
      let cardNumber = (b.number || b.card_number || '').trim();

      if (!title) {
        return res.status(400).json({ error: 'Milestone card title is required.' });
      }
      if (!phase) {
        return res.status(400).json({ error: 'Milestone phase is required (e.g., ORIGIN, RESOLVE).' });
      }
      if (!quote) {
        return res.status(400).json({ error: 'Milestone golden quote is required.' });
      }
      if (!story) {
        return res.status(400).json({ error: 'Milestone narrative story is required.' });
      }

      if (!image) {
        image = '/images/journey/card-01.jpg';
      }

      // Auto-assign display order
      const maxOrderRow = db.prepare('SELECT MAX(display_order) as maxOrder FROM journey_cards').get();
      const nextOrder = (maxOrderRow?.maxOrder || 0) + 1;
      const displayOrder = b.display_order !== undefined ? Number(b.display_order) : nextOrder;

      // Auto-assign card number if empty
      if (!cardNumber) {
        cardNumber = displayOrder < 10 ? `0${displayOrder}` : `${displayOrder}`;
      }

      // Generate unique ID
      const cardId = b.id && b.id.trim()
        ? b.id.trim().toLowerCase().replace(/[^a-z0-9_-]/g, '-')
        : `card-${Date.now().toString(36)}-${Math.random().toString(36).substring(2, 6)}`;

      const isPublished = b.is_published !== undefined ? (b.is_published ? 1 : 0) : 1;
      const now = new Date().toISOString();

      db.prepare(`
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

      const createdRow = db.prepare('SELECT * FROM journey_cards WHERE id = ?').get(cardId);
      broadcastJourneyCardsUpdated?.();

      return res.status(201).json({
        ok: true,
        card: mapRowToJourneyCard(createdRow),
        message: 'Coach journey milestone card created successfully.',
      });
    } catch (err) {
      console.error('[POST /api/admin/journey-cards error]:', err);
      return res.status(500).json({ error: 'Failed to create journey milestone card.' });
    }
  });

  // PUT /api/admin/journey-cards/:id - Update existing milestone card
  app.put('/api/admin/journey-cards/:id', requireAdminAuth, (req, res) => {
    try {
      const cardId = req.params.id;
      const existing = db.prepare('SELECT * FROM journey_cards WHERE id = ?').get(cardId);

      if (!existing) {
        return res.status(404).json({ error: 'Milestone card not found.' });
      }

      const b = req.body || {};
      const title = b.title !== undefined ? String(b.title).trim() : existing.title;
      const phase = b.phase !== undefined ? String(b.phase).trim().toUpperCase() : existing.phase;
      const quote = b.quote !== undefined ? String(b.quote).trim() : existing.quote;
      const story = b.story !== undefined ? String(b.story).trim() : existing.story;
      const image = b.image !== undefined ? String(b.image).trim() : existing.image;
      const cardNumber = b.number !== undefined || b.card_number !== undefined
        ? String(b.number || b.card_number).trim()
        : (existing.number || existing.card_number || '01');
      const displayOrder = b.display_order !== undefined ? Number(b.display_order) : existing.display_order;
      const isPublished = b.is_published !== undefined ? (b.is_published ? 1 : 0) : existing.is_published;
      const now = new Date().toISOString();

      if (!title || !phase || !quote || !story) {
        return res.status(400).json({ error: 'Title, phase, quote, and story cannot be blank.' });
      }

      db.prepare(`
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

      const updatedRow = db.prepare('SELECT * FROM journey_cards WHERE id = ?').get(cardId);
      broadcastJourneyCardsUpdated?.();

      return res.json({
        ok: true,
        card: mapRowToJourneyCard(updatedRow),
        message: 'Coach journey milestone card updated successfully.',
      });
    } catch (err) {
      console.error('[PUT /api/admin/journey-cards/:id error]:', err);
      return res.status(500).json({ error: 'Failed to update journey milestone card.' });
    }
  });

  // PATCH /api/admin/journey-cards/:id/publish - Toggle published status
  app.patch('/api/admin/journey-cards/:id/publish', requireAdminAuth, (req, res) => {
    try {
      const cardId = req.params.id;
      const existing = db.prepare('SELECT * FROM journey_cards WHERE id = ?').get(cardId);

      if (!existing) {
        return res.status(404).json({ error: 'Milestone card not found.' });
      }

      const nextStatus = req.body?.is_published !== undefined
        ? (req.body.is_published ? 1 : 0)
        : (existing.is_published ? 0 : 1);

      const now = new Date().toISOString();

      db.prepare('UPDATE journey_cards SET is_published = ?, updated_at = ? WHERE id = ?')
        .run(nextStatus, now, cardId);

      broadcastJourneyCardsUpdated?.();

      return res.json({
        ok: true,
        isPublished: Boolean(nextStatus),
        message: `Milestone card ${nextStatus ? 'published live' : 'saved to draft'}.`,
      });
    } catch (err) {
      return res.status(500).json({ error: 'Failed to update publish status.' });
    }
  });

  // PUT /api/admin/journey-cards-reorder - Reorder display order
  app.put('/api/admin/journey-cards-reorder', requireAdminAuth, (req, res) => {
    try {
      const { cardIds } = req.body || {};
      if (!Array.isArray(cardIds) || cardIds.length === 0) {
        return res.status(400).json({ error: 'List of card IDs is required for reordering.' });
      }

      const updateStmt = db.prepare('UPDATE journey_cards SET display_order = ?, updated_at = ? WHERE id = ?');
      const now = new Date().toISOString();

      for (let i = 0; i < cardIds.length; i++) {
        updateStmt.run(i + 1, now, cardIds[i]);
      }

      broadcastJourneyCardsUpdated?.();

      return res.json({ ok: true, message: 'Milestone card order updated successfully.' });
    } catch (err) {
      return res.status(500).json({ error: 'Failed to reorder milestone cards.' });
    }
  });

  // DELETE /api/admin/journey-cards/:id - Delete card
  app.delete('/api/admin/journey-cards/:id', requireAdminAuth, (req, res) => {
    try {
      const cardId = req.params.id;
      const existing = db.prepare('SELECT * FROM journey_cards WHERE id = ?').get(cardId);

      if (!existing) {
        return res.status(404).json({ error: 'Milestone card not found.' });
      }

      db.prepare('DELETE FROM journey_cards WHERE id = ?').run(cardId);
      broadcastJourneyCardsUpdated?.();

      return res.json({ ok: true, message: 'Milestone card deleted successfully.' });
    } catch (err) {
      console.error('[DELETE /api/admin/journey-cards/:id error]:', err);
      return res.status(500).json({ error: 'Failed to delete milestone card.' });
    }
  });
}
