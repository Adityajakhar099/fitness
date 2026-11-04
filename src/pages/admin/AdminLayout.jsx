import React from 'react';
import { NavLink, Link, Outlet, useNavigate } from 'react-router-dom';
import { Zap, LayoutDashboard, Users, UserPlus, Layers, PlusCircle, ExternalLink, LogOut, Compass } from 'lucide-react';
import { useAdminAuth } from '../../context/AdminAuthContext';
import '../../styles/admin.css';

export function AdminLayout() {
  const { admin, logout } = useAdminAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login');
  };

  return (
    <div className="admin-layout-wrapper">
      {/* Admin Navbar */}
      <header className="admin-navbar">
        <div className="admin-navbar-inner">
          {/* Brand */}
          <Link to="/admin/dashboard" className="admin-brand">
            <div className="admin-brand-icon">
              <Zap size={18} strokeWidth={2.5} />
            </div>
            <div className="admin-brand-text">
              <span className="admin-brand-title">
                COACH·UTSAV<span style={{ color: 'var(--admin-lime)' }}>.</span>
              </span>
              <span className="admin-brand-badge">TRANSFORMATION CMS</span>
            </div>
          </Link>

          {/* Navigation Links */}
          <nav aria-label="Admin Navigation">
            <ul className="admin-nav-links">
              <li>
                <NavLink
                  to="/admin/dashboard"
                  className={({ isActive }) => `admin-nav-link ${isActive ? 'is-active' : ''}`}
                  id="admin-nav-dashboard"
                >
                  <LayoutDashboard size={15} />
                  <span>Dashboard</span>
                </NavLink>
              </li>
              <li>
                <NavLink
                  to="/admin/programs"
                  className={({ isActive }) => `admin-nav-link ${isActive ? 'is-active' : ''}`}
                  id="admin-nav-programs"
                >
                  <Layers size={15} />
                  <span>Manage Programs</span>
                </NavLink>
              </li>
              <li>
                <NavLink
                  to="/admin/journey"
                  className={({ isActive }) => `admin-nav-link ${isActive ? 'is-active' : ''}`}
                  id="admin-nav-journey"
                >
                  <Compass size={15} />
                  <span>Coach Journey</span>
                </NavLink>
              </li>
              <li>
                <NavLink
                  to="/admin/clients"
                  end
                  className={({ isActive }) => `admin-nav-link ${isActive ? 'is-active' : ''}`}
                  id="admin-nav-clients"
                >
                  <Users size={15} />
                  <span>Clients</span>
                </NavLink>
              </li>
              <li>
                <NavLink
                  to="/admin/clients/new"
                  className={({ isActive }) => `admin-nav-link ${isActive ? 'is-active' : ''}`}
                  id="admin-nav-new-client"
                >
                  <UserPlus size={15} />
                  <span>Add Client</span>
                </NavLink>
              </li>
            </ul>
          </nav>

          {/* User Controls & Logout */}
          <div className="admin-user-controls">
            <a
              href="/client-stories"
              target="_blank"
              rel="noopener noreferrer"
              className="admin-nav-link"
              title="View Public Client Stories Page"
              style={{ color: 'var(--admin-text-secondary)' }}
            >
              <span>Public Site</span>
              <ExternalLink size={13} />
            </a>

            <div className="admin-user-pill">
              <span className="admin-user-dot"></span>
              <span>{admin?.username || 'Admin'}</span>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="btn-admin-logout"
              id="btn-admin-logout"
              title="Sign Out"
            >
              <LogOut size={14} />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Admin Page Content */}
      <main className="admin-main-content">
        <Outlet />
      </main>
    </div>
  );
}

export default AdminLayout;
