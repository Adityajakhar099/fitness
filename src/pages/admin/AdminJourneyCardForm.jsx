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
  Compass,
  Sparkles,
  Layers,
  Image as ImageIcon,
  Check,
  X,
} from 'lucide-react';
import { useAdminAuth } from '../../context/AdminAuthContext';
import '../../styles/admin.css';
import '../../styles/journey.css';

// Preset journey images available in the repository
const PRESET_IMAGES = [
  { label: 'Beginning Iron', url: '/images/journey/card-01.jpg' },
  { label: 'Wrist Wrap / Belt', url: '/images/journey/card-02.jpg' },
  { label: 'Chalk & Light', url: '/images/journey/card-03.jpg' },
  { label: 'Shadow Discipline', url: '/images/journey/card-04.jpg' },
  { label: 'Plateau & Log', url: '/images/journey/card-05.jpg' },
  { label: 'Barbell Knurling', url: '/images/journey/card-06.jpg' },
  { label: 'Setback Crucible', url: '/images/journey/card-07.jpg' },
  { label: 'Nutritional Focus', url: '/images/journey/card-08.jpg' },
  { label: 'Chains & Power', url: '/images/journey/card-09.jpg' },
  { label: 'Summit Horizon', url: '/images/journey/card-10.jpg' },
  { label: 'Mentoring', url: '/images/journey/mentoring.jpg' },
  { label: 'Stage Lights', url: '/images/journey/stage.jpg' },
  { label: 'Trophy Proof', url: '/images/journey/trophy.jpg' },
  { label: 'Cold Power', url: '/images/journey/power.jpg' },
];

const PHASE_SUGGESTIONS = [
  'ORIGIN',
  'RESOLVE',
  'INITIATION',
  'STANDARD',
  'FOUNDATION',
  'MASTERY',
  'CRUCIBLE',
  'EVOLUTION',
  'ELEVATION',
  'HORIZON',
];

