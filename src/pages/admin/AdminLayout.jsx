import React, { useState } from 'react';
import { NavLink, Link, Outlet, useNavigate, useLocation } from 'react-router-dom';
import {
  Zap,
  LayoutDashboard,
  Users,
  UserPlus,
  Layers,
  ExternalLink,
  LogOut,
  Compass,
  Settings,
  Menu,
  X,
} from 'lucide-react';
import { useAdminAuth } from '../../context/AdminAuthContext';
import '../../styles/admin.css';

const NAV_ITEMS = [
  { to: '/admin/dashboard', id: 'admin-nav-dashboard', num: '01', label: 'Dashboard', icon: LayoutDashboard, end: false },
  { to: '/admin/clients', id: 'admin-nav-clients', num: '02', label: 'Clients', icon: Users, end: true },
  { to: '/admin/clients/new', id: 'admin-nav-new-client', num: '03', label: 'Add Client', icon: UserPlus, end: false },
  { to: '/admin/programs', id: 'admin-nav-programs', num: '04', label: 'Programs', icon: Layers, end: false },
  { to: '/admin/journey', id: 'admin-nav-journey', num: '05', label: 'Coach Journey', icon: Compass, end: false },
  { to: '/admin/settings', id: 'admin-nav-settings', num: '06', label: 'Account', icon: Settings, end: false },
];

function getRouteLabel(pathname) {
  if (pathname.includes('/clients/new')) return 'Add Client';
  if (pathname.includes('/clients/') && pathname.includes('/edit')) return 'Edit Client';
  if (pathname.includes('/clients')) return 'Clients';
  if (pathname.includes('/programs/new')) return 'New Program';
  if (pathname.includes('/programs/') && pathname.includes('/edit')) return 'Edit Program';
  if (pathname.includes('/programs')) return 'Programs';
  if (pathname.includes('/journey/new')) return 'New Milestone';
  if (pathname.includes('/journey/') && pathname.includes('/edit')) return 'Edit Milestone';
  if (pathname.includes('/journey')) return 'Coach Journey';
  if (pathname.includes('/settings')) return 'Account Settings';
  return 'Command Dashboard';
}

export function AdminLayout() {
  const { admin, logout } = useAdminAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login');
  };

  const initials = (admin?.username || 'AD').slice(0, 2).toUpperCase();
  const currentSection = getRouteLabel(location.pathname);

  return (
    <div className="admin-layout-wrapper">
      {/* Subtle Giant Outlined Watermark & Vertical Katakana Strip */}
      <div className="admin-bg-watermark" aria-hidden="true">
        KINETIX
      </div>
      <div className="admin-jp-vertical-rail" aria-hidden="true">
        キネティクス
      </div>

      {/* Mobile Drawer Backdrop */}
      <div
        className={`admin-sidebar-backdrop ${sidebarOpen ? 'is-open' : ''}`}
        onClick={() => setSidebarOpen(false)}
        aria-hidden="true"
      />

      {/* Left Editorial Samurai Sidebar */}
      <aside className={`admin-sidebar ${sidebarOpen ? 'is-open' : ''}`} aria-label="Admin Navigation Sidebar">
        <div className="admin-sidebar-top">
          {/* Brand Header */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <Link
              to="/admin/dashboard"
              className="admin-brand"
              style={{ flex: 1 }}
              onClick={() => setSidebarOpen(false)}
            >
              <div className="admin-brand-icon">
                <Zap size={18} strokeWidth={2.5} />
              </div>
              <div className="admin-brand-text">
                <span className="admin-brand-title">UTSAV</span>
                <span className="admin-brand-badge">KINETIX // CMS</span>
              </div>
            </Link>

            <button
              type="button"
              className="admin-mobile-toggle"
              onClick={() => setSidebarOpen(false)}
              aria-label="Close sidebar"
              style={{ marginBottom: '1.5rem' }}
            >
              <X size={16} />
            </button>
          </div>

          {/* Navigation Menu */}
          <nav aria-label="Admin Navigation">
            <div className="admin-nav-section-label">COMMAND</div>
            <ul className="admin-nav-links">
              {NAV_ITEMS.map(({ to, id, num, label, icon: Icon, end }) => (
                <li key={to}>
                  <NavLink
                    to={to}
                    end={end}
                    id={id}
                    onClick={() => setSidebarOpen(false)}
                    className={({ isActive }) => `admin-nav-link ${isActive ? 'is-active' : ''}`}
                  >
                    <span className="admin-nav-index">{num}</span>
                    <Icon size={15} />
                    <span>{label}</span>
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        {/* Footer Editorial Stamp & Controls */}
        <div className="admin-sidebar-footer">
          <Link
            to="/admin/settings"
            className="admin-stamp-card"
            onClick={() => setSidebarOpen(false)}
            title="Account & Security Settings"
          >
            <div className="admin-stamp-meta">
              <span className="admin-stamp-eyebrow">
                <span className="admin-user-dot" />
                <span>ACTIVE ADMIN</span>
              </span>
              <span className="admin-stamp-name">{admin?.username || 'Admin'}</span>
            </div>
            <div className="admin-stamp-monogram">{initials}</div>
          </Link>

          <div className="admin-sidebar-footer-actions">
            <a
              href="/client-stories"
              target="_blank"
              rel="noopener noreferrer"
              className="admin-mini-action"
              title="Open Public Website"
            >
              <span>Site</span>
              <ExternalLink size={12} />
            </a>

            <button
              type="button"
              onClick={handleLogout}
              className="admin-mini-action is-logout"
              id="btn-admin-logout"
              title="Sign Out"
            >
              <LogOut size={12} />
              <span>Exit</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="admin-workspace">
        <header className="admin-topbar">
          <div className="admin-topbar-left">
            <button
              type="button"
              className="admin-mobile-toggle"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation menu"
            >
              <Menu size={18} />
            </button>

            <div className="admin-breadcrumb">
              <span>ADMIN</span>
              <span style={{ color: 'var(--admin-crimson-bright)' }}>/</span>
              <span className="admin-breadcrumb-active">{currentSection}</span>
            </div>
          </div>

          <div className="admin-topbar-right">
            <Link
              to="/admin/settings"
              className="admin-user-pill"
              title="Manage Username & Password"
            >
              <span className="admin-user-dot" />
              <span>{admin?.username || 'Admin'}</span>
            </Link>

            <button
              type="button"
              onClick={handleLogout}
              className="btn-admin-logout"
              title="Sign Out"
            >
              <LogOut size={13} />
              <span>Sign Out</span>
            </button>
          </div>
        </header>

        <main className="admin-main-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default AdminLayout;
