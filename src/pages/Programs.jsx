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
} from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import {
  PROGRAMS_DATA,
  GUARANTEE_REQUIREMENTS,
  COMPARISON_FEATURES,
  FAQ_DATA,
  getInrEstimate,
  AUD_TO_INR_RATE,
} from '../data/programsData';
import '../styles/programs.css';

gsap.registerPlugin(ScrollTrigger);

export function Programs() {
  const navigate = useNavigate();
  const [openFaqIndex, setOpenFaqIndex] = useState(null);

  const heroRef = useRef(null);
  const cardsRef = useRef(null);
  const guaranteeRef = useRef(null);
  const comparisonRef = useRef(null);
  const faqRef = useRef(null);

  useEffect(() => {
    window.scrollTo(0, 0);
    document.title = 'Coaching Programs & Pricing // Coach Utsav — Online Fitness Coaching';
  }, []);

  const handleOpenConsultation = () => {
    navigate('/inquire');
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
          const cardInners = cardsRef.current.querySelectorAll('.pricing-card-3d-inner');

          if (cardInners.length === 3) {
            const [cardTrial, cardFramework, cardBlueprint] = cardInners;

            if (reduceMotion) {
              gsap.set(cardInners, { opacity: 1, x: 0, y: 0, rotateY: 0 });
            } else {
              const sideOffset = isDesktop ? 160 : isTablet ? 85 : 30;
              const centerOffsetY = isDesktop ? 45 : 25;

              // Initial states: cards start offset and rotated 180 degrees (showing back face)
              gsap.set(cardTrial, {
                x: -sideOffset,
                y: 0,
                rotateY: -180,
                opacity: 0,
                transformPerspective: 1400,
              });

              gsap.set(cardFramework, {
                x: 0,
                y: centerOffsetY,
                rotateY: 180,
                opacity: 0,
                transformPerspective: 1400,
              });

              gsap.set(cardBlueprint, {
                x: sideOffset,
                y: 0,
                rotateY: 180,
                opacity: 0,
                transformPerspective: 1400,
              });

              // Coordinated entrance timeline triggered once when section enters view
              const tl = gsap.timeline({
                scrollTrigger: {
                  trigger: cardsRef.current,
                  start: isMobile ? 'top 85%' : 'top 80%',
                  once: true,
                },
              });

              tl.to(cardTrial, {
                x: 0,
                y: 0,
                rotateY: 0,
                opacity: 1,
                duration: 1.1,
                ease: 'power3.out',
              })
              .to(
                cardFramework,
                {
                  x: 0,
                  y: 0,
                  rotateY: 0,
                  opacity: 1,
                  duration: 1.1,
                  ease: 'power3.out',
                },
                '-=0.92' // ~180ms stagger
              )
              .to(
                cardBlueprint,
                {
                  x: 0,
                  y: 0,
                  rotateY: 0,
                  opacity: 1,
                  duration: 1.1,
                  ease: 'power3.out',
                },
                '-=0.92' // ~180ms stagger
              );
            }
          }
        }

        // Results Guarantee Entrance Animation (4-step sequence)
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

          // 1. Reveal large number and "MONTH PROMISE" first
          if (promiseBlock) {
            tl.fromTo(
              promiseBlock,
              { opacity: 0, y: 35, scale: 0.96 },
              { opacity: 1, y: 0, scale: 1, duration: 0.75, ease: 'power3.out' }
            );
          }

          // 2. Fade and move heading gently into view
          if (heading) {
            tl.fromTo(
              heading,
              { opacity: 0, y: 30 },
              { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out' },
              '-=0.45'
            );
          }

          // 3. Reveal description and availability note
          if (descItems.length) {
            tl.fromTo(
              descItems,
              { opacity: 0, y: 25 },
              { opacity: 1, y: 0, duration: 0.65, stagger: 0.12, ease: 'power3.out' },
              '-=0.35'
            );
          }

          // 4. Stagger the three checklist items with subtle upward movement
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
  }, []);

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
              {/* Exact Eyebrow */}
              <div className="hero-anim-item">
                <div className="programs-hero-eyebrow">
                  <span className="programs-eyebrow-dot"></span>
                  <span>THREE PROGRAMS · ONE COACH</span>
                </div>
              </div>

              {/* Exact Main Heading */}
              <h1 className="programs-hero-title hero-anim-item">
                Pick the program that matches your <span className="accent-word">commitment.</span>
              </h1>

              {/* Exact Description */}
              <p className="programs-hero-desc hero-anim-item">
                Every plan is built around you: your body, your injuries, your schedule, your kitchen. Choose the level of access you need.
              </p>

              {/* Exact Currency Note */}
              <div className="hero-anim-item">
                <div className="programs-currency-pill">
                  <Info size={15} className="pill-dot" />
                  <span>
                    Pricing shown in AUD. Indian clients invoiced in INR at conversion.{' '}
                    {AUD_TO_INR_RATE ? 'Show ₹ approx.' : ''}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* =========================================================================
            SECTION 2: THREE PRICING CARDS
            ========================================================================= */}
        <section ref={cardsRef} className="pricing-cards-section" aria-label="Coaching Programs Pricing">
          <div className="container">
            <div className="pricing-grid">
              {PROGRAMS_DATA.map((plan) => {
                const inrEstimate = getInrEstimate(plan.audPrice);

                return (
                  <div
                    key={plan.id}
                    className={`pricing-card-3d-wrap ${plan.isPopular ? 'is-popular' : ''} ${
                      plan.isBlueprint ? 'is-blueprint' : ''
                    }`}
                    id={`pricing-card-${plan.id}`}
                  >
                    <div className="pricing-card-3d-inner">
                      {/* FRONT FACE: Retains all original content, badges, prices & buttons */}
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
                              {plan.badge}
                            </span>
                          )}
                          {plan.isBlueprint && (
                            <span className="card-badge-blueprint">
                              <ShieldCheck size={13} />
                              {plan.badge}
                            </span>
                          )}
                          {plan.eyebrow && (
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
                          {inrEstimate && (
                            <div className="card-price-inr-secondary">
                              <span>{inrEstimate}</span>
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
                          onClick={handleOpenConsultation}
                          id={`btn-cta-${plan.id}`}
                          aria-label={plan.cta}
                        >
                          <span>{plan.cta}</span>
                          <ArrowRight size={16} />
                        </button>
                      </div>

                      {/* BACK FACE: Minimalist dark face matching Coach Utsav aesthetic */}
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

              {/* Right Column: Heading, Description, Availability Note & 3 Commitments */}
              <div className="guarantee-right-col">
                <h2 className="guarantee-heading guarantee-anim-heading">
                  The Results <span className="guarantee-accent-italic">Guarantee.</span>
                </h2>

                <p className="guarantee-desc guarantee-anim-desc">
                  Most coaches sell guarantees as marketing. I sell results. The Results Guarantee is an optional add-on for clients who are fully committed. You pay a small premium upfront. If you follow the plan for the full four months and do not see a measurable transformation, you get every rupee of your coaching fee back.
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
          SECTION 7: WEBSITE FOOTER
          ========================================================================= */}
      <Footer onOpenConsultation={handleOpenConsultation} />
    </div>
  );
}
