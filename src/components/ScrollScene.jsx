import React from 'react';
import { ArrowRight } from 'lucide-react';

export function ScrollScene({ scene }) {
  const { id, badge, label, headline, description, cta, ctaTarget, position } = scene;

  return (
    <div
      id={`hero-scene-${id}`}
      className={`scroll-scene pos-${position}`}
      data-scene-id={id}
    >
      <div className="scroll-scene-content">
        <div className="scene-badge-row">
          <span className="scene-badge">{badge}</span>
          <span className="scene-label">{label}</span>
        </div>

        <h2 className="scene-headline">
          {headline.includes('.') ? (
            <>
              {headline.replace('.', '')}
              <span className="accent">.</span>
            </>
          ) : (
            headline
          )}
        </h2>

        <p className="scene-description">{description}</p>

        {cta && (
          <div className="scene-cta-wrapper">
            <a
              href={ctaTarget || '#programs'}
              className="btn-primary"
              onClick={(e) => {
                if (ctaTarget && ctaTarget.startsWith('#')) {
                  e.preventDefault();
                  const target = document.querySelector(ctaTarget);
                  if (target) target.scrollIntoView({ behavior: 'smooth' });
                }
              }}
            >
              <span>{cta}</span>
              <ArrowRight size={16} />
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
