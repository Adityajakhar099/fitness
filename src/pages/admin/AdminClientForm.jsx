import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Save,
  Upload,
  CheckCircle2,
  AlertCircle,
  Eye,
  Camera,
  Layers,
  Sparkles,
  ShieldCheck,
} from 'lucide-react';
import { useAdminAuth } from '../../context/AdminAuthContext';
import { BeforeAfterSlider } from '../../components/BeforeAfterSlider';
import '../../styles/admin.css';

export function AdminClientForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const { authFetch } = useAdminAuth();

  const beforeFileInputRef = useRef(null);
  const afterFileInputRef = useRef(null);

  const [formData, setFormData] = useState({
    client_name: '',
    category: 'CLIENT TRANSFORMATION // RECOMP',
    eyebrow: 'CLIENT TRANSFORMATION // RECOMP',
    headline: '',
    headline_accent: '',
    quote: '',
    full_story: '',
    coach_name: 'Utsav',
    is_slider: true,
    before_image: '',
    after_image: '',
    before_label: 'INITIAL // JAN',
    after_label: 'CONTINUE // MAY',
    before_caption: 'DAY 01 BASELINE',
    after_caption: 'REAL WORK RESULT',
    duration: '2 MONTHS',
    pod_badge: '2 MO RECOMP',
    timeline: 'January — May (2 Mo)',
    approach: 'Personalized Diet Plan',
    foundation: 'Zero Starvation • Injury-Aware',
    waist_drop: '-3.5 Inches',
    adherence: '96% Weekly Logs',
    is_published: true,
    is_featured_wheel: true,
    has_client_consent: true,
  });

  const [beforePreview, setBeforePreview] = useState('');
  const [afterPreview, setAfterPreview] = useState('');
  const [uploadingBefore, setUploadingBefore] = useState(false);
  const [uploadingAfter, setUploadingAfter] = useState(false);

  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    document.title = isEdit
      ? 'Edit Client Record // Coach Utsav Admin'
      : 'Add New Client // Coach Utsav Admin';

    if (isEdit && id) {
      loadClientData(id);
    }
  }, [id, isEdit]);

  const loadClientData = async (clientId) => {
    setIsLoading(true);
    setErrorMessage('');

    try {
      const res = await authFetch(`/api/admin/transformations/${clientId}`);
      if (!res.ok) throw new Error('Could not find requested transformation.');

      const data = await res.json();
      const c = data.client;

      setFormData({
        client_name: c.clientName || '',
        category: c.category || 'CLIENT TRANSFORMATION // RECOMP',
        eyebrow: c.eyebrow || c.category || 'CLIENT TRANSFORMATION // RECOMP',
        headline: c.headline || '',
        headline_accent: c.headlineAccent || '',
        quote: c.quote || '',
        full_story: c.fullStory || '',
        coach_name: c.coachName || 'Utsav',
        is_slider: c.isSlider !== undefined ? c.isSlider : true,
        before_image: c.beforeImage || '',
        after_image: c.afterImage || '',
        before_label: c.sliderData?.beforeLabel || 'INITIAL // JAN',
        after_label: c.sliderData?.afterLabel || 'CONTINUE // MAY',
        before_caption: c.sliderData?.beforeCaption || 'DAY 01 BASELINE',
        after_caption: c.sliderData?.afterCaption || 'REAL WORK RESULT',
        duration: c.duration || '2 MONTHS',
        pod_badge: c.podBadge || '2 MO RECOMP',
        timeline: c.timeline || '',
        approach: c.approach || '',
        foundation: c.foundation || '',
        waist_drop: c.waistDrop || '',
        adherence: c.adherence || '',
        is_published: c.isPublished !== undefined ? c.isPublished : true,
        is_featured_wheel: c.isFeaturedWheel !== undefined ? c.isFeaturedWheel : true,
        has_client_consent: c.hasClientConsent !== undefined ? c.hasClientConsent : true,
      });

      if (c.beforeImage) setBeforePreview(c.beforeImage);
      if (c.afterImage) setAfterPreview(c.afterImage);
    } catch (err) {
      setErrorMessage(err.message || 'Error loading client data.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  // Image Upload handler
  const handlePhotoUpload = async (file, field) => {
    if (!file) return;

    if (field === 'initial') setUploadingBefore(true);
    if (field === 'current') setUploadingAfter(true);

    const data = new FormData();
    data.append('photo', file);

    try {
      const res = await authFetch('/api/admin/upload', {
        method: 'POST',
        body: data,
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.error || 'Failed to upload photograph.');

      if (field === 'initial') {
        setFormData((prev) => ({ ...prev, before_image: result.url }));
        setBeforePreview(result.url);
      } else {
        setFormData((prev) => ({ ...prev, after_image: result.url }));
        setAfterPreview(result.url);
      }
    } catch (err) {
      setErrorMessage(err.message || 'Image upload error.');
    } finally {
      if (field === 'initial') setUploadingBefore(false);
      if (field === 'current') setUploadingAfter(false);
    }
  };

  const handleSubmit = async (e, overridePublished = null) => {
    if (e) e.preventDefault();

    if (!formData.client_name.trim()) {
      setErrorMessage('Please enter the client name.');
      return;
    }
    if (!formData.headline.trim()) {
      setErrorMessage('Please enter a headline for the transformation.');
      return;
    }
    if (!formData.quote.trim()) {
      setErrorMessage('Please enter a quote or client summary.');
      return;
    }

    setIsSaving(true);
    setErrorMessage('');
    setSuccessMessage('');

    const payload = {
      ...formData,
      is_published: overridePublished !== null ? overridePublished : formData.is_published,
    };

    try {
      const endpoint = isEdit
        ? `/api/admin/transformations/${id}`
        : '/api/admin/transformations';

      const res = await authFetch(endpoint, {
        method: isEdit ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save transformation record.');

      setSuccessMessage(data.message || 'Transformation saved successfully!');
      window.dispatchEvent(new CustomEvent('transformations-updated'));

      setTimeout(() => {
        navigate('/admin/clients');
      }, 1200);
    } catch (err) {
      setErrorMessage(err.message || 'Error saving to database.');
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div style={{ textAlign: 'center', padding: '5rem', color: 'var(--admin-text-muted)' }}>
        Loading client record...
      </div>
    );
  }

  return (
    <div className="admin-client-form-page">
      {/* Header */}
      <div className="admin-page-header">
        <div>
          <Link
            to="/admin/clients"
            style={{
              color: 'var(--admin-text-muted)',
              fontFamily: 'var(--font-mono, monospace)',
              fontSize: '0.75rem',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.35rem',
              marginBottom: '0.5rem',
              textDecoration: 'none',
            }}
          >
            <ArrowLeft size={14} />
            <span>Back to All Clients</span>
          </Link>
          <h1 className="admin-page-title">
            {isEdit ? `EDIT // ${formData.client_name || 'CLIENT'}` : 'ADD NEW CLIENT TRANSFORMATION'}
          </h1>
          <p className="admin-page-subtitle">
            Upload transformation photos, specify metrics, and configure circular wheel display.
          </p>
        </div>

        <div className="admin-header-actions">
          <button
            type="button"
            className="btn-admin-secondary"
            onClick={(e) => handleSubmit(e, false)}
            disabled={isSaving}
            id="btn-save-draft"
          >
            <span>Save as Draft</span>
          </button>
          <button
            type="button"
            className="btn-admin-primary"
            onClick={(e) => handleSubmit(e, true)}
            disabled={isSaving}
            id="btn-save-publish"
          >
            <Save size={15} />
            <span>{isSaving ? 'Saving...' : 'Save & Publish Live'}</span>
          </button>
        </div>
      </div>

      {/* Alerts */}
      {errorMessage && (
        <div className="admin-alert-banner is-error" role="alert">
          <AlertCircle size={18} style={{ flexShrink: 0 }} />
          <span>{errorMessage}</span>
        </div>
      )}

      {successMessage && (
        <div className="admin-alert-banner is-success" role="alert">
          <CheckCircle2 size={18} style={{ flexShrink: 0 }} />
          <span>{successMessage}</span>
        </div>
      )}

      <form onSubmit={(e) => handleSubmit(e, formData.is_published)}>
        <div className="admin-form-container">
          {/* Section 1: Photographs */}
          <div className="admin-form-section">
            <div className="admin-form-section-header">
              <h2 className="admin-form-section-title">01. TRANSFORMATION PHOTOGRAPHS</h2>
              <span className="admin-page-eyebrow">HIGH RESOLUTION IMAGERY</span>
            </div>

            <div className="admin-photo-uploads-grid">
              {/* Initial Photo */}
              <div className="admin-photo-card">
                <span className="admin-field-label">INITIAL PHOTOGRAPH (BEFORE) *</span>
                <div className="admin-photo-preview-box">
                  {beforePreview ? (
                    <img
                      src={beforePreview}
                      alt="Before Preview"
                      className="admin-photo-preview-img"
                      onError={(e) => {
                        e.currentTarget.src = '/images/prateek-before.jpg';
                      }}
                    />
                  ) : (
                    <div className="admin-photo-empty">
                      <Camera size={32} />
                      <span style={{ fontSize: '0.85rem' }}>No Before Photo Selected</span>
                    </div>
                  )}
                </div>

                <input
                  ref={beforeFileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="admin-file-hidden"
                  onChange={(e) => handlePhotoUpload(e.target.files?.[0], 'initial')}
                />

                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button
                    type="button"
                    className="btn-admin-secondary"
                    style={{ flex: 1, justifyContent: 'center' }}
                    onClick={() => beforeFileInputRef.current?.click()}
                    disabled={uploadingBefore}
                  >
                    <Upload size={14} />
                    <span>{uploadingBefore ? 'Uploading...' : 'Upload Initial Photo'}</span>
                  </button>
                </div>

                <div className="admin-form-grid-2" style={{ marginTop: '0.5rem' }}>
                  <div className="admin-field-group">
                    <label className="admin-field-label">Label</label>
                    <input
                      type="text"
                      name="before_label"
                      className="admin-input"
                      value={formData.before_label}
                      onChange={handleChange}
                      placeholder="INITIAL // JAN"
                    />
                  </div>
                  <div className="admin-field-group">
                    <label className="admin-field-label">Caption</label>
                    <input
                      type="text"
                      name="before_caption"
                      className="admin-input"
                      value={formData.before_caption}
                      onChange={handleChange}
                      placeholder="DAY 01 BASELINE"
                    />
                  </div>
                </div>
              </div>

              {/* Current Photo */}
              <div className="admin-photo-card">
                <span className="admin-field-label">CURRENT PHOTOGRAPH (AFTER / RESULT) *</span>
                <div className="admin-photo-preview-box">
                  {afterPreview ? (
                    <img
                      src={afterPreview}
                      alt="After Preview"
                      className="admin-photo-preview-img"
                      onError={(e) => {
                        e.currentTarget.src = '/images/prateek-after.jpg';
                      }}
                    />
                  ) : (
                    <div className="admin-photo-empty">
                      <Camera size={32} />
                      <span style={{ fontSize: '0.85rem' }}>No After Photo Selected</span>
                    </div>
                  )}
                </div>

                <input
                  ref={afterFileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="admin-file-hidden"
                  onChange={(e) => handlePhotoUpload(e.target.files?.[0], 'current')}
                />

                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button
                    type="button"
                    className="btn-admin-secondary"
                    style={{ flex: 1, justifyContent: 'center' }}
                    onClick={() => afterFileInputRef.current?.click()}
                    disabled={uploadingAfter}
                  >
                    <Upload size={14} />
                    <span>{uploadingAfter ? 'Uploading...' : 'Upload Current Photo'}</span>
                  </button>
                </div>

                <div className="admin-form-grid-2" style={{ marginTop: '0.5rem' }}>
                  <div className="admin-field-group">
                    <label className="admin-field-label">Label</label>
                    <input
                      type="text"
                      name="after_label"
                      className="admin-input"
                      value={formData.after_label}
                      onChange={handleChange}
                      placeholder="CONTINUE // MAY"
                    />
                  </div>
                  <div className="admin-field-group">
                    <label className="admin-field-label">Caption</label>
                    <input
                      type="text"
                      name="after_caption"
                      className="admin-input"
                      value={formData.after_caption}
                      onChange={handleChange}
                      placeholder="REAL WORK RESULT"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Section 2: Client Profile & Story */}
          <div className="admin-form-section">
            <div className="admin-form-section-header">
              <h2 className="admin-form-section-title">02. CLIENT DETAILS &amp; EDITORIAL STORY</h2>
              <span className="admin-page-eyebrow">CASE OVERVIEW</span>
            </div>

            <div className="admin-form-grid-2">
              <div className="admin-field-group">
                <label className="admin-field-label" htmlFor="client_name">
                  Client Name *
                </label>
                <input
                  id="client_name"
                  type="text"
                  name="client_name"
                  className="admin-input"
                  value={formData.client_name}
                  onChange={handleChange}
                  placeholder="e.g. Prateek or Dev"
                  required
                />
              </div>

              <div className="admin-field-group">
                <label className="admin-field-label" htmlFor="category">
                  Transformation Category *
                </label>
                <input
                  id="category"
                  type="text"
                  name="category"
                  className="admin-input"
                  value={formData.category}
                  onChange={handleChange}
                  placeholder="e.g. CLIENT TRANSFORMATION // RECOMP"
                  required
                />
              </div>
            </div>

            <div className="admin-form-grid-2">
              <div className="admin-field-group">
                <label className="admin-field-label" htmlFor="headline">
                  Headline *
                </label>
                <input
                  id="headline"
                  type="text"
                  name="headline"
                  className="admin-input"
                  value={formData.headline}
                  onChange={handleChange}
                  placeholder="e.g. Two months of real work."
                  required
                />
              </div>

              <div className="admin-field-group">
                <label className="admin-field-label" htmlFor="headline_accent">
                  Headline Accent Phrase (Green Highlight)
                </label>
                <input
                  id="headline_accent"
                  type="text"
                  name="headline_accent"
                  className="admin-input"
                  value={formData.headline_accent}
                  onChange={handleChange}
                  placeholder="e.g. real work."
                />
              </div>
            </div>

            <div className="admin-field-group">
              <label className="admin-field-label" htmlFor="quote">
                Quote / Editorial Summary *
              </label>
              <textarea
                id="quote"
                name="quote"
                className="admin-textarea"
                rows={3}
                value={formData.quote}
                onChange={handleChange}
                placeholder="Short punchy quote describing the breakthrough..."
                required
              />
            </div>

            <div className="admin-field-group">
              <label className="admin-field-label" htmlFor="full_story">
                Full Client Story (Optional Detailed Narrative)
              </label>
              <textarea
                id="full_story"
                name="full_story"
                className="admin-textarea"
                rows={4}
                value={formData.full_story}
                onChange={handleChange}
                placeholder="Background context, nutrition approach, workouts, overcoming injuries..."
              />
            </div>
          </div>

          {/* Section 3: Protocol Specs & Metrics */}
          <div className="admin-form-section">
            <div className="admin-form-section-header">
              <h2 className="admin-form-section-title">03. COACHING PROTOCOL &amp; METRICS</h2>
              <span className="admin-page-eyebrow">BIO-DATA &amp; TIMELINE</span>
            </div>

            <div className="admin-form-grid-2">
              <div className="admin-field-group">
                <label className="admin-field-label" htmlFor="duration">
                  Duration Display
                </label>
                <input
                  id="duration"
                  type="text"
                  name="duration"
                  className="admin-input"
                  value={formData.duration}
                  onChange={handleChange}
                  placeholder="e.g. 2 MONTHS"
                />
              </div>

              <div className="admin-field-group">
                <label className="admin-field-label" htmlFor="pod_badge">
                  Circular Wheel Pill Badge
                </label>
                <input
                  id="pod_badge"
                  type="text"
                  name="pod_badge"
                  className="admin-input"
                  value={formData.pod_badge}
                  onChange={handleChange}
                  placeholder="e.g. 2 MO RECOMP"
                />
              </div>
            </div>

            <div className="admin-form-grid-2">
              <div className="admin-field-group">
                <label className="admin-field-label" htmlFor="timeline">
                  Timeline Details
                </label>
                <input
                  id="timeline"
                  type="text"
                  name="timeline"
                  className="admin-input"
                  value={formData.timeline}
                  onChange={handleChange}
                  placeholder="e.g. January — May (2 Mo)"
                />
              </div>

              <div className="admin-field-group">
                <label className="admin-field-label" htmlFor="approach">
                  Nutrition Approach
                </label>
                <input
                  id="approach"
                  type="text"
                  name="approach"
                  className="admin-input"
                  value={formData.approach}
                  onChange={handleChange}
                  placeholder="e.g. Personalized Diet Plan"
                />
              </div>
            </div>

            <div className="admin-form-grid-2">
              <div className="admin-field-group">
                <label className="admin-field-label" htmlFor="foundation">
                  Foundation / Rules
                </label>
                <input
                  id="foundation"
                  type="text"
                  name="foundation"
                  className="admin-input"
                  value={formData.foundation}
                  onChange={handleChange}
                  placeholder="e.g. Zero Starvation • Injury-Aware"
                />
              </div>

              <div className="admin-field-group">
                <label className="admin-field-label" htmlFor="waist_drop">
                  Key Drop / Gain Metric
                </label>
                <input
                  id="waist_drop"
                  type="text"
                  name="waist_drop"
                  className="admin-input"
                  value={formData.waist_drop}
                  onChange={handleChange}
                  placeholder="e.g. -3.5 Inches or +4.2 kg"
                />
              </div>
            </div>
          </div>

          {/* Section 4: Publishing & Wheel Settings */}
          <div className="admin-form-section">
            <div className="admin-form-section-header">
              <h2 className="admin-form-section-title">04. PUBLISHING &amp; WHEEL DISPLAY</h2>
              <span className="admin-page-eyebrow">VISIBILITY CONTROLS</span>
            </div>

            <div className="admin-toggle-row">
              <div className="admin-toggle-info">
                <span className="admin-toggle-title">Publish Record Live</span>
                <span className="admin-toggle-desc">
                  When enabled, this transformation is visible to the public on the Client Stories page.
                </span>
              </div>
              <input
                type="checkbox"
                name="is_published"
                checked={formData.is_published}
                onChange={handleChange}
                style={{ width: 20, height: 20, cursor: 'pointer', accentColor: 'var(--admin-lime)' }}
              />
            </div>

            <div className="admin-toggle-row">
              <div className="admin-toggle-info">
                <span className="admin-toggle-title">Feature in Circular Wheel Showcase</span>
                <span className="admin-toggle-desc">
                  Includes this member as an interactive card inside the 3D rotating showcase wheel.
                </span>
              </div>
              <input
                type="checkbox"
                name="is_featured_wheel"
                checked={formData.is_featured_wheel}
                onChange={handleChange}
                style={{ width: 20, height: 20, cursor: 'pointer', accentColor: 'var(--admin-lime)' }}
              />
            </div>

            <div className="admin-toggle-row">
              <div className="admin-toggle-info">
                <span className="admin-toggle-title">Interactive Before/After Slider</span>
                <span className="admin-toggle-desc">
                  Displays interactive comparison handle between the initial and current photographs.
                </span>
              </div>
              <input
                type="checkbox"
                name="is_slider"
                checked={formData.is_slider}
                onChange={handleChange}
                style={{ width: 20, height: 20, cursor: 'pointer', accentColor: 'var(--admin-lime)' }}
              />
            </div>

            <div className="admin-toggle-row">
              <div className="admin-toggle-info">
                <span className="admin-toggle-title">Client Consent on File</span>
                <span className="admin-toggle-desc">
                  Verified that client granted permission for photograph and story publication.
                </span>
              </div>
              <input
                type="checkbox"
                name="has_client_consent"
                checked={formData.has_client_consent}
                onChange={handleChange}
                style={{ width: 20, height: 20, cursor: 'pointer', accentColor: 'var(--admin-lime)' }}
              />
            </div>
          </div>
        </div>

        {/* Footer actions */}
        <div
          style={{
            marginTop: '2.5rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderTop: '1px solid var(--admin-border)',
            paddingTop: '1.75rem',
          }}
        >
          <button
            type="button"
            className="btn-admin-secondary"
            onClick={() => navigate('/admin/clients')}
          >
            Cancel &amp; Return
          </button>

          <div style={{ display: 'flex', gap: '0.85rem' }}>
            <button
              type="button"
              className="btn-admin-secondary"
              onClick={(e) => handleSubmit(e, false)}
              disabled={isSaving}
            >
              Save as Draft
            </button>
            <button
              type="button"
              className="btn-admin-primary"
              onClick={(e) => handleSubmit(e, true)}
              disabled={isSaving}
            >
              <Save size={15} />
              <span>{isSaving ? 'Saving...' : 'Save & Publish Live'}</span>
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

export default AdminClientForm;
