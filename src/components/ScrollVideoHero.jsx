import React, { useRef, useState, useEffect, useCallback } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SCENES } from '../data/scenes';
import { ScrollScene } from './ScrollScene';
import { AlertCircle } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

export function ScrollVideoHero({ activeVideoMode = '1080p' }) {
  const containerRef = useRef(null);
  const stickyViewportRef = useRef(null);
  const videoRef = useRef(null);
  const videoLoopIdRef = useRef(null);

  // High-performance HUD element refs (avoids React re-rendering on every scroll frame)
  const prompterRef = useRef(null);
  const trackerFillRef = useRef(null);
  const trackerPercentRef = useRef(null);
  const trackerTimeRef = useRef(null);
  const trackerSceneRef = useRef(null);

  const targetTimeRef = useRef(0);
  const smoothTimeRef = useRef(0);
  const lastActiveSceneRef = useRef(1);

  const [isVideoReady, setIsVideoReady] = useState(false);
  const [videoDuration, setVideoDuration] = useState(8.38);
  const [videoError, setVideoError] = useState(false);
  const [activeSceneId, setActiveSceneId] = useState(1);

  // Determine video source based on mode (both pointing to the new footage)
  const videoSrc =
    activeVideoMode === 'raw'
      ? '/video/final1.mp4'
      : '/video/final1_clean.mp4';

  // Drain queued seeks smoothly when previous seek completes
  const handleSeeked = useCallback(() => {
    const video = videoRef.current;
    if (!video || !video.duration || isNaN(video.duration)) return;
    const clamped = Math.max(0.001, Math.min(video.duration - 0.01, smoothTimeRef.current));
    if (Math.abs(clamped - video.currentTime) >= 0.02) {
      try {
        video.currentTime = clamped;
      } catch (e) {}
    }
  }, []);

  // Video metadata & initialization
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    setIsVideoReady(false);
    setVideoError(false);

    const onLoadedMetadata = () => {
      if (video.duration && !isNaN(video.duration)) {
        setVideoDuration(video.duration);
        setIsVideoReady(true);
        // Pre-warm video to initial frame cleanly
        try {
          video.currentTime = 0.001;
        } catch (e) {}
        ScrollTrigger.refresh();
      }
    };

    const onError = () => {
      console.warn('Video load error, using poster fallback');
      setVideoError(true);
    };

    video.addEventListener('loadedmetadata', onLoadedMetadata);
    video.addEventListener('seeked', handleSeeked);
    video.addEventListener('error', onError);

    if (video.readyState >= 1 && video.duration) {
      onLoadedMetadata();
    }

    return () => {
      video.removeEventListener('loadedmetadata', onLoadedMetadata);
      video.removeEventListener('seeked', handleSeeked);
      video.removeEventListener('error', onError);
    };
  }, [videoSrc, handleSeeked]);

  // High-performance continuous RAF interpolation loop for silky smooth video seeking
  useEffect(() => {
    let isRunning = true;

    const smoothVideoLoop = () => {
      if (!isRunning) return;
      const video = videoRef.current;
      if (video && video.duration && !isNaN(video.duration)) {
        const target = targetTimeRef.current;
        const current = smoothTimeRef.current;
        const diff = target - current;

        // Smooth exponential interpolation (0.22 factor = rapid response with zero jitter)
        if (Math.abs(diff) > 0.002) {
          smoothTimeRef.current += diff * 0.22;
        } else {
          smoothTimeRef.current = target;
        }

        const clamped = Math.max(0.001, Math.min(video.duration - 0.01, smoothTimeRef.current));

        // Only seek if hardware decoder is not currently busy
        if (!video.seeking && Math.abs(clamped - video.currentTime) >= 0.02) {
          try {
            video.currentTime = clamped;
          } catch (e) {}
        }
      }
      videoLoopIdRef.current = requestAnimationFrame(smoothVideoLoop);
    };

    videoLoopIdRef.current = requestAnimationFrame(smoothVideoLoop);

    return () => {
      isRunning = false;
      if (videoLoopIdRef.current) cancelAnimationFrame(videoLoopIdRef.current);
    };
  }, []);

  // Scroll listener updating target time and HUD with zero React re-render overhead
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const updateScrollProgress = () => {
      const rect = container.getBoundingClientRect();
      const totalScrollable = container.offsetHeight - window.innerHeight;
      if (totalScrollable <= 0) return;

      const scrolled = -rect.top;
      const rawProgress = scrolled / totalScrollable;
      const clampedProgress = Math.max(0, Math.min(1, rawProgress));

      // VIDEO PROGRESSION MAPPING:
      // Advances smoothly across first 88% of scroll, then holds final frame cleanly
      const mappedVideoProgress = Math.min(1, clampedProgress / 0.88);
      const targetTime = mappedVideoProgress * (videoDuration || 8.38);
      targetTimeRef.current = targetTime;

      // Active scene id update only when changed
      const currentScene = SCENES.find(
        (s) => clampedProgress >= s.start && clampedProgress <= s.end
      );
      const sceneId = currentScene ? currentScene.id : (clampedProgress >= 0.88 ? 5 : 1);
      if (sceneId !== lastActiveSceneRef.current) {
        lastActiveSceneRef.current = sceneId;
        setActiveSceneId(sceneId);
        if (trackerSceneRef.current) {
          trackerSceneRef.current.textContent = `SCENE 0${sceneId} / 05`;
        }
      }

      // Fast direct DOM updates without React re-render cycles
      const pct = Math.round(clampedProgress * 100);
      if (trackerFillRef.current) {
        trackerFillRef.current.style.width = `${pct}%`;
      }
      if (trackerPercentRef.current) {
        trackerPercentRef.current.textContent = `${pct}%`;
      }
      if (prompterRef.current) {
        prompterRef.current.style.opacity = Math.max(0, 1 - clampedProgress * 10);
        prompterRef.current.style.pointerEvents = clampedProgress > 0.08 ? 'none' : 'auto';
      }
      if (trackerTimeRef.current) {
        const curSec = (mappedVideoProgress * (videoDuration || 8.38)).toFixed(1);
        const totSec = (videoDuration || 8.38).toFixed(1);
        trackerTimeRef.current.textContent =
          mappedVideoProgress >= 1 ? 'FINAL FRAME' : `${curSec}s / ${totSec}s`;
        trackerTimeRef.current.style.color =
          mappedVideoProgress >= 1 ? 'var(--accent-lime)' : 'var(--text-muted)';
      }
    };

    window.addEventListener('scroll', updateScrollProgress, { passive: true });
    window.addEventListener('resize', updateScrollProgress, { passive: true });

    // Initial calculation on mount
    updateScrollProgress();

    return () => {
      window.removeEventListener('scroll', updateScrollProgress);
      window.removeEventListener('resize', updateScrollProgress);
    };
  }, [videoDuration]);

  // Configure ScrollTrigger to avoid jumping during mobile address bar expansion/contraction
  useEffect(() => {
    ScrollTrigger.config({ ignoreMobileResize: true });

    let resizeTimeout;
    const handleResizeOrOrientation = () => {
      clearTimeout(resizeTimeout);
      resizeTimeout = setTimeout(() => {
        ScrollTrigger.refresh();
      }, 120);
    };

    window.addEventListener('resize', handleResizeOrOrientation, { passive: true });
    window.addEventListener('orientationchange', handleResizeOrOrientation, { passive: true });

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        ScrollTrigger.refresh();
      });
    }

    return () => {
      clearTimeout(resizeTimeout);
      window.removeEventListener('resize', handleResizeOrOrientation);
      window.removeEventListener('orientationchange', handleResizeOrOrientation);
    };
  }, []);

  // DEDICATED RESPONSIVE SCROLLTRIGGER ANIMATIONS FOR TEXT ELEMENTS — INDEPENDENT OF VIDEO
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const mm = gsap.matchMedia();

    mm.add({
      isDesktop: '(min-width: 1024px)',
      isTablet: '(min-width: 768px) and (max-width: 1023px)',
      isMobilePortrait: '(max-width: 767px) and (orientation: portrait)',
      isMobileLandscape: '(max-width: 1023px) and (orientation: landscape)',
      reduceMotion: '(prefers-reduced-motion: reduce)',
    }, (context) => {
      const { isDesktop, isTablet, isMobileLandscape, reduceMotion } = context.conditions;

      // Fine-tuned responsive animation metrics
      const enterY = reduceMotion ? 0 : (isDesktop ? 35 : isTablet ? 25 : isMobileLandscape ? 14 : 18);
      const exitY = reduceMotion ? 0 : (isDesktop ? 30 : isTablet ? 22 : isMobileLandscape ? 12 : 16);
      const enterScale = reduceMotion ? 1 : (isDesktop ? 0.97 : isTablet ? 0.98 : 0.99);
      // Ultra-responsive, smooth scrub metrics (removes the 500ms lag delay at the start)
      const scrubValue = isDesktop ? 0.16 : isTablet ? 0.14 : 0.12;
      const staggerVal = reduceMotion ? 0 : (isDesktop ? 0.04 : 0.025);

      const getScrollDist = () => container.offsetHeight - window.innerHeight;

      // Initial visual states
      gsap.set('#hero-scene-1', {
        opacity: 1,
        y: 0,
        scale: 1,
        pointerEvents: 'auto',
      });

      [2, 3, 4, 5].forEach((id) => {
        gsap.set(`#hero-scene-${id}`, {
          opacity: 0,
          y: enterY,
          scale: enterScale,
          pointerEvents: 'none',
        });
      });

      // SCENE 1: Active 0.0 to 0.18 with immediate fluid parallax from the first scroll pixel
      const tl1 = gsap.timeline();
      tl1.to('#hero-scene-1 .scroll-scene-content', {
        y: -exitY * 0.4,
        duration: 0.08,
        ease: 'none',
      });
      tl1.to('#hero-scene-1', {
        opacity: 0,
        y: -exitY,
        scale: enterScale,
        ease: 'power1.in',
        duration: 0.10,
        onStart: () => {
          const el = document.getElementById('hero-scene-1');
          if (el) el.style.pointerEvents = 'none';
        },
        onReverseComplete: () => {
          const el = document.getElementById('hero-scene-1');
          if (el) el.style.pointerEvents = 'auto';
        },
      });

      ScrollTrigger.create({
        trigger: container,
        start: 'top top',
        end: () => `+=${getScrollDist() * 0.18}`,
        scrub: scrubValue,
        animation: tl1,
        invalidateOnRefresh: true,
        id: 'hero-scene-1-trigger',
      });

      // SCENE 2: Active 0.18 to 0.40
      const s2Badge = '#hero-scene-2 .scene-badge-row';
      const s2Head = '#hero-scene-2 .scene-headline';
      const s2Desc = '#hero-scene-2 .scene-description';

      const tl2 = gsap.timeline();
      tl2.fromTo(
        '#hero-scene-2',
        { opacity: 0, pointerEvents: 'none' },
        { opacity: 1, pointerEvents: 'auto', duration: 0.06 }
      );
      tl2.fromTo(
        [s2Badge, s2Head, s2Desc],
        { opacity: 0, y: enterY, scale: enterScale },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          stagger: staggerVal,
          ease: 'power2.out',
          duration: 0.1,
        },
        '<'
      );
      tl2.to('#hero-scene-2', { duration: 0.08 });
      tl2.to('#hero-scene-2', {
        opacity: 0,
        y: -exitY,
        scale: enterScale,
        ease: 'power1.in',
        duration: 0.08,
        onComplete: () => {
          const el = document.getElementById('hero-scene-2');
          if (el) el.style.pointerEvents = 'none';
        },
        onReverseComplete: () => {
          const el = document.getElementById('hero-scene-2');
          if (el) el.style.pointerEvents = 'auto';
        },
      });

      ScrollTrigger.create({
        trigger: container,
        start: () => `top+=${getScrollDist() * 0.18} top`,
        end: () => `top+=${getScrollDist() * 0.40} top`,
        scrub: scrubValue,
        animation: tl2,
        invalidateOnRefresh: true,
        id: 'hero-scene-2-trigger',
      });

      // SCENE 3: Active 0.40 to 0.62
      const s3Badge = '#hero-scene-3 .scene-badge-row';
      const s3Head = '#hero-scene-3 .scene-headline';
      const s3Desc = '#hero-scene-3 .scene-description';

      const tl3 = gsap.timeline();
      tl3.fromTo(
        '#hero-scene-3',
        { opacity: 0, pointerEvents: 'none' },
        { opacity: 1, pointerEvents: 'auto', duration: 0.06 }
      );
      tl3.fromTo(
        [s3Badge, s3Head, s3Desc],
        { opacity: 0, y: enterY, scale: enterScale },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          stagger: staggerVal,
          ease: 'power2.out',
          duration: 0.1,
        },
        '<'
      );
      tl3.to('#hero-scene-3', { duration: 0.08 });
      tl3.to('#hero-scene-3', {
        opacity: 0,
        y: -exitY,
        scale: enterScale,
        ease: 'power1.in',
        duration: 0.08,
        onComplete: () => {
          const el = document.getElementById('hero-scene-3');
          if (el) el.style.pointerEvents = 'none';
        },
        onReverseComplete: () => {
          const el = document.getElementById('hero-scene-3');
          if (el) el.style.pointerEvents = 'auto';
        },
      });

      ScrollTrigger.create({
        trigger: container,
        start: () => `top+=${getScrollDist() * 0.40} top`,
        end: () => `top+=${getScrollDist() * 0.62} top`,
        scrub: scrubValue,
        animation: tl3,
        invalidateOnRefresh: true,
        id: 'hero-scene-3-trigger',
      });

      // SCENE 4: Active 0.62 to 0.82
      const s4Badge = '#hero-scene-4 .scene-badge-row';
      const s4Head = '#hero-scene-4 .scene-headline';
      const s4Desc = '#hero-scene-4 .scene-description';

      const tl4 = gsap.timeline();
      tl4.fromTo(
        '#hero-scene-4',
        { opacity: 0, pointerEvents: 'none' },
        { opacity: 1, pointerEvents: 'auto', duration: 0.06 }
      );
      tl4.fromTo(
        [s4Badge, s4Head, s4Desc],
        { opacity: 0, y: enterY, scale: enterScale },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          stagger: staggerVal,
          ease: 'power2.out',
          duration: 0.1,
        },
        '<'
      );
      tl4.to('#hero-scene-4', { duration: 0.08 });
      tl4.to('#hero-scene-4', {
        opacity: 0,
        y: -exitY,
        scale: enterScale,
        ease: 'power1.in',
        duration: 0.08,
        onComplete: () => {
          const el = document.getElementById('hero-scene-4');
          if (el) el.style.pointerEvents = 'none';
        },
        onReverseComplete: () => {
          const el = document.getElementById('hero-scene-4');
          if (el) el.style.pointerEvents = 'auto';
        },
      });

      ScrollTrigger.create({
        trigger: container,
        start: () => `top+=${getScrollDist() * 0.62} top`,
        end: () => `top+=${getScrollDist() * 0.82} top`,
        scrub: scrubValue,
        animation: tl4,
        invalidateOnRefresh: true,
        id: 'hero-scene-4-trigger',
      });

      // SCENE 5: Active 0.82 to 1.0 (Holds with CTA button until release)
      const s5Badge = '#hero-scene-5 .scene-badge-row';
      const s5Head = '#hero-scene-5 .scene-headline';
      const s5Desc = '#hero-scene-5 .scene-description';
      const s5Cta = '#hero-scene-5 .scene-cta-wrapper';

      const tl5 = gsap.timeline();
      tl5.fromTo(
        '#hero-scene-5',
        { opacity: 0, pointerEvents: 'none' },
        { opacity: 1, pointerEvents: 'auto', duration: 0.06 }
      );
      tl5.fromTo(
        [s5Badge, s5Head, s5Desc, s5Cta],
        { opacity: 0, y: enterY, scale: enterScale },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          stagger: staggerVal,
          ease: 'power2.out',
          duration: 0.12,
        },
        '<'
      );
      tl5.to('#hero-scene-5', { duration: 0.2 }); // Holds visibly until release

      ScrollTrigger.create({
        trigger: container,
        start: () => `top+=${getScrollDist() * 0.82} top`,
        end: () => `top+=${getScrollDist()} top`,
        scrub: scrubValue,
        animation: tl5,
        invalidateOnRefresh: true,
        id: 'hero-scene-5-trigger',
      });
    }, container);

    return () => mm.revert();
  }, []);

  return (
    <section
      id="hero"
      ref={containerRef}
      className="hero-scroll-container"
      aria-label="Cinematic Scroll Video Hero"
    >
      <div ref={stickyViewportRef} className="hero-sticky-viewport">
        {/* Video Background Layer */}
        <div className="hero-video-wrapper">
          <video
            ref={videoRef}
            key={videoSrc}
            className="hero-video"
            src={videoSrc}
            poster="/video/final1_poster.jpg"
            muted
            playsInline
            preload="auto"
            aria-hidden="true"
          />

          {/* Graceful Fallback if Video Fails */}
          {videoError && (
            <div
              style={{
                position: 'absolute',
                inset: 0,
                backgroundImage: 'url(/video/final1_poster.jpg)',
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <div
                style={{
                  background: 'rgba(10, 10, 10, 0.85)',
                  padding: '1.5rem 2rem',
                  borderRadius: '4px',
                  border: '1px solid var(--border-subtle)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.75rem',
                }}
              >
                <AlertCircle size={20} color="var(--accent-lime)" />
                <span style={{ fontSize: '0.9rem', color: '#fff' }}>
                  Video hardware decoder standby — displaying cinematic keyframe.
                </span>
              </div>
            </div>
          )}

          {/* Vignette & Contrast scrims */}
          <div className="hero-overlay-scrim" />
          <div className="hero-overlay-gradient-top" />
          <div className="hero-overlay-gradient-bottom" />
          <div className="hero-overlay-side-left" />
          <div className="hero-overlay-side-right" />
        </div>

        {/* Text Scenes Container — Driven by separate ScrollTrigger instances */}
        <div className="hero-scenes-container">
          {SCENES.map((scene) => (
            <ScrollScene
              key={scene.id}
              scene={scene}
            />
          ))}
        </div>

        {/* HUD Overlay / Scroll Tracker */}
        <div className="hero-hud">
          {/* Scroll Prompt (visible only at the start) */}
          <div
            ref={prompterRef}
            className="scroll-prompter"
            style={{
              opacity: 1,
              pointerEvents: 'auto',
            }}
          >
            <div className="scroll-mouse-icon">
              <div className="scroll-wheel-dot" />
            </div>
            <span className="scroll-prompter-text">SCROLL TO EXPLORE</span>
          </div>

          {/* Timeline & Progress Indicator */}
          <div className="hero-timeline-tracker hud-interactive">
            <span ref={trackerSceneRef} className="tracker-scene-id">
              SCENE 01 / 05
            </span>

            <div className="tracker-bar-track" title="Scroll Progress">
              <div
                ref={trackerFillRef}
                className="tracker-bar-fill"
                style={{ width: '0%' }}
              />
            </div>

            <span ref={trackerPercentRef} className="tracker-percent">
              0%
            </span>

            <span
              ref={trackerTimeRef}
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '0.7rem',
                color: 'var(--text-muted)',
                marginLeft: '0.5rem',
              }}
            >
              0.0s / {(videoDuration || 8.4).toFixed(1)}s
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
