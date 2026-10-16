import React, { useRef, useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

// 6 video blocks following the layout specification
const MOSAIC_BLOCKS = [
  {
    id: 1,
    className: 'block-1',
    src: '/videos/1st.mp4',
    alt: 'Utsav training session - wide upper left',
    startOffset: 0,
    endOffset: 10.2,
    playbackRate: 1.0,
    objectPosition: 'center center',
  },
  {
    id: 2,
    className: 'block-2',
    src: '/videos/6th_video.mp4',
    alt: 'Utsav physique conditioning - upper middle',
    startOffset: 0,
    playbackRate: 1.0,
    objectPosition: 'center 35%',
  },
  {
    id: 3,
    className: 'block-3',
    src: '/videos/utsav-block-3.mp4',
    alt: 'Utsav full-body kinetic precision - tall right',
    startOffset: 7.5,
    playbackRate: 1.02,
    objectPosition: 'center 42%',
  },
  {
    id: 4,
    className: 'block-4',
    src: '/videos/utsav-block-4.mp4',
    alt: 'Utsav lifting technique - tall lower left',
    startOffset: 1.8,
    playbackRate: 0.96,
    objectPosition: 'center 40%',
  },
  {
    id: 5,
    className: 'block-5',
    src: '/videos/2nd_video.mp4',
    alt: 'Utsav strength execution - wide lower middle',
    startOffset: 1.5,
    endOffset: 11.9,
    playbackRate: 1.0,
    objectPosition: 'center center',
  },
  {
    id: 6,
    className: 'block-6',
    src: '/videos/6thvideo.mp4',
    alt: 'Utsav form refinement - lower right',
    startOffset: 0,
    endOffset: 6.8,
    playbackRate: 1.0,
    objectPosition: 'center bottom',
  },
];

export function VideoMosaic() {
  const sectionRef = useRef(null);
  const gridRef = useRef(null);
  const videoRefs = useRef([]);

  useEffect(() => {
    const section = sectionRef.current;
    const grid = gridRef.current;
    if (!section || !grid) return;

    // Start each video with independent startOffset and playbackRate
    videoRefs.current.forEach((video, index) => {
      if (!video) return;

      video.muted = true;
      video.playsInline = true;
      video.loop = true;

      const block = MOSAIC_BLOCKS[index];
      if (block && block.playbackRate) {
        video.playbackRate = block.playbackRate;
      }

      const handleLoadedMetadata = () => {
        if (block && block.startOffset && video.duration > block.startOffset) {
          try {
            video.currentTime = block.startOffset;
          } catch (e) {
            // Ignore seek error if metadata not fully parsed
          }
        }
        const playPromise = video.play();
        if (playPromise !== undefined) {
          playPromise.catch(() => {
            // Retry muted playback if autoplay policy restricts
            video.muted = true;
            video.play().catch(() => {});
          });
        }
      };

      if (video.readyState >= 1) {
        handleLoadedMetadata();
      } else {
        video.addEventListener('loadedmetadata', handleLoadedMetadata, { once: true });
      }

      // Loop timing guard: loop before endOffset to avoid trailing white frames
      if (block && block.endOffset) {
        const handleTimeUpdate = () => {
          if (video.currentTime >= block.endOffset) {
            video.currentTime = block.startOffset || 0;
          }
        };
        video.addEventListener('timeupdate', handleTimeUpdate);
      }
    });

    // GSAP ScrollTrigger Entrance Animation
    const mm = gsap.matchMedia();

    mm.add(
      {
        isDesktop: '(min-width: 1024px)',
        isTablet: '(min-width: 768px) and (max-width: 1023px)',
        isMobile: '(max-width: 767px)',
        reduceMotion: '(prefers-reduced-motion: reduce)',
      },
      (context) => {
        const { reduceMotion, isMobile } = context.conditions;

        // Animate section header elements
        gsap.fromTo(
          '.mosaic-header > *',
          {
            opacity: 0,
            y: reduceMotion ? 0 : 25,
          },
          {
            opacity: 1,
            y: 0,
            duration: 0.8,
            stagger: reduceMotion ? 0 : 0.08,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: '.mosaic-header',
              start: isMobile ? 'top 90%' : 'top 85%',
              toggleActions: 'play none none none',
            },
          }
        );

        // Animate the 6 rectangular mosaic blocks
        const blocks = grid.querySelectorAll('.mosaic-block');
        gsap.fromTo(
          blocks,
          {
            opacity: 0,
            y: reduceMotion ? 0 : 36,
            scale: reduceMotion ? 1 : 0.95,
          },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.9,
            stagger: reduceMotion ? 0 : 0.1,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: grid,
              start: isMobile ? 'top 90%' : 'top 80%',
              toggleActions: 'play none none none',
            },
          }
        );
      },
      section
    );

    return () => {
      mm.revert();
    };
  }, []);

  return (
    <section
      id="philosophy"
      ref={sectionRef}
      className="section-video-mosaic section-philosophy"
      aria-label="Cinematic Training Mosaic"
    >
      <div className="container">
        {/* Section Header */}
        <div className="mosaic-header">
          <span className="mono-tag">03 // ETHOS & MOVEMENT</span>
          <h2 className="mosaic-headline">
            DISCIPLINE IN <span className="accent">MOTION</span>
          </h2>
          <p className="mosaic-copy">
            Every repetition is an architectural statement. Raw focus, kinetic precision, and
            uncompromising discipline captured live in training.
          </p>
        </div>

        {/* Asymmetric 6-Block Cinematic Video Mosaic */}
        <div className="mosaic-grid" ref={gridRef} role="region" aria-label="Training Video Mosaic">
          {MOSAIC_BLOCKS.map((block, index) => (
            <div
              key={block.id}
              className={`mosaic-block ${block.className}`}
              data-block-id={block.id}
            >
              <div className="mosaic-block-inner">
                <video
                  ref={(el) => (videoRefs.current[index] = el)}
                  src={block.src}
                  autoPlay
                  loop
                  muted
                  playsInline
                  preload="metadata"
                  className="mosaic-video"
                  style={{ objectPosition: block.objectPosition }}
                  aria-label={block.alt}
                />
                {/* Subtle dark vignette overlay for depth without obscuring the video */}
                <div className="mosaic-overlay" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// Backward compatibility export
export const TrainingPhilosophy = VideoMosaic;
