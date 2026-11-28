import React, { useState, useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { 
  ArrowRight, 
  ArrowUpRight, 
  ChevronDown, 
  ChevronLeft, 
  ChevronRight, 
  RotateCw, 
  Activity, 
  Flame, 
  Zap, 
  Award, 
  ShieldCheck 
} from 'lucide-react';
import { BeforeAfterSlider } from './BeforeAfterSlider';

gsap.registerPlugin(ScrollTrigger);

// Data for 4 transformation stories
const TRANSFORMATION_CARDS = [
  {
    id: 'prateek',
    index: 0,
    number: '01',
    category: 'CLIENT TRANSFORMATION // RECOMP',
    clientName: 'Prateek',
    headline: 'Two months of real work.',
    headlineAccent: 'real work.',
    quote: 'Prateek started with me in January. By May, the body had remembered what it could do. No magic. No starvation. A plan that respected his job, his injuries, and his life.',
    specs: [
      { label: 'COACH', value: 'Utsav' },
      { label: 'TIMELINE', value: 'January — May (2 Mo)', highlight: 'gold' },
      { label: 'APPROACH', value: 'Personalized Diet Plan' },
      { label: 'FOUNDATION', value: 'Zero Starvation • Injury-Aware', highlight: 'lime' },
      { label: 'WAIST DROP', value: '-3.5 Inches' },
      { label: 'ADHERENCE', value: '96% Weekly Logs' },
    ],
    isSlider: true,
    sliderData: {
      beforeImage: '/images/prateek-before.jpg',
      afterImage: '/images/prateek-after.jpg',
      beforeLabel: 'INITIAL // JAN',
      afterLabel: 'CONTINUE // MAY',
      beforeCaption: 'DAY 01 BASELINE',
      afterCaption: 'REAL WORK RESULT',
      duration: '2 MONTHS',
      clientName: 'Prateek',
    },
    thumbnail: '/images/prateek-after.jpg',
    podBadge: '2 MO RECOMP',
    baseAngle: 180, // 9 o'clock (active baseline)
  },
  {
    id: 'dev',
    index: 1,
    number: '02',
    category: 'ATHLETIC HYPERTROPHY // MASS',
    clientName: 'Dev',
    headline: 'Calculated surplus. Real lean mass.',
    headlineAccent: 'Real lean mass.',
    quote: 'Dev spent two years stuck in a plateau with digestive fatigue from standard force-feeding diets. We overhauled meal timing, gut tolerance, and progressive carb titration to add 4.2 kg of functional muscle.',
    specs: [
      { label: 'COACH', value: 'Utsav' },
      { label: 'TIMELINE', value: '16 Weeks Protocol', highlight: 'gold' },
      { label: 'APPROACH', value: 'Hypertrophy Macros & Amino Timing' },
      { label: 'FOUNDATION', value: 'Digestion-First • Heavy Loading', highlight: 'lime' },
      { label: 'LEAN MASS', value: '+4.2 kg Accreted' },
      { label: 'STRENGTH', value: '+22.5 kg Combined Total' },
    ],
    isSlider: false,
    image: '/images/functional.jpg',
    hudData: {
      tag: 'HYPERTROPHY // PHASE 2',
      metrics: [
        { key: 'MACRO SPLIT', val: '45% C / 30% P / 25% F' },
        { key: 'DAILY SURPLUS', val: '+280 kcal Target' },
      ],
    },
    thumbnail: '/images/functional.jpg',
    podBadge: '+4.2KG MASS',
    baseAngle: 135, // 7:30 o'clock (below active)
  },
  {
    id: 'aarav',
    index: 2,
    number: '03',
    category: 'METABOLIC RESET // FAT LOSS',
    clientName: 'Aarav',
    headline: 'Precision deficit. Zero starvation.',
    headlineAccent: 'Zero starvation.',
    quote: 'Aarav balances a high-pressure corporate schedule with frequent client dinners. Instead of unviable boiled chicken diets, we engineered flexible calorie banking and high-satiety protein targets.',
    specs: [
      { label: 'COACH', value: 'Utsav' },
      { label: 'TIMELINE', value: '12 Weeks Calibration', highlight: 'gold' },
      { label: 'APPROACH', value: 'Dynamic Caloric Partitioning' },
      { label: 'FOUNDATION', value: 'High Satiety • Social Dining Fit', highlight: 'lime' },
      { label: 'BODY FAT', value: '24.5% → 15.8% (-8.7%)' },
      { label: 'LIPID PROFILE', value: 'Normalized Baseline' },
    ],
    isSlider: false,
    image: '/images/strength.jpg',
    hudData: {
      tag: 'METABOLIC // DEFICIT',
      metrics: [
        { key: 'FAT LOSS', val: '-8.7% Body Fat' },
        { key: 'LEAN RETENTION', val: '100% Preserved' },
      ],
    },
    thumbnail: '/images/strength.jpg',
    podBadge: '-8.7% BF DROP',
    baseAngle: 90, // 6 o'clock (bottom)
  },
  {
    id: 'kabir',
    index: 3,
    number: '04',
    category: 'HYBRID ENGINE // CONDITIONING',
    clientName: 'Kabir',
    headline: 'Engineered stamina. Functional armor.',
    headlineAccent: 'Functional armor.',
    quote: 'Kabir demanded stamina for competitive hybrid events without compromising muscle density. Periodized carb loading and heart-rate zone calibration produced exceptional work output.',
    specs: [
      { label: 'COACH', value: 'Utsav' },
      { label: 'TIMELINE', value: '20 Weeks Hybrid Block', highlight: 'gold' },
      { label: 'APPROACH', value: 'Glycogen Periodization' },
      { label: 'FOUNDATION', value: 'Lactate Threshold • Joint Longevity', highlight: 'lime' },
      { label: 'RESTING HR', value: '64 → 49 bpm (-15 bpm)' },
      { label: 'VO2 PEAK', value: '+18% Athletic Increase' },
    ],
    isSlider: false,
    image: '/images/conditioning.jpg',
    hudData: {
      tag: 'HYBRID // AEROBIC',
      metrics: [
        { key: 'RESTING HR', val: '49 bpm' },
        { key: 'WORK CAPACITY', val: '+35% Output' },
      ],
    },
    thumbnail: '/images/conditioning.jpg',
    podBadge: 'HYBRID ENGINE',
    baseAngle: 45, // 4:30 o'clock (bottom-right)
  },
];

const WHEEL_RADIUS = 200; // Radius of satellite pod orbits in pixels
const WHEEL_CENTER = 250; // Center coordinate (250, 250) for 500x500 container
const TOTAL_ROTATION = 135; // 3 steps * 45 degrees

export function ScrollWheelShowcase({ onOpenConsultation }) {
  const sectionRef = useRef(null);
  const wheelDiscRef = useRef(null);
  const cardRefs = useRef([]);
  const podRefs = useRef([]);
  const podInnerRefs = useRef([]);
  const pillsContainerRef = useRef(null);
  const scrollTriggerRef = useRef(null);

  const [cards, setCards] = useState(TRANSFORMATION_CARDS);
  const [activeIndex, setActiveIndex] = useState(0);
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    const fetchWheelCards = () => {
      fetch('/api/transformations/wheel')
        .then((res) => res.json())
        .then((data) => {
          if (data.clients && Array.isArray(data.clients) && data.clients.length > 0) {
            setCards(data.clients);
            setActiveIndex((prev) => Math.min(prev, Math.max(0, data.clients.length - 1)));
            setTimeout(() => {
              ScrollTrigger.refresh();
            }, 100);
          }
        })
        .catch(() => {});
    };

    fetchWheelCards();

    let eventSource = null;
    try {
      eventSource = new EventSource('/api/transformations/events');
      eventSource.onmessage = (e) => {
        try {
          const parsed = JSON.parse(e.data);
          if (parsed.type === 'TRANSFORMATIONS_UPDATED') {
            fetchWheelCards();
          }
        } catch {}
      };
    } catch {}

    const handleCustomUpdate = () => fetchWheelCards();
    window.addEventListener('transformations-updated', handleCustomUpdate);

    return () => {
      if (eventSource) eventSource.close();
      window.removeEventListener('transformations-updated', handleCustomUpdate);
    };
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    const wheelDisc = wheelDiscRef.current;
    if (!section || !wheelDisc) return;

    const mm = gsap.matchMedia();

    mm.add(
      {
        isDesktop: '(min-width: 1025px)',
        isTablet: '(min-width: 769px) and (max-width: 1024px)',
        isMobile: '(max-width: 768px)',
        reduceMotion: '(prefers-reduced-motion: reduce)',
      },
      (context) => {
        const { isDesktop, isTablet, reduceMotion } = context.conditions;

        // Accessible fallback for users with reduced motion or small mobile screens
        if (reduceMotion || (!isDesktop && !isTablet)) {
          // Set initial card visible
          cardRefs.current.forEach((el, idx) => {
            if (el) {
              gsap.set(el, {
                yPercent: idx === 0 ? 0 : 100,
                opacity: idx === 0 ? 1 : 0,
                pointerEvents: idx === 0 ? 'auto' : 'none',
              });
            }
          });
          return;
        }

        // Set initial positions for all cards in the main showcase
        cardRefs.current.forEach((el, idx) => {
          if (!el) return;
          if (idx === 0) {
            gsap.set(el, { yPercent: 0, opacity: 1, pointerEvents: 'auto' });
          } else {
            gsap.set(el, { yPercent: 100, opacity: 0, pointerEvents: 'none' });
          }
        });

        // Initialize wheel and pods
        gsap.set(wheelDisc, { rotation: 0 });
        podInnerRefs.current.forEach((pod) => {
          if (pod) gsap.set(pod, { rotation: 0 });
        });

        // Orbital slot distribution:
        // The wheel has 8 physical orbital positions spaced 45 degrees apart.
        // The first 8 clients (indices 0 to 7) start visible in these slots.
        // Clients beyond 8 (9th, 10th, etc.) start hidden (opacity: 0).
        podRefs.current.forEach((pod, idx) => {
          if (!pod) return;
          if (idx < 8) {
            gsap.set(pod, { opacity: 1, pointerEvents: 'auto' });
          } else {
            gsap.set(pod, { opacity: 0, pointerEvents: 'none' });
          }
        });

        // Master GSAP scrubbed timeline pinned to section
        const totalCards = cards.length;
        const stepAngle = 45; // Exactly 45 degrees per step alignment
        const scrollDistance = Math.max(2400, (totalCards - 1) * 600);

        const masterTl = gsap.timeline({
          scrollTrigger: {
            trigger: section,
            pin: true,
            scrub: 0.9,
            start: 'top top',
            end: `+=${scrollDistance}`,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              const p = self.progress;
              setScrollProgress(p);
              const computedIndex = Math.min(
                totalCards - 1,
                Math.max(0, Math.round(p * (totalCards - 1)))
              );
              setActiveIndex(computedIndex);
            },
          },
        });

        scrollTriggerRef.current = masterTl.scrollTrigger;

        // Build continuous synchronized timeline for cards & wheel
        // Each step has duration = 1.0 (with 0.35 dwell and 0.65 active transition)
        for (let i = 0; i < totalCards - 1; i++) {
          const fromCard = cardRefs.current[i];
          const toCard = cardRefs.current[i + 1];
          const startTime = i * 1.5;
          const transitionStart = startTime + 0.35; // Dwell period before moving

          // 1. Wheel rotates smoothly clockwise by stepAngle (+45 deg)
          masterTl.to(
            wheelDisc,
            {
              rotation: `+=${stepAngle}`,
              ease: 'power2.inOut',
              duration: 1.0,
            },
            transitionStart
          );

          // 2. Pods counter-rotate by -stepAngle to keep text & image upright
          podInnerRefs.current.forEach((pod) => {
            if (pod) {
              masterTl.to(
                pod,
                {
                  rotation: `-=${stepAngle}`,
                  ease: 'power2.inOut',
                  duration: 1.0,
                },
                transitionStart
              );
            }
          });

          // 3. Main Display: Outgoing card moves upward through the top (-100%)
          if (fromCard) {
            masterTl.to(
              fromCard,
              {
                yPercent: -100,
                opacity: 0,
                pointerEvents: 'none',
                ease: 'power2.inOut',
                duration: 1.0,
              },
              transitionStart
            );
          }

          // 4. Main Display: Incoming card enters from the bottom (+100% -> 0%)
          if (toCard) {
            masterTl.fromTo(
              toCard,
              {
                yPercent: 100,
                opacity: 0,
                pointerEvents: 'none',
              },
              {
                yPercent: 0,
                opacity: 1,
                pointerEvents: 'auto',
                ease: 'power2.inOut',
                duration: 1.0,
              },
              transitionStart
            );
          }

          // 5. Orbital Replacement:
          // Once a person has completed a full 360-degree rotation (8 steps * 45° = 360°),
          // fade that completed person out, and enter the next client (9th, 10th, etc.) continuously.
          if (i + 1 >= 8) {
            const oldIdx = i + 1 - 8;
            const newIdx = i + 1;
            const oldPod = podRefs.current[oldIdx];
            const newPod = podRefs.current[newIdx];

            if (oldPod) {
              masterTl.to(
                oldPod,
                {
                  opacity: 0,
                  pointerEvents: 'none',
                  ease: 'power2.inOut',
                  duration: 0.45,
                },
                transitionStart
              );
            }

            if (newPod) {
              masterTl.fromTo(
                newPod,
                {
                  opacity: 0,
                  pointerEvents: 'none',
                },
                {
                  opacity: 1,
                  pointerEvents: 'auto',
                  ease: 'power2.inOut',
                  duration: 0.5,
                },
                transitionStart + 0.45
              );
            }
          }
        }
      },
      section
    );

    return () => {
      mm.revert();
    };
  }, [cards]);

  // Fallback card visibility update for mobile screen sizes
  useEffect(() => {
    if (window.innerWidth <= 768) {
      cardRefs.current.forEach((el, idx) => {
        if (!el) return;
        if (idx === activeIndex) {
          gsap.set(el, { yPercent: 0, opacity: 1, pointerEvents: 'auto' });
        } else {
          gsap.set(el, { yPercent: 100, opacity: 0, pointerEvents: 'none' });
        }
      });
    }
  }, [activeIndex]);

  // Auto-scroll stepper pill into view when active index changes
  useEffect(() => {
    const container = pillsContainerRef.current;
    if (!container) return;
    const activeBtn = container.querySelector('.stepper-pill-btn.is-active');
    if (activeBtn) {
      activeBtn.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    }
  }, [activeIndex]);

  const touchStartX = useRef(null);

  // Click handler to smoothly navigate to a card index
  const handleSelectCard = (index) => {
    const st = scrollTriggerRef.current;
    if (st && window.innerWidth >= 769) {
      const targetProgress = index / (cards.length - 1);
      const targetScroll = st.start + targetProgress * (st.end - st.start);
      window.scrollTo({
        top: targetScroll,
        behavior: 'smooth',
      });
    } else {
      // Direct interactive switch for mobile
      setActiveIndex(index);
      setScrollProgress(index / (cards.length - 1));
    }
  };

  const handleStepChange = (delta) => {
    const nextIdx = Math.min(
      cards.length - 1,
      Math.max(0, activeIndex + delta)
    );
    handleSelectCard(nextIdx);
  };

  const handleTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e) => {
    if (touchStartX.current === null) return;
    const deltaX = e.changedTouches[0].clientX - touchStartX.current;
    if (deltaX > 45) {
      // Swiped right -> go to previous case
      handleStepChange(-1);
    } else if (deltaX < -45) {
      // Swiped left -> go to next case
      handleStepChange(1);
    }
    touchStartX.current = null;
  };

  return (
    <section
      ref={sectionRef}
      className="scroll-wheel-section"
      id="featured-transformation-wheel"
      aria-label="Client Transformation Orbital Showcase"
    >
      <div className="scroll-wheel-stage">
        {/* Top HUD Bar */}
        <div className="wheel-stage-hud">
          <div className="hud-tag-wrap">
            <span className="hud-tag-badge">
              <span className="hud-pulse-dot"></span>
              ORBITAL ARCHIVE // 02
            </span>
            <span className="hud-system-label">
              DOCUMENTED CLIENT TRANSFORMATIONS
            </span>
          </div>

          <div className="hud-controls-wrap">
            {/* Mobile / Tablet Step Buttons */}
            <div className="hud-mobile-arrows">
              <button
                className="hud-arrow-btn"
                onClick={() => handleStepChange(-1)}
                disabled={activeIndex === 0}
                aria-label="Previous Transformation"
              >
                <ChevronLeft size={16} />
              </button>
              <button
                className="hud-arrow-btn"
                onClick={() => handleStepChange(1)}
                disabled={activeIndex === cards.length - 1}
                aria-label="Next Transformation"
              >
                <ChevronRight size={16} />
              </button>
            </div>

            <div className="hud-counter">
              CASE <span className="hud-counter-active">{cards[activeIndex]?.number || '01'}</span> / {String(cards.length).padStart(2, '0')}
            </div>

            <div className="hud-scroll-cue">
              <span>SCROLL TO ADVANCE ORBIT</span>
              <ChevronDown size={14} />
            </div>
          </div>
        </div>

        {/* Split Viewport */}
        <div className="wheel-stage-body">
          {/* ================================================================
              1. MAIN CARD DISPLAY WINDOW (STATIONARY RECTANGULAR FRAME)
              ================================================================ */}
          <div className="main-card-display-window">
            {/* Visual Tangent Link to Wheel */}
            <div className="portal-tangent-link">
              <div className="portal-tangent-marker"></div>
            </div>

            <div
              className="cards-stack-container"
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
            >
              {cards.map((card, idx) => (
                <div
                  key={card.id}
                  ref={(el) => (cardRefs.current[idx] = el)}
                  className={`display-card-slide ${activeIndex === idx ? 'is-current-active' : ''}`}
                >
                  {/* Left Column: Visual Before/After Slider or Cinematic Image */}
                  <div className="card-visual-column">
                    {card.isSlider ? (
                      <div className="card-slider-wrapper">
                        <BeforeAfterSlider
                          beforeImage={card.sliderData.beforeImage}
                          afterImage={card.sliderData.afterImage}
                          beforeLabel={card.sliderData.beforeLabel}
                          afterLabel={card.sliderData.afterLabel}
                          beforeCaption={card.sliderData.beforeCaption}
                          afterCaption={card.sliderData.afterCaption}
                          duration={card.sliderData.duration}
                          clientName={card.sliderData.clientName}
                          aspectRatio="4 / 5"
                        />
                      </div>
                    ) : (
                      <div className="card-photo-hero-box">
                        <img src={card.image} alt={card.clientName} />
                        <div className="photo-overlay-hud">
                          <span className="hud-top-label">{card.hudData.tag}</span>
                          <div className="hud-metric-pill-box">
                            {card.hudData.metrics.map((m, mIdx) => (
                              <div key={mIdx} className="hud-metric-row">
                                <span>{m.key}</span>
                                <span className="hud-metric-val">{m.val}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Right Column: Narrative Content & Specs */}
                  <div className="card-content-column">
                    <div className="card-meta-category">
                      <span className="card-step-badge">{card.number}</span>
                      <span className="card-client-tag">{card.category}</span>
                    </div>

                    <h2 className="card-headline">
                      {card.headline.replace(card.headlineAccent, '')}
                      <span className="gold-accent-italic">{card.headlineAccent}</span>
                    </h2>

                    <p className="card-quote-text">{card.quote}</p>

                    {/* Transformation Blueprint Specs Grid */}
                    <div className="card-specs-grid">
                      {card.specs.map((spec, sIdx) => (
                        <div key={sIdx} className="spec-item">
                          <span className="spec-key">{spec.label}</span>
                          <span
                            className={`spec-val ${
                              spec.highlight === 'lime'
                                ? 'highlight-lime'
                                : spec.highlight === 'gold'
                                ? 'highlight-gold'
                                : ''
                            }`}
                          >
                            {spec.value}
                          </span>
                        </div>
                      ))}
                    </div>

                    {/* Action Row */}
                    <div className="card-action-row">
                      <button
                        className="btn-card-consult"
                        onClick={onOpenConsultation}
                        id={`btn-card-consult-${card.id}`}
                      >
                        <span>Apply For Similar Protocol</span>
                        <ArrowUpRight size={15} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* ================================================================
              2. CIRCULAR ROTATION WHEEL (RIGHT SIDE ORBITAL VIEWPORT)
              ================================================================ */}
          <div className="circular-wheel-viewport">
            <div className="wheel-canvas-container">
              {/* Background Architectural SVG Rings */}
              <div className="wheel-static-backdrop">
                <svg viewBox="0 0 500 500" fill="none">
                  {/* Outer Graduation Ring */}
                  <circle
                    cx={WHEEL_CENTER}
                    cy={WHEEL_CENTER}
                    r={WHEEL_RADIUS}
                    stroke="rgba(255, 255, 255, 0.08)"
                    strokeWidth="1.5"
                    strokeDasharray="4 8"
                  />
                  {/* Concentric Inner Guidance Ring */}
                  <circle
                    cx={WHEEL_CENTER}
                    cy={WHEEL_CENTER}
                    r={WHEEL_RADIUS - 50}
                    stroke="rgba(247, 166, 28, 0.22)"
                    strokeWidth="1"
                  />
                  {/* Outer Secondary Orbit */}
                  <circle
                    cx={WHEEL_CENTER}
                    cy={WHEEL_CENTER}
                    r={WHEEL_RADIUS + 32}
                    stroke="rgba(255, 255, 255, 0.04)"
                    strokeWidth="1"
                    strokeDasharray="2 12"
                  />
                  {/* Active Alignment Notch at 9 o'clock (x=WHEEL_CENTER-WHEEL_RADIUS, y=WHEEL_CENTER) */}
                  <line
                    x1={WHEEL_CENTER - WHEEL_RADIUS - 20}
                    y1={WHEEL_CENTER}
                    x2={WHEEL_CENTER - WHEEL_RADIUS + 20}
                    y2={WHEEL_CENTER}
                    stroke="var(--accent-lime)"
                    strokeWidth="2.5"
                  />
                  <circle
                    cx={WHEEL_CENTER - WHEEL_RADIUS}
                    cy={WHEEL_CENTER}
                    r="4"
                    fill="var(--accent-lime)"
                  />
                </svg>
              </div>

              {/* Center Hub */}
              <div className="wheel-center-hub">
                <span className="hub-brand">KINETIX</span>
                <span className="hub-sub">ORBITAL HUB</span>
              </div>

              {/* ROTATING DISC: Rotates clockwise by GSAP Scrub */}
              <div ref={wheelDiscRef} className="wheel-rotating-disc">
                {cards.map((card, idx) => {
                  // Polar to Cartesian offset:
                  // Base angle in degrees on the disc
                  const rad = (card.baseAngle * Math.PI) / 180;
                  const x = WHEEL_CENTER + WHEEL_RADIUS * Math.cos(rad);
                  const y = WHEEL_CENTER + WHEEL_RADIUS * Math.sin(rad);

                  return (
                    <div
                      key={card.id}
                      ref={(el) => (podRefs.current[idx] = el)}
                      className={`wheel-card-pod ${activeIndex === idx ? 'is-active' : ''}`}
                      style={{
                        left: `${x}px`,
                        top: `${y}px`,
                      }}
                      onClick={() => handleSelectCard(idx)}
                      title={`Jump to ${card.clientName}'s Case Study`}
                    >
                      {/* Counter-rotating inner element so content stays upright */}
                      <div
                        ref={(el) => (podInnerRefs.current[idx] = el)}
                        className="wheel-pod-inner"
                      >
                        <div className="pod-thumbnail">
                          <img src={card.thumbnail} alt={card.clientName} />
                        </div>
                        <div className="pod-details">
                          <div className="pod-num-row">
                            <span className="pod-num">{card.number}</span>
                            {activeIndex === idx && <span className="pod-active-dot"></span>}
                          </div>
                          <div className="pod-name">{card.clientName}</div>
                          <div className="pod-badge">{card.podBadge}</div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Footer Navigation / Stepper Row */}
        <div className="wheel-stage-footer">
          <div ref={pillsContainerRef} className="wheel-stepper-pills">
            {cards.map((card, idx) => (
              <button
                key={card.id}
                className={`stepper-pill-btn ${activeIndex === idx ? 'is-active' : ''}`}
                onClick={() => handleSelectCard(idx)}
              >
                <span>{card.number}</span>
                <span>//</span>
                <span>{card.clientName.toUpperCase()}</span>
              </button>
            ))}
          </div>

          <div className="mobile-footer-nav">
            <button
              className="btn-mobile-step"
              onClick={() => handleStepChange(-1)}
              disabled={activeIndex === 0}
            >
              <ChevronLeft size={13} />
              <span>PREV</span>
            </button>
            <span className="mobile-step-count">
              {cards[activeIndex]?.number || '01'} / {String(cards.length).padStart(2, '0')}
            </span>
            <button
              className="btn-mobile-step"
              onClick={() => handleStepChange(1)}
              disabled={activeIndex === cards.length - 1}
            >
              <span>NEXT</span>
              <ChevronRight size={13} />
            </button>
          </div>

          <div className="footer-progress-indicator">
            <span className="hud-system-label">ORBIT PROGRESS</span>
            <div className="progress-track-bar">
              <div
                className="progress-fill-bar"
                style={{ width: `${Math.round(scrollProgress * 100)}%` }}
              ></div>
            </div>
            <span className="hud-counter">{Math.round(scrollProgress * 100)}%</span>
          </div>
        </div>
      </div>
    </section>
  );
}
