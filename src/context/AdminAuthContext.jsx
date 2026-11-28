import React, { createContext, useState, useEffect, useContext } from 'react';

export const AdminAuthContext = createContext(null);

export function AdminAuthProvider({ children }) {
  const [admin, setAdmin] = useState(null);
  const [token, setToken] = useState(() => {
    try {
      return localStorage.getItem('coach_admin_token') || null;
    } catch {
      return null;
    }
  });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    let savedToken = null;
    try {
      savedToken = localStorage.getItem('coach_admin_token');
    } catch {
      savedToken = null;
    }

    try {
      const headers = {};
      if (savedToken) {
        headers['Authorization'] = `Bearer ${savedToken}`;
      }

      const res = await fetch('/api/admin/me', {
        headers,
        credentials: 'include',
      });

      if (res.ok) {
        const data = await res.json();
        setAdmin(data.admin);
        if (savedToken) setToken(savedToken);
      } else {
        setAdmin(null);
        setToken(null);
        try {
          localStorage.removeItem('coach_admin_token');
        } catch {}
      }
    } catch (err) {
      setAdmin(null);
      setToken(null);
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (username, password) => {
    const res = await fetch('/api/admin/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include',
      body: JSON.stringify({ username, password }),
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Authentication failed. Please verify credentials.');
    }

    setAdmin(data.admin);
    if (data.token) {
      setToken(data.token);
      try {
        localStorage.setItem('coach_admin_token', data.token);
      } catch {}
    }

    return data;
  };

  const logout = async () => {
    try {
      const headers = {};
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }
      await fetch('/api/admin/logout', {
        method: 'POST',
        headers,
        credentials: 'include',
      });
    } catch {
      // Ignore network errors on logout
    } finally {
      setAdmin(null);
      setToken(null);
      try {
        localStorage.removeItem('coach_admin_token');
      } catch {}
    }
  };

  const authFetch = async (url, options = {}) => {
    const headers = {
      'X-Admin-Action': '1',
      ...(options.headers || {}),
    };

    const currentToken = token || localStorage.getItem('coach_admin_token');
    if (currentToken) {
      headers['Authorization'] = `Bearer ${currentToken}`;
    }

    const response = await fetch(url, {
      ...options,
      headers,
      credentials: 'include',
    });

    if (response.status === 401) {
      setAdmin(null);
      setToken(null);
      try {
        localStorage.removeItem('coach_admin_token');
      } catch {}
    }

    return response;
  };

  const updateAdminSession = (updatedAdmin, newToken) => {
    if (updatedAdmin) {
      setAdmin(updatedAdmin);
    }
    if (newToken) {
      setToken(newToken);
      try {
        localStorage.setItem('coach_admin_token', newToken);
      } catch {}
    }
  };

  return (
    <AdminAuthContext.Provider
      value={{
        admin,
        token,
        isAuthenticated: Boolean(admin),
        isLoading,
        login,
        logout,
        checkAuth,
        authFetch,
        updateAdminSession,
      }}
    >
      {children}
    </AdminAuthContext.Provider>
  );
}

export function useAdminAuth() {
  const context = useContext(AdminAuthContext);
  if (!context) {
    throw new Error('useAdminAuth must be used within an AdminAuthProvider');
  }
  return context;
}
