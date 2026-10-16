import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Zap, Menu, X, ArrowRight } from 'lucide-react';

export function Navbar({ onOpenConsultation, activeVideoMode, onToggleVideoMode }) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const isHome = location.pathname === '/';
  const isPrograms = location.pathname === '/programs';
  const isTransformations = location.pathname === '/client-stories' || location.pathname === '/transformations';
  const isInquire = location.pathname === '/inquire';

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 80);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleNavClick = (e, target) => {
    e.preventDefault();
    setMobileMenuOpen(false);

    if (target === '/') {
      if (location.pathname !== '/') {
        navigate('/');
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
      return;
    }

    if (target === '/programs') {
      if (location.pathname !== '/programs') {
        navigate('/programs');
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
      return;
    }

    if (target === '/client-stories' || target === '/transformations') {
      if (location.pathname !== '/client-stories' && location.pathname !== '/transformations') {
        navigate('/client-stories');
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
      return;
    }

    if (target === '/inquire') {
      if (location.pathname !== '/inquire') {
        navigate('/inquire');
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
      return;
    }
  };

  const handleLogoClick = (e) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    if (location.pathname !== '/') {
      navigate('/');
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <>
      <header className={`navbar ${scrolled ? 'scrolled' : ''}`}>
        <div className="container navbar-inner">
          <a href="/" className="brand-logo" onClick={handleLogoClick}>
            <div className="brand-icon-box">
              <Zap size={18} strokeWidth={2.5} />
            </div>
            <span>COACH·UTSAV<span className="accent">.</span></span>
          </a>

          <nav>
            <ul className="nav-links">
              <li>
                <a
                  href="/"
                  className={`nav-link ${isHome ? 'active' : ''}`}
                  onClick={(e) => handleNavClick(e, '/')}
                  id="nav-link-home"
                >
                  Home
                </a>
              </li>
              <li>
                <a
                  href="/programs"
                  className={`nav-link ${isPrograms ? 'active' : ''}`}
                  onClick={(e) => handleNavClick(e, '/programs')}
                  id="nav-link-programs"
                >
                  Programs
                </a>
              </li>
              <li>
                <a
                  href="/client-stories"
                  className={`nav-link ${isTransformations ? 'active' : ''}`}
                  onClick={(e) => handleNavClick(e, '/client-stories')}
                  id="nav-link-transformations"
                >
                  Transformations
                </a>
              </li>
              <li>
                <a
                  href="/inquire"
                  className={`nav-link ${isInquire ? 'active' : ''}`}
                  onClick={(e) => handleNavClick(e, '/inquire')}
                  id="nav-link-inquire"
                >
                  Inquire
                </a>
              </li>
            </ul>
          </nav>

          <div className="nav-actions">
            {onToggleVideoMode && (
              <button
                className="video-quality-tag"
                onClick={onToggleVideoMode}
                title="60 FPS Ultra-responsive video scrubbing"
              >
                <span className="pulse-dot"></span>
                <span>60FPS SCRUB</span>
              </button>
            )}

            <button
              className="btn-primary"
              onClick={onOpenConsultation || (() => navigate('/inquire'))}
              id="nav-start-training-btn"
            >
              <span>Start Training</span>
              <ArrowRight size={15} />
            </button>

            <button
              className="mobile-menu-toggle"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="mobile-drawer">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <span className="mono-tag">PAGES</span>
            <button onClick={() => setMobileMenuOpen(false)} style={{ color: '#fff' }} aria-label="Close navigation menu">
              <X size={20} />
            </button>
          </div>
          <a
            href="/"
            className={`nav-link ${isHome ? 'active' : ''}`}
            onClick={(e) => handleNavClick(e, '/')}
            id="mobile-nav-link-home"
          >
            Home
          </a>
          <a
            href="/programs"
            className={`nav-link ${isPrograms ? 'active' : ''}`}
            onClick={(e) => handleNavClick(e, '/programs')}
            id="mobile-nav-link-programs"
          >
            Programs
          </a>
          <a
            href="/client-stories"
            className={`nav-link ${isTransformations ? 'active' : ''}`}
            onClick={(e) => handleNavClick(e, '/client-stories')}
            id="mobile-nav-transformations"
          >
            Transformations
          </a>
          <a
            href="/inquire"
            className={`nav-link ${isInquire ? 'active' : ''}`}
            onClick={(e) => handleNavClick(e, '/inquire')}
            id="mobile-nav-inquire"
          >
            Inquire
          </a>

          <div style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {onToggleVideoMode && (
              <button
                className="video-quality-tag"
                onClick={onToggleVideoMode}
                style={{ justifyContent: 'center' }}
              >
                <span className="pulse-dot"></span>
                <span>60FPS SCRUB</span>
              </button>
            )}
            <button
              className="btn-primary"
              style={{ width: '100%' }}
              onClick={() => {
                setMobileMenuOpen(false);
                if (onOpenConsultation) {
                  onOpenConsultation();
                } else {
                  navigate('/inquire');
                }
              }}
            >
              <span>Start Training</span>
              <ArrowRight size={15} />
            </button>
          </div>
        </div>
      )}
    </>
  );
}
