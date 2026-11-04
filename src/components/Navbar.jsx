import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Zap, Menu, X, ArrowRight, ShieldCheck } from 'lucide-react';
import { useAdminAuth } from '../context/AdminAuthContext';

export function Navbar({ onOpenConsultation, activeVideoMode, onToggleVideoMode }) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated, logout } = useAdminAuth();

  const isHome = location.pathname === '/';
  const isPrograms = location.pathname === '/programs';
  const isTransformations = location.pathname === '/client-stories' || location.pathname === '/transformations';
  const isInquire = location.pathname === '/inquire';
  const isAdmin = location.pathname.startsWith('/admin');

  // Handle scroll effect
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 40);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Lock body scroll and handle Escape key when mobile menu is open
  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }

    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && mobileMenuOpen) {
        setMobileMenuOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [mobileMenuOpen]);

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

    if (target === '/admin/login') {
      if (location.pathname !== '/admin/login') {
        navigate('/admin/login');
      }
      return;
    }

    if (target === '/admin/dashboard') {
      if (location.pathname !== '/admin/dashboard') {
        navigate('/admin/dashboard');
      }
      return;
    }
  };

  const handleLogout = async (e) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    await logout();
    navigate('/');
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
          {/* Brand Logo with Cyber-Athletic Accent */}
          <a href="/" className="brand-logo" onClick={handleLogoClick}>
            <div className="brand-icon-box">
              <Zap size={18} strokeWidth={2.5} />
            </div>
            <span>COACH·UTSAV<span className="accent">.</span></span>
          </a>

          {/* Desktop Navigation Links */}
          <nav aria-label="Main Navigation">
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

              {/* Dynamic Admin State */}
              {isAuthenticated ? (
                <>
                  <li>
                    <a
                      href="/admin/dashboard"
                      className={`nav-link ${isAdmin ? 'active' : ''}`}
                      onClick={(e) => handleNavClick(e, '/admin/dashboard')}
                      id="nav-link-admin-panel"
                      style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}
                      title="Admin Management Panel"
                    >
                      <span className="pulse-dot" style={{ width: 6, height: 6 }} />
                      <span>Admin Panel</span>
                    </a>
                  </li>
                  <li>
                    <button
                      type="button"
                      className="nav-link"
                      onClick={handleLogout}
                      id="nav-link-logout"
                      style={{
                        background: 'none',
                        border: 'none',
                        cursor: 'pointer',
                        padding: 0,
                        color: 'inherit',
                        fontFamily: 'inherit',
                        fontSize: 'inherit',
                        letterSpacing: 'inherit',
                        textTransform: 'inherit',
                      }}
                    >
                      Logout
                    </button>
                  </li>
                </>
              ) : (
                <li>
                  <a
                    href="/admin/login"
                    className={`nav-link ${isAdmin ? 'active' : ''}`}
                    onClick={(e) => handleNavClick(e, '/admin/login')}
                    id="nav-link-admin-login"
                    title="Administrator Login"
                  >
                    Admin Login
                  </a>
                </li>
              )}
            </ul>
          </nav>

          {/* Right Header Controls */}
          <div className="nav-actions">
            {onToggleVideoMode && (
              <button
                type="button"
                className="video-quality-tag"
                onClick={onToggleVideoMode}
                title="60 FPS Ultra-responsive video scrubbing"
              >
                <span className="pulse-dot" />
                <span>60FPS SCRUB</span>
              </button>
            )}

            <button
              type="button"
              className="btn-primary"
              onClick={onOpenConsultation || (() => navigate('/inquire'))}
              id="nav-start-training-btn"
            >
              <span>Start Training</span>
              <ArrowRight size={15} />
            </button>

            {/* Responsive Hamburger Toggle */}
            <button
              type="button"
              className="mobile-menu-toggle"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer Backdrop */}
      <div
        className={`mobile-backdrop ${mobileMenuOpen ? 'open' : ''}`}
        onClick={() => setMobileMenuOpen(false)}
        aria-hidden="true"
      />

      {/* Responsive Tactical Mobile Drawer */}
      <aside
        className={`mobile-drawer ${mobileMenuOpen ? 'open' : ''}`}
        aria-label="Mobile Navigation Drawer"
      >
        <div className="mobile-drawer-header">
          <div className="mobile-drawer-tag">
            <span className="pulse-dot" />
            <span>KINETIX // NAVIGATION</span>
          </div>
          <button
            type="button"
            className="mobile-close-btn"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Close navigation menu"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="mobile-nav-list">
          <a
            href="/"
            className={`mobile-nav-item ${isHome ? 'active' : ''}`}
            onClick={(e) => handleNavClick(e, '/')}
            id="mobile-nav-link-home"
          >
            <span className="mobile-nav-num">01 //</span>
            <span className="mobile-nav-label">HOME</span>
          </a>

          <a
            href="/programs"
            className={`mobile-nav-item ${isPrograms ? 'active' : ''}`}
            onClick={(e) => handleNavClick(e, '/programs')}
            id="mobile-nav-link-programs"
          >
            <span className="mobile-nav-num">02 //</span>
            <span className="mobile-nav-label">PROGRAMS</span>
          </a>

          <a
            href="/client-stories"
            className={`mobile-nav-item ${isTransformations ? 'active' : ''}`}
            onClick={(e) => handleNavClick(e, '/client-stories')}
            id="mobile-nav-transformations"
          >
            <span className="mobile-nav-num">03 //</span>
            <span className="mobile-nav-label">TRANSFORMATIONS</span>
          </a>

          <a
            href="/inquire"
            className={`mobile-nav-item ${isInquire ? 'active' : ''}`}
            onClick={(e) => handleNavClick(e, '/inquire')}
            id="mobile-nav-inquire"
          >
            <span className="mobile-nav-num">04 //</span>
            <span className="mobile-nav-label">INQUIRE</span>
          </a>

          {/* Dynamic Mobile Admin Navigation */}
          {isAuthenticated ? (
            <>
              <a
                href="/admin/dashboard"
                className={`mobile-nav-item ${isAdmin ? 'active' : ''}`}
                onClick={(e) => handleNavClick(e, '/admin/dashboard')}
                id="mobile-nav-link-admin-panel"
              >
                <span className="mobile-nav-num">05 //</span>
                <span className="mobile-nav-label" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}>
                  <span className="pulse-dot" style={{ width: 6, height: 6 }} />
                  ADMIN PANEL
                </span>
              </a>
              <button
                type="button"
                className="mobile-nav-item mobile-logout-btn"
                onClick={handleLogout}
                id="mobile-nav-link-logout"
              >
                <span className="mobile-nav-num">06 //</span>
                <span className="mobile-nav-label">LOGOUT</span>
              </button>
            </>
          ) : (
            <a
              href="/admin/login"
              className={`mobile-nav-item ${isAdmin ? 'active' : ''}`}
              onClick={(e) => handleNavClick(e, '/admin/login')}
              id="mobile-nav-link-admin-login"
            >
              <span className="mobile-nav-num">05 //</span>
              <span className="mobile-nav-label">ADMIN LOGIN</span>
            </a>
          )}
        </nav>

        <div className="mobile-drawer-footer">
          {onToggleVideoMode && (
            <button
              type="button"
              className="video-quality-tag mobile-quality-btn"
              onClick={onToggleVideoMode}
            >
              <span className="pulse-dot" />
              <span>60FPS ULTRA-RESPONSIVE SCRUB</span>
            </button>
          )}

          <button
            type="button"
            className="btn-primary mobile-cta-btn"
            onClick={() => {
              setMobileMenuOpen(false);
              if (onOpenConsultation) {
                onOpenConsultation();
              } else {
                navigate('/inquire');
              }
            }}
          >
            <span>START TRAINING</span>
            <ArrowRight size={15} />
          </button>
        </div>
      </aside>
    </>
  );
}
