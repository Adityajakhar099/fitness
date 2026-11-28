import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  User,
  Lock,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  KeyRound,
  Save,
} from 'lucide-react';
import { useAdminAuth } from '../../context/AdminAuthContext';
import '../../styles/admin.css';

export function AdminSettings() {
  const { admin, authFetch, updateAdminSession } = useAdminAuth();

  // Change Username state
  const [newUsername, setNewUsername] = useState('');
  const [usernamePassword, setUsernamePassword] = useState('');
  const [showUsernamePassword, setShowUsernamePassword] = useState(false);
  const [isUpdatingUsername, setIsUpdatingUsername] = useState(false);
  const [usernameError, setUsernameError] = useState('');
  const [usernameSuccess, setUsernameSuccess] = useState('');

  // Change Password state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);
  const [passwordError, setPasswordError] = useState('');
  const [passwordSuccess, setPasswordSuccess] = useState('');

  useEffect(() => {
    document.title = 'Account Settings // Coach Utsav Admin';
  }, []);

  const getPasswordStrength = (pwd) => {
    if (!pwd) return { label: '', color: 'var(--admin-text-muted)', width: '0%' };
    let score = 0;
    if (pwd.length >= 8) score += 1;
    if (pwd.length >= 12) score += 1;
    if (/[A-Z]/.test(pwd) && /[a-z]/.test(pwd)) score += 1;
    if (/\d/.test(pwd)) score += 1;
    if (/[^A-Za-z0-9]/.test(pwd)) score += 1;

    if (score <= 2) return { label: 'Weak', color: 'var(--admin-danger)', width: '33%' };
    if (score <= 3) return { label: 'Moderate', color: 'var(--admin-gold)', width: '66%' };
    return { label: 'Strong', color: 'var(--admin-live)', width: '100%' };
  };

  const strength = getPasswordStrength(newPassword);

  const handleUsernameSubmit = async (e) => {
    e.preventDefault();
    setUsernameError('');
    setUsernameSuccess('');

    const trimmed = newUsername.trim();
    if (!trimmed) {
      setUsernameError('Please enter a new username.');
      return;
    }
    if (trimmed.length < 3 || trimmed.length > 50) {
      setUsernameError('Username must be between 3 and 50 characters.');
      return;
    }
    if (!/^[a-zA-Z0-9._-]+$/.test(trimmed)) {
      setUsernameError('Username may only contain letters, numbers, dots, underscores, and hyphens.');
      return;
    }
    if (!usernamePassword) {
      setUsernameError('Please enter your current password to confirm this change.');
      return;
    }

    setIsUpdatingUsername(true);
    try {
      const res = await authFetch('/api/admin/account/username', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          newUsername: trimmed,
          currentPassword: usernamePassword,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to update username.');
      }

      updateAdminSession(data.admin, data.token);
      setNewUsername('');
      setUsernamePassword('');
      setUsernameSuccess(data.message || 'Username updated successfully.');
    } catch (err) {
      setUsernameError(err.message || 'Could not update username.');
    } finally {
      setIsUpdatingUsername(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setPasswordError('');
    setPasswordSuccess('');

    if (!currentPassword) {
      setPasswordError('Please enter your current password.');
      return;
    }
    if (!newPassword || newPassword.length < 8) {
      setPasswordError('New password must be at least 8 characters long.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError('New password and confirmation do not match.');
      return;
    }

    setIsUpdatingPassword(true);
    try {
      const res = await authFetch('/api/admin/account/password', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          currentPassword,
          newPassword,
          confirmPassword,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to update password.');
      }

      updateAdminSession(data.admin, data.token);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setPasswordSuccess(data.message || 'Password updated successfully.');
    } catch (err) {
      setPasswordError(err.message || 'Could not update password.');
    } finally {
      setIsUpdatingPassword(false);
    }
  };

  return (
    <div className="admin-settings-page">
      {/* Page Header */}
      <div className="admin-page-header">
        <div>
          <span className="admin-page-eyebrow">SECURITY &amp; CREDENTIALS</span>
          <h1 className="admin-page-title">Account Settings.</h1>
          <p className="admin-page-subtitle">
            Update your administrator login username and password. Changes take effect immediately.
          </p>
        </div>

        <div className="admin-user-pill" style={{ padding: '0.6rem 1.1rem', fontSize: '0.76rem' }}>
          <ShieldCheck size={15} color="var(--admin-crimson-bright)" />
          <span>
            Active User: <strong style={{ color: '#fff' }}>{admin?.username || 'Admin'}</strong>
          </span>
        </div>
      </div>

      <div className="admin-form-grid-2" style={{ alignItems: 'start', gap: '1.75rem' }}>
        {/* Card 1: Change Username */}
        <section className="admin-form-section" aria-labelledby="heading-change-username">
          <div className="admin-form-section-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
              <User size={18} color="var(--admin-lime)" />
              <h2 className="admin-form-section-title" id="heading-change-username">
                Change Username
              </h2>
            </div>
            <span className="admin-badge is-published">{admin?.username || 'Admin'}</span>
          </div>

          {usernameError && (
            <div className="admin-alert-banner is-error" role="alert" id="username-error-banner">
              <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 1 }} />
              <span>{usernameError}</span>
            </div>
          )}

          {usernameSuccess && (
            <div className="admin-alert-banner is-success" role="status" id="username-success-banner">
              <CheckCircle2 size={18} style={{ flexShrink: 0, marginTop: 1 }} />
              <span>{usernameSuccess}</span>
            </div>
          )}

          <form onSubmit={handleUsernameSubmit} noValidate>
            <div className="admin-field-group">
              <label className="admin-field-label" htmlFor="settings-current-username">
                Current Username
              </label>
              <input
                id="settings-current-username"
                type="text"
                className="admin-input"
                value={admin?.username || ''}
                disabled
                style={{ opacity: 0.65, cursor: 'not-allowed' }}
              />
            </div>

            <div className="admin-field-group">
              <label className="admin-field-label" htmlFor="settings-new-username">
                New Username
              </label>
              <input
                id="settings-new-username"
                name="newUsername"
                type="text"
                className="admin-input"
                placeholder="e.g. coach_utsav"
                value={newUsername}
                onChange={(e) => setNewUsername(e.target.value)}
                autoComplete="username"
                disabled={isUpdatingUsername}
                required
              />
              <span style={{ fontSize: '0.76rem', color: 'var(--admin-text-muted)' }}>
                3–50 characters. Letters, numbers, dots (.), underscores (_), and hyphens (-) only.
              </span>
            </div>

            <div className="admin-field-group">
              <label className="admin-field-label" htmlFor="settings-username-password">
                Current Password (to confirm)
              </label>
              <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                <input
                  id="settings-username-password"
                  name="usernamePassword"
                  type={showUsernamePassword ? 'text' : 'password'}
                  className="admin-input"
                  style={{ width: '100%', paddingRight: '2.5rem' }}
                  placeholder="Enter your current password"
                  value={usernamePassword}
                  onChange={(e) => setUsernamePassword(e.target.value)}
                  autoComplete="current-password"
                  disabled={isUpdatingUsername}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowUsernamePassword((prev) => !prev)}
                  aria-label={showUsernamePassword ? 'Hide password' : 'Show password'}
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
                  {showUsernamePassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="btn-admin-primary"
              id="btn-update-username"
              disabled={isUpdatingUsername}
              style={{ width: '100%', justifyContent: 'center', marginTop: '0.5rem' }}
            >
              <Save size={15} />
              <span>{isUpdatingUsername ? 'Updating Username...' : 'Update Username'}</span>
            </button>
          </form>
        </section>

        {/* Card 2: Change Password */}
        <section className="admin-form-section" aria-labelledby="heading-change-password">
          <div className="admin-form-section-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
              <KeyRound size={18} color="var(--admin-gold)" />
              <h2 className="admin-form-section-title" id="heading-change-password">
                Change Password
              </h2>
            </div>
            <span className="admin-badge is-wheel">Encrypted</span>
          </div>

          {passwordError && (
            <div className="admin-alert-banner is-error" role="alert" id="password-error-banner">
              <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 1 }} />
              <span>{passwordError}</span>
            </div>
          )}

          {passwordSuccess && (
            <div className="admin-alert-banner is-success" role="status" id="password-success-banner">
              <CheckCircle2 size={18} style={{ flexShrink: 0, marginTop: 1 }} />
              <span>{passwordSuccess}</span>
            </div>
          )}

          <form onSubmit={handlePasswordSubmit} noValidate>
            <div className="admin-field-group">
              <label className="admin-field-label" htmlFor="settings-current-password">
                Current Password
              </label>
              <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                <input
                  id="settings-current-password"
                  name="currentPassword"
                  type={showCurrentPassword ? 'text' : 'password'}
                  className="admin-input"
                  style={{ width: '100%', paddingRight: '2.5rem' }}
                  placeholder="Enter current password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  autoComplete="current-password"
                  disabled={isUpdatingPassword}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowCurrentPassword((prev) => !prev)}
                  aria-label={showCurrentPassword ? 'Hide current password' : 'Show current password'}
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
                  {showCurrentPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <div className="admin-field-group">
              <label className="admin-field-label" htmlFor="settings-new-password">
                New Password
              </label>
              <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                <input
                  id="settings-new-password"
                  name="newPassword"
                  type={showNewPassword ? 'text' : 'password'}
                  className="admin-input"
                  style={{ width: '100%', paddingRight: '2.5rem' }}
                  placeholder="Minimum 8 characters"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  autoComplete="new-password"
                  disabled={isUpdatingPassword}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowNewPassword((prev) => !prev)}
                  aria-label={showNewPassword ? 'Hide new password' : 'Show new password'}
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
                  {showNewPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {newPassword && (
                <div style={{ marginTop: '0.35rem' }}>
                  <div
                    style={{
                      height: '4px',
                      width: '100%',
                      background: 'rgba(255,255,255,0.08)',
                      borderRadius: '999px',
                      overflow: 'hidden',
                    }}
                  >
                    <div
                      style={{
                        height: '100%',
                        width: strength.width,
                        background: strength.color,
                        transition: 'width 0.25s ease, background 0.25s ease',
                      }}
                    />
                  </div>
                  <span
                    style={{
                      display: 'block',
                      marginTop: '0.25rem',
                      fontSize: '0.74rem',
                      color: strength.color,
                      fontFamily: 'var(--font-mono, monospace)',
                    }}
                  >
                    Strength: {strength.label}
                  </span>
                </div>
              )}
            </div>

            <div className="admin-field-group">
              <label className="admin-field-label" htmlFor="settings-confirm-password">
                Confirm New Password
              </label>
              <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                <input
                  id="settings-confirm-password"
                  name="confirmPassword"
                  type={showConfirmPassword ? 'text' : 'password'}
                  className="admin-input"
                  style={{ width: '100%', paddingRight: '2.5rem' }}
                  placeholder="Re-enter new password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  autoComplete="new-password"
                  disabled={isUpdatingPassword}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((prev) => !prev)}
                  aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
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
                  {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {confirmPassword && newPassword !== confirmPassword && (
                <span style={{ fontSize: '0.76rem', color: 'var(--admin-danger)' }}>
                  Passwords do not match.
                </span>
              )}
            </div>

            <button
              type="submit"
              className="btn-admin-primary"
              id="btn-update-password"
              disabled={isUpdatingPassword}
              style={{ width: '100%', justifyContent: 'center', marginTop: '0.5rem' }}
            >
              <Lock size={15} />
              <span>{isUpdatingPassword ? 'Updating Password...' : 'Update Password'}</span>
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}

export default AdminSettings;
