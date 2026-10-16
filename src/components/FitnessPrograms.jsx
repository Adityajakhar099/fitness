import React, { useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, Sparkles, ShieldCheck } from 'lucide-react';
import { BeforeAfterSlider } from './BeforeAfterSlider';

gsap.registerPlugin(ScrollTrigger);

export function FitnessPrograms() {
  const navigate = useNavigate();
  const sectionRef = useRef(null);

  const handleNavigateToStories = () => {
    navigate('/client-stories');
  };

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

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

        const headerY = reduceMotion ? 0 : isDesktop ? 30 : 18;
        const cardY = reduceMotion ? 0 : isDesktop ? 40 : 20;
        const triggerStart = isMobile ? 'top 90%' : 'top 85%';

        // Header text smooth appearance animation
        gsap.fromTo(
          '.transformation-header > *',
          { opacity: 0, y: headerY, filter: reduceMotion ? 'none' : 'blur(4px)' },
          {
            opacity: 1,
            y: 0,
            filter: 'blur(0px)',
            duration: 0.85,
            stagger: 0.1,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: '.transformation-header',
              start: triggerStart,
              toggleActions: 'play reverse play reverse',
              invalidateOnRefresh: true,
            },
          }
        );

        // Visual photos and story card pop-up animation
        gsap.fromTo(
          '.home-transformation-showcase',
          { opacity: 0, y: cardY },
          {
            opacity: 1,
            y: 0,
            duration: 0.85,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: '.home-transformation-showcase',
              start: triggerStart,
              toggleActions: 'play reverse play reverse',
              invalidateOnRefresh: true,
            },
          }
        );

        // Footer view more button animation
        gsap.fromTo(
          '.transformations-footer-action',
          { opacity: 0, y: 25 },
          {
            opacity: 1,
            y: 0,
            duration: 0.7,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: '.transformations-footer-action',
              start: 'top 95%',
              toggleActions: 'play reverse play reverse',
              invalidateOnRefresh: true,
            },
          }
        );
      },
      section
    );

    return () => mm.revert();
  }, []);

  return (
    <section
      id="programs"
      ref={sectionRef}
      className="section-programs section-client-showcase"
      aria-label="Client Transformation Showcase"
    >
      <div className="container">
        {/* Header with Distinct Premium Typography & Balanced Lines */}
        <div className="section-header transformation-header">
          <div className="transformation-tag-badge">
            <span className="tag-dot"></span>
            <span>02 // CLIENT TRANSFORMATION</span>
          </div>

          <h2 className="transformation-headline">
            <span className="headline-line-top">REAL RESULTS THROUGH</span>
            <span className="headline-line-bottom">PERSONALIZED NUTRITION</span>
          </h2>

          <p className="transformation-subtitle">
            Sustainable body recomposition built around individual lifestyle, metabolic demands, and progressive 1-on-1 guidance by Utsav.
          </p>
        </div>

        {/* Featured Transformation Showcase Card */}
        <div className="home-transformation-showcase">
          {/* Visual Interactive Before/After Body Transformation Slider */}
          <div className="home-transformation-visual">
            <BeforeAfterSlider
              beforeImage="/images/prateek-before.jpg"
              afterImage="/images/prateek-after.jpg"
              beforeLabel="INITIAL // JAN"
              afterLabel="CONTINUE // MAY"
              beforeCaption="DAY 01 BASELINE"
              afterCaption="REAL WORK RESULT"
              duration="2 MONTHS"
              clientName="Prateek"
              aspectRatio="4 / 5"
            />
          </div>

          {/* Narrative Story Content */}
          <div className="home-transformation-narrative">
            <div className="story-badge-row">
              <span className="mono-tag story-gold-tag">CLIENT TRANSFORMATION</span>
              <span className="story-client-pill">CASE STUDY: PRATEEK</span>
            </div>

            <h3 className="home-story-headline">
              Two months of <span className="gold-accent-italic">real work.</span>
            </h3>

            <p className="home-story-description">
              Prateek started with me in January. By May, the body had remembered what it could do. No magic. No starvation. A plan that respected his job, his injuries, and his life.
            </p>

            {/* Information Labels / Transformation Blueprint */}
            <div className="home-story-meta">
              <div className="meta-row">
                <span className="meta-label">APPROACH</span>
                <span className="meta-val">Personalized Diet Plan</span>
              </div>
              <div className="meta-row">
                <span className="meta-label">FOCUS</span>
                <span className="meta-val">Sustainable Body Recomposition</span>
              </div>
              <div className="meta-row">
                <span className="meta-label">SUPPORT</span>
                <span className="meta-val">Weekly Check-Ins &amp; Progress Tracking</span>
              </div>
              <div className="meta-row">
                <span className="meta-label">PROTOCOL</span>
                <span className="meta-val">Zero Starvation • Injury-Aware Nutrition</span>
              </div>
            </div>

            <div className="home-story-cta-box">
              <button
                className="btn-primary"
                onClick={handleNavigateToStories}
                id="btn-home-read-story"
              >
                <span>Read Full Story</span>
                <ArrowRight size={16} />
              </button>
            </div>
          </div>
        </div>

        {/* View More Option */}
        <div className="transformations-footer-action">
          <button
            className="btn-secondary view-more-transformations-btn"
            onClick={handleNavigateToStories}
            id="btn-view-more-transformations"
          >
            <span>VIEW MORE TRANSFORMATIONS</span>
            <ArrowRight size={16} />
          </button>
        </div>
      </div>
    </section>
  );
}


