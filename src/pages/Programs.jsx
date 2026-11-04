import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  Check,
  ArrowRight,
  ShieldCheck,
  Plus,
  Minus,
  Sparkles,
  Info,
  Calendar,
  Lock,
  Zap,
  Globe,
  CreditCard,
  X,
  MessageSquare,
  AlertCircle,
  RefreshCw,
} from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import {
  PROGRAMS_DATA,
  GUARANTEE_REQUIREMENTS,
  COMPARISON_FEATURES,
  FAQ_DATA,
} from '../data/programsData';
import '../styles/programs.css';

gsap.registerPlugin(ScrollTrigger);

const SUPPORTED_CURRENCIES = [
  { code: 'INR', label: 'INR — Indian Rupee (₹)', symbol: '₹' },
  { code: 'AUD', label: 'AUD — Australian Dollar (A$)', symbol: 'A$' },
  { code: 'USD', label: 'USD — US Dollar ($)', symbol: '$' },
  { code: 'GBP', label: 'GBP — British Pound (£)', symbol: '£' },
  { code: 'EUR', label: 'EUR — Euro (€)', symbol: '€' },
  { code: 'CAD', label: 'CAD — Canadian Dollar (C$)', symbol: 'C$' },
  { code: 'SGD', label: 'SGD — Singapore Dollar (S$)', symbol: 'S$' },
];

