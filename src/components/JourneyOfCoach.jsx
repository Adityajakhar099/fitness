import React, { useRef, useState, useEffect, useCallback } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowLeft, ArrowRight, MoveHorizontal, Compass } from 'lucide-react';
import { FOLDING_TEXT_ROWS, JOURNEY_CARDS } from '../data/journeyData';
import '../styles/journey.css';

gsap.registerPlugin(ScrollTrigger);

export function JourneyOfCoach() {
  const containerRef = useRef(null);

  // Section references
  const carouselSectionRef = useRef(null);
  const carouselStageRef = useRef(null);
  const cardsRef = useRef([]);
  const stRef = useRef(null);

  const foldingSectionRef = useRef(null);
  const foldTopRef = useRef(null);
  const foldCenterRef = useRef(null);
  const foldBottomRef = useRef(null);

  const [journeyCards, setJourneyCards] = useState(JOURNEY_CARDS);
  const [activeCardIndex, setActiveCardIndex] = useState(0);
  const dragStartRef = useRef(null);

  // Fetch live published journey cards from backend API with fallback
  useEffect(() => {
    let isMounted = true;
    const fetchCards = async () => {
      try {
        const res = await fetch('/api/journey-cards');
        if (!res.ok) return;
        const data = await res.json();
        if (data.cards && data.cards.length > 0 && isMounted) {
          setJourneyCards(data.cards);
        }
      } catch {}
    };

    fetchCards();

    // SSE connection for live updates
    let eventSource = null;
    try {
      eventSource = new EventSource('/api/transformations/events');
      eventSource.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          if (data.type === 'JOURNEY_CARDS_UPDATED') {
            fetchCards();
          }
        } catch {}
      };
    } catch {}

    const handleCustomUpdate = () => fetchCards();
    window.addEventListener('journey-cards-updated', handleCustomUpdate);

    return () => {
      isMounted = false;
      if (eventSource) eventSource.close();
      window.removeEventListener('journey-cards-updated', handleCustomUpdate);
    };
  }, []);

  // Helper: updates all cards' 3D positions, rotations, opacities, and stacking order
  const updateCards = useCallback((currentTime) => {
    const isMobile = window.innerWidth <= 767;
    const isTablet = window.innerWidth > 767 && window.innerWidth <= 1024;
    const stepX = isMobile ? 220 : isTablet ? 320 : 410;

    cardsRef.current.forEach((cardEl, i) => {
      if (!cardEl) return;

      const dist = i - currentTime;
      const absDist = Math.abs(dist);

      // Hide and completely isolate cards that are far from the active stage
      if (absDist > 2.2) {
        cardEl.style.opacity = '0';
        cardEl.style.visibility = 'hidden';
        cardEl.style.pointerEvents = 'none';
        cardEl.style.zIndex = '0';
        const farX = dist > 0 ? (isMobile ? 500 : 900) : (isMobile ? -500 : -900);
        cardEl.style.transform = `translate3d(${farX}px, 0, -400px) rotateY(${dist > 0 ? -40 : 40}deg) scale(0.6)`;
        return;
      }

      // Card is in active or neighboring view
      cardEl.style.visibility = 'visible';

      // 1. Horizontal Position (x)
      const x = dist * stepX;

      // 2. 3D Y-axis Rotation (rotateY): face center
      const rotateY = dist > 0 ? -Math.min(30, dist * 26) : Math.min(30, -dist * 26);

      // 3. Z-axis Depth: active card is closest (+50px), neighbors drop into background
      const z = 50 - Math.min(350, absDist * 160);

      // 4. Scale: active card is prominent (1.03), neighbors scale down
      const scale = Math.max(0.68, 1.03 - absDist * 0.16);

      // 5. Opacity: 1.0 at center, fades gracefully for side cards
      let opacity = 1.0;
      if (absDist > 0.25) {
        opacity = Math.max(0, 1.0 - (absDist - 0.25) * 0.58);
      }

      // 6. Stacking Order (zIndex): active card MUST ALWAYS have the highest zIndex
      const zIndex = Math.round(100 - absDist * 20);

      cardEl.style.transform = `translate3d(${x.toFixed(1)}px, 0, ${z.toFixed(1)}px) rotateY(${rotateY.toFixed(1)}deg) scale(${scale.toFixed(3)})`;
      cardEl.style.opacity = opacity.toFixed(3);
      cardEl.style.zIndex = String(zIndex);
      cardEl.style.pointerEvents = absDist < 0.45 ? 'auto' : 'none';
    });
  }, []);

  // Helper to render the shared 4-row content sheet for the folding panels
  const renderContentSheet = (panelKey) => {
    const repeats = [0, 1, 2, 3, 4, 5];

    return (
      <div className="fold-content-sheet">
        {FOLDING_TEXT_ROWS.map((row, rIdx) => (
          <div
            key={`${panelKey}-row-${row.id}`}
            className={`folding-marquee-row row-index-${rIdx}`}
          >
            <div
              className={`folding-marquee-track marquee-track-${rIdx}`}
              data-direction={row.direction}
            >
              {repeats.map((rep) => (
                <div
                  key={`${panelKey}-${row.id}-rep-${rep}`}
                  className="marquee-unit"
                  aria-hidden={panelKey !== 'center' || rep > 0 ? 'true' : undefined}
                >
                  {row.segments.map((seg, sIdx) => (
                    <span
                      key={sIdx}
                      className={seg.highlight ? 'highlight-word' : 'regular-word'}
                    >
                      {seg.text}
                    </span>
                  ))}
                  <span className="marquee-separator" aria-hidden="true">
                    ✦
                  </span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    );
  };

  useEffect(() => {
    // Check for prefers-reduced-motion
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mediaQuery.matches) {
      return;
    }

    // Immediately initialize cards to their initial scroll state (currentTime = 0)
    updateCards(0);

    const ctx = gsap.context(() => {
      // ----------------------------------------------------------------------
      // 1. PINNED 3D CARD CAROUSEL (DYNAMIC JOURNEY CARDS)
      // ----------------------------------------------------------------------
      if (carouselSectionRef.current) {
        const totalCards = journeyCards.length;
        const totalDuration = Math.max(1, totalCards - 1);
        const isMobile = window.innerWidth <= 767;
        const scrollDistance = isMobile ? 2400 : 3000;

        const st = ScrollTrigger.create({
          trigger: carouselSectionRef.current,
          start: 'top top',
          end: `+=${scrollDistance}`,
          pin: true,
          pinSpacing: true,
          scrub: 0.8,
          onUpdate: (self) => {
            const progress = self.progress;
            const currentTime = progress * totalDuration;

            // Direct mathematical 3D transform update on all cards
            updateCards(currentTime);

            // Active milestone indicator
            const activeIndex = Math.min(
              totalCards - 1,
              Math.max(0, Math.round(currentTime))
            );
            setActiveCardIndex(activeIndex);
          },
        });

        stRef.current = st;
      }

      // ----------------------------------------------------------------------
      // 2. THREE-PANEL 3D FOLDING TEXT EFFECT (BELOW CARDS)
      // ----------------------------------------------------------------------
      if (foldingSectionRef.current) {
        const foldTl = gsap.timeline({
          scrollTrigger: {
            trigger: foldingSectionRef.current,
            start: 'top 85%',
            end: 'bottom 15%',
            scrub: 1.0,
          },
        });

        // Dynamic 3D fold angles flexing slightly on scroll
        foldTl.fromTo(
          foldTopRef.current,
          { rotateX: -20 },
          { rotateX: -34, ease: 'none' },
          0
        );
        foldTl.fromTo(
          foldBottomRef.current,
          { rotateX: 20 },
          { rotateX: 34, ease: 'none' },
          0
        );

        // Synchronized horizontal marquee rows in alternating directions
        // Row 0 & 2: leftward slide
        foldTl.fromTo(
          '.marquee-track-0',
          { x: 0 },
          { x: -360, ease: 'none' },
          0
        );
        foldTl.fromTo(
          '.marquee-track-2',
          { x: 0 },
          { x: -340, ease: 'none' },
          0
        );

        // Row 1 & 3: rightward slide
        foldTl.fromTo(
          '.marquee-track-1',
          { x: -360 },
          { x: 40, ease: 'none' },
          0
        );
        foldTl.fromTo(
          '.marquee-track-3',
          { x: -340 },
          { x: 60, ease: 'none' },
          0
        );
      }
    }, containerRef);

    // Window resize handler: update cards to maintain responsive offsets
    const handleResize = () => {
      if (stRef.current) {
        const progress = stRef.current.progress;
        updateCards(progress * Math.max(1, journeyCards.length - 1));
      }
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      ctx.revert();
    };
  }, [updateCards, journeyCards]);

  // Synchronized Navigation Controls: Smoothly scrolls to target milestone
  const navigateToCard = useCallback((targetIndex) => {
    if (!stRef.current) return;
    const st = stRef.current;
    const maxIdx = Math.max(1, journeyCards.length - 1);
    const clampedIndex = Math.max(0, Math.min(journeyCards.length - 1, targetIndex));
    const targetProgress = clampedIndex / maxIdx;
    const targetScroll = st.start + targetProgress * (st.end - st.start);

    window.scrollTo({
      top: targetScroll,
      behavior: 'smooth',
    });
  }, [journeyCards]);

  const handlePrev = useCallback(() => {
    navigateToCard(activeCardIndex - 1);
  }, [activeCardIndex, navigateToCard]);

  const handleNext = useCallback(() => {
    navigateToCard(activeCardIndex + 1);
  }, [activeCardIndex, navigateToCard]);

  // Pointer drag interaction (synchronized directly with window scroll)
  const handlePointerDown = (e) => {
    if (!stRef.current) return;
    dragStartRef.current = {
      x: e.clientX,
      scroll: window.scrollY,
    };
  };

  const handlePointerMove = (e) => {
    if (!dragStartRef.current || !stRef.current) return;
    const deltaX = e.clientX - dragStartRef.current.x;
    const sensitivity = window.innerWidth <= 767 ? 2.2 : 3.4;
    const targetScroll = dragStartRef.current.scroll - deltaX * sensitivity;
    window.scrollTo(0, targetScroll);
  };

  const handlePointerUp = () => {
    dragStartRef.current = null;
  };

  return (
    <section
      id="coach-journey"
      ref={containerRef}
      className="journey-master-section"
      aria-label="Journey of the Coach Section"
    >
      {/* Ambient Lighting */}
      <div className="journey-ambient-glow" aria-hidden="true" />
      <div className="journey-ambient-glow-secondary" aria-hidden="true" />

      {/* 1. EDITORIAL INTRODUCTION */}
      <div className="journey-intro-container">
        <div className="transformation-tag-badge">
          <span className="tag-dot" aria-hidden="true" />
          <span>01 // JOURNEY OF THE COACH</span>
        </div>

        <h2 className="transformation-headline journey-main-headline">
          <span className="headline-line-top">JOURNEY OF THE</span>
          <span className="headline-line-bottom">COACH</span>
        </h2>

        <p className="transformation-subtitle journey-intro-subtitle">
          Before writing protocols or guiding others to the platform, the standard
          was forged firsthand. A continuous path through{' '}
          <strong>uncompromising discipline</strong>, <strong>consistent execution</strong>,{' '}
          setbacks, and recovery—where every lesson was earned under the barbell.
        </p>
      </div>

      {/* 2. SCROLL-CONTROLLED 3D CARD CAROUSEL (PINNED FINITE STAGE) */}
      <div
        ref={carouselSectionRef}
        className="journey-carousel-section"
        aria-label="3D Card Sequence: Ten Milestones of Athletic Growth"
      >
        {/* Top HUD Bar */}
        <div className="carousel-hud-top">
          <div className="carousel-hud-left">
            <span className="carousel-stage-tag">
              <Compass size={14} style={{ display: 'inline', marginRight: 6, verticalAlign: -2 }} />
              MILESTONE {journeyCards[activeCardIndex]?.phase || 'ORIGIN'}
            </span>
            <div className="carousel-progress-counter">
              <span className="current-num">{journeyCards[activeCardIndex]?.number || '01'}</span>
              <span className="total-num"> / {journeyCards.length}</span>
            </div>
          </div>

          {/* Interactive Milestone Progress Dots */}
          <div className="carousel-dots-tracker" role="tablist" aria-label="Journey Milestones">
            {journeyCards.map((card, idx) => (
              <button
                key={card.id}
                role="tab"
                aria-selected={idx === activeCardIndex}
                aria-label={`Go to card ${card.number}: ${card.title}`}
                className={`carousel-dot ${idx === activeCardIndex ? 'active' : ''}`}
                onClick={() => navigateToCard(idx)}
              />
            ))}
          </div>
        </div>

        {/* 3D Perspective Stage for Cards */}
        <div
          ref={carouselStageRef}
          className="carousel-3d-stage"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
        >
          {journeyCards.map((card, idx) => (
            <article
              key={card.id}
              ref={(el) => (cardsRef.current[idx] = el)}
              className="journey-card"
              aria-label={`Milestone ${card.number}: ${card.title}`}
            >
              {/* Card Background Image */}
              <div className="journey-card-img-wrap">
                <img
                  src={card.image}
                  alt={card.title}
                  className="journey-card-img"
                  loading={idx < 3 ? 'eager' : 'lazy'}
                />
              </div>

              {/* Scrim Overlay */}
              <div className="journey-card-scrim" />

              {/* Card Content Layer */}
              <div className="journey-card-content">
                <div className="card-header-meta">
                  <span className="story-client-pill">{card.number} //</span>
                  <span className="mono-tag story-gold-tag">{card.phase}</span>
                </div>

                <div className="card-body-text">
                  <h3 className="card-title">{card.title}</h3>
                  <p className="card-quote">“<span className="gold-accent-italic">{card.quote}</span>”</p>
                  <p className="card-story">{card.story}</p>
                </div>
              </div>
            </article>
          ))}
        </div>

        {/* Carousel Bottom Controls */}
        <div className="carousel-controls-bar">
          <div className="carousel-drag-hint" aria-hidden="true">
            <MoveHorizontal size={14} />
            <span>Scroll or drag to navigate timeline</span>
          </div>

          <div className="carousel-nav-buttons">
            <button
              type="button"
              className="journey-nav-btn"
              onClick={handlePrev}
              disabled={activeCardIndex === 0}
              aria-label="Previous milestone"
            >
              <ArrowLeft className="arrow-left" size={15} />
              <span>PREVIOUS</span>
            </button>

            <button
              type="button"
              className="journey-nav-btn"
              onClick={handleNext}
              disabled={activeCardIndex === journeyCards.length - 1}
              aria-label="Next milestone"
            >
              <span>NEXT</span>
              <ArrowRight className="arrow-right" size={15} />
            </button>
          </div>
        </div>
      </div>

      {/* 3. THREE-PANEL 3D FOLDING TEXT EFFECT (LOCATED BELOW CARDS) */}
      <div
        ref={foldingSectionRef}
        className="journey-folding-section"
        aria-label="Motivational Philosophy 3D Marquee"
      >
        <div className="folding-section-header">
          <div className="transformation-tag-badge">
            <span className="tag-dot" aria-hidden="true" />
            <span>CORE PHILOSOPHY // THE STANDARD</span>
          </div>
          <h3 className="transformation-headline folding-main-headline">
            <span className="headline-line-top">THE CODE OF</span>
            <span className="headline-line-bottom">DISCIPLINE</span>
          </h3>
        </div>

        <div className="folding-3d-wrapper">
          {/* Upper Panel (fold-top: row 1, tilts back away) */}
          <div
            ref={foldTopRef}
            className="fold-panel fold-top"
            aria-hidden="true"
          >
            {renderContentSheet('top')}
            <div className="fold-shadow-overlay" />
          </div>

          {/* Central Panel (fold-center: rows 2 & 3, readable stable band) */}
          <div
            ref={foldCenterRef}
            className="fold-panel fold-center"
          >
            {renderContentSheet('center')}
          </div>

          {/* Lower Panel (fold-bottom: row 4, tilts down away) */}
          <div
            ref={foldBottomRef}
            className="fold-panel fold-bottom"
            aria-hidden="true"
          >
            {renderContentSheet('bottom')}
            <div className="fold-shadow-overlay" />
          </div>
        </div>
      </div>
    </section>
  );
}