export function AdminJourneyCardForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const { authFetch } = useAdminAuth();

  const fileInputRef = useRef(null);

  const [formData, setFormData] = useState({
    number: '01',
    phase: 'ORIGIN',
    title: '',
    quote: '',
    story: '',
    image: '/images/journey/card-01.jpg',
    display_order: 1,
    is_published: true,
  });

  const [imagePreview, setImagePreview] = useState('/images/journey/card-01.jpg');
  const [isUploading, setIsUploading] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    document.title = isEdit
      ? 'Edit Milestone Card // Coach Utsav Admin'
      : 'New Milestone Card // Coach Utsav Admin';

    if (isEdit && id) {
      loadCardData(id);
    }
  }, [id, isEdit]);

  const loadCardData = async (cardId) => {
    setIsLoading(true);
    setErrorMessage('');

    try {
      const res = await authFetch(`/api/admin/journey-cards/${cardId}`);
      if (!res.ok) throw new Error('Could not find requested milestone card.');

      const data = await res.json();
      const c = data.card;

      setFormData({
        number: c.number || '01',
        phase: c.phase || 'ORIGIN',
        title: c.title || '',
        quote: c.quote || '',
        story: c.story || '',
        image: c.image || '/images/journey/card-01.jpg',
        display_order: c.displayOrder || 1,
        is_published: c.isPublished !== undefined ? c.isPublished : true,
      });

      setImagePreview(c.image || '/images/journey/card-01.jpg');
    } catch (err) {
      setErrorMessage(err.message || 'Error loading milestone card.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setErrorMessage('Please upload a valid image file (JPEG, PNG, WEBP).');
      return;
    }

    setIsUploading(true);
    setErrorMessage('');

    const uploadData = new FormData();
    uploadData.append('photo', file);

    try {
      const res = await authFetch('/api/admin/upload', {
        method: 'POST',
        body: uploadData,
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.error || 'Failed to upload photo.');

      setFormData((prev) => ({ ...prev, image: result.url }));
      setImagePreview(result.url);
      setSuccessMessage('Milestone photo uploaded successfully!');
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err) {
      setErrorMessage(err.message || 'Image upload error.');
    } finally {
      setIsUploading(false);
    }
  };

  const handleSelectPreset = (url) => {
    setFormData((prev) => ({ ...prev, image: url }));
    setImagePreview(url);
  };

  const handleSubmit = async (e, overridePublished = null) => {
    if (e) e.preventDefault();

    if (!formData.title.trim()) {
      setErrorMessage('Please enter the milestone title (e.g., THE BEGINNING).');
      return;
    }
    if (!formData.phase.trim()) {
      setErrorMessage('Please enter the milestone phase (e.g., ORIGIN).');
      return;
    }
    if (!formData.quote.trim()) {
      setErrorMessage('Please enter the golden motto / quote.');
      return;
    }
    if (!formData.story.trim()) {
      setErrorMessage('Please enter the story narrative.');
      return;
    }

    setIsSaving(true);
    setErrorMessage('');

    const payload = {
      ...formData,
      is_published: overridePublished !== null ? overridePublished : formData.is_published,
      display_order: Number(formData.display_order) || 1,
    };

    try {
      const url = isEdit
        ? `/api/admin/journey-cards/${id}`
        : '/api/admin/journey-cards';

      const method = isEdit ? 'PUT' : 'POST';

      const res = await authFetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save milestone card.');

      setSuccessMessage(`Milestone card "${payload.title}" saved successfully!`);
      setTimeout(() => {
        navigate('/admin/journey');
      }, 1200);
    } catch (err) {
      setErrorMessage(err.message || 'Error saving milestone card.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="admin-page-container">
      {/* Header & Breadcrumb */}
      <div className="admin-page-header">
        <div>
          <Link
            to="/admin/journey"
            className="admin-nav-link"
            style={{ padding: 0, marginBottom: '0.75rem', display: 'inline-flex' }}
          >
            <ArrowLeft size={14} />
            <span>Back to Journey Cards List</span>
          </Link>
          <span className="admin-page-eyebrow">COACH'S JOURNEY // 3D TIMELINE CMS</span>
          <h1 className="admin-page-title">
            {isEdit ? `EDIT MILESTONE // ${formData.title || 'CARD'}` : 'CREATE NEW MILESTONE CARD'}
          </h1>
          <p className="admin-page-subtitle">
            Configure the title, phase tag, golden quote, narrative, and background photograph for this 3D card.
          </p>
        </div>

        <div className="admin-header-actions">
          <Link to="/admin/journey" className="btn-admin-secondary">
            Cancel
          </Link>
          <button
            type="button"
            onClick={(e) => handleSubmit(e, false)}
            disabled={isSaving}
            className="btn-admin-secondary"
            title="Save without publishing live"
          >
            Save as Draft
          </button>
          <button
            type="button"
            onClick={(e) => handleSubmit(e, true)}
            disabled={isSaving}
            className="btn-admin-primary"
            id="btn-save-journey-card"
          >
            <Save size={15} />
            <span>{isSaving ? 'Saving...' : isEdit ? 'Update & Publish' : 'Publish Milestone'}</span>
          </button>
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
        </div>
      )}

      {/* Main Split Layout: Form on Left, Live Preview on Right */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(0, 1.4fr) minmax(360px, 1fr)',
          gap: '2.5rem',
          alignItems: 'start',
        }}
      >
        {/* LEFT COLUMN: EDIT FORM */}
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
          {/* Section 1: Milestone Identity & Phasing */}
          <div className="admin-form-section">
            <div className="admin-form-section-header">
              <h2 className="admin-form-section-title">1. Milestone Identity &amp; Phase</h2>
              <span className="story-client-pill">STEP 01</span>
            </div>

            <div className="admin-form-grid-2">
              {/* Card Number */}
              <div className="admin-field-group">
                <label className="admin-field-label" htmlFor="card-number">
                  Card Number (e.g. 01, 02)
                </label>
                <input
                  id="card-number"
                  type="text"
                  name="number"
                  className="admin-input"
                  placeholder="01"
                  value={formData.number}
                  onChange={handleInputChange}
                  maxLength={5}
                  required
                />
              </div>

              {/* Display Order */}
              <div className="admin-field-group">
                <label className="admin-field-label" htmlFor="display-order">
                  Display Order In Timeline
                </label>
                <input
                  id="display-order"
                  type="number"
                  name="display_order"
                  className="admin-input"
                  value={formData.display_order}
                  onChange={handleInputChange}
                  min={1}
                  required
                />
              </div>
            </div>

            {/* Phase Tag */}
            <div className="admin-field-group">
              <label className="admin-field-label" htmlFor="card-phase">
                Milestone Phase Tag (e.g., ORIGIN, RESOLVE, MASTERY)
              </label>
              <input
                id="card-phase"
                type="text"
                name="phase"
                className="admin-input"
                placeholder="ORIGIN"
                value={formData.phase}
                onChange={handleInputChange}
                required
              />

              {/* Quick suggestions pills */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginTop: '0.65rem' }}>
                <span style={{ fontSize: '0.72rem', color: 'var(--admin-text-secondary)', alignSelf: 'center' }}>
                  Quick Suggestions:
                </span>
                {PHASE_SUGGESTIONS.map((sug) => (
                  <button
                    key={sug}
                    type="button"
                    onClick={() => setFormData((prev) => ({ ...prev, phase: sug }))}
                    style={{
                      background: formData.phase === sug ? 'var(--admin-lime)' : 'rgba(255,255,255,0.06)',
                      color: formData.phase === sug ? '#fff' : 'var(--admin-text-secondary)',
                      border: '1px solid var(--admin-border)',
                      padding: '2px 8px',
                      borderRadius: '3px',
                      fontSize: '0.68rem',
                      fontFamily: 'var(--font-mono)',
                      cursor: 'pointer',
                      transition: 'all 0.15s ease',
                    }}
                  >
                    {sug}
                  </button>
                ))}
              </div>
            </div>

            {/* Title */}
            <div className="admin-field-group">
              <label className="admin-field-label" htmlFor="card-title">
                Milestone Headline Title (e.g., THE BEGINNING)
              </label>
              <input
                id="card-title"
                type="text"
                name="title"
                className="admin-input"
                placeholder="THE BEGINNING"
                value={formData.title}
                onChange={handleInputChange}
                required
              />
            </div>
          </div>

          {/* Section 2: Narrative & Golden Motto */}
          <div className="admin-form-section">
            <div className="admin-form-section-header">
              <h2 className="admin-form-section-title">2. Narrative &amp; Golden Motto</h2>
              <span className="story-client-pill">STEP 02</span>
            </div>

            {/* Quote */}
            <div className="admin-field-group">
              <label className="admin-field-label" htmlFor="card-quote">
                Golden Motto / Italic Quote
              </label>
              <input
                id="card-quote"
                type="text"
                name="quote"
                className="admin-input"
                placeholder="Every champion once stood outside a quiet room full of cold iron."
                value={formData.quote}
                onChange={handleInputChange}
                required
              />
              <span style={{ fontSize: '0.72rem', color: 'var(--admin-text-muted)', marginTop: '0.25rem' }}>
                Displayed in golden italic serif typography with quotation marks.
              </span>
            </div>

            {/* Story */}
            <div className="admin-field-group">
              <label className="admin-field-label" htmlFor="card-story">
                Story Narrative Excerpt
              </label>
              <textarea
                id="card-story"
                name="story"
                className="admin-textarea"
                rows={4}
                placeholder="The journey never starts with applause or certainty. It begins in an empty room, standing before the rack, realizing that lasting transformation begins the moment you decide to step through the door."
                value={formData.story}
                onChange={handleInputChange}
                required
              />
            </div>
          </div>

          {/* Section 3: Background Photograph */}
          <div className="admin-form-section">
            <div className="admin-form-section-header">
              <h2 className="admin-form-section-title">3. Background Photograph</h2>
              <span className="story-client-pill">STEP 03</span>
            </div>

            {/* Upload Box */}
            <div
              style={{
                background: 'rgba(255, 255, 255, 0.03)',
                border: '1px dashed var(--admin-border)',
                borderRadius: '6px',
                padding: '1.5rem',
                textAlign: 'center',
                marginBottom: '1.25rem',
              }}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileUpload}
                style={{ display: 'none' }}
              />

              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.75rem' }}>
                <div
                  style={{
                    width: '48px',
                    height: '48px',
                    borderRadius: '8px',
                    background: 'rgba(255, 51, 68, 0.1)',
                    color: 'var(--admin-lime)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Camera size={22} />
                </div>

                <div>
                  <div style={{ fontSize: '0.92rem', fontWeight: 700, color: '#fff' }}>
                    Upload High-Resolution Photograph
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--admin-text-secondary)', marginTop: '0.2rem' }}>
                    Supports JPG, PNG, WEBP. Optimized for vertical 3:4 portrait or dramatic gym atmosphere.
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isUploading}
                  className="btn-admin-primary"
                  style={{ fontSize: '0.78rem', padding: '0.55rem 1.15rem' }}
                >
                  <Upload size={14} />
                  <span>{isUploading ? 'Uploading...' : 'Browse Image File'}</span>
                </button>
              </div>
            </div>

            {/* Direct Image URL Input */}
            <div className="admin-field-group">
              <label className="admin-field-label" htmlFor="card-image-url">
                Or Direct Image Path / URL
              </label>
              <input
                id="card-image-url"
                type="text"
                name="image"
                className="admin-input"
                placeholder="/images/journey/card-01.jpg"
                value={formData.image}
                onChange={(e) => {
                  handleInputChange(e);
                  setImagePreview(e.target.value);
                }}
              />
            </div>

            {/* Preset Gallery Picker */}
            <div style={{ marginTop: '1.25rem' }}>
              <label className="admin-field-label" style={{ marginBottom: '0.65rem', display: 'block' }}>
                Or Pick From Existing High-Res Gym Assets ({PRESET_IMAGES.length})
              </label>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(70px, 1fr))',
                  gap: '0.65rem',
                  maxHeight: '180px',
                  overflowY: 'auto',
                  padding: '0.5rem',
                  background: 'rgba(0,0,0,0.3)',
                  borderRadius: '6px',
                  border: '1px solid var(--admin-border)',
                }}
              >
                {PRESET_IMAGES.map((preset) => {
                  const isSelected = formData.image === preset.url;
                  return (
                    <div
                      key={preset.url}
                      onClick={() => handleSelectPreset(preset.url)}
                      style={{
                        position: 'relative',
                        aspectRatio: '3/4',
                        borderRadius: '4px',
                        overflow: 'hidden',
                        cursor: 'pointer',
                        border: isSelected ? '2px solid var(--admin-lime)' : '1px solid var(--admin-border)',
                        opacity: isSelected ? 1 : 0.7,
                        transition: 'all 0.15s ease',
                      }}
                      title={preset.label}
                    >
                      <img
                        src={preset.url}
                        alt={preset.label}
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      />
                      {isSelected && (
                        <div
                          style={{
                            position: 'absolute',
                            top: 2,
                            right: 2,
                            background: 'var(--admin-lime)',
                            borderRadius: '50%',
                            width: '16px',
                            height: '16px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: '#fff',
                          }}
                        >
                          <Check size={10} strokeWidth={3} />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Section 4: Publishing Status */}
          <div className="admin-form-section">
            <div className="admin-toggle-row">
              <div className="admin-toggle-info">
                <span className="admin-toggle-title">Publish Live to Public Website</span>
                <span className="admin-toggle-desc">
                  When enabled, this milestone card is immediately visible in the 3D timeline carousel.
                </span>
              </div>
              <input
                type="checkbox"
                name="is_published"
                checked={formData.is_published}
                onChange={handleInputChange}
                style={{ width: '20px', height: '20px', accentColor: 'var(--admin-lime)', cursor: 'pointer' }}
              />
            </div>
          </div>

          {/* Submit Actions */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '1rem', marginTop: '1rem' }}>
            <Link to="/admin/journey" className="btn-admin-secondary">
              Cancel
            </Link>
            <button
              type="submit"
              disabled={isSaving}
              className="btn-admin-primary"
              style={{ minWidth: '180px' }}
            >
              <Save size={15} />
              <span>{isSaving ? 'Saving...' : isEdit ? 'Update Milestone Card' : 'Create Milestone Card'}</span>
            </button>
          </div>
        </form>

        {/* RIGHT COLUMN: REAL-TIME INTERACTIVE CARD PREVIEW */}
        <div style={{ position: 'sticky', top: '100px' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '0.85rem',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Eye size={15} color="var(--admin-lime)" />
              <span
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.75rem',
                  fontWeight: 700,
                  letterSpacing: '0.12em',
                  textTransform: 'uppercase',
                  color: 'var(--admin-lime)',
                }}
              >
                LIVE REAL-TIME 3D CARD PREVIEW
              </span>
            </div>

            <span className={`admin-badge ${formData.is_published ? 'is-published' : 'is-draft'}`}>
              {formData.is_published ? 'WILL BE LIVE' : 'DRAFT'}
            </span>
          </div>

          {/* Card Frame matching user screenshot exactly */}
          <div
            style={{
              position: 'relative',
              width: '100%',
              maxWidth: '380px',
              height: '520px',
              margin: '0 auto',
              borderRadius: '12px',
              overflow: 'hidden',
              background: '#0c0c10',
              border: '1px solid rgba(255, 255, 255, 0.14)',
              boxShadow: '0 30px 70px rgba(0, 0, 0, 0.95), 0 0 30px rgba(255, 51, 68, 0.15)',
            }}
          >
            {/* Background Image */}
            <div style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
              <img
                src={imagePreview || '/images/journey/card-01.jpg'}
                alt={formData.title || 'Milestone Preview'}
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
                background:
                  'linear-gradient(to top, #070708 26%, rgba(7, 7, 8, 0.72) 64%, rgba(7, 7, 8, 0.3) 100%)',
              }}
            />

            {/* Top spotlight cone */}
            <div
              style={{
                position: 'absolute',
                top: 0,
                left: '50%',
                transform: 'translateX(-50%)',
                width: '180px',
                height: '120px',
                background: 'radial-gradient(ellipse at 50% 0%, rgba(229, 185, 88, 0.4) 0%, transparent 70%)',
                pointerEvents: 'none',
              }}
            />

            {/* Card Content Layer */}
            <div
              style={{
                position: 'relative',
                zIndex: 2,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                height: '100%',
                padding: '2.25rem 1.85rem',
                boxSizing: 'border-box',
              }}
            >
              {/* Top Meta */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span className="story-client-pill" style={{ fontSize: '0.8rem' }}>
                  {formData.number || '01'} //
                </span>
                <span className="story-gold-tag" style={{ fontSize: '0.85rem', letterSpacing: '0.22em' }}>
                  {formData.phase || 'ORIGIN'}
                </span>
              </div>

              {/* Body Text */}
              <div>
                <h3
                  style={{
                    fontFamily: 'var(--font-headline)',
                    fontSize: '1.85rem',
                    fontWeight: 800,
                    lineHeight: 1.12,
                    textTransform: 'uppercase',
                    color: '#ffffff',
                    marginBottom: '0.95rem',
                    letterSpacing: '0.02em',
                  }}
                >
                  {formData.title || 'THE BEGINNING'}
                </h3>

                <p
                  style={{
                    fontFamily: 'Playfair Display, Georgia, serif',
                    fontSize: '1.08rem',
                    color: 'var(--admin-gold)',
                    fontStyle: 'italic',
                    lineHeight: 1.45,
                    marginBottom: '0.95rem',
                  }}
                >
                  “
                  <span style={{ color: 'var(--admin-gold)' }}>
                    {formData.quote || 'Every champion once stood outside a quiet room full of cold iron.'}
                  </span>
                  ”
                </p>

                <p
                  style={{
                    fontSize: '0.88rem',
                    color: 'rgba(255, 255, 255, 0.78)',
                    lineHeight: 1.6,
                    margin: 0,
                  }}
                >
                  {formData.story ||
                    'The journey never starts with applause or certainty. It begins in an empty room, standing before the rack, realizing that lasting transformation begins the moment you decide to step through the door.'}
                </p>
              </div>
            </div>
          </div>

          <div
            style={{
              textAlign: 'center',
              marginTop: '0.85rem',
              fontSize: '0.74rem',
              color: 'var(--admin-text-secondary)',
              fontFamily: 'var(--font-mono)',
            }}
          >
            Matches actual 3D stage rendering with real font hierarchy &amp; lighting.
          </div>
        </div>
      </div>
    </div>
  );
}

export default AdminJourneyCardForm;