export function Programs() {
  const navigate = useNavigate();
  const [openFaqIndex, setOpenFaqIndex] = useState(null);

  // Currency selection state
  const [currency, setCurrency] = useState(() => {
    return localStorage.getItem('coach_utsav_preferred_currency') || 'AUD';
  });

  // Dynamic program data backed by SQLite database
  const [programs, setPrograms] = useState(PROGRAMS_DATA);
  const [isLoadingPrograms, setIsLoadingPrograms] = useState(false);
  const [currencyMeta, setCurrencyMeta] = useState(null);

  // Program Application & Body Intake Modal state
  const [selectedPlanForCheckout, setSelectedPlanForCheckout] = useState(null);
  const [checkoutStep, setCheckoutStep] = useState('form'); // 'form' | 'success'
  const [intakeFormData, setIntakeFormData] = useState({
    name: '',
    phone: '',
    email: '',
    age: '',
    gender: 'Male',
    height: '',
    currentWeight: '',
    targetWeight: '',
    primaryGoal: 'Fat Loss & Body Recomposition',
    experienceLevel: 'Beginner (0 - 1 year)',
    dietPreference: 'Non-Vegetarian',
    injuriesOrNotes: '',
  });
  const [intakeErrors, setIntakeErrors] = useState({});
  const [preparedWhatsAppUrl, setPreparedWhatsAppUrl] = useState('');
  const [submittedData, setSubmittedData] = useState(null);

  const heroRef = useRef(null);
  const cardsRef = useRef(null);
  const guaranteeRef = useRef(null);
  const comparisonRef = useRef(null);
  const faqRef = useRef(null);

  useEffect(() => {
    window.scrollTo(0, 0);
    document.title = 'Coaching Programs & Pricing // Coach Utsav — Online Fitness Coaching';
  }, []);

  // Fetch programs from backend whenever currency changes
  const fetchPrograms = async (targetCurrency = currency) => {
    setIsLoadingPrograms(true);
    try {
      const res = await fetch(`/api/programs?currency=${encodeURIComponent(targetCurrency)}`);
      if (res.ok) {
        const json = await res.json();
        if (json.programs && json.programs.length > 0) {
          // Map backend records to public card format
          const mapped = json.programs.map((p, idx) => ({
            id: p.id,
            eyebrow: p.eyebrow,
            badge: p.badge,
            name: p.name,
            description: p.description,
            basePrice: p.basePrice ?? p.base_price,
            baseCurrency: p.baseCurrency || p.base_currency || 'AUD',
            price: p.convertedPrice ?? p.price,
            currency: p.activeCurrency || p.currency || 'AUD',
            priceDisplay: p.displayPrice || p.priceDisplay || `${p.currency} ${p.price}`,
            inrEstimate: p.inrEstimate,
            billingPeriod: p.billingPeriod || p.billing_period,
            features: Array.isArray(p.features) ? p.features : [],
            guaranteeStatus: p.guaranteeStatus || p.guarantee_status || (p.results_guarantee_available ? 'Results Guarantee available as add-on' : 'Results Guarantee not available (duration too short)'),
            guaranteeAvailable: Boolean(p.guaranteeAvailable !== undefined ? p.guaranteeAvailable : p.results_guarantee_available),
            cta: p.cta || p.cta_text || 'Apply for Program',
            isPopular: Boolean(p.isPopular !== undefined ? p.isPopular : (p.badge && p.badge.toUpperCase().includes('POPULAR'))),
            isBlueprint: Boolean(p.isBlueprint !== undefined ? p.isBlueprint : (p.badge && p.badge.toUpperCase().includes('TRANSFORMATION'))),
            isConverted: Boolean(p.isEstimate !== undefined ? p.isEstimate : p.isConverted),
            exchangeRate: p.exchangeRate,
          }));
          setPrograms(mapped);
          if (json.currencyMeta) {
            setCurrencyMeta(json.currencyMeta);
          }
        }
      }
    } catch (err) {
      console.warn('Could not load dynamic programs, using baseline data:', err);
    } finally {
      setIsLoadingPrograms(false);
    }
  };

  useEffect(() => {
    fetchPrograms(currency);
  }, [currency]);

  // Listen to Server-Sent Events (SSE) for live admin updates
  useEffect(() => {
    let evtSource = null;
    try {
      evtSource = new EventSource('/api/events');
      evtSource.onmessage = (event) => {
        if (event.data === 'PROGRAMS_UPDATED') {
          fetchPrograms(currency);
        }
      };
      evtSource.onerror = () => {
        if (evtSource) evtSource.close();
      };
    } catch (e) {
      // Graceful fallback
    }

    return () => {
      if (evtSource) evtSource.close();
    };
  }, [currency]);

  const handleCurrencyChange = (newCurr) => {
    setCurrency(newCurr);
    localStorage.setItem('coach_utsav_preferred_currency', newCurr);
  };

  const handleOpenConsultation = (plan = null) => {
    if (plan) {
      setSelectedPlanForCheckout(plan);
      setCheckoutStep('form');
      setIntakeErrors({});
    } else {
      navigate('/inquire');
    }
  };

  const handleCloseCheckout = () => {
    setSelectedPlanForCheckout(null);
    setCheckoutStep('form');
    setIntakeErrors({});
    setPreparedWhatsAppUrl('');
    setSubmittedData(null);
  };

  const validateIntakeForm = () => {
    const errs = {};
    if (!intakeFormData.name.trim()) {
      errs.name = 'Full name is required';
    }
    const cleanPhone = intakeFormData.phone.replace(/[^0-9]/g, '');
    if (!cleanPhone || cleanPhone.length < 8) {
      errs.phone = 'Valid WhatsApp phone number with country code is required';
    }
    if (!intakeFormData.age.trim()) {
      errs.age = 'Age is required';
    } else if (isNaN(Number(intakeFormData.age)) || Number(intakeFormData.age) < 12 || Number(intakeFormData.age) > 100) {
      errs.age = 'Please enter a valid age (12 - 100)';
    }
    if (!intakeFormData.height.trim()) {
      errs.height = 'Height is required (e.g. 175 cm or 5\'9")';
    }
    if (!intakeFormData.currentWeight.trim()) {
      errs.currentWeight = 'Current weight is required (e.g. 82 kg)';
    }
    return errs;
  };

  const generateWhatsAppMessage = (plan, data) => {
    const lines = [
      `🏋️‍♂️ *COACH UTSAV // NEW PROGRAM APPLICATION* 🏋️‍♂️`,
      ``,
      `📋 *SELECTED PROGRAM:*`,
      `• *Plan:* ${plan.name}`,
      `• *Billing / Duration:* ${plan.billingPeriod}`,
      `• *Price:* ${plan.priceDisplay}${plan.isConverted && plan.basePrice ? ` (approx. converted from AUD ${plan.basePrice})` : ''}`,
      ``,
      `👤 *APPLICANT DETAILS:*`,
      `• *Full Name:* ${data.name.trim()}`,
      `• *WhatsApp:* ${data.phone.trim()}`,
      data.email?.trim() ? `• *Email:* ${data.email.trim()}` : null,
      ``,
      `📐 *BODY METRICS & STATS:*`,
      `• *Age:* ${data.age.trim()} years`,
      `• *Gender:* ${data.gender}`,
      `• *Height:* ${data.height.trim()}`,
      `• *Current Weight:* ${data.currentWeight.trim()}`,
      data.targetWeight?.trim() ? `• *Target Weight:* ${data.targetWeight.trim()}` : null,
      ``,
      `🎯 *GOALS & PREFERENCES:*`,
      `• *Primary Goal:* ${data.primaryGoal}`,
      `• *Experience Level:* ${data.experienceLevel}`,
      `• *Dietary Preference:* ${data.dietPreference}`,
      data.injuriesOrNotes?.trim() ? `• *Injuries / Medical Notes:* ${data.injuriesOrNotes.trim()}` : null,
      ``,
      `💬 "Hi Coach Utsav! I've selected the *${plan.name}* program and provided my body details above. I want to start my coaching journey with you. Please review and let me know the next steps!"`,
    ].filter(Boolean).join('\n');

    return lines;
  };

  const handleSubmitIntake = (e) => {
    e.preventDefault();
    const errs = validateIntakeForm();
    if (Object.keys(errs).length > 0) {
      setIntakeErrors(errs);
      return;
    }

    const message = generateWhatsAppMessage(selectedPlanForCheckout, intakeFormData);
    const coachNumber = '919509974900';
    const waUrl = `https://wa.me/${coachNumber}?text=${encodeURIComponent(message)}`;

    setPreparedWhatsAppUrl(waUrl);
    setSubmittedData({
      plan: selectedPlanForCheckout,
      ...intakeFormData,
    });
    setCheckoutStep('success');

    // Open WhatsApp in a new tab immediately
    try {
      window.open(waUrl, '_blank', 'noopener,noreferrer');
    } catch (err) {
      console.warn('Auto window open failed:', err);
    }
  };

  const toggleFaq = (index) => {
    setOpenFaqIndex((prevIndex) => (prevIndex === index ? null : index));
  };

  // GSAP ScrollTrigger Animations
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
        const { isDesktop, isTablet, isMobile, reduceMotion } = context.conditions;

        if (reduceMotion) {
          if (cardsRef.current) {
            const cardInners = cardsRef.current.querySelectorAll('.pricing-card-3d-inner');
            gsap.set(cardInners, { opacity: 1, x: 0, y: 0, rotateY: 0 });
          }
          if (guaranteeRef.current) {
            gsap.set(
              guaranteeRef.current.querySelectorAll(
                '.guarantee-anim-promise, .guarantee-anim-heading, .guarantee-anim-desc, .guarantee-anim-check'
              ),
              { opacity: 1, y: 0, scale: 1, clearProps: 'all' }
            );
          }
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
              duration: 0.9,
              stagger: 0.12,
              ease: 'power3.out',
            }
          );
        }

        // Pricing Cards 3D Rotating Entrance Animation
        if (cardsRef.current) {
          const cardInners = Array.from(cardsRef.current.querySelectorAll('.pricing-card-3d-inner'));
          const n = cardInners.length;

          if (n > 0) {
            if (isMobile) {
              // Mobile: Each stacked card performs the 3D flip as it scrolls into view
              cardInners.forEach((card) => {
                gsap.set(card, {
                  x: 0,
                  y: 30,
                  rotateY: 180,
                  opacity: 0,
                  transformPerspective: 1400,
                });

                gsap.to(card, {
                  x: 0,
                  y: 0,
                  rotateY: 0,
                  opacity: 1,
                  duration: 0.95,
                  ease: 'power3.out',
                  scrollTrigger: {
                    trigger: card.closest('.pricing-card-3d-wrap') || card,
                    start: 'top 85%',
                    once: true,
                  },
                });
              });
            } else {
              // Desktop & Tablet: Coordinated staggered flip across the row
              const sideOffset = isDesktop ? 160 : 85;
              const centerOffsetY = isDesktop ? 45 : 25;

              // Initialize all cards rotated 180 degrees (showing back face)
              cardInners.forEach((card, idx) => {
                let xOffset = 0;
                let yOffset = 0;
                let rotY = 180;

                if (n === 3) {
                  // Exact choreography for the 3 default cards
                  if (idx === 0) {
                    xOffset = -sideOffset;
                    rotY = -180;
                  } else if (idx === 1) {
                    yOffset = centerOffsetY;
                    rotY = 180;
                  } else {
                    xOffset = sideOffset;
                    rotY = 180;
                  }
                } else {
                  // Dynamic choreography for any number of cards added by admin
                  const centerIdx = (n - 1) / 2;
                  const relativePos = idx - centerIdx;
                  xOffset = isDesktop
                    ? Math.round(relativePos * (sideOffset / Math.max(1, centerIdx)))
                    : Math.round(relativePos * 40);
                  yOffset = isDesktop && (idx % 2 === 1) ? centerOffsetY : 0;
                  rotY = idx % 2 === 0 ? -180 : 180;
                }

                gsap.set(card, {
                  x: xOffset,
                  y: yOffset,
                  rotateY: rotY,
                  opacity: 0,
                  transformPerspective: 1400,
                });
              });

              // Coordinated 3D rotating flip timeline triggered when section enters view
              const tl = gsap.timeline({
                scrollTrigger: {
                  trigger: cardsRef.current,
                  start: isTablet ? 'top 82%' : 'top 80%',
                  once: true,
                },
              });

              cardInners.forEach((card, idx) => {
                tl.to(
                  card,
                  {
                    x: 0,
                    y: 0,
                    rotateY: 0,
                    opacity: 1,
                    duration: 1.1,
                    ease: 'power3.out',
                  },
                  idx === 0 ? 0 : '-=0.92' // signature smooth stagger overlap
                );
              });
            }
          }
        }

        // Results Guarantee Entrance Animation
        if (guaranteeRef.current) {
          const promiseBlock = guaranteeRef.current.querySelector('.guarantee-anim-promise');
          const heading = guaranteeRef.current.querySelector('.guarantee-anim-heading');
          const descItems = guaranteeRef.current.querySelectorAll('.guarantee-anim-desc');
          const checkItems = guaranteeRef.current.querySelectorAll('.guarantee-anim-check');

          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: guaranteeRef.current,
              start: isMobile ? 'top 88%' : 'top 80%',
              once: true,
            },
          });

          if (promiseBlock) {
            tl.fromTo(
              promiseBlock,
              { opacity: 0, y: 35, scale: 0.96 },
              { opacity: 1, y: 0, scale: 1, duration: 0.75, ease: 'power3.out' }
            );
          }

          if (heading) {
            tl.fromTo(
              heading,
              { opacity: 0, y: 30 },
              { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out' },
              '-=0.45'
            );
          }

          if (descItems.length) {
            tl.fromTo(
              descItems,
              { opacity: 0, y: 25 },
              { opacity: 1, y: 0, duration: 0.65, stagger: 0.12, ease: 'power3.out' },
              '-=0.35'
            );
          }

          if (checkItems.length) {
            tl.fromTo(
              checkItems,
              { opacity: 0, y: 20 },
              { opacity: 1, y: 0, duration: 0.6, stagger: 0.1, ease: 'power3.out' },
              '-=0.25'
            );
          }
        }

        // Comparison Table entrance
        if (comparisonRef.current) {
          gsap.fromTo(
            comparisonRef.current.querySelectorAll('.comparison-anim-item'),
            { opacity: 0, y: 30 },
            {
              opacity: 1,
              y: 0,
              duration: 0.8,
              stagger: 0.1,
              ease: 'power3.out',
              scrollTrigger: {
                trigger: comparisonRef.current,
                start: 'top 85%',
                toggleActions: 'play reverse play reverse',
                invalidateOnRefresh: true,
              },
            }
          );
        }

        // FAQ section entrance
        if (faqRef.current) {
          gsap.fromTo(
            faqRef.current.querySelectorAll('.faq-anim-item'),
            { opacity: 0, y: 25 },
            {
              opacity: 1,
              y: 0,
              duration: 0.75,
              stagger: 0.08,
              ease: 'power3.out',
              scrollTrigger: {
                trigger: faqRef.current,
                start: 'top 85%',
                toggleActions: 'play reverse play reverse',
                invalidateOnRefresh: true,
              },
            }
          );
        }
      }
    );

    return () => mm.revert();
  }, [programs]);

  return (
    <div className="programs-page">
      {/* Navigation */}
      <Navbar onOpenConsultation={() => handleOpenConsultation()} />

      <main>
        {/* =========================================================================
            SECTION 1: PROGRAMS HERO & INTRODUCTION
            ========================================================================= */}
        <section ref={heroRef} className="programs-hero" aria-label="Programs Hero">
          <div className="container">
            <div className="programs-hero-inner">
              {/* Eyebrow */}
              <div className="hero-anim-item">
                <div className="programs-hero-eyebrow">
                  <span className="programs-eyebrow-dot"></span>
                  <span>THREE PROGRAMS · ONE COACH</span>
                </div>
              </div>

              {/* Main Heading */}
              <h1 className="programs-hero-title hero-anim-item">
                Pick the program that matches your <span className="accent-word">commitment.</span>
              </h1>

              {/* Description */}
              <p className="programs-hero-desc hero-anim-item">
                Every plan is built around you: your body, your injuries, your schedule, your kitchen. Choose the level of access you need.
              </p>

              {/* Currency Note */}
              <div className="hero-anim-item">
                <div className="programs-currency-pill">
                  <Info size={15} className="pill-dot" />
                  <span>
                    Select your preferred currency below. Stored base prices in AUD · Accurate live conversions
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* =========================================================================
            SECTION 2: THREE PRICING CARDS WITH CURRENCY SELECTOR
            ========================================================================= */}
        <section ref={cardsRef} className="pricing-cards-section" aria-label="Coaching Programs Pricing">
          <div className="container">
            {/* Currency Selector Toolbar */}
            <div className="programs-currency-bar-wrap">
              <div className="programs-currency-bar">
                <div className="currency-bar-left">
                  <label htmlFor="currency-select" className="currency-select-label">
                    <Globe size={16} />
                    <span>Select Currency:</span>
                  </label>
                  <select
                    id="currency-select"
                    value={currency}
                    onChange={(e) => handleCurrencyChange(e.target.value)}
                    className="currency-dropdown-select"
                    aria-label="Select pricing currency"
                  >
                    {SUPPORTED_CURRENCIES.map((c) => (
                      <option key={c.code} value={c.code}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="currency-bar-right">
                  <span className="currency-status-dot"></span>
                  <span>
                    {currency === 'AUD' ? (
                      'Reference Base: AUD'
                    ) : (
                      `Converted to ${currency} (Approx. live bank rates)`
                    )}
                  </span>
                </div>
              </div>
            </div>

            {/* Cards Grid */}
            <div className={`pricing-grid ${programs.length > 3 ? 'has-many-cards' : ''}`}>
              {programs.map((plan) => {
                const isConverted = plan.currency !== (plan.baseCurrency || 'AUD');

                return (
                  <div
                    key={plan.id}
                    className={`pricing-card-3d-wrap ${plan.isPopular ? 'is-popular' : ''} ${
                      plan.isBlueprint ? 'is-blueprint' : ''
                    }`}
                    id={`pricing-card-${plan.id}`}
                  >
                    <div className="pricing-card-3d-inner">
                      {/* FRONT FACE */}
                      <div
                        className={`pricing-card pricing-card-front ${
                          plan.isPopular ? 'is-popular' : ''
                        } ${plan.isBlueprint ? 'is-blueprint' : ''}`}
                      >
                        {/* Header Eyebrow / Badge */}
                        <div className="card-header-badge-row">
                          {plan.isPopular && (
                            <span className="card-badge-popular">
                              <Sparkles size={13} />
                              {plan.badge || 'MOST POPULAR'}
                            </span>
                          )}
                          {plan.isBlueprint && (
                            <span className="card-badge-blueprint">
                              <ShieldCheck size={13} />
                              {plan.badge || 'SERIOUS TRANSFORMATIONS'}
                            </span>
                          )}
                          {!plan.isPopular && !plan.isBlueprint && plan.eyebrow && (
                            <span className="card-eyebrow-trial">
                              {plan.eyebrow}
                            </span>
                          )}
                        </div>

                        {/* Plan Name & Description */}
                        <h2 className="card-plan-name">{plan.name}</h2>
                        <p className="card-plan-desc">{plan.description}</p>

                        {/* Pricing Block */}
                        <div className="card-price-block">
                          <div className="card-price-primary-row">
                            <span className="card-price-aud">{plan.priceDisplay}</span>
                            <span className="card-billing-period">/ {plan.billingPeriod}</span>
                          </div>
                          {isConverted && (
                            <div className="currency-approx-note">
                              <span>(approx. based on {plan.baseCurrency || 'AUD'} {plan.basePrice || plan.audPrice || plan.price} base)</span>
                            </div>
                          )}
                          {!isConverted && plan.inrEstimate && (
                            <div className="card-price-inr-secondary">
                              <span>{plan.inrEstimate}</span>
                            </div>
                          )}
                        </div>

                        {/* Included Features List */}
                        <ul className="card-features-list">
                          {plan.features.map((feature, idx) => (
                            <li key={idx} className="card-feature-item">
                              <Check size={16} className="card-feature-icon" />
                              <span>{feature}</span>
                            </li>
                          ))}
                        </ul>

                        {/* Guarantee Status */}
                        <div
                          className={`card-guarantee-status ${
                            plan.guaranteeAvailable ? 'available' : 'unavailable'
                          }`}
                        >
                          {plan.guaranteeAvailable ? (
                            <>
                              <ShieldCheck size={15} />
                              <span>{plan.guaranteeStatus}</span>
                            </>
                          ) : (
                            <>
                              <Lock size={14} />
                              <span>{plan.guaranteeStatus}</span>
                            </>
                          )}
                        </div>

                        {/* CTA Button */}
                        <button
                          className="card-cta-btn"
                          onClick={() => handleOpenConsultation(plan)}
                          id={`btn-cta-${plan.id}`}
                          aria-label={plan.cta}
                        >
                          <span>{plan.cta}</span>
                          <ArrowRight size={16} />
                        </button>
                      </div>

                      {/* BACK FACE */}
                      <div className="pricing-card-back" aria-hidden="true">
                        <div className="card-back-pattern"></div>
                        <div className="card-back-corner-tl"></div>
                        <div className="card-back-corner-br"></div>
                        <div className="card-back-center-emblem">
                          <div className="card-back-icon-box">
                            <Zap size={22} strokeWidth={2.5} />
                          </div>
                          <div className="card-back-brand-text">
                            COACH·UTSAV<span>.</span>
                          </div>
                          <div className="card-back-tag">
                            {plan.name.toUpperCase()} // PROTOCOL
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* =========================================================================
            SECTION 3: OPTIONAL RESULTS GUARANTEE SECTION
            ========================================================================= */}
        <section ref={guaranteeRef} className="guarantee-section" aria-label="Results Guarantee Details">
          <div className="container">
            <div className="guarantee-card">
              {/* Left Column: The Four-Month Promise */}
              <div className="guarantee-left-col">
                <div className="guarantee-promise-card guarantee-anim-promise">
                  <div className="guarantee-badge-wrap">
                    <span className="guarantee-eyebrow">OPTIONAL ADD-ON</span>
                  </div>

                  <div className="guarantee-number-block">
                    <span className="guarantee-giant-number">4</span>
                    <div className="guarantee-promise-labels">
                      <span className="guarantee-promise-label-top">MONTH</span>
                      <span className="guarantee-promise-label-bottom">PROMISE</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Column: Heading, Description, Availability Note & Commitments */}
              <div className="guarantee-right-col">
                <h2 className="guarantee-heading guarantee-anim-heading">
                  The Results <span className="guarantee-accent-italic">Guarantee.</span>
                </h2>

                <p className="guarantee-desc guarantee-anim-desc">
                  Most coaches sell guarantees as marketing. I sell results. The Results Guarantee is an optional add-on for clients who are fully committed. You pay a premium upfront. If you follow the plan for the full four months and do not see a measurable transformation, you get every rupee of your coaching fee back.
                </p>

                <div className="guarantee-availability-box guarantee-anim-desc">
                  <p className="guarantee-availability-text">
                    Available on The Framework and The Blueprint. Pricing discussed during onboarding based on your starting point and target.
                  </p>
                </div>

                <div className="guarantee-checklist-wrapper">
                  <ul className="guarantee-checklist" aria-label="Commitment Checklist">
                    {GUARANTEE_REQUIREMENTS.map((req, idx) => (
                      <li key={idx} className="guarantee-check-item guarantee-anim-check">
                        <div className="guarantee-check-icon-box">
                          <Check size={14} strokeWidth={2.8} />
                        </div>
                        <span className="guarantee-check-text">{req}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* =========================================================================
            SECTION 4: COACHING FEATURES COMPARISON TABLE
            ========================================================================= */}
        <section ref={comparisonRef} className="comparison-section" aria-label="Feature Comparison Matrix">
          <div className="container">
            <div className="comparison-header">
              <span className="comparison-eyebrow comparison-anim-item">
                WHAT YOU ACTUALLY GET.
              </span>
              <h2 className="comparison-heading comparison-anim-item">
                A clear side-by-side. No fine print.
              </h2>
            </div>

            <div className="comparison-scroll-hint" aria-hidden="true">
              <span>← Swipe table horizontally to compare all plans →</span>
            </div>

            <div className="comparison-table-scroll-container comparison-anim-item">
              <table className="comparison-table" role="table">
                <thead>
                  <tr>
                    <th scope="col" style={{ width: '34%' }}>Feature</th>
                    <th scope="col" style={{ width: '22%' }}>
                      <div>The Trial</div>
                      <span className="th-plan-price">AUD 69 · 1 wk</span>
                    </th>
                    <th scope="col" className="col-framework" style={{ width: '22%' }}>
                      <span className="th-plan-badge">RECOMMENDED</span>
                      <div>The Framework</div>
                      <span className="th-plan-price">AUD 249 / mo</span>
                    </th>
                    <th scope="col" style={{ width: '22%' }}>
                      <div>The Blueprint</div>
                      <span className="th-plan-price">AUD 399 / mo</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {COMPARISON_FEATURES.map((row, idx) => {
                    const renderCell = (val) => {
                      if (val === '●') {
                        return (
                          <span className="status-dot-included" aria-label="Included">
                            <Check size={13} strokeWidth={3} />
                          </span>
                        );
                      }
                      if (val === '—') {
                        return <span className="status-dash-unavailable" aria-label="Not included">—</span>;
                      }
                      if (val === 'Daily') {
                        return <span className="status-text-pill daily">Daily</span>;
                      }
                      if (val === 'Priority') {
                        return <span className="status-text-pill priority">Priority</span>;
                      }
                      if (val === 'Limited') {
                        return <span className="status-text-pill limited">Limited</span>;
                      }
                      if (val === 'Available') {
                        return <span className="status-text-pill available">Available</span>;
                      }
                      if (val === 'N/A') {
                        return <span className="status-text-pill na">N/A</span>;
                      }
                      return <span style={{ color: '#fff', fontWeight: 600 }}>{val}</span>;
                    };

                    return (
                      <tr key={idx}>
                        <td className="feature-name-cell">{row.feature}</td>
                        <td className="feature-val-cell">{renderCell(row.trial)}</td>
                        <td className="feature-val-cell col-framework">{renderCell(row.framework)}</td>
                        <td className="feature-val-cell">{renderCell(row.blueprint)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* =========================================================================
            SECTION 5: FREQUENTLY ASKED QUESTIONS
            ========================================================================= */}
        <section ref={faqRef} className="faq-section" aria-label="Frequently Asked Questions">
          <div className="container">
            <div className="faq-header">
              <span className="faq-eyebrow faq-anim-item">FREQUENTLY ASKED</span>
              <h2 className="faq-heading faq-anim-item">The things everyone asks me.</h2>
            </div>

            <div className="faq-accordion-list">
              {FAQ_DATA.map((item, index) => {
                const isOpen = openFaqIndex === index;
                const buttonId = `faq-btn-${index}`;
                const panelId = `faq-panel-${index}`;

                return (
                  <div
                    key={item.id}
                    className={`faq-accordion-item faq-anim-item ${isOpen ? 'is-open' : ''}`}
                  >
                    <button
                      id={buttonId}
                      className="faq-accordion-trigger"
                      onClick={() => toggleFaq(index)}
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                    >
                      <span className="faq-question-text">{item.question}</span>
                      <div className="faq-toggle-icon" aria-hidden="true">
                        <Plus size={18} />
                      </div>
                    </button>

                    <div
                      id={panelId}
                      className="faq-accordion-content"
                      role="region"
                      aria-labelledby={buttonId}
                    >
                      <div className="faq-accordion-body">
                        {item.answer}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      {/* =========================================================================
          SECTION 6: PROGRAM APPLICATION & BODY INTAKE MODAL
          ========================================================================= */}
      {selectedPlanForCheckout && (
        <div className="checkout-modal-backdrop" onClick={handleCloseCheckout}>
          <div
            className="checkout-modal-card"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="intake-title"
          >
            <div className="checkout-modal-header">
              <div className="checkout-modal-title-row">
                <MessageSquare size={18} style={{ color: '#25d366' }} />
                <h3 id="intake-title" className="checkout-modal-title">
                  {checkoutStep === 'success' ? 'Application Ready for WhatsApp' : 'Program Application & Body Intake'}
                </h3>
              </div>
              <button
                type="button"
                className="checkout-modal-close-btn"
                onClick={handleCloseCheckout}
                aria-label="Close modal"
              >
                <X size={16} />
              </button>
            </div>

            <div className="checkout-modal-body">
              {/* Program Summary Block */}
              <div className="checkout-plan-summary">
                <div>
                  <div className="checkout-plan-name">{selectedPlanForCheckout.name}</div>
                  <div className="checkout-plan-billing">
                    Billing Period: {selectedPlanForCheckout.billingPeriod}
                  </div>
                </div>
                <div className="checkout-plan-price-block">
                  <div className="checkout-plan-price">
                    {selectedPlanForCheckout.priceDisplay}
                  </div>
                  {selectedPlanForCheckout.isConverted && (
                    <div className="checkout-plan-approx">
                      Approx. converted from {selectedPlanForCheckout.baseCurrency || 'AUD'} {selectedPlanForCheckout.basePrice || selectedPlanForCheckout.price}
                    </div>
                  )}
                </div>
              </div>

              {/* Step 1: Body Details & Application Form */}
              {checkoutStep === 'form' && (
                <form onSubmit={handleSubmitIntake} className="checkout-form-grid">
                  {/* Section 1: Contact Details */}
                  <div className="intake-section-tag">
                    <Zap size={13} />
                    <span>1. Contact Details</span>
                  </div>

                  <div className="checkout-form-group">
                    <label className="checkout-form-label" htmlFor="client-name">
                      Full Name *
                    </label>
                    <input
                      id="client-name"
                      type="text"
                      className="checkout-form-input"
                      placeholder="e.g. Rahul Sharma"
                      value={intakeFormData.name}
                      onChange={(e) =>
                        setIntakeFormData({ ...intakeFormData, name: e.target.value })
                      }
                      autoFocus
                    />
                    {intakeErrors.name && (
                      <span style={{ color: 'var(--accent-lime)', fontSize: '0.75rem', fontFamily: 'var(--font-mono)' }}>
                        {intakeErrors.name}
                      </span>
                    )}
                  </div>

                  <div className="intake-grid-2">
                    <div className="checkout-form-group">
                      <label className="checkout-form-label" htmlFor="client-phone">
                        WhatsApp Number (with Country Code) *
                      </label>
                      <input
                        id="client-phone"
                        type="tel"
                        className="checkout-form-input"
                        placeholder="e.g. +91 98765 43210"
                        value={intakeFormData.phone}
                        onChange={(e) =>
                          setIntakeFormData({ ...intakeFormData, phone: e.target.value })
                        }
                      />
                      {intakeErrors.phone && (
                        <span style={{ color: 'var(--accent-lime)', fontSize: '0.75rem', fontFamily: 'var(--font-mono)' }}>
                          {intakeErrors.phone}
                        </span>
                      )}
                    </div>

                    <div className="checkout-form-group">
                      <label className="checkout-form-label" htmlFor="client-email">
                        Email Address (Optional)
                      </label>
                      <input
                        id="client-email"
                        type="email"
                        className="checkout-form-input"
                        placeholder="e.g. rahul@example.com"
                        value={intakeFormData.email}
                        onChange={(e) =>
                          setIntakeFormData({ ...intakeFormData, email: e.target.value })
                        }
                      />
                    </div>
                  </div>

                  {/* Section 2: Body Details */}
                  <div className="intake-section-tag">
                    <Zap size={13} />
                    <span>2. Body Metrics & Physical Stats</span>
                  </div>

                  <div className="intake-grid-3">
                    <div className="checkout-form-group">
                      <label className="checkout-form-label" htmlFor="client-age">
                        Age *
                      </label>
                      <input
                        id="client-age"
                        type="number"
                        min="12"
                        max="100"
                        className="checkout-form-input"
                        placeholder="e.g. 27"
                        value={intakeFormData.age}
                        onChange={(e) =>
                          setIntakeFormData({ ...intakeFormData, age: e.target.value })
                        }
                      />
                      {intakeErrors.age && (
                        <span style={{ color: 'var(--accent-lime)', fontSize: '0.75rem', fontFamily: 'var(--font-mono)' }}>
                          {intakeErrors.age}
                        </span>
                      )}
                    </div>

                    <div className="checkout-form-group">
                      <label className="checkout-form-label" htmlFor="client-gender">
                        Gender
                      </label>
                      <select
                        id="client-gender"
                        className="checkout-form-select"
                        value={intakeFormData.gender}
                        onChange={(e) =>
                          setIntakeFormData({ ...intakeFormData, gender: e.target.value })
                        }
                      >
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                        <option value="Other">Other / Prefer not to say</option>
                      </select>
                    </div>

                    <div className="checkout-form-group">
                      <label className="checkout-form-label" htmlFor="client-height">
                        Height *
                      </label>
                      <input
                        id="client-height"
                        type="text"
                        className="checkout-form-input"
                        placeholder="e.g. 175 cm / 5'9&quot;"
                        value={intakeFormData.height}
                        onChange={(e) =>
                          setIntakeFormData({ ...intakeFormData, height: e.target.value })
                        }
                      />
                      {intakeErrors.height && (
                        <span style={{ color: 'var(--accent-lime)', fontSize: '0.75rem', fontFamily: 'var(--font-mono)' }}>
                          {intakeErrors.height}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="intake-grid-2">
                    <div className="checkout-form-group">
                      <label className="checkout-form-label" htmlFor="client-weight">
                        Current Weight *
                      </label>
                      <input
                        id="client-weight"
                        type="text"
                        className="checkout-form-input"
                        placeholder="e.g. 82 kg / 180 lbs"
                        value={intakeFormData.currentWeight}
                        onChange={(e) =>
                          setIntakeFormData({ ...intakeFormData, currentWeight: e.target.value })
                        }
                      />
                      {intakeErrors.currentWeight && (
                        <span style={{ color: 'var(--accent-lime)', fontSize: '0.75rem', fontFamily: 'var(--font-mono)' }}>
                          {intakeErrors.currentWeight}
                        </span>
                      )}
                    </div>

                    <div className="checkout-form-group">
                      <label className="checkout-form-label" htmlFor="client-target-weight">
                        Target / Goal Weight
                      </label>
                      <input
                        id="client-target-weight"
                        type="text"
                        className="checkout-form-input"
                        placeholder="e.g. 74 kg (Optional)"
                        value={intakeFormData.targetWeight}
                        onChange={(e) =>
                          setIntakeFormData({ ...intakeFormData, targetWeight: e.target.value })
                        }
                      />
                    </div>
                  </div>

                  {/* Section 3: Goals & Lifestyle */}
                  <div className="intake-section-tag">
                    <Zap size={13} />
                    <span>3. Fitness Goals & Nutrition</span>
                  </div>

                  <div className="intake-grid-2">
                    <div className="checkout-form-group">
                      <label className="checkout-form-label" htmlFor="client-goal">
                        Primary Goal
                      </label>
                      <select
                        id="client-goal"
                        className="checkout-form-select"
                        value={intakeFormData.primaryGoal}
                        onChange={(e) =>
                          setIntakeFormData({ ...intakeFormData, primaryGoal: e.target.value })
                        }
                      >
                        <option value="Fat Loss & Body Recomposition">Fat Loss & Body Recomposition</option>
                        <option value="Muscle Building & Hypertrophy">Muscle Building & Hypertrophy</option>
                        <option value="Strength & Athletic Conditioning">Strength & Athletic Conditioning</option>
                        <option value="Posture, Mobility & Pain-Free Movement">Posture, Mobility & Pain-Free Movement</option>
                        <option value="General Health, Energy & Longevity">General Health, Energy & Longevity</option>
                      </select>
                    </div>

                    <div className="checkout-form-group">
                      <label className="checkout-form-label" htmlFor="client-experience">
                        Experience Level
                      </label>
                      <select
                        id="client-experience"
                        className="checkout-form-select"
                        value={intakeFormData.experienceLevel}
                        onChange={(e) =>
                          setIntakeFormData({ ...intakeFormData, experienceLevel: e.target.value })
                        }
                      >
                        <option value="Beginner (0 - 1 year)">Beginner (0 - 1 year)</option>
                        <option value="Intermediate (1 - 3 years)">Intermediate (1 - 3 years)</option>
                        <option value="Advanced (3+ years)">Advanced (3+ years)</option>
                        <option value="Returning after a long hiatus">Returning after a break</option>
                      </select>
                    </div>
                  </div>

                  <div className="checkout-form-group">
                    <label className="checkout-form-label" htmlFor="client-diet">
                      Dietary Preference
                    </label>
                    <select
                      id="client-diet"
                      className="checkout-form-select"
                      value={intakeFormData.dietPreference}
                      onChange={(e) =>
                        setIntakeFormData({ ...intakeFormData, dietPreference: e.target.value })
                      }
                    >
                      <option value="Non-Vegetarian">Non-Vegetarian</option>
                      <option value="Vegetarian">Vegetarian</option>
                      <option value="Eggetarian">Eggetarian</option>
                      <option value="Vegan">Vegan</option>
                    </select>
                  </div>

                  <div className="checkout-form-group">
                    <label className="checkout-form-label" htmlFor="client-notes">
                      Injuries, Medical Conditions or Schedule Notes (Optional)
                    </label>
                    <textarea
                      id="client-notes"
                      rows={2}
                      className="checkout-form-textarea"
                      placeholder="e.g. Lower back stiffness, knee pain when squatting, travel 2 weeks a month..."
                      value={intakeFormData.injuriesOrNotes}
                      onChange={(e) =>
                        setIntakeFormData({ ...intakeFormData, injuriesOrNotes: e.target.value })
                      }
                    />
                  </div>

                  <div className="checkout-security-notice">
                    <Zap size={15} />
                    <span>
                      Direct application to Coach Utsav (+91 95099 74900). Submitting will compile your body details and open WhatsApp with your application ready to send.
                    </span>
                  </div>

                  <button
                    type="submit"
                    className="checkout-btn-whatsapp"
                    id="btn-submit-intake"
                  >
                    <MessageSquare size={18} />
                    <span>Send Application via WhatsApp</span>
                  </button>
                </form>
              )}

              {/* Step 2: Success / Confirmation View */}
              {checkoutStep === 'success' && submittedData && (
                <div className="checkout-success-view">
                  <div className="checkout-success-icon-wrap" style={{ borderColor: '#25d366', color: '#25d366' }}>
                    <Check size={32} strokeWidth={3} />
                  </div>
                  <h4 className="checkout-success-title">Application Prepared!</h4>
                  <p className="checkout-success-desc">
                    Your body stats and intake message for <strong>{submittedData.plan.name}</strong> have been prepared. WhatsApp should have opened in a new tab.
                    <br />
                    <span style={{ color: '#25d366', fontWeight: 600, display: 'inline-block', marginTop: '0.4rem' }}>
                      👉 Please click "Send" inside WhatsApp to deliver your application to Coach Utsav!
                    </span>
                  </p>

                  <div className="checkout-receipt-details">
                    <div className="receipt-row">
                      <span className="receipt-label">Selected Plan:</span>
                      <span className="receipt-value" style={{ color: 'var(--accent-lime)' }}>
                        {submittedData.plan.name} ({submittedData.plan.priceDisplay})
                      </span>
                    </div>
                    <div className="receipt-row">
                      <span className="receipt-label">Applicant:</span>
                      <span className="receipt-value">{submittedData.name} ({submittedData.age} yrs, {submittedData.gender})</span>
                    </div>
                    <div className="receipt-row">
                      <span className="receipt-label">Height & Weight:</span>
                      <span className="receipt-value">{submittedData.height} | {submittedData.currentWeight} {submittedData.targetWeight ? `(Goal: ${submittedData.targetWeight})` : ''}</span>
                    </div>
                    <div className="receipt-row">
                      <span className="receipt-label">Primary Goal:</span>
                      <span className="receipt-value">{submittedData.primaryGoal}</span>
                    </div>
                    <div className="receipt-row">
                      <span className="receipt-label">Diet & Training:</span>
                      <span className="receipt-value">{submittedData.dietPreference} · {submittedData.experienceLevel}</span>
                    </div>
                    <div className="receipt-row">
                      <span className="receipt-label">Coach WhatsApp:</span>
                      <span className="receipt-value">+91 95099 74900</span>
                    </div>
                  </div>

                  <a
                    href={preparedWhatsAppUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-open-whatsapp-receipt"
                    id="btn-whatsapp-coach"
                  >
                    <MessageSquare size={18} />
                    <span>Open Chat with Coach Utsav (+91 95099 74900)</span>
                  </a>

                  <button
                    type="button"
                    onClick={handleCloseCheckout}
                    className="checkout-modal-close-btn"
                    style={{
                      width: '100%',
                      height: 'auto',
                      padding: '0.75rem 1rem',
                      marginTop: '0.75rem',
                      background: 'rgba(255, 255, 255, 0.05)',
                      fontFamily: 'var(--font-mono)',
                      fontSize: '0.85rem',
                      textTransform: 'uppercase',
                    }}
                  >
                    Done / Close
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          SECTION 7: WEBSITE FOOTER
          ========================================================================= */}
      <Footer onOpenConsultation={handleOpenConsultation} />
    </div>
  );
}

export default Programs;
