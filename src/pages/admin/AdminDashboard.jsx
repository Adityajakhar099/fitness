import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Users,
  CheckCircle2,
  Disc,
  FileEdit,
  UserPlus,
  Eye,
  Pencil,
  Trash2,
  AlertCircle,
  X,
  ArrowRight,
  TrendingUp,
  Layers,
  Compass,
  Settings,
} from 'lucide-react';
import { useAdminAuth } from '../../context/AdminAuthContext';
import { BeforeAfterSlider } from '../../components/BeforeAfterSlider';
import '../../styles/admin.css';

export function AdminDashboard() {
  const { authFetch } = useAdminAuth();
  const navigate = useNavigate();

  const [stats, setStats] = useState({
    totalClients: 0,
    publishedCount: 0,
    featuredWheelCount: 0,
    draftCount: 0,
  });
  const [clients, setClients] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  // Modals state
  const [previewClient, setPreviewClient] = useState(null);
  const [clientToDelete, setClientToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    document.title = 'Dashboard // Coach Utsav Admin';
    loadDashboardData();

    // SSE connection for live updates
    let eventSource = null;
    try {
      eventSource = new EventSource('/api/transformations/events');
      eventSource.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          if (data.type === 'TRANSFORMATIONS_UPDATED') {
            loadDashboardData();
          }
        } catch {}
      };
    } catch {}

    const handleCustomUpdate = () => loadDashboardData();
    window.addEventListener('transformations-updated', handleCustomUpdate);

    return () => {
      if (eventSource) eventSource.close();
      window.removeEventListener('transformations-updated', handleCustomUpdate);
    };
  }, []);

  const loadDashboardData = async () => {
    setIsLoading(true);
    setErrorMessage('');

    try {
      const [statsRes, clientsRes] = await Promise.all([
        authFetch('/api/admin/stats'),
        authFetch('/api/admin/transformations'),
      ]);

      if (!statsRes.ok || !clientsRes.ok) {
        throw new Error('Failed to load dashboard data from server.');
      }

      const statsData = await statsRes.json();
      const clientsData = await clientsRes.json();

      setStats(
        statsData.stats || {
          totalClients: 0,
          publishedCount: 0,
          featuredWheelCount: 0,
          draftCount: 0,
        }
      );
      setClients(clientsData.clients || []);
    } catch (err) {
      setErrorMessage(err.message || 'Error loading dashboard data.');
    } finally {
      setIsLoading(false);
    }
  };

  const showToast = (msg) => {
    setSuccessMessage(msg);
    setTimeout(() => setSuccessMessage(''), 4000);
  };

  // Toggle Publish
  const handleTogglePublish = async (client) => {
    try {
      const res = await authFetch(`/api/admin/transformations/${client.id}/publish`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ is_published: !client.isPublished }),
      });
      const data = await res.json();
      if (res.ok) {
        showToast(data.message);
        window.dispatchEvent(new CustomEvent('transformations-updated'));
        loadDashboardData();
      } else {
        throw new Error(data.error || 'Failed to update status.');
      }
    } catch (err) {
      setErrorMessage(err.message || 'Failed to update publication status.');
    }
  };

  // Toggle Wheel
  const handleToggleWheel = async (client) => {
    try {
      const res = await authFetch(`/api/admin/transformations/${client.id}/wheel`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ is_featured_wheel: !client.isFeaturedWheel }),
      });
      const data = await res.json();
      if (res.ok) {
        showToast(data.message);
        window.dispatchEvent(new CustomEvent('transformations-updated'));
        loadDashboardData();
      } else {
        throw new Error(data.error || 'Failed to update wheel.');
      }
    } catch (err) {
      setErrorMessage(err.message || 'Failed to update circular wheel status.');
    }
  };

  // Delete
  const handleConfirmDelete = async () => {
    if (!clientToDelete) return;
    setIsDeleting(true);

    try {
      const res = await authFetch(`/api/admin/transformations/${clientToDelete.id}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (res.ok) {
        showToast(data.message);
        window.dispatchEvent(new CustomEvent('transformations-updated'));
        setClientToDelete(null);
        loadDashboardData();
      } else {
        throw new Error(data.error || 'Failed to delete client record.');
      }
    } catch (err) {
      setErrorMessage(err.message || 'Failed to delete client.');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="admin-dashboard-page">
      {/* Tsushima Editorial Command Hero */}
      <section className="admin-tsushima-hero">
        <div className="admin-tsushima-hero-watermark" aria-hidden="true">
          UTSAV
        </div>

        <div className="admin-hero-copy">
          <span className="admin-page-eyebrow">CMS COMMAND SANCTUARY // EDITION &apos;26</span>
          <h1 className="admin-page-title">Forge transformations that endure.</h1>
          <p className="admin-page-subtitle">
            Orchestrate your verified client portfolio, control the 360° orbital showcase wheel,
            manage coaching programs, and maintain administrator security in real time.
          </p>

          <div className="admin-hero-actions">
            <Link to="/admin/clients/new" className="btn-admin-primary" id="btn-dashboard-add-client">
              <UserPlus size={15} strokeWidth={2.5} />
              <span>Add Client</span>
            </Link>
            <Link to="/admin/clients" className="admin-editorial-link" id="btn-dashboard-manage-all">
              <span>All Clients</span>
              <ArrowRight size={13} />
            </Link>
            <Link to="/admin/programs" className="admin-editorial-link" id="btn-dashboard-manage-programs">
              <span>Programs</span>
              <ArrowRight size={13} />
            </Link>
            <Link to="/admin/journey" className="admin-editorial-link" id="btn-dashboard-coach-journey">
              <span>Coach Journey</span>
              <ArrowRight size={13} />
            </Link>
            <Link to="/admin/settings" className="admin-editorial-link" id="btn-dashboard-account-settings">
              <Settings size={13} />
              <span>Account</span>
            </Link>
          </div>
        </div>

        {/* Iconic Rising Sun Orbital Medallion */}
        <div className="admin-sun-medallion" aria-hidden="true">
          <svg className="admin-sun-orbit-svg" viewBox="0 0 180 180">
            <defs>
              <path
                id="adminOrbitTextPath"
                d="M 90, 90 m -74, 0 a 74,74 0 1,1 148,0 a 74,74 0 1,1 -148,0"
              />
            </defs>
            <text
              fill="rgba(246, 243, 236, 0.58)"
              fontSize="9.2"
              fontFamily="Space Grotesk, monospace"
              letterSpacing="3.4"
              fontWeight="600"
            >
              <textPath href="#adminOrbitTextPath" startOffset="0%">
                COACH UTSAV • TRANSFORMATION CMS • LIVE •
              </textPath>
            </text>
          </svg>
          <div className="admin-sun-disc">
            <span className="admin-sun-disc-value">{stats.publishedCount}</span>
            <span className="admin-sun-disc-label">LIVE STORIES</span>
          </div>
        </div>
      </section>

      {/* Alerts */}
      {errorMessage && (
        <div className="admin-alert-banner is-error" role="alert">
          <AlertCircle size={18} style={{ flexShrink: 0 }} />
          <span>{errorMessage}</span>
        </div>
      )}

      {successMessage && (
        <div className="admin-alert-banner is-success" role="alert">
          <CheckCircle2 size={18} style={{ flexShrink: 0 }} />
          <span>{successMessage}</span>
        </div>
      )}

      {/* Stats Cards */}
      <div className="admin-stats-grid">
        <div className="admin-stat-card">
          <div>
            <span className="admin-stat-label">TOTAL CLIENTS</span>
            <span className="admin-stat-number">{stats.totalClients}</span>
          </div>
          <div className="admin-stat-icon-box">
            <Users size={22} />
          </div>
        </div>

        <div className="admin-stat-card">
          <div>
            <span className="admin-stat-label">PUBLISHED LIVE</span>
            <span className="admin-stat-number">{stats.publishedCount}</span>
          </div>
          <div className="admin-stat-icon-box">
            <CheckCircle2 size={22} color="var(--admin-lime)" />
          </div>
        </div>

        <div className="admin-stat-card">
          <div>
            <span className="admin-stat-label">ON CIRCULAR WHEEL</span>
            <span className="admin-stat-number">{stats.featuredWheelCount}</span>
          </div>
          <div className="admin-stat-icon-box">
            <Disc size={22} color="var(--admin-gold)" />
          </div>
        </div>

        <div className="admin-stat-card">
          <div>
            <span className="admin-stat-label">DRAFTS</span>
            <span className="admin-stat-number">{stats.draftCount}</span>
          </div>
          <div className="admin-stat-icon-box">
            <FileEdit size={22} color="var(--admin-text-secondary)" />
          </div>
        </div>
      </div>

      {/* Recent Transformations Table */}
      <div className="admin-table-card">
        <div
          style={{
            padding: '1.25rem 1.5rem',
            borderBottom: '1px solid var(--admin-border)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '1rem',
          }}
        >
          <div>
            <h2
              style={{
                fontFamily: 'var(--admin-font-serif)',
                fontSize: '1.35rem',
                fontWeight: 600,
                color: 'var(--admin-text-primary)',
                margin: 0,
              }}
            >
              Transformation Directory
            </h2>
            <span style={{ fontSize: '0.82rem', color: 'var(--admin-text-muted)' }}>
              Real database records powering the circular wheel and public portfolio.
            </span>
          </div>

          <Link to="/admin/clients" className="admin-editorial-link">
            <span>View Full Directory</span>
            <ArrowRight size={13} />
          </Link>
        </div>

        <div className="admin-table-responsive">
          <table className="admin-table">
            <thead>
              <tr>
                <th>CLIENT</th>
                <th>HEADLINE</th>
                <th>TIMELINE</th>
                <th>STATUS</th>
                <th>WHEEL</th>
                <th style={{ textAlign: 'right' }}>ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', padding: '3rem', color: 'var(--admin-text-muted)' }}>
                    Loading database records...
                  </td>
                </tr>
              ) : clients.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', padding: '3rem', color: 'var(--admin-text-muted)' }}>
                    No transformation records found in database.
                  </td>
                </tr>
              ) : (
                clients.slice(0, 6).map((client) => (
                  <tr key={client.id}>
                    <td>
                      <div className="admin-client-cell">
                        <img
                          src={client.afterImage || client.beforeImage || '/images/prateek-after.jpg'}
                          alt={client.clientName}
                          className="admin-client-avatar"
                          onError={(e) => {
                            e.currentTarget.src = '/images/prateek-after.jpg';
                          }}
                        />
                        <div className="admin-client-info">
                          <span className="admin-client-name">{client.clientName}</span>
                          <span className="admin-client-eyebrow">{client.category}</span>
                        </div>
                      </div>
                    </td>

                    <td>
                      <span className="admin-table-headline">{client.headline}</span>
                    </td>

                    <td>
                      <span
                        style={{
                          fontFamily: 'var(--font-mono, monospace)',
                          fontSize: '0.78rem',
                          color: 'var(--admin-text-secondary)',
                        }}
                      >
                        {client.duration || '12 WEEKS'}
                      </span>
                    </td>

                    <td>
                      <button
                        type="button"
                        onClick={() => handleTogglePublish(client)}
                        className={`admin-badge ${client.isPublished ? 'is-published' : 'is-draft'}`}
                        style={{ cursor: 'pointer', border: 'none' }}
                        title="Click to toggle publication"
                      >
                        {client.isPublished ? '● Published' : '○ Draft'}
                      </button>
                    </td>

                    <td>
                      <button
                        type="button"
                        onClick={() => handleToggleWheel(client)}
                        className={`admin-badge ${client.isFeaturedWheel ? 'is-wheel' : 'is-not-wheel'}`}
                        style={{ cursor: 'pointer', border: 'none' }}
                        title="Click to toggle circular wheel feature"
                      >
                        {client.isFeaturedWheel ? `★ Order #${client.wheelOrder}` : 'Off Wheel'}
                      </button>
                    </td>

                    <td style={{ textAlign: 'right' }}>
                      <div className="admin-row-actions" style={{ justifyContent: 'flex-end' }}>
                        <button
                          type="button"
                          className="admin-icon-btn"
                          onClick={() => setPreviewClient(client)}
                          title="Preview Transformation"
                          id={`btn-view-${client.id}`}
                        >
                          <Eye size={15} />
                        </button>
                        <Link
                          to={`/admin/clients/${client.id}/edit`}
                          className="admin-icon-btn"
                          title="Edit Details"
                          id={`btn-edit-${client.id}`}
                        >
                          <Pencil size={15} />
                        </Link>
                        <button
                          type="button"
                          className="admin-icon-btn is-delete"
                          onClick={() => setClientToDelete(client)}
                          title="Delete Record"
                          id={`btn-delete-${client.id}`}
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {clientToDelete && (
        <div className="admin-modal-overlay" role="dialog" aria-modal="true">
          <div className="admin-modal-dialog">
            <h3 className="admin-modal-title">DELETE CLIENT RECORD?</h3>
            <p className="admin-modal-body">
              Are you sure you want to permanently delete{' '}
              <strong style={{ color: '#fff' }}>{clientToDelete.clientName}</strong>? This action removes the story,
              metrics, and wheel positioning permanently from the database.
            </p>
            <div className="admin-modal-actions">
              <button
                type="button"
                className="btn-admin-secondary"
                onClick={() => setClientToDelete(null)}
                disabled={isDeleting}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn-admin-danger"
                onClick={handleConfirmDelete}
                disabled={isDeleting}
                id="btn-confirm-delete"
              >
                <span>{isDeleting ? 'Deleting...' : 'Permanently Delete'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Preview Modal */}
      {previewClient && (
        <div className="admin-modal-overlay" onClick={() => setPreviewClient(null)}>
          <div
            className="admin-modal-dialog"
            style={{ maxWidth: 740 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '1.25rem',
              }}
            >
              <div>
                <span className="admin-page-eyebrow">{previewClient.category}</span>
                <h3 className="admin-modal-title" style={{ margin: 0 }}>
                  {previewClient.clientName} // PREVIEW
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPreviewClient(null)}
                className="admin-icon-btn"
                style={{ width: 36, height: 36 }}
              >
                <X size={18} />
              </button>
            </div>

            {/* Slider or image preview */}
            <div style={{ marginBottom: '1.5rem', borderRadius: 4, overflow: 'hidden' }}>
              {previewClient.isSlider ? (
                <BeforeAfterSlider data={previewClient.sliderData} height={380} />
              ) : (
                <img
                  src={previewClient.afterImage || previewClient.beforeImage}
                  alt={previewClient.clientName}
                  style={{ width: '100%', height: 380, objectFit: 'cover' }}
                />
              )}
            </div>

            <div style={{ marginBottom: '1.5rem' }}>
              <h4 style={{ color: '#fff', fontSize: '1.1rem', marginBottom: '0.5rem' }}>
                {previewClient.headline}
              </h4>
              <p style={{ color: 'var(--admin-text-secondary)', lineHeight: 1.6, fontSize: '0.92rem' }}>
                {previewClient.quote}
              </p>
            </div>

            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <Link
                to={`/admin/clients/${previewClient.id}/edit`}
                className="btn-admin-primary"
                style={{ flex: 1, justifyContent: 'center' }}
              >
                <Pencil size={15} />
                <span>Edit Client Record</span>
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminDashboard;
