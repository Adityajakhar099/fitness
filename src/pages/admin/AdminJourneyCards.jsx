import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Compass,
  Plus,
  ArrowUpDown,
  Pencil,
  Trash2,
  Eye,
  CheckCircle2,
  AlertCircle,
  X,
  RefreshCw,
  Sparkles,
  ChevronUp,
  ChevronDown,
  LayoutGrid,
  List,
  ExternalLink,
  MoveHorizontal,
  Image as ImageIcon,
} from 'lucide-react';
import { useAdminAuth } from '../../context/AdminAuthContext';
import '../../styles/admin.css';
import '../../styles/journey.css';

export function AdminJourneyCards() {
  const { authFetch } = useAdminAuth();
  const navigate = useNavigate();

  const [cards, setCards] = useState([]);
  const [stats, setStats] = useState({ totalCount: 0, publishedCount: 0, draftCount: 0 });
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  // UI state
  const [viewMode, setViewMode] = useState('table'); // 'table' | 'grid'
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('all'); // 'all' | 'published' | 'draft'

  // Modals
  const [previewCard, setPreviewCard] = useState(null);
  const [cardToDelete, setCardToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    document.title = 'Coach Journey Cards // Coach Utsav Admin';
    loadData();

    // SSE connection for live updates
    let eventSource = null;
    try {
      eventSource = new EventSource('/api/transformations/events');
      eventSource.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          if (data.type === 'JOURNEY_CARDS_UPDATED') {
            loadData();
          }
        } catch {}
      };
    } catch {}

    const handleCustomUpdate = () => loadData();
    window.addEventListener('journey-cards-updated', handleCustomUpdate);

    return () => {
      if (eventSource) eventSource.close();
      window.removeEventListener('journey-cards-updated', handleCustomUpdate);
    };
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    setErrorMessage('');

    try {
      const res = await authFetch('/api/admin/journey-cards');
      if (!res.ok) throw new Error('Failed to load coach journey cards.');
      const data = await res.json();
      setCards(data.cards || []);
      setStats(data.stats || { totalCount: 0, publishedCount: 0, draftCount: 0 });
    } catch (err) {
      setErrorMessage(err.message || 'Error fetching journey cards.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleTogglePublish = async (card) => {
    const nextStatus = !card.isPublished;
    try {
      const res = await authFetch(`/api/admin/journey-cards/${card.id}/publish`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ is_published: nextStatus }),
      });

      if (!res.ok) throw new Error('Failed to update card status.');

      setCards((prev) =>
        prev.map((c) => (c.id === card.id ? { ...c, isPublished: nextStatus } : c))
      );
      setStats((prev) => ({
        ...prev,
        publishedCount: nextStatus ? prev.publishedCount + 1 : prev.publishedCount - 1,
        draftCount: nextStatus ? prev.draftCount - 1 : prev.draftCount + 1,
      }));

      setSuccessMessage(`Card "${card.title}" ${nextStatus ? 'published live' : 'moved to drafts'}.`);
      setTimeout(() => setSuccessMessage(''), 3500);
    } catch (err) {
      setErrorMessage(err.message || 'Error updating status.');
      setTimeout(() => setErrorMessage(''), 4000);
    }
  };

  const handleMoveOrder = async (index, direction) => {
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= cards.length) return;

    const newCards = [...cards];
    const temp = newCards[index];
    newCards[index] = newCards[targetIndex];
    newCards[targetIndex] = temp;

    setCards(newCards);

    try {
      const cardIds = newCards.map((c) => c.id);
      const res = await authFetch('/api/admin/journey-cards-reorder', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cardIds }),
      });

      if (!res.ok) throw new Error('Failed to save updated card ordering.');
      setSuccessMessage('Card ordering saved successfully.');
      setTimeout(() => setSuccessMessage(''), 2500);
    } catch (err) {
      setErrorMessage(err.message || 'Error reordering cards.');
      loadData(); // Revert on failure
    }
  };

  const handleDeleteCard = async () => {
    if (!cardToDelete) return;
    setIsDeleting(true);

    try {
      const res = await authFetch(`/api/admin/journey-cards/${cardToDelete.id}`, {
        method: 'DELETE',
      });

      if (!res.ok) throw new Error('Failed to delete milestone card.');

      setCards((prev) => prev.filter((c) => c.id !== cardToDelete.id));
      setStats((prev) => ({
        totalCount: Math.max(0, prev.totalCount - 1),
        publishedCount: cardToDelete.isPublished
          ? Math.max(0, prev.publishedCount - 1)
          : prev.publishedCount,
        draftCount: !cardToDelete.isPublished
          ? Math.max(0, prev.draftCount - 1)
          : prev.draftCount,
      }));

      setSuccessMessage(`Milestone card "${cardToDelete.title}" removed permanently.`);
      setCardToDelete(null);
      setTimeout(() => setSuccessMessage(''), 3500);
    } catch (err) {
      setErrorMessage(err.message || 'Error deleting milestone card.');
    } finally {
      setIsDeleting(false);
    }
  };

  // Filtered Cards
  const filteredCards = cards.filter((card) => {
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      card.title.toLowerCase().includes(q) ||
      card.phase.toLowerCase().includes(q) ||
      card.quote.toLowerCase().includes(q) ||
      card.story.toLowerCase().includes(q) ||
      card.number.includes(q);

    if (filterStatus === 'published') return matchesSearch && card.isPublished;
    if (filterStatus === 'draft') return matchesSearch && !card.isPublished;
    return matchesSearch;
  });

  return (
    <div className="admin-page-container">
      {/* Header */}
      <div className="admin-page-header">
        <div>
          <span className="admin-page-eyebrow">COACH UTSAV // 3D TIMELINE CMS</span>
          <h1 className="admin-page-title">Coach&apos;s Journey Milestones.</h1>
          <p className="admin-page-subtitle">
            Manage the visual 3D milestone cards powering the Coach&apos;s Journey timeline carousel on the website.
          </p>
        </div>

        <div className="admin-header-actions">
          <a
            href="/#journey"
            target="_blank"
            rel="noopener noreferrer"
            className="btn-admin-secondary"
            title="Preview public journey carousel on live site"
          >
            <span>Live Site</span>
            <ExternalLink size={13} />
          </a>
          <Link to="/admin/journey/new" className="btn-admin-primary" id="btn-add-journey-card">
            <Plus size={16} />
            <span>Add Milestone Card</span>
          </Link>
        </div>
      </div>

      {/* Notifications */}
      {errorMessage && (
        <div className="admin-alert-banner is-error">
          <AlertCircle size={18} />
          <span>{errorMessage}</span>
          <button
            onClick={() => setErrorMessage('')}
            style={{ background: 'none', border: 'none', color: 'inherit', marginLeft: 'auto', cursor: 'pointer' }}
          >
            <X size={14} />
          </button>
        </div>
      )}

      {successMessage && (
        <div className="admin-alert-banner is-success">
          <CheckCircle2 size={18} />
          <span>{successMessage}</span>
          <button
            onClick={() => setSuccessMessage('')}
            style={{ background: 'none', border: 'none', color: 'inherit', marginLeft: 'auto', cursor: 'pointer' }}
          >
            <X size={14} />
          </button>
        </div>
      )}

      {/* Stat Cards */}
      <div className="admin-stats-grid">
        <div className="admin-stat-card">
          <div>
            <span className="admin-stat-label">TOTAL MILESTONES</span>
            <span className="admin-stat-number">{stats.totalCount}</span>
          </div>
          <div className="admin-stat-icon-box" style={{ color: 'var(--admin-lime)' }}>
            <Compass size={22} />
          </div>
        </div>

        <div className="admin-stat-card">
          <div>
            <span className="admin-stat-label">LIVE &amp; PUBLISHED</span>
            <span className="admin-stat-number" style={{ color: 'var(--admin-lime)' }}>
              {stats.publishedCount}
            </span>
          </div>
          <div className="admin-stat-icon-box" style={{ color: 'var(--admin-lime)' }}>
            <CheckCircle2 size={22} />
          </div>
        </div>

        <div className="admin-stat-card">
          <div>
            <span className="admin-stat-label">DRAFTS</span>
            <span className="admin-stat-number" style={{ color: 'var(--admin-text-secondary)' }}>
              {stats.draftCount}
            </span>
          </div>
          <div className="admin-stat-icon-box">
            <Pencil size={20} />
          </div>
        </div>

        <div className="admin-stat-card">
          <div>
            <span className="admin-stat-label">TIMELINE PROGRESSION</span>
            <span className="admin-stat-number" style={{ color: 'var(--admin-gold)' }}>
              {stats.publishedCount > 0 ? `1–${stats.publishedCount}` : '0'}
            </span>
          </div>
          <div className="admin-stat-icon-box" style={{ color: 'var(--admin-gold)' }}>
            <MoveHorizontal size={20} />
          </div>
        </div>
      </div>

      {/* Toolbar */}
      <div className="admin-toolbar">
        <div className="admin-search-box">
          <Compass size={16} />
          <input
            type="text"
            className="admin-search-input"
            placeholder="Search milestones by title, phase, quote..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              style={{ background: 'none', border: 'none', color: '#888', cursor: 'pointer' }}
            >
              <X size={14} />
            </button>
          )}
        </div>

        <div className="admin-filters-group">
          <select
            className="admin-select"
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
          >
            <option value="all">All Milestones ({cards.length})</option>
            <option value="published">Live Only ({stats.publishedCount})</option>
            <option value="draft">Drafts Only ({stats.draftCount})</option>
          </select>

          {/* View Toggle */}
          <div style={{ display: 'inline-flex', border: '1px solid var(--admin-border)', borderRadius: '4px', overflow: 'hidden' }}>
            <button
              type="button"
              onClick={() => setViewMode('table')}
              className="admin-icon-btn"
              style={{
                borderRadius: 0,
                background: viewMode === 'table' ? 'var(--admin-lime)' : 'transparent',
                color: viewMode === 'table' ? '#fff' : 'var(--admin-text-secondary)',
              }}
              title="Table View"
            >
              <List size={16} />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className="admin-icon-btn"
              style={{
                borderRadius: 0,
                background: viewMode === 'grid' ? 'var(--admin-lime)' : 'transparent',
                color: viewMode === 'grid' ? '#fff' : 'var(--admin-text-secondary)',
              }}
              title="Card Visual Grid View"
            >
              <LayoutGrid size={16} />
            </button>
          </div>

          <button
            type="button"
            onClick={loadData}
            className="btn-admin-secondary"
            style={{ fontSize: '0.74rem', padding: '0.5rem 0.85rem' }}
            title="Refresh Cards List"
          >
            <RefreshCw size={13} className={isLoading ? 'spin-icon' : ''} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Main Content: Table or Visual Grid */}
      {viewMode === 'table' ? (
        <div className="admin-table-card">
          <div className="admin-table-responsive">
            <table className="admin-table" aria-label="Coach Journey Milestone Cards List">
              <thead>
                <tr>
                  <th style={{ width: '70px', textAlign: 'center' }}>ORDER</th>
                  <th>CARD PREVIEW</th>
                  <th>MILESTONE PHASE</th>
                  <th>TITLE &amp; QUOTE</th>
                  <th>STORY EXCERPT</th>
                  <th>STATUS</th>
                  <th style={{ textAlign: 'right' }}>ACTIONS</th>
                </tr>
              </thead>
              <tbody>
                {isLoading ? (
                  <tr>
                    <td colSpan={7} style={{ textAlign: 'center', padding: '3.5rem' }}>
                      <div style={{ color: 'var(--admin-lime)', fontFamily: 'monospace', letterSpacing: '0.1em' }}>
                        LOADING COACH JOURNEY MILESTONE CARDS...
                      </div>
                    </td>
                  </tr>
                ) : filteredCards.length === 0 ? (
                  <tr>
                    <td colSpan={7} style={{ textAlign: 'center', padding: '3.5rem' }}>
                      <div style={{ color: 'var(--admin-text-secondary)', marginBottom: '1rem' }}>
                        {searchQuery ? 'No milestone cards match your search query.' : 'No milestone cards currently found.'}
                      </div>
                      <Link to="/admin/journey/new" className="btn-admin-primary">
                        <Plus size={15} />
                        <span>Add First Milestone Card</span>
                      </Link>
                    </td>
                  </tr>
                ) : (
                  filteredCards.map((card, idx) => (
                    <tr key={card.id}>
                      {/* Order Controls */}
                      <td style={{ textAlign: 'center' }}>
                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '2px' }}>
                          <button
                            type="button"
                            onClick={() => handleMoveOrder(idx, 'up')}
                            disabled={idx === 0}
                            style={{
                              background: 'none',
                              border: 'none',
                              color: idx === 0 ? 'var(--admin-border)' : 'var(--admin-text-secondary)',
                              cursor: idx === 0 ? 'not-allowed' : 'pointer',
                              padding: '2px',
                            }}
                            title="Move Up"
                          >
                            <ChevronUp size={14} />
                          </button>
                          <span style={{ fontSize: '0.78rem', fontWeight: 800, fontFamily: 'var(--font-mono)' }}>
                            {card.number || String(idx + 1).padStart(2, '0')}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleMoveOrder(idx, 'down')}
                            disabled={idx === filteredCards.length - 1}
                            style={{
                              background: 'none',
                              border: 'none',
                              color: idx === filteredCards.length - 1 ? 'var(--admin-border)' : 'var(--admin-text-secondary)',
                              cursor: idx === filteredCards.length - 1 ? 'not-allowed' : 'pointer',
                              padding: '2px',
                            }}
                            title="Move Down"
                          >
                            <ChevronDown size={14} />
                          </button>
                        </div>
                      </td>

                      {/* Card Thumbnail */}
                      <td style={{ width: '90px' }}>
                        <div
                          style={{
                            width: '64px',
                            height: '84px',
                            borderRadius: '6px',
                            overflow: 'hidden',
                            border: '1px solid var(--admin-border)',
                            position: 'relative',
                            background: '#0b0b0e',
                            cursor: 'pointer',
                          }}
                          onClick={() => setPreviewCard(card)}
                          title="Click to view card preview"
                        >
                          <img
                            src={card.image}
                            alt={card.title}
                            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                            onError={(e) => {
                              e.target.src = '/images/journey/card-01.jpg';
                            }}
                          />
                          <div
                            style={{
                              position: 'absolute',
                              bottom: 0,
                              left: 0,
                              right: 0,
                              background: 'linear-gradient(to top, rgba(0,0,0,0.85), transparent)',
                              padding: '2px 4px',
                              textAlign: 'center',
                              fontSize: '0.62rem',
                              fontFamily: 'var(--font-mono)',
                              color: '#fff',
                            }}
                          >
                            {card.number}
                          </div>
                        </div>
                      </td>

                      {/* Milestone Phase */}
                      <td>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                          <span className="story-client-pill" style={{ width: 'fit-content' }}>
                            {card.number} //
                          </span>
                          <span className="story-gold-tag" style={{ fontWeight: 800 }}>
                            {card.phase}
                          </span>
                        </div>
                      </td>

                      {/* Title & Quote */}
                      <td>
                        <div style={{ maxWidth: '280px' }}>
                          <div style={{ fontWeight: 800, fontSize: '0.98rem', color: '#fff', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                            {card.title}
                          </div>
                          <div
                            style={{
                              fontSize: '0.82rem',
                              color: 'var(--admin-gold)',
                              fontStyle: 'italic',
                              marginTop: '0.2rem',
                              lineHeight: 1.35,
                            }}
                          >
                            “{card.quote}”
                          </div>
                        </div>
                      </td>

                      {/* Story Excerpt */}
                      <td>
                        <div
                          style={{
                            maxWidth: '340px',
                            fontSize: '0.84rem',
                            color: 'var(--admin-text-secondary)',
                            lineHeight: 1.5,
                            display: '-webkit-box',
                            WebkitLineClamp: 2,
                            WebkitBoxOrient: 'vertical',
                            overflow: 'hidden',
                          }}
                        >
                          {card.story}
                        </div>
                      </td>

                      {/* Status */}
                      <td>
                        <button
                          type="button"
                          onClick={() => handleTogglePublish(card)}
                          className={`admin-badge ${card.isPublished ? 'is-published' : 'is-draft'}`}
                          style={{ cursor: 'pointer', border: 'none' }}
                          title="Click to toggle published / draft state"
                        >
                          {card.isPublished ? 'LIVE' : 'DRAFT'}
                        </button>
                      </td>

                      {/* Actions */}
                      <td style={{ textAlign: 'right' }}>
                        <div className="admin-row-actions" style={{ justifyContent: 'flex-end' }}>
                          <button
                            type="button"
                            onClick={() => setPreviewCard(card)}
                            className="admin-icon-btn"
                            title="Preview 3D Card"
                          >
                            <Eye size={15} />
                          </button>
                          <Link
                            to={`/admin/journey/${card.id}/edit`}
                            className="admin-icon-btn"
                            title="Edit Card"
                          >
                            <Pencil size={15} />
                          </Link>
                          <button
                            type="button"
                            onClick={() => setCardToDelete(card)}
                            className="admin-icon-btn is-delete"
                            title="Delete Milestone Card"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* Visual Card Grid View */
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
            gap: '1.75rem',
          }}
        >
          {filteredCards.map((card, idx) => (
            <div
              key={card.id}
              style={{
                position: 'relative',
                background: '#0c0c10',
                border: '1px solid var(--admin-border)',
                borderRadius: '12px',
                overflow: 'hidden',
                display: 'flex',
                flexDirection: 'column',
                height: '420px',
                boxShadow: '0 15px 35px rgba(0,0,0,0.7)',
                transition: 'all 0.25s ease',
              }}
              className="admin-grid-journey-card"
            >
              {/* Background image & scrim */}
              <div style={{ position: 'absolute', inset: 0, zIndex: 1 }}>
                <img
                  src={card.image}
                  alt={card.title}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  onError={(e) => {
                    e.target.src = '/images/journey/card-01.jpg';
                  }}
                />
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    background: 'linear-gradient(to top, #060608 25%, rgba(6, 6, 8, 0.75) 65%, rgba(6, 6, 8, 0.3) 100%)',
                  }}
                />
              </div>

              {/* Card Content Overlay */}
              <div
                style={{
                  position: 'relative',
                  zIndex: 2,
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  height: '100%',
                  padding: '1.25rem',
                }}
              >
                {/* Header Meta */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <span className="story-client-pill">{card.number} //</span>
                    <span className="story-gold-tag">{card.phase}</span>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleTogglePublish(card)}
                    className={`admin-badge ${card.isPublished ? 'is-published' : 'is-draft'}`}
                    style={{ cursor: 'pointer', border: 'none' }}
                  >
                    {card.isPublished ? 'LIVE' : 'DRAFT'}
                  </button>
                </div>

                {/* Body Text */}
                <div>
                  <h3
                    style={{
                      fontFamily: 'var(--font-headline)',
                      fontSize: '1.25rem',
                      fontWeight: 800,
                      textTransform: 'uppercase',
                      color: '#ffffff',
                      marginBottom: '0.4rem',
                      letterSpacing: '0.02em',
                      lineHeight: 1.15,
                    }}
                  >
                    {card.title}
                  </h3>
                  <p
                    style={{
                      fontSize: '0.85rem',
                      color: 'var(--admin-gold)',
                      fontStyle: 'italic',
                      lineHeight: 1.4,
                      marginBottom: '0.65rem',
                    }}
                  >
                    “{card.quote}”
                  </p>
                  <p
                    style={{
                      fontSize: '0.8rem',
                      color: 'rgba(255,255,255,0.72)',
                      lineHeight: 1.5,
                      display: '-webkit-box',
                      WebkitLineClamp: 3,
                      WebkitBoxOrient: 'vertical',
                      overflow: 'hidden',
                      margin: 0,
                    }}
                  >
                    {card.story}
                  </p>
                </div>

                {/* Bottom Actions Bar */}
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    paddingTop: '0.85rem',
                    borderTop: '1px solid rgba(255,255,255,0.1)',
                  }}
                >
                  <span style={{ fontSize: '0.72rem', color: 'var(--admin-text-secondary)', fontFamily: 'var(--font-mono)' }}>
                    Order: #{card.displayOrder || idx + 1}
                  </span>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                    <button
                      type="button"
                      onClick={() => setPreviewCard(card)}
                      className="admin-icon-btn"
                      title="Preview Card"
                    >
                      <Eye size={14} />
                    </button>
                    <Link
                      to={`/admin/journey/${card.id}/edit`}
                      className="admin-icon-btn"
                      title="Edit Card"
                    >
                      <Pencil size={14} />
                    </Link>
                    <button
                      type="button"
                      onClick={() => setCardToDelete(card)}
                      className="admin-icon-btn is-delete"
                      title="Delete Card"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* --------------------------------------------------------------------------
          MODAL 1: LIVE CARD PREVIEW MODAL (MATCHES USER SCREENSHOT AESTHETIC)
         -------------------------------------------------------------------------- */}
      {previewCard && (
        <div className="admin-modal-overlay" onClick={() => setPreviewCard(null)}>
          <div
            className="admin-modal-dialog"
            style={{
              maxWidth: '440px',
              padding: '1.5rem',
              background: '#09090d',
              position: 'relative',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Compass size={16} color="var(--admin-lime)" />
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.75rem', color: 'var(--admin-lime)', letterSpacing: '0.12em' }}>
                  MILESTONE {previewCard.number} PREVIEW
                </span>
              </div>
              <button
                type="button"
                onClick={() => setPreviewCard(null)}
                style={{ background: 'none', border: 'none', color: '#888', cursor: 'pointer' }}
              >
                <X size={18} />
              </button>
            </div>

            {/* Exact Journey Card Design from User Screenshot */}
            <div
              style={{
                position: 'relative',
                width: '100%',
                height: '490px',
                borderRadius: '12px',
                overflow: 'hidden',
                background: '#0c0c10',
                border: '1px solid rgba(255, 255, 255, 0.14)',
                boxShadow: '0 25px 60px rgba(0, 0, 0, 0.95), 0 0 25px rgba(255, 51, 68, 0.2)',
              }}
            >
              {/* Background Image */}
              <div style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
                <img
                  src={previewCard.image}
                  alt={previewCard.title}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  onError={(e) => {
                    e.target.src = '/images/journey/card-01.jpg';
                  }}
                />
              </div>

              {/* Scrim Overlay */}
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  background: 'linear-gradient(to top, #070708 26%, rgba(7, 7, 8, 0.72) 64%, rgba(7, 7, 8, 0.3) 100%)',
                }}
              />

              {/* Spotlight top beam */}
              <div
                style={{
                  position: 'absolute',
                  top: 0,
                  left: '50%',
                  transform: 'translateX(-50%)',
                  width: '180px',
                  height: '110px',
                  background: 'radial-gradient(ellipse at 50% 0%, rgba(229, 185, 88, 0.35) 0%, transparent 70%)',
                  pointerEvents: 'none',
                }}
              />

              {/* Card Content */}
              <div
                style={{
                  position: 'relative',
                  zIndex: 2,
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  height: '100%',
                  padding: '2rem 1.75rem',
                  boxSizing: 'border-box',
                }}
              >
                {/* Header Meta */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span className="story-client-pill" style={{ fontSize: '0.78rem' }}>
                    {previewCard.number} //
                  </span>
                  <span className="story-gold-tag" style={{ fontSize: '0.82rem', letterSpacing: '0.22em' }}>
                    {previewCard.phase}
                  </span>
                </div>

                {/* Body Text */}
                <div>
                  <h3
                    style={{
                      fontFamily: 'var(--font-headline)',
                      fontSize: '1.75rem',
                      fontWeight: 800,
                      lineHeight: 1.15,
                      textTransform: 'uppercase',
                      color: '#ffffff',
                      marginBottom: '0.85rem',
                      letterSpacing: '0.02em',
                    }}
                  >
                    {previewCard.title}
                  </h3>
                  <p
                    style={{
                      fontFamily: 'Playfair Display, Georgia, serif',
                      fontSize: '1.05rem',
                      color: 'var(--admin-gold)',
                      fontStyle: 'italic',
                      lineHeight: 1.45,
                      marginBottom: '0.85rem',
                    }}
                  >
                    “<span style={{ color: 'var(--admin-gold)' }}>{previewCard.quote}</span>”
                  </p>
                  <p
                    style={{
                      fontSize: '0.88rem',
                      color: 'rgba(255, 255, 255, 0.8)',
                      lineHeight: 1.6,
                      margin: 0,
                    }}
                  >
                    {previewCard.story}
                  </p>
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1.5rem' }}>
              <Link
                to={`/admin/journey/${previewCard.id}/edit`}
                className="btn-admin-primary"
                style={{ padding: '0.55rem 1.15rem', fontSize: '0.78rem' }}
              >
                <Pencil size={13} />
                <span>Edit This Card</span>
              </Link>
              <button
                type="button"
                onClick={() => setPreviewCard(null)}
                className="btn-admin-secondary"
                style={{ padding: '0.55rem 1.15rem', fontSize: '0.78rem' }}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* --------------------------------------------------------------------------
          MODAL 2: DELETE CONFIRMATION MODAL
         -------------------------------------------------------------------------- */}
      {cardToDelete && (
        <div className="admin-modal-overlay" onClick={() => setCardToDelete(null)}>
          <div className="admin-modal-dialog" onClick={(e) => e.stopPropagation()}>
            <h2 className="admin-modal-title" style={{ color: 'var(--admin-danger)' }}>
              DELETE MILESTONE CARD?
            </h2>
            <div className="admin-modal-body">
              <p>
                Are you sure you want to permanently remove milestone card <strong>"{cardToDelete.title}"</strong> (Phase: {cardToDelete.phase})?
              </p>
              <p style={{ marginTop: '0.5rem', color: 'var(--admin-danger)' }}>
                This action cannot be undone and will immediately update the public 3D carousel timeline.
              </p>
            </div>

            <div className="admin-modal-actions">
              <button
                type="button"
                onClick={() => setCardToDelete(null)}
                disabled={isDeleting}
                className="btn-admin-secondary"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteCard}
                disabled={isDeleting}
                className="btn-admin-danger"
              >
                <Trash2 size={14} />
                <span>{isDeleting ? 'Deleting...' : 'Confirm Delete'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminJourneyCards;
