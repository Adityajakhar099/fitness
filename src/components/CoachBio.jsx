import React, { useRef, useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function CoachBio() {
  const sectionRef = useRef(null);
  const cardRef = useRef(null);
  const portraitFrameRef = useRef(null);
  const portraitImgRef = useRef(null);
  const laserScannerRef = useRef(null);
  const reflectionRef = useRef(null);
  const contentColRef = useRef(null);
  const beltRef = useRef(null);

  // Six unique cards: 4 existing + 2 new
  const infoBlocks = [
    {
      id: '01',
      title: 'STAGE',
      content: (
        <>
          <span className="coach-highlight-accent">Sheru Classic 2025.</span>{' '}
          <span className="coach-highlight-bold">Jr. Mr. India 23-24.</span>{' '}
          <span className="coach-highlight-bold">Mr. Rajasthan 23-24.</span>{' '}
          <span className="coach-highlight-accent">Musclemania Asia 22.</span>
        </>
      ),
    },
    {
      id: '02',
      title: 'STRENGTH',
      content: (
        <>
          <span className="coach-highlight-bold">State and District Powerlifting</span>{' '}
          <span className="coach-highlight-accent">Gold.</span>{' '}
          <span className="coach-highlight-bold">Classic Physique</span>{' '}
          <span className="coach-highlight-accent">National Champion 2021.</span>
        </>
      ),
    },
    {
      id: '03',
      title: 'METHOD',
      content: (
        <>
          <span className="coach-highlight-bold">Decade of training.</span> Hundreds of plans written.{' '}
          <span className="coach-highlight-accent">Real bodies, real changes, real numbers.</span>
        </>
      ),
    },
    {
      id: '04',
      title: 'CARE',
      content: (
        <>
          <span className="coach-highlight-accent">One coach. One conversation.</span>{' '}
          <span className="coach-highlight-bold">No bots, no farmed answers, no recycled programs.</span>
        </>
      ),
    },
    {
      id: '05',
      title: 'PHILOSOPHY',
      content: (
        <>
          <span className="coach-highlight-bold">Build strength with consistency.</span> Train with purpose.{' '}
          <span className="coach-highlight-accent">Measure progress beyond the mirror.</span>
        </>
      ),
    },
    {
      id: '06',
      title: 'COMMITMENT',
      content: (
        <>
          <span className="coach-highlight-accent">A clear plan, honest guidance</span>,{' '}
          <span className="coach-highlight-bold">and steady adjustments built around the person doing the work.</span>
        </>
      ),
    },
  ];

  // Interactive 3D tilt & mouse-following specular glare on portrait card
  const handleMouseMove = (e) => {
    const card = cardRef.current;
    if (!card) return;

    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    const rotateX = ((y - centerY) / centerY) * -7;
    const rotateY = ((x - centerX) / centerX) * 7;

    gsap.to(card, {
      rotateX,
      rotateY,
      duration: 0.35,
      ease: 'power1.out',
      transformPerspective: 1000,
    });

    if (reflectionRef.current) {
      const glareX = (x / rect.width) * 100;
      const glareY = (y / rect.height) * 100;
      reflectionRef.current.style.background = `radial-gradient(circle at ${glareX}% ${glareY}%, rgba(247, 166, 28, 0.2) 0%, transparent 60%)`;
      reflectionRef.current.style.opacity = '1';
    }
  };

  const handleMouseLeave = () => {
    const card = cardRef.current;
    if (!card) return;

    gsap.to(card, {
      rotateX: 0,
      rotateY: 0,
      duration: 0.65,
      ease: 'power2.out',
    });

    if (reflectionRef.current) {
      reflectionRef.current.style.opacity = '0';
    }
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
        const { isDesktop, reduceMotion } = context.conditions;

        if (reduceMotion) {
          gsap.set(
            [
              cardRef.current,
              portraitImgRef.current,
              '.coach-badge-row',
              '.kinetic-chunk',
              '.coach-highlight',
              '.coach-bio-paragraph',
              '.coach-divider-beam',
              '.coach-card-belt-wrapper',
              '.hud-corner',
            ],
            {
              opacity: 1,
              y: 0,
              x: 0,
              rotateX: 0,
              rotateY: 0,
              scale: 1,
              scaleX: 1,
              clipPath: 'none',
              filter: 'none',
            }
          );
          return;
        }

        const triggerStart = 'top 78%';

        /* ==========================================================================
           IMAGE CINEMATIC REVEAL ANIMATIONS
           ========================================================================== */
        const imgTl = gsap.timeline({
          scrollTrigger: {
            trigger: section,
            start: triggerStart,
            toggleActions: 'play reverse play reverse',
            invalidateOnRefresh: true,
          },
        });

        imgTl.fromTo(
          portraitFrameRef.current,
          {
            clipPath: 'polygon(0% 100%, 100% 100%, 100% 100%, 0% 100%)',
            y: 40,
            scale: 0.94,
          },
          {
            clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)',
            y: 0,
            scale: 1,
            duration: 1.1,
            ease: 'power4.out',
          }
        );

        imgTl.fromTo(
          portraitImgRef.current,
          {
            filter: 'grayscale(90%) contrast(135%) brightness(0.65)',
            scale: 1.15,
          },
          {
            filter: 'grayscale(0%) contrast(106%) brightness(1)',
            scale: 1.03,
            duration: 1.25,
            ease: 'power3.out',
          },
          '<0.1'
        );

        if (laserScannerRef.current) {
          imgTl.fromTo(
            laserScannerRef.current,
            { top: '-5%', opacity: 0 },
            {
              top: '105%',
              opacity: 1,
              duration: 1.3,
              ease: 'power2.inOut',
            },
            '<0.2'
          );
        }

        imgTl.fromTo(
          '.hud-corner',
          { scale: 0, opacity: 0 },
          {
            scale: 1,
            opacity: 1,
            duration: 0.5,
            stagger: 0.08,
            ease: 'back.out(2)',
          },
          '<0.5'
        );

        if (isDesktop && portraitImgRef.current) {
          gsap.fromTo(
            portraitImgRef.current,
            { yPercent: -5 },
            {
              yPercent: 5,
              ease: 'none',
              scrollTrigger: {
                trigger: section,
                start: 'top bottom',
                end: 'bottom top',
                scrub: 1.2,
                invalidateOnRefresh: true,
              },
            }
          );
        }

        /* ==========================================================================
           TEXT ANIMATIONS
           ========================================================================== */
        const textTl = gsap.timeline({
          scrollTrigger: {
            trigger: contentColRef.current,
            start: triggerStart,
            toggleActions: 'play reverse play reverse',
            invalidateOnRefresh: true,
          },
        });

        textTl.fromTo(
          '.coach-badge-row',
          { opacity: 0, x: -25 },
          {
            opacity: 1,
            x: 0,
            duration: 0.65,
            ease: 'power3.out',
          }
        );

        textTl.fromTo(
          '.kinetic-chunk',
          {
            opacity: 0,
            yPercent: 120,
            rotateX: -65,
            filter: 'blur(8px)',
          },
          {
            opacity: 1,
            yPercent: 0,
            rotateX: 0,
            filter: 'blur(0px)',
            duration: 0.9,
            stagger: 0.14,
            ease: 'power4.out',
          },
          '<0.15'
        );

        textTl.fromTo(
          '.coach-highlight',
          {
            textShadow: '0 0 0px rgba(247, 166, 28, 0)',
            scale: 0.97,
          },
          {
            textShadow: '0 0 30px rgba(247, 166, 28, 0.55), 0 0 60px rgba(247, 166, 28, 0.22)',
            scale: 1,
            duration: 0.8,
            ease: 'power2.out',
          },
          '<0.3'
        );

        textTl.fromTo(
          '.coach-bio-paragraph',
          {
            opacity: 0,
            x: -20,
            filter: 'blur(6px)',
          },
          {
            opacity: 1,
            x: 0,
            filter: 'blur(0px)',
            duration: 0.75,
            stagger: 0.18,
            ease: 'power3.out',
          },
          '<0.35'
        );

        textTl.fromTo(
          '.coach-divider-beam',
          {
            scaleX: 0,
            opacity: 0,
            transformOrigin: 'center center',
          },
          {
            scaleX: 1,
            opacity: 1,
            duration: 0.8,
            ease: 'expo.out',
          },
          '<0.3'
        );

        /* ==========================================================================
           FULL-WIDTH CARD BELT REVEAL
           ========================================================================== */
        if (beltRef.current) {
          gsap.fromTo(
            beltRef.current,
            {
              opacity: 0,
              y: 40,
            },
            {
              opacity: 1,
              y: 0,
              duration: 0.85,
              ease: 'power3.out',
              scrollTrigger: {
                trigger: beltRef.current,
                start: 'top 88%',
                toggleActions: 'play reverse play reverse',
                invalidateOnRefresh: true,
              },
            }
          );
        }
      },
      section
    );

    return () => mm.revert();
  }, []);

  const handleImageLoad = () => {
    ScrollTrigger.refresh();
  };

  return (
    <section
      id="coach"
      ref={sectionRef}
      className="section-coach-bio"
      aria-label="Coach Biography — Utsav"
    >
      {/* Ambient background atmosphere matching KINETIX */}
      <div className="coach-bg-glow" aria-hidden="true" />

      {/* Top Part: Portrait & Biography in balanced 2-column layout */}
      <div className="container coach-container">
        <div className="coach-layout-grid">
          {/* Left Column: Interactive 3D Tactical Portrait Card */}
          <div className="coach-portrait-col">
            <div
              ref={cardRef}
              className="coach-portrait-card"
              onMouseMove={handleMouseMove}
              onMouseLeave={handleMouseLeave}
            >
              {/* Tactical Corner HUD Reticles */}
              <span className="hud-corner hud-top-left" aria-hidden="true" />
              <span className="hud-corner hud-top-right" aria-hidden="true" />
              <span className="hud-corner hud-bottom-left" aria-hidden="true" />
              <span className="hud-corner hud-bottom-right" aria-hidden="true" />

              <div ref={portraitFrameRef} className="coach-portrait-frame">
                <img
                  ref={portraitImgRef}
                  src="/images/utsav-portrait.jpg"
                  alt="Utsav — Elite Competitive Bodybuilder and Head Performance Coach"
                  className="coach-portrait-img"
                  loading="lazy"
                  onLoad={handleImageLoad}
                />

                {/* Laser Scanning Beam Line */}
                <div ref={laserScannerRef} className="coach-laser-scan-line" />

                {/* Specular Glare Reflection on Hover */}
                <div ref={reflectionRef} className="coach-specular-glare" />

                {/* Scrims matching dark fitness aesthetic */}
                <div className="coach-portrait-scrim" />
                <div className="coach-portrait-vignette" />

                {/* Tactical Status Tag Overlay */}
                <div className="coach-portrait-meta">
                  <div className="coach-status-row">
                    <span className="pulse-dot" />
                    <span className="coach-meta-tag">ACTIVE ATHLETE &amp; FOUNDER</span>
                  </div>
                  <span className="coach-meta-title">UTSAV</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Kinetic 3D Typography & Biography */}
          <div ref={contentColRef} className="coach-content-col">
            {/* Introductory Badge Row matching KINETIX Theme */}
            <div className="scene-badge-row coach-badge-row">
              <span className="scene-badge">COACH 01</span>
              <span className="scene-label">MEET UTSAV</span>
            </div>

            {/* Kinetic 3D Masked Headline */}
            <h2 className="coach-headline">
              <span className="kinetic-perspective-stage">
                <span className="kinetic-chunk">I was a kid who wanted abs.</span>
              </span>
              <span className="kinetic-perspective-stage">
                <span className="kinetic-chunk">
                  I became <em className="coach-highlight accent">the coach</em> I wish I had.
                </span>
              </span>
            </h2>

            {/* Biography Text Paragraphs */}
            <div className="coach-bio-text">
              <p className="coach-bio-paragraph">
                I started training at fifteen as a kid who just wanted abs. That kid became a
                state and district powerlifter. The powerlifter became a competing bodybuilder.
                Ten years in, I have stood on more stages than I can count and worked with
                people across every age, body type, and starting point.
              </p>
              <p className="coach-bio-paragraph">
                I do not pitch a niche. I do not promise overnight results. I work with people
                who are serious about transforming their physique and their lifestyle, and I
                get them there with the same plan I built for myself. The body responds to the
                work. The work responds to a real plan.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Full-Width Laser Beam Divider */}
      <div className="coach-divider-beam-wrapper">
        <div className="coach-divider-beam" />
      </div>

      {/* Complete Full-Width Horizontal Infinite Scrolling Card Belt */}
      <div
        ref={beltRef}
        className="coach-card-belt-wrapper"
        aria-label="Coaching Standards and Philosophy Infinite Marquee"
      >
        <div className="coach-card-belt-viewport">
          <div className="coach-card-belt-track">
            {/* Group 1: Primary accessible list for screen readers */}
            <div
              className="coach-card-belt-group"
              role="region"
              aria-label="Coaching Standards Cards"
            >
              {infoBlocks.map((block) => (
                <article key={`group1-${block.id}`} className="coach-info-card">
                  <div className="coach-card-header">
                    <span className="coach-card-id">{block.id} //</span>
                    <h3 className="coach-card-title">{block.title}</h3>
                  </div>
                  <div className="coach-card-accent-bar" />
                  <p className="coach-card-content">{block.content}</p>
                </article>
              ))}
            </div>

            {/* Group 2: Cloned sequence for mathematically seamless loop */}
            <div className="coach-card-belt-group" aria-hidden="true">
              {infoBlocks.map((block) => (
                <article key={`group2-${block.id}`} className="coach-info-card">
                  <div className="coach-card-header">
                    <span className="coach-card-id">{block.id} //</span>
                    <h3 className="coach-card-title">{block.title}</h3>
                  </div>
                  <div className="coach-card-accent-bar" />
                  <p className="coach-card-content">{block.content}</p>
                </article>
              ))}
            </div>

            {/* Group 3: Cloned sequence ensuring full buffer on ultra-wide viewports */}
            <div className="coach-card-belt-group" aria-hidden="true">
              {infoBlocks.map((block) => (
                <article key={`group3-${block.id}`} className="coach-info-card">
                  <div className="coach-card-header">
                    <span className="coach-card-id">{block.id} //</span>
                    <h3 className="coach-card-title">{block.title}</h3>
                  </div>
                  <div className="coach-card-accent-bar" />
                  <p className="coach-card-content">{block.content}</p>
                </article>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
