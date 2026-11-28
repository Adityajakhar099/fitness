import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { Zap, User, Lock, Eye, EyeOff, AlertCircle, ArrowLeft } from 'lucide-react';
import { useAdminAuth } from '../../context/AdminAuthContext';
import '../../styles/admin.css';

export function AdminLogin() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, isAuthenticated } = useAdminAuth();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isAuthenticated) {
      const redirectPath = location.state?.from?.pathname || '/admin/dashboard';
      navigate(redirectPath, { replace: true });
    }
    document.title = 'Admin Login // Coach Utsav Portal';
  }, [isAuthenticated, navigate, location]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!username.trim() || !password) {
      setErrorMessage('Please enter your administrator User ID and password.');
      return;
    }

    setIsSubmitting(true);
    setErrorMessage('');

    try {
      await login(username.trim(), password);
      const redirectPath = location.state?.from?.pathname || '/admin/dashboard';
      navigate(redirectPath, { replace: true });
    } catch (err) {
      setErrorMessage(err.message || 'Authentication failed. Please verify credentials.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="admin-login-wrapper">
      {/* Left Theatrical Samurai Editorial Stage */}
      <section className="admin-login-stage" aria-hidden="true">
        <div className="admin-login-stage-watermark">KINETIX</div>

        {/* Spaced Brand Wordmark */}
        <div className="admin-login-wordmark">
          <div className="admin-login-wordmark-main">
            <span>C</span>
            <span className="admin-login-sun-glyph" />
            <span>A C H &nbsp; U T S A V</span>
          </div>
          <span className="admin-login-wordmark-sub">TRANSFORMATION COMMAND PORTAL</span>
        </div>

        {/* Iconic Vermilion Rising Sun + Vertical Katakana */}
        <div className="admin-login-centerpiece">
          <div className="admin-login-rising-sun">
            <span className="admin-login-sun-title">
              Rise through
              <br />
              discipline.
            </span>
            <span className="admin-login-sun-caption">ADMIN SANCTUARY</span>
          </div>

          <div className="admin-login-jp-accent">キネティクス</div>
        </div>

        {/* Bottom Stacked Stamp & Editorial Copy */}
        <div className="admin-login-stage-footer">
          <div className="admin-vertical-stamps">
            <div className="admin-vertical-stamp-cell">
              CMS
              <br />
              ED.
              <br />
              &apos;26
            </div>
            <div className="admin-vertical-stamp-cell">
              UT
              <br />
              SAV
              <br />
              PRO
            </div>
          </div>

          <div className="admin-login-editorial-blurb">
            <h2>Precision control over every client story.</h2>
            <p>
              Curate verified transformations, orchestrate the 360° orbital showcase wheel, and configure
              elite coaching programs from one unified command deck.
            </p>
          </div>
        </div>
      </section>

      {/* Right Authentication Form Panel */}
      <section className="admin-login-panel">
        <div className="admin-login-card">
          <div className="admin-login-brand-box">
            <div className="admin-login-logo-icon">
              <Zap size={21} strokeWidth={2.5} />
            </div>
            <span className="admin-page-eyebrow">AUTHORIZED ACCESS</span>
            <h1 className="admin-login-heading">Sign in to Command.</h1>
            <p className="admin-page-subtitle" style={{ fontSize: '0.86rem', marginTop: '0.35rem' }}>
              Enter your administrator credentials to unlock the Coach Utsav CMS.
            </p>
          </div>

          {/* Error Alert */}
          {errorMessage && (
            <div className="admin-alert-banner is-error" role="alert" id="admin-login-error">
              <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 1 }} />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Login Form */}
          <form onSubmit={handleSubmit} noValidate>
            {/* User ID Field */}
            <div className="admin-field-group">
              <label className="admin-field-label" htmlFor="admin-username">
                User ID
              </label>
              <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                <input
                  id="admin-username"
                  name="username"
                  type="text"
                  className="admin-input"
                  style={{ width: '100%', paddingLeft: '2.6rem' }}
                  placeholder="Enter admin username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  autoComplete="username"
                  disabled={isSubmitting}
                  required
                />
                <User
                  size={15}
                  color="var(--admin-text-muted)"
                  style={{ position: 'absolute', left: '0.95rem', pointerEvents: 'none' }}
                />
              </div>
            </div>

            {/* Password Field */}
            <div className="admin-field-group">
              <label className="admin-field-label" htmlFor="admin-password">
                Password
              </label>
              <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                <input
                  id="admin-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  className="admin-input"
                  style={{ width: '100%', paddingLeft: '2.6rem', paddingRight: '2.6rem' }}
                  placeholder="••••••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  disabled={isSubmitting}
                  required
                />
                <Lock
                  size={15}
                  color="var(--admin-text-muted)"
                  style={{ position: 'absolute', left: '0.95rem', pointerEvents: 'none' }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  tabIndex={-1}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  style={{
                    position: 'absolute',
                    right: '0.85rem',
                    background: 'none',
                    border: 'none',
                    color: 'var(--admin-text-muted)',
                    cursor: 'pointer',
                    padding: 0,
                    display: 'flex',
                  }}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              className="btn-admin-primary"
              style={{ width: '100%', justifyContent: 'center', marginTop: '1.25rem' }}
              disabled={isSubmitting}
              id="btn-admin-login-submit"
            >
              {isSubmitting ? (
                <span style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
                  <span
                    style={{
                      width: 14,
                      height: 14,
                      border: '2px solid rgba(255,255,255,0.3)',
                      borderTopColor: '#fff',
                      borderRadius: '50%',
                      animation: 'adminSpin 0.6s linear infinite',
                      display: 'inline-block',
                    }}
                  />
                  Authenticating...
                </span>
              ) : (
                <span>Enter Command Deck</span>
              )}
            </button>
          </form>

          {/* Back to Site */}
          <div style={{ marginTop: '2rem', paddingTop: '1.25rem', borderTop: '1px solid var(--admin-border)' }}>
            <Link to="/" className="admin-editorial-link">
              <ArrowLeft size={13} />
              <span>Return to Public Website</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

export default AdminLogin;
