import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  UserPlus,
  Search,
  Eye,
  Pencil,
  Trash2,
  AlertCircle,
  CheckCircle2,
  X,
  ChevronUp,
  ChevronDown,
  Disc,
} from 'lucide-react';
import { useAdminAuth } from '../../context/AdminAuthContext';
import { BeforeAfterSlider } from '../../components/BeforeAfterSlider';
import '../../styles/admin.css';

export function AdminClients() {
  const { authFetch } = useAdminAuth();

  const [clients, setClients] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [wheelFilter, setWheelFilter] = useState('all');
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  // Modals state
  const [previewClient, setPreviewClient] = useState(null);
  const [clientToDelete, setClientToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    document.title = 'Clients // Coach Utsav Admin';
    loadClients();

    let eventSource = null;
    try {
      eventSource = new EventSource('/api/transformations/events');
      eventSource.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          if (data.type === 'TRANSFORMATIONS_UPDATED') {
            loadClients();
          }
        } catch {}
      };
    } catch {}

    const handleCustomUpdate = () => loadClients();
    window.addEventListener('transformations-updated', handleCustomUpdate);

    return () => {
      if (eventSource) eventSource.close();
      window.removeEventListener('transformations-updated', handleCustomUpdate);
    };
  }, []);

  const loadClients = async () => {
    setIsLoading(true);
    setErrorMessage('');

    try {
      const params = new URLSearchParams();
      if (searchQuery.trim()) params.set('q', searchQuery.trim());
      if (statusFilter !== 'all') params.set('status', statusFilter);
      if (wheelFilter !== 'all') params.set('wheel', wheelFilter);

      const res = await authFetch(`/api/admin/transformations?${params.toString()}`);
      if (!res.ok) throw new Error('Failed to load clients list.');

      const data = await res.json();
      setClients(data.clients || []);
    } catch (err) {
      setErrorMessage(err.message || 'Error fetching clients.');
    } finally {
      setIsLoading(false);
    }
  };

  const showToast = (msg) => {
    setSuccessMessage(msg);
    setTimeout(() => setSuccessMessage(''), 4000);
  };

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
        loadClients();
      } else {
        throw new Error(data.error || 'Failed to update publication status.');
      }
    } catch (err) {
      setErrorMessage(err.message || 'Failed to update publication status.');
    }
  };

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
        loadClients();
      } else {
        throw new Error(data.error || 'Failed to update wheel.');
      }
    } catch (err) {
      setErrorMessage(err.message || 'Failed to update circular wheel status.');
    }
  };

  const handleMoveOrder = async (client, direction) => {
    const wheelClients = clients.filter((c) => c.isFeaturedWheel);
    const currentIndex = wheelClients.findIndex((c) => c.id === client.id);
    if (currentIndex === -1) return;

    const targetIndex = direction === 'up' ? currentIndex - 1 : currentIndex + 1;
    if (targetIndex < 0 || targetIndex >= wheelClients.length) return;

    const targetClient = wheelClients[targetIndex];
    const items = [
      { id: client.id, wheel_order: targetClient.wheelOrder },
      { id: targetClient.id, wheel_order: client.wheelOrder },
    ];

    try {
      const res = await authFetch('/api/admin/transformations-reorder', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items }),
      });
      if (res.ok) {
        showToast('Wheel order updated successfully.');
        window.dispatchEvent(new CustomEvent('transformations-updated'));
        loadClients();
      }
    } catch {
      setErrorMessage('Failed to reorder clients.');
    }
  };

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
        loadClients();
      } else {
        throw new Error(data.error || 'Failed to delete client.');
      }
    } catch (err) {
      setErrorMessage(err.message || 'Failed to delete client.');
    } finally {
      setIsDeleting(false);
    }
  };

  // Re-fetch on filter change
  useEffect(() => {
    loadClients();
  }, [statusFilter, wheelFilter]);

  return (
    <div className="admin-clients-page">
      {/* Header */}
      <div className="admin-page-header">
        <div>
          <span className="admin-page-eyebrow">PORTFOLIO &amp; DATABASE RECORDS</span>
          <h1 className="admin-page-title">Client Management.</h1>
          <p className="admin-page-subtitle">
            Create, edit, publish, or reorder client transformation stories and circular wheel positioning.
          </p>
        </div>

        <div className="admin-header-actions">
          <Link to="/admin/clients/new" className="btn-admin-primary" id="btn-clients-add-new">
            <UserPlus size={16} strokeWidth={2.5} />
            <span>Add New Client</span>
          </Link>
        </div>
      </div>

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

      {/* Toolbar / Search & Filters */}
      <div className="admin-toolbar">
        <form
          className="admin-search-box"
          onSubmit={(e) => {
            e.preventDefault();
            loadClients();
          }}
        >
          <Search size={16} />
          <input
            type="text"
            className="admin-search-input"
            placeholder="Search by client name, headline, goal..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </form>

        <div className="admin-filters-group">
          <select
            className="admin-select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            id="filter-status"
          >
            <option value="all">All Statuses</option>
            <option value="published">Published Only</option>
            <option value="draft">Drafts Only</option>
          </select>

          <select
            className="admin-select"
            value={wheelFilter}
            onChange={(e) => setWheelFilter(e.target.value)}
            id="filter-wheel"
          >
            <option value="all">All Showcase Locations</option>
            <option value="wheel">Featured on Wheel</option>
            <option value="not_wheel">Off Wheel</option>
          </select>
        </div>
      </div>

      {/* Clients Table */}
      <div className="admin-table-card">
        <div className="admin-table-responsive">
          <table className="admin-table">
            <thead>
              <tr>
                <th>CLIENT</th>
                <th>HEADLINE</th>
                <th>TIMELINE</th>
                <th>PUBLISHED</th>
                <th>WHEEL ORDER</th>
                <th style={{ textAlign: 'right' }}>ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', padding: '3.5rem', color: 'var(--admin-text-muted)' }}>
                    Loading client records from database...
                  </td>
                </tr>
              ) : clients.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', padding: '3.5rem', color: 'var(--admin-text-muted)' }}>
                    No client records match your search criteria.
                  </td>
                </tr>
              ) : (
                clients.map((client, idx) => (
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
                        {client.duration || client.timeline || '12 WEEKS'}
                      </span>
                    </td>

                    <td>
                      <button
                        type="button"
                        onClick={() => handleTogglePublish(client)}
                        className={`admin-badge ${client.isPublished ? 'is-published' : 'is-draft'}`}
                        style={{ cursor: 'pointer', border: 'none' }}
                        title="Click to toggle publication"
                        id={`btn-toggle-pub-${client.id}`}
                      >
                        {client.isPublished ? '● Published' : '○ Draft'}
                      </button>
                    </td>

                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                        <button
                          type="button"
                          onClick={() => handleToggleWheel(client)}
                          className={`admin-badge ${client.isFeaturedWheel ? 'is-wheel' : 'is-not-wheel'}`}
                          style={{ cursor: 'pointer', border: 'none' }}
                          title="Click to toggle circular wheel feature"
                          id={`btn-toggle-wheel-${client.id}`}
                        >
                          {client.isFeaturedWheel ? `★ #${client.wheelOrder}` : 'Off Wheel'}
                        </button>

                        {client.isFeaturedWheel && (
                          <div style={{ display: 'flex', flexDirection: 'column' }}>
                            <button
                              type="button"
                              onClick={() => handleMoveOrder(client, 'up')}
                              style={{
                                background: 'none',
                                border: 'none',
                                color: 'var(--admin-text-secondary)',
                                cursor: 'pointer',
                                padding: 0,
                                lineHeight: 1,
                              }}
                              title="Move up in wheel sequence"
                            >
                              <ChevronUp size={13} />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleMoveOrder(client, 'down')}
                              style={{
                                background: 'none',
                                border: 'none',
                                color: 'var(--admin-text-secondary)',
                                cursor: 'pointer',
                                padding: 0,
                                lineHeight: 1,
                              }}
                              title="Move down in wheel sequence"
                            >
                              <ChevronDown size={13} />
                            </button>
                          </div>
                        )}
                      </div>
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
                          title="Edit Client"
                          id={`btn-edit-${client.id}`}
                        >
                          <Pencil size={15} />
                        </Link>
                        <button
                          type="button"
                          className="admin-icon-btn is-delete"
                          onClick={() => setClientToDelete(client)}
                          title="Delete Client"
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

      {/* Delete Modal */}
      {clientToDelete && (
        <div className="admin-modal-overlay" role="dialog" aria-modal="true">
          <div className="admin-modal-dialog">
            <h3 className="admin-modal-title">CONFIRM RECORD DELETION</h3>
            <p className="admin-modal-body">
              Are you sure you want to permanently delete{' '}
              <strong style={{ color: '#fff' }}>{clientToDelete.clientName}</strong>? All associated stories, custom
              metrics, and showcase wheel positioning will be removed from the database.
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
                  {previewClient.clientName} // CASE PREVIEW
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

export default AdminClients;
