import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Layers,
  Plus,
  ArrowUpDown,
  Pencil,
  Trash2,
  Eye,
  CheckCircle2,
  AlertCircle,
  X,
  Coins,
  RefreshCw,
  Sparkles,
  ShieldCheck,
  Lock,
  ChevronUp,
  ChevronDown,
  Globe,
  DollarSign,
  ArrowRight,
} from 'lucide-react';
import { useAdminAuth } from '../../context/AdminAuthContext';
import '../../styles/admin.css';

export function AdminPrograms() {
  const { authFetch } = useAdminAuth();
  const navigate = useNavigate();

  const [programs, setPrograms] = useState([]);
  const [stats, setStats] = useState({ totalCount: 0, publishedCount: 0, draftCount: 0 });
  const [currencySettings, setCurrencySettings] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshingRates, setIsRefreshingRates] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  // Modals
  const [previewProgram, setPreviewProgram] = useState(null);
  const [programToDelete, setProgramToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showCurrencyModal, setShowCurrencyModal] = useState(false);
  const [currencyForm, setCurrencyForm] = useState({
    defaultCurrency: 'AUD',
    supportedCurrencies: ['AUD', 'INR', 'USD', 'GBP', 'EUR', 'CAD', 'SGD'],
    supportedCheckoutCurrencies: ['AUD', 'INR', 'USD', 'GBP', 'EUR', 'CAD', 'SGD'],
    markupPercent: 0,
    refreshIntervalHours: 12,
  });
  const [isSavingCurrency, setIsSavingCurrency] = useState(false);

  useEffect(() => {
    document.title = 'Manage Programs // Coach Utsav Admin';
    loadData();

    // SSE connection for real-time sync
    let eventSource = null;
    try {
      eventSource = new EventSource('/api/transformations/events');
      eventSource.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          if (data.type === 'PROGRAMS_UPDATED') {
            loadData();
          }
        } catch {}
      };
    } catch {}

    const handleCustomUpdate = () => loadData();
    window.addEventListener('programs-updated', handleCustomUpdate);

    return () => {
      if (eventSource) eventSource.close();
      window.removeEventListener('programs-updated', handleCustomUpdate);
    };
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    setErrorMessage('');

    try {
      const [progRes, currRes] = await Promise.all([
        authFetch('/api/admin/programs'),
        authFetch('/api/admin/currency-settings'),
      ]);

      if (!progRes.ok) throw new Error('Failed to load programs list.');
      const progData = await progRes.json();
      setPrograms(progData.programs || []);
      setStats(progData.stats || { totalCount: 0, publishedCount: 0, draftCount: 0 });

      if (currRes.ok) {
        const currData = await currRes.json();
        setCurrencySettings(currData);
        setCurrencyForm({
          defaultCurrency: currData.defaultCurrency || 'AUD',
          supportedCurrencies: currData.supportedCurrencies || ['AUD', 'INR', 'USD', 'GBP', 'EUR', 'CAD', 'SGD'],
          supportedCheckoutCurrencies: currData.supportedCheckoutCurrencies || ['AUD', 'INR', 'USD', 'GBP', 'EUR', 'CAD', 'SGD'],
          markupPercent: currData.markupPercent || 0,
          refreshIntervalHours: currData.refreshIntervalHours || 12,
        });
      }
    } catch (err) {
      setErrorMessage(err.message || 'Error fetching programs data.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleTogglePublish = async (program) => {
    const nextStatus = !program.isPublished;
    try {
      const res = await authFetch(`/api/admin/programs/${program.id}/publish`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ is_published: nextStatus }),
      });

      if (!res.ok) throw new Error('Failed to update publication status.');
      const data = await res.json();
      setSuccessMessage(data.message || 'Status updated.');
      setTimeout(() => setSuccessMessage(''), 4000);
      loadData();
    } catch (err) {
      setErrorMessage(err.message || 'Failed to toggle status.');
    }
  };

  const handleMoveOrder = async (index, direction) => {
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= programs.length) return;

    const newPrograms = [...programs];
    const [moved] = newPrograms.splice(index, 1);
    newPrograms.splice(targetIndex, 0, moved);

    // Reassign display_order sequentially
    const items = newPrograms.map((p, idx) => ({ id: p.id, display_order: idx + 1 }));
    setPrograms(newPrograms);

    try {
      const res = await authFetch('/api/admin/programs-reorder', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items }),
      });
      if (!res.ok) throw new Error('Failed to reorder programs.');
      setSuccessMessage('Programs display order updated.');
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err) {
      setErrorMessage(err.message || 'Reorder failed.');
      loadData();
    }
  };

  const handleConfirmDelete = async () => {
    if (!programToDelete) return;
    setIsDeleting(true);

    try {
      const res = await authFetch(`/api/admin/programs/${programToDelete.id}`, {
        method: 'DELETE',
      });
      if (!res.ok) throw new Error('Failed to remove program.');
      const data = await res.json();
      setSuccessMessage(data.message || 'Program removed successfully.');
      setTimeout(() => setSuccessMessage(''), 5000);
      setProgramToDelete(null);
      loadData();
    } catch (err) {
      setErrorMessage(err.message || 'Delete operation failed.');
    } finally {
      setIsDeleting(false);
    }
  };

  const handleRefreshRates = async () => {
    setIsRefreshingRates(true);
    setErrorMessage('');

    try {
      const res = await authFetch('/api/admin/currency/refresh-rates', {
        method: 'POST',
      });
      if (!res.ok) throw new Error('Failed to refresh exchange rates.');
      const data = await res.json();
      setCurrencySettings(data);
      setSuccessMessage('Live exchange rates updated and cached successfully.');
      setTimeout(() => setSuccessMessage(''), 4000);
      loadData();
    } catch (err) {
      setErrorMessage(err.message || 'Exchange rate refresh failed.');
    } finally {
      setIsRefreshingRates(false);
    }
  };

  const handleSaveCurrencySettings = async (e) => {
    e.preventDefault();
    setIsSavingCurrency(true);

    try {
      const res = await authFetch('/api/admin/currency-settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(currencyForm),
      });

      if (!res.ok) throw new Error('Failed to update currency settings.');
      const data = await res.json();
      setCurrencySettings(data);
      setShowCurrencyModal(false);
      setSuccessMessage('Multi-currency configuration saved successfully.');
      setTimeout(() => setSuccessMessage(''), 4000);
      loadData();
    } catch (err) {
      setErrorMessage(err.message || 'Failed to save currency configuration.');
    } finally {
      setIsSavingCurrency(false);
    }
  };

  const ALL_CURRENCIES = ['AUD', 'INR', 'USD', 'GBP', 'EUR', 'CAD', 'SGD'];

  return (
    <div className="admin-page-container">
      {/* Page Header */}
      <div className="admin-page-header">
        <div>
          <span className="admin-page-eyebrow">COACHING TIERS &amp; PRICING</span>
          <h1 className="admin-page-title">Manage Programs.</h1>
          <p className="admin-page-subtitle">
            Configure, edit, and reorder public coaching programs with live multi-currency conversion.
          </p>
        </div>

        <div className="admin-header-actions">
          <button
            type="button"
            className="btn-admin-secondary"
            onClick={() => setShowCurrencyModal(true)}
            id="btn-currency-settings"
          >
            <Coins size={15} />
            <span>Currency &amp; Pricing</span>
          </button>

          <Link to="/admin/programs/new" className="btn-admin-primary" id="btn-add-program">
            <Plus size={16} />
            <span>Add New Program</span>
          </Link>
        </div>
      </div>

      {/* Notifications */}
      {successMessage && (
        <div className="admin-alert-banner is-success" role="alert">
          <CheckCircle2 size={18} />
          <span>{successMessage}</span>
          <button
            type="button"
            onClick={() => setSuccessMessage('')}
            style={{ marginLeft: 'auto', background: 'none', border: 'none', color: 'inherit', cursor: 'pointer' }}
          >
            <X size={15} />
          </button>
        </div>
      )}

      {errorMessage && (
        <div className="admin-alert-banner is-error" role="alert">
          <AlertCircle size={18} />
          <span>{errorMessage}</span>
          <button
            type="button"
            onClick={() => setErrorMessage('')}
            style={{ marginLeft: 'auto', background: 'none', border: 'none', color: 'inherit', cursor: 'pointer' }}
          >
            <X size={15} />
          </button>
        </div>
      )}

      {/* Metrics Row */}
      <div className="admin-stats-grid">
        <div className="admin-stat-card">
          <div>
            <span className="admin-stat-label">TOTAL PROGRAMS</span>
            <span className="admin-stat-number">{stats.totalCount}</span>
          </div>
          <div className="admin-stat-icon-box">
            <Layers size={22} />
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
            <span className="admin-stat-label">ACTIVE CURRENCIES</span>
            <span className="admin-stat-number">
              {currencySettings?.supportedCurrencies?.length || 7}
            </span>
          </div>
          <div className="admin-stat-icon-box" style={{ color: 'var(--admin-gold)' }}>
            <Globe size={20} />
          </div>
        </div>
      </div>

      {/* Currency Status Ribbon */}
      {currencySettings && (
        <div
          style={{
            background: 'var(--admin-card-bg)',
            border: '1px solid var(--admin-border)',
            borderRadius: '6px',
            padding: '1rem 1.35rem',
            marginBottom: '1.5rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '1rem',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
            <div
              style={{
                width: '32px',
                height: '32px',
                borderRadius: '4px',
                background: 'rgba(255, 51, 68, 0.1)',
                color: 'var(--admin-lime)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Coins size={16} />
            </div>
            <div>
              <div style={{ fontSize: '0.88rem', fontWeight: 700, color: '#fff' }}>
                Multi-Currency Engine: Base {currencySettings.defaultCurrency} • {currencySettings.supportedCurrencies.join(' • ')}
              </div>
              <div style={{ fontSize: '0.75rem', color: 'var(--admin-text-secondary)', fontFamily: 'var(--font-mono)' }}>
                Provider status: <span style={{ color: 'var(--admin-lime)' }}>{currencySettings.providerStatus}</span> • Last checked:{' '}
                {new Date(currencySettings.lastUpdated).toLocaleTimeString()}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <button
              type="button"
              onClick={handleRefreshRates}
              disabled={isRefreshingRates}
              className="btn-admin-secondary"
              style={{ fontSize: '0.74rem', padding: '0.45rem 0.85rem' }}
              title="Fetch live exchange rates from financial provider"
            >
              <RefreshCw size={13} className={isRefreshingRates ? 'spin-icon' : ''} />
              <span>{isRefreshingRates ? 'Refreshing...' : 'Refresh Rates'}</span>
            </button>
            <button
              type="button"
              onClick={() => setShowCurrencyModal(true)}
              className="btn-admin-secondary"
              style={{ fontSize: '0.74rem', padding: '0.45rem 0.85rem', borderColor: 'var(--admin-lime)' }}
            >
              Configure
            </button>
          </div>
        </div>
      )}

      {/* Programs Table */}
      <div className="admin-table-card">
        <div className="admin-table-responsive">
          <table className="admin-table" aria-label="Coaching Programs List">
            <thead>
              <tr>
                <th style={{ width: '70px', textAlign: 'center' }}>ORDER</th>
                <th>PROGRAM TIER</th>
                <th>BASE PRICING</th>
                <th>BILLING PERIOD</th>
                <th>INCLUSIONS</th>
                <th>GUARANTEE</th>
                <th>STATUS</th>
                <th style={{ textAlign: 'right' }}>ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan={8} style={{ textAlign: 'center', padding: '3.5rem' }}>
                    <div style={{ color: 'var(--admin-lime)', fontFamily: 'monospace', letterSpacing: '0.1em' }}>
                      LOADING COACHING PROGRAMS...
                    </div>
                  </td>
                </tr>
              ) : programs.length === 0 ? (
                <tr>
                  <td colSpan={8} style={{ textAlign: 'center', padding: '3.5rem' }}>
                    <div style={{ color: 'var(--admin-text-secondary)', marginBottom: '1rem' }}>
                      No programs currently found in SQLite database.
                    </div>
                    <Link to="/admin/programs/new" className="btn-admin-primary">
                      <Plus size={15} />
                      <span>Create First Program</span>
                    </Link>
                  </td>
                </tr>
              ) : (
                programs.map((program, idx) => (
                  <tr key={program.id}>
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
                            color: idx === 0 ? 'rgba(255,255,255,0.1)' : 'var(--admin-text-secondary)',
                            cursor: idx === 0 ? 'default' : 'pointer',
                            padding: 0,
                          }}
                          title="Move Up"
                        >
                          <ChevronUp size={16} />
                        </button>
                        <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem', fontWeight: 800 }}>
                          #{program.displayOrder}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleMoveOrder(idx, 'down')}
                          disabled={idx === programs.length - 1}
                          style={{
                            background: 'none',
                            border: 'none',
                            color: idx === programs.length - 1 ? 'rgba(255,255,255,0.1)' : 'var(--admin-text-secondary)',
                            cursor: idx === programs.length - 1 ? 'default' : 'pointer',
                            padding: 0,
                          }}
                          title="Move Down"
                        >
                          <ChevronDown size={16} />
                        </button>
                      </div>
                    </td>

                    {/* Program Tier */}
                    <td>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.2rem' }}>
                          <span style={{ fontWeight: 800, fontSize: '1.02rem', color: '#fff' }}>
                            {program.name}
                          </span>
                          {program.badge && (
                            <span
                              style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '3px',
                                background: 'rgba(255, 51, 68, 0.15)',
                                color: 'var(--admin-lime)',
                                border: '1px solid rgba(255, 51, 68, 0.35)',
                                padding: '0.15rem 0.5rem',
                                borderRadius: '999px',
                                fontSize: '0.66rem',
                                fontFamily: 'var(--font-mono)',
                                fontWeight: 800,
                                textTransform: 'uppercase',
                              }}
                            >
                              <Sparkles size={10} />
                              {program.badge}
                            </span>
                          )}
                        </div>
                        {program.eyebrow && (
                          <span
                            style={{
                              fontFamily: 'var(--font-mono)',
                              fontSize: '0.68rem',
                              color: 'var(--admin-lime)',
                              letterSpacing: '0.1em',
                              textTransform: 'uppercase',
                              display: 'block',
                            }}
                          >
                            {program.eyebrow}
                          </span>
                        )}
                        <p
                          style={{
                            margin: 0,
                            fontSize: '0.82rem',
                            color: 'var(--admin-text-secondary)',
                            maxWidth: '320px',
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                          }}
                        >
                          {program.description}
                        </p>
                      </div>
                    </td>

                    {/* Base Pricing */}
                    <td>
                      <div>
                        <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 800, fontSize: '1.05rem', color: '#fff' }}>
                          {program.baseCurrency} {program.basePrice}
                        </span>
                        {program.inrEstimate && (
                          <div style={{ fontSize: '0.74rem', color: 'var(--admin-text-secondary)', fontFamily: 'var(--font-mono)' }}>
                            {program.inrEstimate}
                          </div>
                        )}
                      </div>
                    </td>

                    {/* Billing Period */}
                    <td>
                      <div>
                        <span style={{ fontSize: '0.88rem', color: '#fff', fontWeight: 600 }}>
                          {program.billingPeriod}
                        </span>
                        <div style={{ fontSize: '0.72rem', color: 'var(--admin-text-muted)', textTransform: 'uppercase', fontFamily: 'var(--font-mono)' }}>
                          {program.billingType === 'recurring' ? 'Recurring' : 'One-Time'}
                        </div>
                      </div>
                    </td>

                    {/* Features count */}
                    <td>
                      <span
                        style={{
                          fontFamily: 'var(--font-mono)',
                          fontSize: '0.78rem',
                          background: 'rgba(255,255,255,0.06)',
                          padding: '0.25rem 0.6rem',
                          borderRadius: '4px',
                          border: '1px solid var(--admin-border)',
                        }}
                      >
                        {program.features?.length || 0} inclusions
                      </span>
                    </td>

                    {/* Guarantee */}
                    <td>
                      {program.guaranteeAvailable ? (
                        <span
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '4px',
                            color: 'var(--admin-lime)',
                            fontSize: '0.74rem',
                            fontFamily: 'var(--font-mono)',
                          }}
                        >
                          <ShieldCheck size={13} /> Available
                        </span>
                      ) : (
                        <span
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '4px',
                            color: 'var(--admin-text-muted)',
                            fontSize: '0.74rem',
                            fontFamily: 'var(--font-mono)',
                          }}
                        >
                          <Lock size={12} /> Not Available
                        </span>
                      )}
                    </td>

                    {/* Publication Status */}
                    <td>
                      <button
                        type="button"
                        onClick={() => handleTogglePublish(program)}
                        className={`admin-badge ${program.isPublished ? 'is-published' : 'is-draft'}`}
                        style={{ cursor: 'pointer', border: 'none' }}
                        title="Click to toggle publish status"
                      >
                        {program.isPublished ? '● Published' : '○ Draft'}
                      </button>
                    </td>

                    {/* Actions */}
                    <td style={{ textAlign: 'right' }}>
                      <div className="admin-row-actions" style={{ justifyContent: 'flex-end' }}>
                        <button
                          type="button"
                          onClick={() => setPreviewProgram(program)}
                          className="admin-icon-btn"
                          title="Preview Program Card"
                        >
                          <Eye size={15} />
                        </button>

                        <Link
                          to={`/admin/programs/${program.id}/edit`}
                          className="admin-icon-btn"
                          title="Edit Program"
                        >
                          <Pencil size={15} />
                        </Link>

                        <button
                          type="button"
                          onClick={() => setProgramToDelete(program)}
                          className="admin-icon-btn is-delete"
                          title="Safe Remove / Archive Program"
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

      {/* =========================================================================
          MODAL 1: PROGRAM CARD PREVIEW MODAL
          ========================================================================= */}
      {previewProgram && (
        <div className="admin-modal-overlay" onClick={() => setPreviewProgram(null)}>
          <div
            className="admin-modal-dialog"
            style={{ maxWidth: '540px' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Eye size={18} style={{ color: 'var(--admin-lime)' }} />
                <h3 className="admin-modal-title" style={{ margin: 0 }}>
                  Program Preview
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPreviewProgram(null)}
                className="admin-icon-btn"
              >
                <X size={16} />
              </button>
            </div>

            {/* Rendered Preview Card matching public design */}
            <div
              style={{
                background: 'linear-gradient(180deg, rgba(20, 20, 25, 0.95) 0%, rgba(10, 10, 12, 0.98) 100%)',
                border: previewProgram.isPopular ? '1px solid var(--accent-lime)' : '1px solid rgba(255,255,255,0.12)',
                borderRadius: '8px',
                padding: '2.25rem 2rem',
                boxShadow: previewProgram.isPopular ? '0 0 35px rgba(255,51,68,0.2)' : '0 15px 40px rgba(0,0,0,0.6)',
                position: 'relative',
              }}
            >
              {previewProgram.badge && (
                <div style={{ marginBottom: '1rem' }}>
                  <span
                    style={{
                      background: 'rgba(255, 51, 68, 0.15)',
                      color: 'var(--accent-lime)',
                      border: '1px solid rgba(255, 51, 68, 0.35)',
                      padding: '0.3rem 0.75rem',
                      borderRadius: '999px',
                      fontSize: '0.72rem',
                      fontFamily: 'var(--font-mono)',
                      fontWeight: 800,
                      textTransform: 'uppercase',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '5px',
                    }}
                  >
                    <Sparkles size={12} />
                    {previewProgram.badge}
                  </span>
                </div>
              )}

              {previewProgram.eyebrow && (
                <span
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.72rem',
                    color: 'var(--accent-lime)',
                    letterSpacing: '0.15em',
                    textTransform: 'uppercase',
                    display: 'block',
                    marginBottom: '0.35rem',
                  }}
                >
                  {previewProgram.eyebrow}
                </span>
              )}

              <h2 style={{ fontFamily: 'var(--font-headline)', fontSize: '1.85rem', fontWeight: 800, color: '#fff', margin: '0 0 0.5rem 0' }}>
                {previewProgram.name}
              </h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', marginBottom: '1.5rem', lineHeight: 1.5 }}>
                {previewProgram.description}
              </p>

              <div style={{ marginBottom: '1.75rem', paddingBottom: '1.5rem', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.5rem' }}>
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: '2rem', fontWeight: 800, color: '#fff' }}>
                    {previewProgram.displayPrice}
                  </span>
                  <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                    / {previewProgram.billingPeriod}
                  </span>
                </div>
                {previewProgram.inrEstimate && (
                  <div style={{ color: 'var(--accent-lime)', fontSize: '0.85rem', fontFamily: 'var(--font-mono)', marginTop: '0.2rem' }}>
                    {previewProgram.inrEstimate}
                  </div>
                )}
              </div>

              {/* Inclusions */}
              <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 1.75rem 0', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {previewProgram.features?.map((feat, i) => (
                  <li key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '0.65rem', color: '#fff', fontSize: '0.88rem' }}>
                    <CheckCircle2 size={16} style={{ color: 'var(--accent-lime)', flexShrink: 0, marginTop: '2px' }} />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>

              <button
                type="button"
                className="btn-primary"
                style={{ width: '100%', justifyContent: 'center' }}
              >
                <span>{previewProgram.cta}</span>
                <ArrowRight size={15} />
              </button>
            </div>

            <div style={{ marginTop: '1.5rem', display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
              <Link to={`/admin/programs/${previewProgram.id}/edit`} className="btn-admin-primary">
                <Pencil size={14} />
                <span>Edit This Program</span>
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          MODAL 2: SAFE REMOVAL CONFIRMATION MODAL
          ========================================================================= */}
      {programToDelete && (
        <div className="admin-modal-overlay" onClick={() => setProgramToDelete(null)}>
          <div className="admin-modal-dialog" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '1rem', color: 'var(--admin-danger)' }}>
              <AlertCircle size={22} />
              <h3 className="admin-modal-title" style={{ margin: 0, color: '#fff' }}>
                Remove Coaching Program?
              </h3>
            </div>

            <div className="admin-modal-body">
              Are you sure you want to remove <strong>"{programToDelete.name}"</strong>?
              <p style={{ marginTop: '0.85rem', fontSize: '0.85rem', color: 'var(--admin-text-secondary)' }}>
                <strong>Safe Archival Guarantee:</strong> If clients have previously purchased this plan, the program will be
                safely archived and hidden from public pages without rewriting or destroying transaction receipts and accounting records.
              </p>
            </div>

            <div className="admin-modal-actions">
              <button
                type="button"
                className="btn-admin-secondary"
                onClick={() => setProgramToDelete(null)}
                disabled={isDeleting}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn-admin-danger"
                onClick={handleConfirmDelete}
                disabled={isDeleting}
              >
                {isDeleting ? 'Removing...' : 'Confirm Removal'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          MODAL 3: MULTI-CURRENCY PRICING SETTINGS MODAL
          ========================================================================= */}
      {showCurrencyModal && (
        <div className="admin-modal-overlay" onClick={() => setShowCurrencyModal(false)}>
          <div
            className="admin-modal-dialog"
            style={{ maxWidth: '620px' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                <Coins size={20} style={{ color: 'var(--admin-lime)' }} />
                <h3 className="admin-modal-title" style={{ margin: 0 }}>
                  Multi-Currency &amp; Pricing Configuration
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowCurrencyModal(false)}
                className="admin-icon-btn"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleSaveCurrencySettings}>
              {/* Default Display Currency */}
              <div className="admin-field-group">
                <label className="admin-field-label">Default Base Display Currency</label>
                <select
                  value={currencyForm.defaultCurrency}
                  onChange={(e) => setCurrencyForm({ ...currencyForm, defaultCurrency: e.target.value })}
                  className="admin-select"
                  style={{ width: '100%', padding: '0.8rem 1rem' }}
                >
                  {ALL_CURRENCIES.map((c) => (
                    <option key={c} value={c}>
                      {c} — Default Base
                    </option>
                  ))}
                </select>
                <span style={{ fontSize: '0.74rem', color: 'var(--admin-text-secondary)', marginTop: '0.3rem' }}>
                  The default currency used for international visitors before they select an alternate currency.
                </span>
              </div>

              {/* Supported Display Currencies */}
              <div className="admin-field-group">
                <label className="admin-field-label">Supported Display Currencies (Visitor Dropdown)</label>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(90px, 1fr))', gap: '0.5rem', marginTop: '0.35rem' }}>
                  {ALL_CURRENCIES.map((c) => {
                    const isChecked = currencyForm.supportedCurrencies.includes(c);
                    return (
                      <label
                        key={c}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.5rem',
                          background: isChecked ? 'rgba(255, 51, 68, 0.12)' : 'rgba(255,255,255,0.04)',
                          border: isChecked ? '1px solid var(--admin-lime)' : '1px solid var(--admin-border)',
                          padding: '0.5rem 0.75rem',
                          borderRadius: '4px',
                          cursor: 'pointer',
                          fontFamily: 'var(--font-mono)',
                          fontSize: '0.8rem',
                          fontWeight: 700,
                        }}
                      >
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={(e) => {
                            const next = e.target.checked
                              ? [...currencyForm.supportedCurrencies, c]
                              : currencyForm.supportedCurrencies.filter((x) => x !== c);
                            setCurrencyForm({ ...currencyForm, supportedCurrencies: next });
                          }}
                        />
                        <span>{c}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* Supported Checkout Currencies */}
              <div className="admin-field-group">
                <label className="admin-field-label">Supported Payment Gateway Checkout Currencies</label>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(90px, 1fr))', gap: '0.5rem', marginTop: '0.35rem' }}>
                  {ALL_CURRENCIES.map((c) => {
                    const isChecked = currencyForm.supportedCheckoutCurrencies.includes(c);
                    return (
                      <label
                        key={c}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.5rem',
                          background: isChecked ? 'rgba(255, 51, 68, 0.12)' : 'rgba(255,255,255,0.04)',
                          border: isChecked ? '1px solid var(--admin-lime)' : '1px solid var(--admin-border)',
                          padding: '0.5rem 0.75rem',
                          borderRadius: '4px',
                          cursor: 'pointer',
                          fontFamily: 'var(--font-mono)',
                          fontSize: '0.8rem',
                          fontWeight: 700,
                        }}
                      >
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={(e) => {
                            const next = e.target.checked
                              ? [...currencyForm.supportedCheckoutCurrencies, c]
                              : currencyForm.supportedCheckoutCurrencies.filter((x) => x !== c);
                            setCurrencyForm({ ...currencyForm, supportedCheckoutCurrencies: next });
                          }}
                        />
                        <span>{c}</span>
                      </label>
                    );
                  })}
                </div>
                <span style={{ fontSize: '0.74rem', color: 'var(--admin-text-secondary)', marginTop: '0.3rem' }}>
                  Currencies your payment gateway (e.g. Razorpay / Stripe) is verified to directly collect.
                </span>
              </div>

              {/* Optional Conversion Markup */}
              <div className="admin-field-group">
                <label className="admin-field-label">Optional Conversion Markup % (Default: 0%)</label>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  max="20"
                  value={currencyForm.markupPercent}
                  onChange={(e) => setCurrencyForm({ ...currencyForm, markupPercent: parseFloat(e.target.value) || 0 })}
                  className="admin-input"
                  placeholder="0.0"
                />
                <span style={{ fontSize: '0.74rem', color: 'var(--admin-text-secondary)', marginTop: '0.3rem' }}>
                  Leave at 0% for pure baseline market exchange rate without foreign conversion surcharge.
                </span>
              </div>

              {/* Actions */}
              <div className="admin-modal-actions" style={{ marginTop: '2rem' }}>
                <button
                  type="button"
                  className="btn-admin-secondary"
                  onClick={() => setShowCurrencyModal(false)}
                  disabled={isSavingCurrency}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-admin-primary"
                  disabled={isSavingCurrency}
                >
                  {isSavingCurrency ? 'Saving...' : 'Save Configuration'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
