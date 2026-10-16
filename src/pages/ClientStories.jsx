import React, { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { ArrowRight, ArrowLeft, ShieldCheck } from 'lucide-react';
import { ScrollWheelShowcase } from '../components/ScrollWheelShowcase';
import '../styles/scroll-wheel.css';

export function ClientStories() {
  const navigate = useNavigate();

  useEffect(() => {
    window.scrollTo(0, 0);
    document.title = 'Client Stories // KINETIX — Utsav Coaching & Nutrition';
  }, []);

  const handleOpenConsultation = () => {
    navigate('/inquire');
  };

  return (
    <div className="client-stories-page">
      {/* Navigation */}
      <Navbar onOpenConsultation={handleOpenConsultation} />

      <main>
        {/* Page Hero Header */}
        <section className="client-stories-hero">
          <div className="container">
            <div className="client-stories-breadcrumb">
              <Link to="/">HOME</Link>
              <span>/</span>
              <span style={{ color: 'var(--accent-lime)' }}>CLIENT STORIES</span>
            </div>

            <span className="mono-tag" style={{ display: 'inline-block', marginBottom: '0.85rem' }}>
              PORTFOLIO // CASE ARCHIVES
            </span>
            <h1 className="client-stories-hero-title">
              CLIENT <span style={{ color: 'var(--accent-lime)' }}>STORIES</span> &amp; RESULTS
            </h1>
            <p className="client-stories-hero-subtitle">
              Documented client journeys achieved through Utsav’s individualized coaching, structured nutrition planning, and sustainable lifestyle accountability.
            </p>
          </div>
        </section>

        {/* Scroll-Driven Circular Wheel & Rotating Cards Showcase */}
        <ScrollWheelShowcase onOpenConsultation={handleOpenConsultation} />

        {/* The Wall Section */}
        <section id="the-wall" className="transformation-wall-section">
          <div className="container">
            <div className="wall-header">
              <span className="mono-tag" style={{ display: 'inline-block', marginBottom: '0.85rem' }}>
                ARCHIVE // THE TRANSFORMATION WALL
              </span>
              <h2 className="section-title">
                RESULTS BUILT ON <span style={{ color: 'var(--accent-lime)' }}>CUSTOMIZED</span> NUTRITION
              </h2>
              <p className="section-subtitle">
                Explore our core transformation pathways. Every diet plan is custom-crafted around individual work hours, metabolic baseline, and body composition targets.
              </p>
            </div>

            {/* 3 Categories on The Wall */}
            <div className="wall-grid">
              <div className="wall-card">
                <span className="wall-card-category">NUTRITION // FAT LOSS</span>
                <h3 className="wall-card-title">Sustainable Fat Loss</h3>
                <p className="wall-card-desc">
                  Caloric modulation without nutrient deprivation. Designed for busy professionals needing sustainable meal timing and steady weekly bio-metric drops.
                </p>
                <div className="wall-card-metrics">
                  <span className="wall-metric-badge">METHOD: INDIVIDUALIZED DIET</span>
                  <span className="wall-status-tag">
                    <span className="wall-status-dot"></span> ACTIVE PATHWAY
                  </span>
                </div>
              </div>

              <div className="wall-card">
                <span className="wall-card-category">NUTRITION // HYPERTROPHY</span>
                <h3 className="wall-card-title">Lean Muscle Growth</h3>
                <p className="wall-card-desc">
                  Calculated surplus macros, amino timing, and digestion optimization to fuel heavy training cycles and maximize lean mass accretion.
                </p>
                <div className="wall-card-metrics">
                  <span className="wall-metric-badge">METHOD: HYPERTROPHY MACROS</span>
                  <span className="wall-status-tag">
                    <span className="wall-status-dot"></span> ACTIVE PATHWAY
                  </span>
                </div>
              </div>

              <div className="wall-card">
                <span className="wall-card-category">NUTRITION // TRANSFORMATION</span>
                <h3 className="wall-card-title">Body Recomposition</h3>
                <p className="wall-card-desc">
                  Simultaneous fat mobilization and structural strength development through progressive nutritional adherence and weekly check-in calibration.
                </p>
                <div className="wall-card-metrics">
                  <span className="wall-metric-badge">METHOD: METABOLIC BALANCING</span>
                  <span className="wall-status-tag">
                    <span className="wall-status-dot"></span> ACTIVE PATHWAY
                  </span>
                </div>
              </div>
            </div>

            {/* Strict Transparency Callout */}
            <div className="transparency-callout">
              <ShieldCheck size={26} />
              <div className="transparency-text">
                <strong>Authentic Coaching Standards:</strong> Transformation journeys and client photographs are showcased only with explicit client authorization. We do not manufacture simulated results, stock before-and-afters, or unsustainable medical claims.
              </div>
            </div>

            {/* Consultation Banner */}
            <div className="wall-consultation-banner">
              <span className="mono-tag" style={{ color: 'var(--accent-gold)', marginBottom: '0.75rem', display: 'inline-block' }}>
                READY FOR YOUR TRANSFORMATION?
              </span>
              <h3>Start Your Personalized Plan with Utsav</h3>
              <p>
                Get a custom nutrition protocol that respects your routine, your food preferences, and your real-world goals.
              </p>
              <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', flexWrap: 'wrap' }}>
                <Link
                  to="/programs"
                  className="btn-primary"
                  id="wall-start-plan-btn"
                >
                  <span>Apply for Diet Plan</span>
                  <ArrowRight size={16} />
                </Link>
                <Link to="/" className="btn-secondary">
                  <ArrowLeft size={16} />
                  <span>Return to Homepage</span>
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <Footer onOpenConsultation={handleOpenConsultation} />
    </div>
  );
}
