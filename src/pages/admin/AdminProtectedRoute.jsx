import React from 'react';
import { Navigate, useLocation, Outlet } from 'react-router-dom';
import { useAdminAuth } from '../../context/AdminAuthContext';

export function AdminProtectedRoute({ children }) {
  const { isAuthenticated, isLoading } = useAdminAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div
        style={{
          minHeight: '100vh',
          background: '#050506',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#f6f3ec',
          fontFamily: "'Space Grotesk', monospace",
          fontSize: '0.75rem',
          letterSpacing: '0.24em',
          gap: '1.25rem',
        }}
      >
        <div
          style={{
            width: 40,
            height: 40,
            border: '2px solid rgba(224, 26, 48, 0.22)',
            borderTopColor: '#e01a30',
            borderRadius: '50%',
            animation: 'spin 0.75s linear infinite',
            boxShadow: '0 0 24px rgba(224, 26, 48, 0.35)',
          }}
        />
        <span>VERIFYING ADMIN CREDENTIALS...</span>
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/admin/login" state={{ from: location }} replace />;
  }

  return children ? children : <Outlet />;
}

export default AdminProtectedRoute;
