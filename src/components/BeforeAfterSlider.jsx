import React, { useState, useRef, useCallback } from 'react';

export function BeforeAfterSlider({
  beforeImage = '/images/prateek-before.jpg',
  afterImage = '/images/prateek-after.jpg',
  beforeLabel = 'INITIAL // JAN',
  afterLabel = 'CONTINUE // MAY',
  beforeCaption = 'DAY 01 BASELINE',
  afterCaption = 'REAL WORK RESULT',
  duration = '2 MONTHS',
  clientName = 'Prateek',
  aspectRatio = '4 / 5',
}) {
  const [sliderPos, setSliderPos] = useState(50);
  const [isDragging, setIsDragging] = useState(false);
  const containerRef = useRef(null);

  const updatePosition = useCallback((clientX) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = clientX - rect.left;
    const percentage = Math.max(5, Math.min(95, (x / rect.width) * 100));
    setSliderPos(percentage);
  }, []);

  const handlePointerDown = (e) => {
    setIsDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
    updatePosition(e.clientX);
  };

  const handlePointerMove = (e) => {
    if (!isDragging) return;
    updatePosition(e.clientX);
  };

  const handlePointerUp = (e) => {
    if (isDragging) {
      setIsDragging(false);
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch (err) {
        // Pointer capture already released
      }
    }
  };

  const handleKeyDown = (e) => {
    const step = e.shiftKey ? 10 : 3;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
      e.preventDefault();
      setSliderPos((prev) => Math.max(5, prev - step));
    } else if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
      e.preventDefault();
      setSliderPos((prev) => Math.min(95, prev + step));
    } else if (e.key === 'Home') {
      e.preventDefault();
      setSliderPos(5);
    } else if (e.key === 'End') {
      e.preventDefault();
      setSliderPos(95);
    }
  };

  return (
    <div className="slider-wrapper">
      <div
        ref={containerRef}
        className={`before-after-container ${isDragging ? 'is-dragging' : ''}`}
        style={{ aspectRatio }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
      >
        {/* Base Image (Initial / Before) */}
        <img
          src={beforeImage}
          alt={`${clientName} - Initial physique (${beforeLabel})`}
          className="slider-img base-img"
          draggable="false"
          loading="lazy"
        />

        {/* Top Overlay Image (Latest / After) - clipped dynamically */}
        <div
          className="slider-overlay"
          style={{
            clipPath: `inset(0 0 0 ${sliderPos}%)`,
            WebkitClipPath: `inset(0 0 0 ${sliderPos}%)`,
          }}
        >
          <img
            src={afterImage}
            alt={`${clientName} - Transformed physique (${afterLabel})`}
            className="slider-img top-img"
            draggable="false"
            loading="lazy"
          />
        </div>

        {/* Top Floating Badges */}
        <div className="slider-badge badge-before">
          <span>{beforeLabel}</span>
        </div>

        {duration && (
          <div className="slider-badge badge-duration">
            <span>{duration}</span>
          </div>
        )}

        <div className="slider-badge badge-after">
          <span>{afterLabel}</span>
        </div>

        {/* Bottom Captions */}
        <div className="slider-caption caption-before">
          <span>{beforeCaption}</span>
        </div>

        <div className="slider-caption caption-after">
          <span>{afterCaption}</span>
        </div>

        {/* Vertical Gold Divider Line */}
        <div
          className="slider-divider"
          style={{ left: `${sliderPos}%` }}
        />

        {/* Draggable Circular Handle */}
        <div
          className="slider-handle"
          style={{ left: `${sliderPos}%` }}
          role="slider"
          aria-label="Before and after transformation comparison slider"
          aria-valuenow={Math.round(sliderPos)}
          aria-valuemin={5}
          aria-valuemax={95}
          tabIndex={0}
          onKeyDown={handleKeyDown}
        >
          <div className="handle-inner">
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="handle-icon"
            >
              <path d="m9 18-6-6 6-6" />
              <path d="m15 6 6 6-6 6" />
            </svg>
          </div>
        </div>
      </div>

      {/* Interactive Helper Text */}
      <div className="slider-instruction">
        <span className="slider-instruction-arrow">◀</span>
        <span>DRAG SLIDER HORIZONTALLY TO REVEAL TRANSFORMATION</span>
        <span className="slider-instruction-arrow">▶</span>
      </div>
    </div>
  );
}
