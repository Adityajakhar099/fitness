import React, { useState, useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowRight,
  CheckCircle,
  AlertCircle,
  ArrowUpRight,
  MessageSquare,
  Sparkles,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { INQUIRY_CONFIG, getWhatsAppUrl, isWhatsAppConfigured, formatInquiryMessage } from '../config/inquiryConfig';
import '../styles/inquiry.css';

gsap.registerPlugin(ScrollTrigger);

export function Inquire() {
  const [formData, setFormData] = useState({
    name: '',
    whatsapp: '',
    email: '',
    program: 'Pick one',
    goal: '',
  });

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submissionStatus, setSubmissionStatus] = useState(null); // 'whatsapp_opened' | 'error' | null
  const [statusMessage, setStatusMessage] = useState('');
  const [preparedUrl, setPreparedUrl] = useState('');

  const heroRef = useRef(null);
  const formRef = useRef(null);
  const timelineRef = useRef(null);

  useEffect(() => {
    window.scrollTo(0, 0);
    document.title = 'Inquire // Coach Utsav — Start Your Coaching Journey';
  }, []);

  // GSAP Animations
  useEffect(() => {
    const mm = gsap.matchMedia();

    mm.add(
      {
        isDesktop: '(min-width: 1024px)',
        isTablet: '(min-width: 768px) and (max-width: 1023px)',
        isMobile: '(max-width: 767px)',
        reduceMotion: '(prefers-reduced-motion: reduce)',
      },
      (context) => {
        const { isDesktop, reduceMotion } = context.conditions;

        if (reduceMotion) {
          return;
        }

        // Hero entrance
        if (heroRef.current) {
          gsap.fromTo(
            heroRef.current.querySelectorAll('.hero-anim-item'),
            { opacity: 0, y: 30 },
            {
              opacity: 1,
              y: 0,
              duration: 0.85,
              stagger: 0.12,
              ease: 'power3.out',
            }
          );
        }

        // Form card entrance
        if (formRef.current) {
          gsap.fromTo(
            formRef.current,
            { opacity: 0, y: isDesktop ? 40 : 25 },
            {
              opacity: 1,
              y: 0,
              duration: 0.85,
              ease: 'power3.out',
              delay: 0.15,
            }
          );
        }

        // Timeline steps entrance
        if (timelineRef.current) {
          gsap.fromTo(
            timelineRef.current.querySelectorAll('.timeline-step-item'),
            { opacity: 0, y: 30 },
            {
              opacity: 1,
              y: 0,
              duration: 0.8,
              stagger: 0.14,
              ease: 'power3.out',
              delay: 0.25,
            }
          );
        }
      }
    );

    return () => mm.revert();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    // Clear inline error on edit
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validate = () => {
    const newErrors = {};

    // 1. Name
    if (!formData.name.trim()) {
      newErrors.name = 'Please enter your name.';
    }

    // 2. WhatsApp Number (Accepts international numbers with country code)
    const cleanPhone = formData.whatsapp.replace(/[^0-9]/g, '');
    if (!formData.whatsapp.trim()) {
      newErrors.whatsapp = 'Please enter your WhatsApp number with country code.';
    } else if (cleanPhone.length < 8) {
      newErrors.whatsapp = 'Please enter a valid phone number with country code (e.g. +91 98765 43210).';
    }

    // 3. Email (optional, validate only if provided)
    if (formData.email.trim()) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(formData.email.trim())) {
        newErrors.email = 'Please enter a valid email address.';
      }
    }

    // 4. Program selection
    if (!formData.program || formData.program === 'Pick one') {
      newErrors.program = 'Please choose a program option.';
    }

    // 5. Fitness Goal
    if (!formData.goal.trim()) {
      newErrors.goal = 'Please briefly describe what you are trying to change.';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!validate()) {
      return;
    }

    setIsSubmitting(true);
    setSubmissionStatus(null);
    setStatusMessage('');

    try {
      // 1. Generate properly formatted WhatsApp message
      const message = formatInquiryMessage(formData);

      // 2. Build WhatsApp click-to-chat URL using recipient 919509974900
      const whatsappUrl = getWhatsAppUrl(message);

      if (!whatsappUrl) {
        throw new Error('Coach WhatsApp number is not configured.');
      }

      setPreparedUrl(whatsappUrl);

      // 3. Open WhatsApp conversation in a new tab / application
      window.open(whatsappUrl, '_blank', 'noopener,noreferrer');

      // 4. Update status: Explain that WhatsApp has opened with inquiry prepared and user must press Send
      setSubmissionStatus('whatsapp_opened');
      setStatusMessage(
        'WhatsApp has been opened with your inquiry prepared. Please press the Send button inside WhatsApp to deliver your message to Coach Utsav.'
      );

      // If an optional API endpoint is configured, forward a copy in the background
      if (INQUIRY_CONFIG.apiEndpoint) {
        fetch(INQUIRY_CONFIG.apiEndpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify({
            ...formData,
            formattedMessage: message,
            submittedAt: new Date().toISOString(),
          }),
        }).catch((err) => {
          console.warn('Optional background API submission failed:', err);
        });
      }
    } catch (err) {
      setSubmissionStatus('error');
      setStatusMessage(
        'There was an issue opening WhatsApp. Please make sure pop-ups are allowed or use the direct WhatsApp link below.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetForm = () => {
    setFormData({
      name: '',
      whatsapp: '',
      email: '',
      program: 'Pick one',
      goal: '',
    });
    setErrors({});
    setSubmissionStatus(null);
    setStatusMessage('');
    setPreparedUrl('');
  };

  return (
    <div className="inquiry-page">
      {/* Navigation */}
      <Navbar />

      <main>
        <section className="inquiry-hero-section">
          <div className="container">
            <div className="inquiry-main-grid">
              {/* =========================================================================
                  LEFT COLUMN: HERO COPY & INQUIRY FORM
                  ========================================================================= */}
              <div className="inquiry-left-col">
                <div ref={heroRef} className="inquiry-hero-text">
                  {/* Eyebrow */}
                  <div className="hero-anim-item">
                    <div className="inquiry-eyebrow">
                      <span className="inquiry-eyebrow-dot"></span>
                      <span>STEP ONE</span>
                    </div>
                  </div>

                  {/* Main Heading */}
                  <h1 className="inquiry-headline hero-anim-item">
                    Tell me about <span className="accent-word">yourself.</span>
                  </h1>

                  {/* Supporting Description */}
                  <p className="inquiry-description hero-anim-item">
                    This is a short inquiry, not the full intake. If we are a fit, I will send the detailed intake form after we confirm onboarding.
                  </p>
                </div>

                {/* Inquiry Form Card */}
                <div ref={formRef} className="inquiry-form-card">
                  <div className="inquiry-form-header">
                    <h2 className="inquiry-form-heading">INQUIRY FORM</h2>
                    <span className="inquiry-form-step-pill">01 / INITIAL CONTACT</span>
                  </div>

                  {/* Submission Status Alerts */}
                  {submissionStatus === 'whatsapp_opened' && (
                    <div className="inquiry-status-banner is-whatsapp" role="alert" id="inquiry-status-banner">
                      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.85rem' }}>
                        <MessageSquare size={22} color="var(--accent-lime)" style={{ flexShrink: 0, marginTop: 2 }} />
                        <div style={{ flex: 1 }}>
                          <strong style={{ color: 'var(--accent-lime)', display: 'block', marginBottom: '0.35rem', letterSpacing: '0.04em' }}>
                            WHATSAPP OPENED — ACTION REQUIRED
                          </strong>
                          <p style={{ margin: 0, color: '#e5e7eb', fontSize: '0.92rem', lineHeight: 1.6 }}>
                            WhatsApp has opened with your inquiry prepared. <strong>Please switch to WhatsApp and press the Send button</strong> to complete your submission to Coach Utsav (+91 95099 74900).
                          </p>

                          <div className="inquiry-banner-actions">
                            {preparedUrl && (
                              <a
                                href={preparedUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inquiry-whatsapp-action-btn"
                                id="btn-reopen-whatsapp"
                              >
                                <MessageSquare size={15} />
                                <span>Open WhatsApp Again</span>
                                <ArrowUpRight size={14} />
                              </a>
                            )}
                            <button
                              type="button"
                              className="inquiry-reset-btn"
                              onClick={handleResetForm}
                              id="btn-reset-inquiry"
                            >
                              Start New Inquiry
                            </button>
                          </div>

                          <span className="inquiry-whatsapp-limitation-note">
                            Notice: Per WhatsApp platform standards, websites cannot silently deliver messages without user confirmation. Coach Utsav receives your inquiry the moment you tap Send in WhatsApp.
                          </span>
                        </div>
                      </div>
                    </div>
                  )}

                  {submissionStatus === 'error' && (
                    <div className="inquiry-status-banner is-error" role="alert" id="inquiry-status-banner">
                      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem' }}>
                        <AlertCircle size={20} color="#ff6b6b" style={{ flexShrink: 0, marginTop: 2 }} />
                        <div>
                          <strong style={{ color: '#ff6b6b', display: 'block', marginBottom: '0.25rem' }}>
                            UNABLE TO OPEN WHATSAPP
                          </strong>
                          <span>{statusMessage}</span>
                        </div>
                      </div>
                    </div>
                  )}

                  <form onSubmit={handleSubmit} noValidate>
                    <div className="inquiry-fields-stack">
                      {/* Field 1 — Your Name */}
                      <div className="inquiry-field-group">
                        <label htmlFor="inquiry-name" className="inquiry-label">
                          <span>
                            Your Name <span className="req-star">*</span>
                          </span>
                        </label>
                        <input
                          id="inquiry-name"
                          name="name"
                          type="text"
                          required
                          placeholder="e.g. Marcus Vance"
                          value={formData.name}
                          onChange={handleChange}
                          className={`inquiry-input ${errors.name ? 'has-error' : ''}`}
                          aria-invalid={Boolean(errors.name)}
                          aria-describedby={errors.name ? 'inquiry-name-error' : undefined}
                        />
                        {errors.name && (
                          <span id="inquiry-name-error" className="inquiry-error-msg">
                            <AlertCircle size={13} /> {errors.name}
                          </span>
                        )}
                      </div>

                      {/* Field 2 — WhatsApp Number */}
                      <div className="inquiry-field-group">
                        <label htmlFor="inquiry-whatsapp" className="inquiry-label">
                          <span>
                            WhatsApp Number (with country code) <span className="req-star">*</span>
                          </span>
                        </label>
                        <input
                          id="inquiry-whatsapp"
                          name="whatsapp"
                          type="tel"
                          required
                          placeholder="e.g. +91 98765 43210 or +1 (555) 019-2834"
                          value={formData.whatsapp}
                          onChange={handleChange}
                          className={`inquiry-input ${errors.whatsapp ? 'has-error' : ''}`}
                          aria-invalid={Boolean(errors.whatsapp)}
                          aria-describedby={errors.whatsapp ? 'inquiry-whatsapp-error' : undefined}
                        />
                        {errors.whatsapp && (
                          <span id="inquiry-whatsapp-error" className="inquiry-error-msg">
                            <AlertCircle size={13} /> {errors.whatsapp}
                          </span>
                        )}
                      </div>

                      {/* Field 3 — Email (optional) */}
                      <div className="inquiry-field-group">
                        <label htmlFor="inquiry-email" className="inquiry-label">
                          <span>Email (optional)</span>
                        </label>
                        <input
                          id="inquiry-email"
                          name="email"
                          type="email"
                          placeholder="e.g. marcus@kinetix.fit"
                          value={formData.email}
                          onChange={handleChange}
                          className={`inquiry-input ${errors.email ? 'has-error' : ''}`}
                          aria-invalid={Boolean(errors.email)}
                          aria-describedby={errors.email ? 'inquiry-email-error' : undefined}
                        />
                        {errors.email && (
                          <span id="inquiry-email-error" className="inquiry-error-msg">
                            <AlertCircle size={13} /> {errors.email}
                          </span>
                        )}
                      </div>

                      {/* Field 4 — Program Selection */}
                      <div className="inquiry-field-group">
                        <label htmlFor="inquiry-program" className="inquiry-label">
                          <span>
                            Which program interests you? <span className="req-star">*</span>
                          </span>
                        </label>
                        <select
                          id="inquiry-program"
                          name="program"
                          required
                          value={formData.program}
                          onChange={handleChange}
                          className={`inquiry-select ${errors.program ? 'has-error' : ''}`}
                          aria-invalid={Boolean(errors.program)}
                          aria-describedby={errors.program ? 'inquiry-program-error' : undefined}
                        >
                          <option value="Pick one">Pick one</option>
                          <option value="The Trial (1 week)">The Trial (1 week)</option>
                          <option value="The Framework (monthly)">The Framework (monthly)</option>
                          <option value="The Blueprint (monthly with 1-on-1)">
                            The Blueprint (monthly with 1-on-1)
                          </option>
                          <option value="I am not sure yet, advise me">
                            I am not sure yet, advise me
                          </option>
                        </select>
                        {errors.program && (
                          <span id="inquiry-program-error" className="inquiry-error-msg">
                            <AlertCircle size={13} /> {errors.program}
                          </span>
                        )}
                      </div>

                      {/* Field 5 — Fitness Goal */}
                      <div className="inquiry-field-group">
                        <label htmlFor="inquiry-goal" className="inquiry-label">
                          <span>
                            What are you trying to change? <span className="req-star">*</span>
                          </span>
                        </label>
                        <textarea
                          id="inquiry-goal"
                          name="goal"
                          required
                          rows={4}
                          placeholder="Tell me about your current routine, injuries, work hours, or the specific physical changes you want to build..."
                          value={formData.goal}
                          onChange={handleChange}
                          className={`inquiry-textarea ${errors.goal ? 'has-error' : ''}`}
                          aria-invalid={Boolean(errors.goal)}
                          aria-describedby={errors.goal ? 'inquiry-goal-error' : undefined}
                        />
                        {errors.goal && (
                          <span id="inquiry-goal-error" className="inquiry-error-msg">
                            <AlertCircle size={13} /> {errors.goal}
                          </span>
                        )}
                      </div>

                      {/* Submit Button */}
                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className="btn-submit-inquiry"
                        id="btn-submit-inquiry"
                      >
                        <span>{isSubmitting ? 'Submitting Inquiry...' : 'Submit Inquiry'}</span>
                        <ArrowRight size={18} />
                      </button>
                    </div>
                  </form>

                  {/* Direct WhatsApp Contact */}
                  <div className="inquiry-direct-whatsapp-box">
                    <span>Or message me directly on</span>
                    <a
                      href={getWhatsAppUrl()}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inquiry-whatsapp-link"
                      id="inquiry-whatsapp-direct-link"
                      aria-label="Message Coach Utsav directly on WhatsApp"
                    >
                      <span>WhatsApp</span>
                      <ArrowUpRight size={14} />
                    </a>
                  </div>
                </div>
              </div>

              {/* =========================================================================
                  RIGHT COLUMN: "WHAT HAPPENS NEXT" TIMELINE
                  ========================================================================= */}
              <div className="inquiry-right-col">
                <div ref={timelineRef} className="inquiry-timeline-card">
                  <div className="timeline-header">
                    <span className="timeline-eyebrow">WHAT HAPPENS NEXT</span>
                    <h2 className="timeline-heading">
                      From inquiry to first <span className="accent-word">workout.</span>
                    </h2>
                  </div>

                  <div className="timeline-list">
                    <div className="timeline-connector-line"></div>

                    {/* Step 01 */}
                    <div className="timeline-step-item">
                      <div className="timeline-step-marker">01</div>
                      <div className="timeline-step-body">
                        <h3 className="timeline-step-title">Reply within 12 hours</h3>
                        <p className="timeline-step-desc">
                          I read every inquiry myself. You hear back on WhatsApp, not from a bot.
                        </p>
                      </div>
                    </div>

                    {/* Step 02 */}
                    <div className="timeline-step-item">
                      <div className="timeline-step-marker">02</div>
                      <div className="timeline-step-body">
                        <h3 className="timeline-step-title">Quick fit call</h3>
                        <p className="timeline-step-desc">
                          Fifteen minutes on WhatsApp call. I find out if I can actually help you. Honest answer either way.
                        </p>
                      </div>
                    </div>

                    {/* Step 03 */}
                    <div className="timeline-step-item">
                      <div className="timeline-step-marker">03</div>
                      <div className="timeline-step-body">
                        <h3 className="timeline-step-title">Onboarding</h3>
                        <p className="timeline-step-desc">
                          You pay. You get the detailed intake form. I read it. You get your custom plan within 72 hours.
                        </p>
                      </div>
                    </div>

                    {/* Step 04 */}
                    <div className="timeline-step-item">
                      <div className="timeline-step-marker">04</div>
                      <div className="timeline-step-body">
                        <h3 className="timeline-step-title">First workout</h3>
                        <p className="timeline-step-desc">
                          You train. I review. We adjust. Week one starts.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <Footer />
    </div>
  );
}
