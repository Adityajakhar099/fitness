import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Save,
  Plus,
  Trash2,
  ChevronUp,
  ChevronDown,
  Sparkles,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Eye,
  Check,
  Zap,
  ArrowRight,
  Lock,
} from 'lucide-react';
import { useAdminAuth } from '../../context/AdminAuthContext';
import '../../styles/admin.css';

const DEFAULT_CURRENCIES = ['AUD', 'INR', 'USD', 'GBP', 'EUR', 'CAD', 'SGD'];

const BADGE_PRESETS = [
  'MOST POPULAR',
  'SERIOUS TRANSFORMATIONS',
  'LIMITED SPOTS',
  'ELITE TIER',
  'RECOMMENDED',
];

export function AdminProgramForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { authFetch } = useAdminAuth();
  const isEditing = Boolean(id);

  const [formData, setFormData] = useState({
    name: '',
    eyebrow: '',
    badge: '',
    description: '',
    detailedDescription: '',
    basePrice: '',
    baseCurrency: 'AUD',
    billingPeriod: 'Per month',
    billingType: 'one_time',
    features: ['Custom workout plan', 'Custom nutrition protocol', 'Weekly check-ins'],
    guaranteeAvailable: false,
    guaranteeStatus: 'Results Guarantee available as add-on',
    cta: 'Apply for Coaching',
    ctaAction: 'checkout',
    isPopular: false,
    isBlueprint: false,
    displayOrder: 1,
    isPublished: true,
  });

  const [newFeatureText, setNewFeatureText] = useState('');
  const [isLoading, setIsLoading] = useState(isEditing);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    document.title = isEditing ? 'Edit Program // Coach Utsav Admin' : 'Add Program // Coach Utsav Admin';
    if (isEditing) {
      loadProgram();
    }
  }, [id]);

  const loadProgram = async () => {
    setIsLoading(true);
    setErrorMessage('');

    try {
      const res = await authFetch(`/api/admin/programs/${id}`);
      if (!res.ok) throw new Error('Failed to retrieve program details.');
      const data = await res.json();
      const p = data.program;

      setFormData({
        name: p.name || '',
        eyebrow: p.eyebrow || '',
        badge: p.badge || '',
        description: p.description || '',
        detailedDescription: p.detailedDescription || '',
        basePrice: p.basePrice || '',
        baseCurrency: p.baseCurrency || 'AUD',
        billingPeriod: p.billingPeriod || 'Per month',
        billingType: p.billingType || 'one_time',
        features: Array.isArray(p.features) ? p.features : [],
        guaranteeAvailable: Boolean(p.guaranteeAvailable),
        guaranteeStatus: p.guaranteeStatus || '',
        cta: p.cta || 'Apply for Coaching',
        ctaAction: p.ctaAction || 'checkout',
        isPopular: Boolean(p.isPopular),
        isBlueprint: Boolean(p.isBlueprint),
        displayOrder: p.displayOrder || 1,
        isPublished: Boolean(p.isPublished),
      });
    } catch (err) {
      setErrorMessage(err.message || 'Error loading program details.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddFeature = (e) => {
    e.preventDefault();
    const clean = newFeatureText.trim();
    if (!clean) return;
    setFormData((prev) => ({
      ...prev,
      features: [...prev.features, clean],
    }));
    setNewFeatureText('');
  };

  const handleRemoveFeature = (index) => {
    setFormData((prev) => ({
      ...prev,
      features: prev.features.filter((_, i) => i !== index),
    }));
  };

  const handleMoveFeature = (index, direction) => {
    const target = direction === 'up' ? index - 1 : index + 1;
    if (target < 0 || target >= formData.features.length) return;
    const nextFeatures = [...formData.features];
    const [moved] = nextFeatures.splice(index, 1);
    nextFeatures.splice(target, 0, moved);
    setFormData((prev) => ({ ...prev, features: nextFeatures }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    if (!formData.name.trim()) {
      setErrorMessage('Program name is required.');
      return;
    }

    const priceNum = Number(formData.basePrice);
    if (isNaN(priceNum) || priceNum < 0) {
      setErrorMessage('Please enter a valid non-negative base price.');
      return;
    }

    if (formData.features.length === 0) {
      setErrorMessage('Please add at least one feature/inclusion for this coaching program.');
      return;
    }

    setIsSubmitting(true);

    try {
      const payload = {
        name: formData.name.trim(),
        eyebrow: formData.eyebrow.trim() || null,
        badge: formData.badge.trim() || null,
        description: formData.description.trim(),
        detailed_description: formData.detailedDescription.trim(),
        base_price: priceNum,
        base_currency: formData.baseCurrency,
        billing_period: formData.billingPeriod.trim(),
        billing_type: formData.billingType,
        features: formData.features,
        guarantee_available: formData.guaranteeAvailable ? 1 : 0,
        guarantee_status: formData.guaranteeStatus.trim() || (formData.guaranteeAvailable ? 'Results Guarantee available as add-on' : 'Results Guarantee not available'),
        cta_text: formData.cta.trim(),
        cta_action: formData.ctaAction,
        is_popular: formData.isPopular ? 1 : 0,
        is_blueprint: formData.isBlueprint ? 1 : 0,
        display_order: Number(formData.displayOrder) || 1,
        is_published: formData.isPublished ? 1 : 0,
      };

      const url = isEditing ? `/api/admin/programs/${id}` : '/api/admin/programs';
      const method = isEditing ? 'PUT' : 'POST';

      const res = await authFetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || 'Failed to save program details.');
      }

      const resData = await res.json();
      setSuccessMessage(resData.message || 'Program saved successfully!');
      setTimeout(() => {
        navigate('/admin/programs');
      }, 1200);
    } catch (err) {
      setErrorMessage(err.message || 'Error occurred while saving program.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="admin-page-container" style={{ textAlign: 'center', padding: '5rem 1rem' }}>
        <div style={{ color: 'var(--admin-lime)', fontFamily: 'monospace', letterSpacing: '0.15em' }}>
          LOADING PROGRAM DATA...
        </div>
      </div>
    );
  }

  return (
    <div className="admin-page-container">
      {/* Header */}
      <div className="admin-page-header">
        <div>
          <Link
            to="/admin/programs"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.45rem',
              color: 'var(--admin-text-secondary)',
              fontFamily: 'var(--font-mono)',
              fontSize: '0.76rem',
              textTransform: 'uppercase',
              marginBottom: '0.5rem',
            }}
          >
            <ArrowLeft size={14} />
            <span>Back to Programs</span>
          </Link>
          <h1 className="admin-page-title">
            {isEditing ? `Edit Program: ${formData.name || 'Untitled'}` : 'Create Coaching Program'}
          </h1>
          <p className="admin-page-subtitle">
            Configure pricing tier, inclusions, Results Guarantee eligibility, and live presentation.
          </p>
        </div>

        <div className="admin-header-actions">
          <Link to="/admin/programs" className="btn-admin-secondary">
            Cancel
          </Link>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={isSubmitting}
            className="btn-admin-primary"
            id="btn-save-program"
          >
            <Save size={16} />
            <span>{isSubmitting ? 'Saving...' : isEditing ? 'Save Changes' : 'Publish Program'}</span>
          </button>
        </div>
      </div>

      {/* Alerts */}
      {errorMessage && (
        <div className="admin-alert-banner is-error">
          <AlertCircle size={18} />
          <span>{errorMessage}</span>
        </div>
      )}

      {successMessage && (
        <div className="admin-alert-banner is-success">
          <CheckCircle2 size={18} />
          <span>{successMessage}</span>
        </div>
      )}

      {/* Main 2-Column Form Layout: Form Fields on Left, Real-Time Card Preview on Right */}
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.4fr) minmax(360px, 1fr)', gap: '2.5rem', alignItems: 'start' }}>
        <form onSubmit={handleSubmit} className="admin-form-container">
          {/* Section 1: Tier Overview */}
          <div className="admin-form-section">
            <div className="admin-form-section-header">
              <h2 className="admin-form-section-title">1. Program Overview</h2>
            </div>

            <div className="admin-form-grid-2">
              <div className="admin-field-group">
                <label className="admin-field-label">Program Name *</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="admin-input"
                  placeholder="e.g. The Framework"
                />
              </div>

              <div className="admin-field-group">
                <label className="admin-field-label">Eyebrow / Sub-Label</label>
                <input
                  type="text"
                  value={formData.eyebrow}
                  onChange={(e) => setFormData({ ...formData, eyebrow: e.target.value })}
                  className="admin-input"
                  placeholder="e.g. START HERE or ELITE PROTOCOL"
                />
              </div>
            </div>

            {/* Optional Badge */}
            <div className="admin-field-group">
              <label className="admin-field-label">Highlight Badge (Optional)</label>
              <input
                type="text"
                value={formData.badge}
                onChange={(e) => setFormData({ ...formData, badge: e.target.value })}
                className="admin-input"
                placeholder="e.g. MOST POPULAR, SERIOUS TRANSFORMATIONS"
              />
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginTop: '0.5rem' }}>
                <span style={{ fontSize: '0.72rem', color: 'var(--admin-text-secondary)', marginRight: '0.25rem' }}>Presets:</span>
                {BADGE_PRESETS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setFormData({ ...formData, badge: preset })}
                    style={{
                      background: formData.badge === preset ? 'rgba(255, 51, 68, 0.2)' : 'rgba(255,255,255,0.06)',
                      border: formData.badge === preset ? '1px solid var(--admin-lime)' : '1px solid var(--admin-border)',
                      color: formData.badge === preset ? 'var(--admin-lime)' : 'var(--admin-text-secondary)',
                      borderRadius: '3px',
                      padding: '0.2rem 0.55rem',
                      fontSize: '0.68rem',
                      fontFamily: 'var(--font-mono)',
                      cursor: 'pointer',
                    }}
                  >
                    {preset}
                  </button>
                ))}
                {formData.badge && (
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, badge: '' })}
                    style={{ background: 'none', border: 'none', color: 'var(--admin-danger)', fontSize: '0.7rem', cursor: 'pointer' }}
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>

            <div className="admin-field-group">
              <label className="admin-field-label">Short Description (Card Pitch) *</label>
              <input
                type="text"
                required
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="admin-input"
                placeholder="e.g. A month at a time. Build the habit."
              />
            </div>

            <div className="admin-field-group">
              <label className="admin-field-label">Detailed Description (Full Protocol Note)</label>
              <textarea
                value={formData.detailedDescription}
                onChange={(e) => setFormData({ ...formData, detailedDescription: e.target.value })}
                className="admin-textarea"
                rows={3}
                placeholder="In-depth details, target athlete profile, methodology overview..."
              />
            </div>
          </div>

          {/* Section 2: Pricing & Billing */}
          <div className="admin-form-section">
            <div className="admin-form-section-header">
              <h2 className="admin-form-section-title">2. Pricing &amp; Billing Schedule</h2>
            </div>

            <div className="admin-form-grid-2">
              <div className="admin-field-group">
                <label className="admin-field-label">Base Price *</label>
                <input
                  type="number"
                  min="0"
                  step="any"
                  required
                  value={formData.basePrice}
                  onChange={(e) => setFormData({ ...formData, basePrice: e.target.value })}
                  className="admin-input"
                  placeholder="249"
                />
              </div>

              <div className="admin-field-group">
                <label className="admin-field-label">Base Reference Currency *</label>
                <select
                  value={formData.baseCurrency}
                  onChange={(e) => setFormData({ ...formData, baseCurrency: e.target.value })}
                  className="admin-select"
                  style={{ width: '100%', padding: '0.82rem 1rem' }}
                >
                  {DEFAULT_CURRENCIES.map((curr) => (
                    <option key={curr} value={curr}>
                      {curr}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="admin-form-grid-2">
              <div className="admin-field-group">
                <label className="admin-field-label">Billing Period Display *</label>
                <input
                  type="text"
                  required
                  value={formData.billingPeriod}
                  onChange={(e) => setFormData({ ...formData, billingPeriod: e.target.value })}
                  className="admin-input"
                  placeholder="e.g. Per month, For 1 week, For 4 months"
                />
              </div>

              <div className="admin-field-group">
                <label className="admin-field-label">Billing Structure *</label>
                <select
                  value={formData.billingType}
                  onChange={(e) => setFormData({ ...formData, billingType: e.target.value })}
                  className="admin-select"
                  style={{ width: '100%', padding: '0.82rem 1rem' }}
                >
                  <option value="one_time">One-Time Fixed Commitment</option>
                  <option value="recurring">Automatic Recurring Subscription</option>
                </select>
              </div>
            </div>
          </div>

          {/* Section 3: Features & Inclusions List */}
          <div className="admin-form-section">
            <div className="admin-form-section-header">
              <h2 className="admin-form-section-title">3. Included Features &amp; Deliverables</h2>
            </div>

            <div style={{ marginBottom: '1.25rem' }}>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <input
                  type="text"
                  value={newFeatureText}
                  onChange={(e) => setNewFeatureText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddFeature(e);
                    }
                  }}
                  className="admin-input"
                  placeholder="Type an inclusion (e.g. Weekly written check-ins)..."
                  style={{ flex: 1 }}
                />
                <button
                  type="button"
                  onClick={handleAddFeature}
                  className="btn-admin-primary"
                  style={{ whiteSpace: 'nowrap' }}
                >
                  <Plus size={15} />
                  <span>Add Feature</span>
                </button>
              </div>
            </div>

            {formData.features.length === 0 ? (
              <div style={{ color: 'var(--admin-text-muted)', fontSize: '0.85rem', padding: '1rem', border: '1px dashed var(--admin-border)', borderRadius: '4px', textAlign: 'center' }}>
                No features added yet. Add at least one feature deliverable above.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {formData.features.map((feat, idx) => (
                  <div
                    key={idx}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.75rem',
                      background: 'rgba(255,255,255,0.04)',
                      border: '1px solid var(--admin-border)',
                      borderRadius: '4px',
                      padding: '0.65rem 0.85rem',
                    }}
                  >
                    <CheckCircle2 size={16} style={{ color: 'var(--admin-lime)', flexShrink: 0 }} />
                    <input
                      type="text"
                      value={feat}
                      onChange={(e) => {
                        const updated = [...formData.features];
                        updated[idx] = e.target.value;
                        setFormData({ ...formData, features: updated });
                      }}
                      style={{
                        background: 'transparent',
                        border: 'none',
                        color: '#fff',
                        fontSize: '0.88rem',
                        flex: 1,
                        outline: 'none',
                      }}
                    />
                    <div style={{ display: 'flex', alignItems: 'center', gap: '2px' }}>
                      <button
                        type="button"
                        onClick={() => handleMoveFeature(idx, 'up')}
                        disabled={idx === 0}
                        style={{ background: 'none', border: 'none', color: idx === 0 ? 'rgba(255,255,255,0.1)' : 'var(--admin-text-secondary)', cursor: idx === 0 ? 'default' : 'pointer' }}
                        title="Move feature up"
                      >
                        <ChevronUp size={15} />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleMoveFeature(idx, 'down')}
                        disabled={idx === formData.features.length - 1}
                        style={{ background: 'none', border: 'none', color: idx === formData.features.length - 1 ? 'rgba(255,255,255,0.1)' : 'var(--admin-text-secondary)', cursor: idx === formData.features.length - 1 ? 'default' : 'pointer' }}
                        title="Move feature down"
                      >
                        <ChevronDown size={15} />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRemoveFeature(idx)}
                        style={{ background: 'none', border: 'none', color: 'var(--admin-danger)', cursor: 'pointer', marginLeft: '0.35rem' }}
                        title="Remove feature"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Section 4: Results Guarantee & CTA */}
          <div className="admin-form-section">
            <div className="admin-form-section-header">
              <h2 className="admin-form-section-title">4. Results Guarantee &amp; Call to Action</h2>
            </div>

            <div className="admin-toggle-row">
              <div className="admin-toggle-info">
                <span className="admin-toggle-title">Results Guarantee Available</span>
                <span className="admin-toggle-desc">
                  Enable the 4-month Results Guarantee badge and add-on protocol for this coaching tier.
                </span>
              </div>
              <input
                type="checkbox"
                checked={formData.guaranteeAvailable}
                onChange={(e) => setFormData({ ...formData, guaranteeAvailable: e.target.checked })}
                style={{ width: '18px', height: '18px', cursor: 'pointer', accentColor: 'var(--admin-lime)' }}
              />
            </div>

            <div className="admin-field-group">
              <label className="admin-field-label">Guarantee Status Label</label>
              <input
                type="text"
                value={formData.guaranteeStatus}
                onChange={(e) => setFormData({ ...formData, guaranteeStatus: e.target.value })}
                className="admin-input"
                placeholder={formData.guaranteeAvailable ? 'Results Guarantee available as add-on' : 'Results Guarantee not available (duration too short)'}
              />
            </div>

            <div className="admin-form-grid-2">
              <div className="admin-field-group">
                <label className="admin-field-label">CTA Button Text *</label>
                <input
                  type="text"
                  required
                  value={formData.cta}
                  onChange={(e) => setFormData({ ...formData, cta: e.target.value })}
                  className="admin-input"
                  placeholder="e.g. Apply for The Framework"
                />
              </div>

              <div className="admin-field-group">
                <label className="admin-field-label">CTA Action Destination *</label>
                <select
                  value={formData.ctaAction}
                  onChange={(e) => setFormData({ ...formData, ctaAction: e.target.value })}
                  className="admin-select"
                  style={{ width: '100%', padding: '0.82rem 1rem' }}
                >
                  <option value="checkout">Direct Online Enrollment &amp; Payment</option>
                  <option value="inquire">Consultation Inquiry Form (/inquire)</option>
                </select>
              </div>
            </div>
          </div>

          {/* Section 5: Presentation & Publication */}
          <div className="admin-form-section">
            <div className="admin-form-section-header">
              <h2 className="admin-form-section-title">5. Presentation &amp; Publication Status</h2>
            </div>

            <div className="admin-form-grid-2">
              <div className="admin-field-group">
                <label className="admin-field-label">Display Order Sequence</label>
                <input
                  type="number"
                  min="1"
                  value={formData.displayOrder}
                  onChange={(e) => setFormData({ ...formData, displayOrder: parseInt(e.target.value, 10) || 1 })}
                  className="admin-input"
                />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem', paddingTop: '1.6rem' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={formData.isPopular}
                    onChange={(e) => setFormData({ ...formData, isPopular: e.target.checked })}
                    style={{ accentColor: 'var(--admin-lime)' }}
                  />
                  <span style={{ fontSize: '0.85rem', color: '#fff', fontWeight: 600 }}>
                    Highlight as Featured / Most Popular Tier
                  </span>
                </label>
              </div>
            </div>

            <div className="admin-toggle-row">
              <div className="admin-toggle-info">
                <span className="admin-toggle-title">Publish to Live Website</span>
                <span className="admin-toggle-desc">
                  When enabled, this program will appear immediately on the public /programs page.
                </span>
              </div>
              <input
                type="checkbox"
                checked={formData.isPublished}
                onChange={(e) => setFormData({ ...formData, isPublished: e.target.checked })}
                style={{ width: '20px', height: '20px', cursor: 'pointer', accentColor: 'var(--admin-lime)' }}
              />
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '1rem', marginTop: '1rem' }}>
            <Link to="/admin/programs" className="btn-admin-secondary">
              Cancel
            </Link>
            <button
              type="submit"
              disabled={isSubmitting}
              className="btn-admin-primary"
              style={{ padding: '0.9rem 2rem' }}
            >
              <Save size={16} />
              <span>{isSubmitting ? 'Saving Program...' : isEditing ? 'Save Changes' : 'Publish Program'}</span>
            </button>
          </div>
        </form>

        {/* Live Interactive Card Preview on Right Side */}
        <div style={{ position: 'sticky', top: '100px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.85rem' }}>
            <Eye size={16} style={{ color: 'var(--admin-lime)' }} />
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.78rem', letterSpacing: '0.12em', color: 'var(--admin-text-secondary)', textTransform: 'uppercase' }}>
              Live Public Card Preview
            </span>
          </div>

          <div
            style={{
              background: 'linear-gradient(180deg, rgba(20, 20, 25, 0.95) 0%, rgba(10, 10, 12, 0.98) 100%)',
              border: formData.isPopular ? '1px solid var(--accent-lime)' : '1px solid rgba(255,255,255,0.12)',
              borderRadius: '8px',
              padding: '2.5rem 2rem',
              boxShadow: formData.isPopular ? '0 0 35px rgba(255,51,68,0.25)' : '0 15px 40px rgba(0,0,0,0.6)',
              position: 'relative',
              transition: 'all 0.3s ease',
            }}
          >
            {/* Badge */}
            {formData.badge && (
              <div style={{ marginBottom: '1.25rem' }}>
                <span
                  style={{
                    background: 'rgba(255, 51, 68, 0.15)',
                    color: 'var(--accent-lime)',
                    border: '1px solid rgba(255, 51, 68, 0.35)',
                    padding: '0.35rem 0.8rem',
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
                  {formData.badge}
                </span>
              </div>
            )}

            {/* Eyebrow */}
            {formData.eyebrow && (
              <span
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.72rem',
                  color: 'var(--accent-lime)',
                  letterSpacing: '0.15em',
                  textTransform: 'uppercase',
                  display: 'block',
                  marginBottom: '0.45rem',
                }}
              >
                {formData.eyebrow}
              </span>
            )}

            {/* Title & Desc */}
            <h2 style={{ fontFamily: 'var(--font-headline)', fontSize: '2rem', fontWeight: 800, color: '#fff', margin: '0 0 0.5rem 0' }}>
              {formData.name || 'Program Title'}
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', marginBottom: '1.5rem', lineHeight: 1.5 }}>
              {formData.description || 'Program brief tagline description will appear here.'}
            </p>

            {/* Price Row */}
            <div style={{ marginBottom: '1.75rem', paddingBottom: '1.5rem', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.5rem' }}>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: '2.1rem', fontWeight: 800, color: '#fff' }}>
                  {formData.baseCurrency} {formData.basePrice || '0'}
                </span>
                <span style={{ color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
                  / {formData.billingPeriod}
                </span>
              </div>
            </div>

            {/* Features */}
            <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 2rem 0', display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              {formData.features.map((f, i) => (
                <li key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '0.65rem', color: '#fff', fontSize: '0.88rem' }}>
                  <Check size={16} style={{ color: 'var(--accent-lime)', flexShrink: 0, marginTop: '2px' }} />
                  <span>{f}</span>
                </li>
              ))}
            </ul>

            {/* Guarantee Status */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                fontSize: '0.78rem',
                fontFamily: 'var(--font-mono)',
                color: formData.guaranteeAvailable ? 'var(--accent-lime)' : 'var(--text-muted)',
                marginBottom: '1.75rem',
              }}
            >
              {formData.guaranteeAvailable ? (
                <>
                  <ShieldCheck size={15} />
                  <span>{formData.guaranteeStatus || 'Results Guarantee available as add-on'}</span>
                </>
              ) : (
                <>
                  <Lock size={14} />
                  <span>{formData.guaranteeStatus || 'Results Guarantee not available'}</span>
                </>
              )}
            </div>

            {/* CTA */}
            <button
              type="button"
              className="btn-primary"
              style={{ width: '100%', justifyContent: 'center' }}
            >
              <span>{formData.cta || 'Apply for Coaching'}</span>
              <ArrowRight size={16} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
