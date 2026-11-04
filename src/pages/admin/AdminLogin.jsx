import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { Zap, User, Lock, Eye, EyeOff, AlertCircle, ArrowLeft } from 'lucide-react';
import { useAdminAuth } from '../../context/AdminAuthContext';
import '../../styles/admin.css';

export function AdminLogin() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, isAuthenticated } = useAdminAuth();

  const [username, setUsername] = useState('utsav_admin');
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
      <div className="admin-login-card">
        {/* Brand Header */}
        <div className="admin-login-brand-box">
          <div className="admin-login-logo-icon">
            <Zap size={24} strokeWidth={2.5} />
          </div>
          <span className="admin-page-eyebrow">COACH·UTSAV SYSTEM</span>
          <h1 className="admin-brand-title" style={{ fontSize: '1.65rem' }}>
            ADMIN PORTAL<span style={{ color: 'var(--admin-lime)' }}>.</span>
          </h1>
          <p className="admin-page-subtitle" style={{ fontSize: '0.86rem', textAlign: 'center' }}>
            Authorized content management and client transformation system.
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
                style={{ width: '100%', paddingLeft: '2.5rem' }}
                placeholder="utsav_admin"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                autoComplete="username"
                disabled={isSubmitting}
                required
              />
              <User
                size={16}
                color="var(--admin-text-muted)"
                style={{ position: 'absolute', left: '0.9rem', pointerEvents: 'none' }}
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
                style={{ width: '100%', paddingLeft: '2.5rem', paddingRight: '2.5rem' }}
                placeholder="••••••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                disabled={isSubmitting}
                required
              />
              <Lock
                size={16}
                color="var(--admin-text-muted)"
                style={{ position: 'absolute', left: '0.9rem', pointerEvents: 'none' }}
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
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span
                  style={{
                    width: 14,
                    height: 14,
                    border: '2px solid rgba(0,0,0,0.3)',
                    borderTopColor: '#000',
                    borderRadius: '50%',
                    animation: 'spin 0.6s linear infinite',
                    display: 'inline-block',
                  }}
                />
                Authenticating...
              </span>
            ) : (
              <span>Sign In to Dashboard</span>
            )}
          </button>
        </form>

        {/* Back to Site */}
        <div style={{ marginTop: '2rem', textAlign: 'center' }}>
          <Link
            to="/"
            style={{
              color: 'var(--admin-text-muted)',
              fontSize: '0.82rem',
              textDecoration: 'none',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.4rem',
              transition: 'color 0.2s',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.color = '#fff')}
            onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--admin-text-muted)')}
          >
            <ArrowLeft size={14} />
            <span>Return to Public Website</span>
          </Link>
        </div>
      </div>
    </div>
  );
}

export default AdminLogin;
