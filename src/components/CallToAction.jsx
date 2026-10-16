import React, { useRef, useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, Sparkles, CheckCircle2 } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

export function CallToAction({ onOpenConsultation }) {
  const sectionRef = useRef(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const mm = gsap.matchMedia();

    mm.add({
      isDesktop: '(min-width: 1024px)',
      isTablet: '(min-width: 768px) and (max-width: 1023px)',
      isMobile: '(max-width: 767px)',
      reduceMotion: '(prefers-reduced-motion: reduce)',
    }, (context) => {
      const { isDesktop, isTablet, isMobile, reduceMotion } = context.conditions;

      const ctaY = reduceMotion ? 0 : (isDesktop ? 40 : isTablet ? 28 : 20);
      const ctaScale = reduceMotion ? 1 : 0.97;
      const triggerStart = isMobile ? 'top 90%' : 'top 85%';

      // CTA elements pop-up animation
      gsap.fromTo(
        '.cta-box > *',
        { opacity: 0, y: ctaY, scale: ctaScale },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.85,
          stagger: reduceMotion ? 0 : (isDesktop ? 0.12 : 0.07),
          ease: 'power3.out',
          scrollTrigger: {
            trigger: '.cta-box',
            start: triggerStart,
            toggleActions: 'play reverse play reverse',
            invalidateOnRefresh: true,
          },
        }
      );
    }, section);

    return () => mm.revert();
  }, []);

  return (
    <section id="contact" ref={sectionRef} className="section-cta" aria-label="Call to Action">
      <div className="container">
        <div className="cta-box">
          <span className="mono-tag" style={{ display: 'inline-block', marginBottom: '1.25rem' }}>
            04 // INITIATION
          </span>

          <h2 className="cta-title">
            READY TO <span className="accent">MOVE</span> FORWARD?
          </h2>

          <p className="cta-text">
            Start building strength, improving performance, and creating habits that last.
            Step onto the training floor and unleash your peak athletic expression.
          </p>

          <div className="cta-btn-group">
            <button
              className="btn-primary"
              id="cta-start-journey-btn"
              onClick={onOpenConsultation}
              style={{ padding: '1.15rem 2.5rem', fontSize: '0.95rem' }}
            >
              <span>START YOUR JOURNEY</span>
              <ArrowRight size={18} />
            </button>

            <a
              href="#programs"
              className="btn-secondary"
              style={{ padding: '1.15rem 2.25rem', fontSize: '0.95rem' }}
            >
              <span>BROWSE CURRICULUM</span>
            </a>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '2rem',
              marginTop: '3.5rem',
              flexWrap: 'wrap',
              borderTop: '1px solid rgba(255, 255, 255, 0.08)',
              paddingTop: '2.5rem',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
              <CheckCircle2 size={16} color="var(--accent-lime)" />
              <span>Full Biomechanical Intake</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
              <CheckCircle2 size={16} color="var(--accent-lime)" />
              <span>Dedicated Performance Coach</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
              <CheckCircle2 size={16} color="var(--accent-lime)" />
              <span>100% Guaranteed Progression</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
