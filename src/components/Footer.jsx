import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Zap, ArrowUpRight } from 'lucide-react';
import { getWhatsAppUrl, isWhatsAppConfigured } from '../config/inquiryConfig';

export function Footer({ onOpenConsultation }) {
  const navigate = useNavigate();
  const location = useLocation();

  const handleNavClick = (e, path) => {
    e.preventDefault();
    if (path === '/') {
      if (location.pathname !== '/') {
        navigate('/');
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    } else if (path === '/programs') {
      if (location.pathname !== '/programs') {
        navigate('/programs');
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    } else if (path === '/client-stories' || path === '/transformations') {
      if (location.pathname !== '/client-stories' && location.pathname !== '/transformations') {
        navigate('/client-stories');
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    } else if (path === '/inquire') {
      if (location.pathname !== '/inquire') {
        navigate('/inquire');
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    } else if (path === '/admin/login') {
      if (location.pathname !== '/admin/login') {
        navigate('/admin/login');
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }
  };

  return (
    <footer className="site-footer" aria-label="Website Footer">
      <div className="container">
        <div className="footer-top">
          {/* Brand Block */}
          <div>
            <a
              href="/"
              className="brand-logo"
              onClick={(e) => handleNavClick(e, '/')}
              aria-label="Coach Utsav Homepage"
            >
              <div className="brand-icon-box">
                <Zap size={18} strokeWidth={2.5} />
              </div>
              <span>COACH·UTSAV<span className="accent">.</span></span>
            </a>
            <p className="footer-brand-desc">
              Online fitness coaching from Mumbai. Ten years in the field. Pro bodybuilder. Building blueprints for people who are done guessing.
            </p>
          </div>

          {/* Navigation */}
          <div>
            <h4 className="footer-heading">NAVIGATE</h4>
            <ul className="footer-links">
              <li>
                <a
                  href="/"
                  className="footer-link"
                  onClick={(e) => handleNavClick(e, '/')}
                  id="footer-nav-home"
                >
                  Home
                </a>
              </li>
              <li>
                <a
                  href="/programs"
                  className="footer-link"
                  onClick={(e) => handleNavClick(e, '/programs')}
                  id="footer-nav-programs"
                >
                  Programs
                </a>
              </li>
              <li>
                <a
                  href="/client-stories"
                  className="footer-link"
                  onClick={(e) => handleNavClick(e, '/client-stories')}
                  id="footer-nav-transformations"
                >
                  Transformations
                </a>
              </li>
              <li>
                <a
                  href="/inquire"
                  className="footer-link"
                  onClick={(e) => handleNavClick(e, '/inquire')}
                  id="footer-nav-inquire"
                >
                  Inquire
                </a>
              </li>
              <li>
                <a
                  href="/admin/login"
                  className="footer-link"
                  onClick={(e) => handleNavClick(e, '/admin/login')}
                  id="footer-nav-admin"
                  style={{ opacity: 0.7 }}
                >
                  Admin Portal
                </a>
              </li>
            </ul>
          </div>

          {/* Contact / Connect */}
          <div>
            <h4 className="footer-heading">CONNECT</h4>
            <ul className="footer-links">
              <li>
                <a
                  href="https://www.instagram.com/iamutsav.s"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="footer-link"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}
                  id="footer-link-instagram"
                >
                  <span>Instagram: @iamutsav.s</span>
                  <ArrowUpRight size={13} />
                </a>
              </li>
              <li>
                {isWhatsAppConfigured() ? (
                  <a
                    href={getWhatsAppUrl()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="footer-link"
                    style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}
                    id="footer-link-whatsapp"
                  >
                    <span>WhatsApp</span>
                    <ArrowUpRight size={13} />
                  </a>
                ) : (
                  <a
                    href="/inquire"
                    onClick={(e) => handleNavClick(e, '/inquire')}
                    className="footer-link"
                    id="footer-link-whatsapp"
                    title="Direct WhatsApp or submit inquiry"
                  >
                    WhatsApp
                  </a>
                )}
              </li>
              <li>
                <a
                  href="mailto:utsavsaini.work@gmail.com"
                  className="footer-link"
                  id="footer-link-email"
                >
                  utsavsaini.work@gmail.com
                </a>
              </li>
              <li>
                <span className="footer-link" style={{ color: 'var(--text-muted)' }}>
                  Mumbai, India
                </span>
              </li>
            </ul>
          </div>
        </div>

        {/* Footer Bottom */}
        <div className="footer-bottom">
          <div>
            &copy; 2026 Coach Utsav. All rights reserved.
          </div>
          <div style={{ color: 'var(--accent-lime)', fontFamily: 'var(--font-mono)', fontSize: '0.8rem', letterSpacing: '0.05em' }}>
            Built for those who actually show up.
          </div>
        </div>
      </div>
    </footer>
  );
}
