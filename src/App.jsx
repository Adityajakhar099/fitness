import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import './styles/globals.css';
import './styles/homepage.css';
import './styles/client-stories.css';
import './styles/programs.css';
import './styles/inquiry.css';
import './styles/admin.css';

import { AdminAuthProvider } from './context/AdminAuthContext';
import { Home } from './pages/Home';
import { ClientStories } from './pages/ClientStories';
import { Programs } from './pages/Programs';
import { Inquire } from './pages/Inquire';

import { AdminProtectedRoute } from './pages/admin/AdminProtectedRoute';
import { AdminLogin } from './pages/admin/AdminLogin';
import { AdminLayout } from './pages/admin/AdminLayout';
import { AdminDashboard } from './pages/admin/AdminDashboard';
import { AdminClients } from './pages/admin/AdminClients';
import { AdminClientForm } from './pages/admin/AdminClientForm';
import { AdminPrograms } from './pages/admin/AdminPrograms';
import { AdminProgramForm } from './pages/admin/AdminProgramForm';
import { AdminJourneyCards } from './pages/admin/AdminJourneyCards';
import { AdminJourneyCardForm } from './pages/admin/AdminJourneyCardForm';
import { AdminSettings } from './pages/admin/AdminSettings';

function App() {
  return (
    <AdminAuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Website Routes */}
          <Route path="/" element={<Home />} />
          <Route path="/programs" element={<Programs />} />
          <Route path="/client-stories" element={<ClientStories />} />
          <Route path="/transformations" element={<ClientStories />} />
          <Route path="/inquire" element={<Inquire />} />

          {/* Admin Authentication */}
          <Route path="/admin/login" element={<AdminLogin />} />

          {/* Protected Admin Routes */}
          <Route
            path="/admin"
            element={
              <AdminProtectedRoute>
                <AdminLayout />
              </AdminProtectedRoute>
            }
          >
            <Route index element={<Navigate to="/admin/dashboard" replace />} />
            <Route path="dashboard" element={<AdminDashboard />} />
            <Route path="clients" element={<AdminClients />} />
            <Route path="clients/new" element={<AdminClientForm />} />
            <Route path="clients/:id/edit" element={<AdminClientForm />} />
            <Route path="programs" element={<AdminPrograms />} />
            <Route path="programs/new" element={<AdminProgramForm />} />
            <Route path="programs/:id/edit" element={<AdminProgramForm />} />
            <Route path="journey" element={<AdminJourneyCards />} />
            <Route path="journey/new" element={<AdminJourneyCardForm />} />
            <Route path="journey/:id/edit" element={<AdminJourneyCardForm />} />
            <Route path="settings" element={<AdminSettings />} />
          </Route>

          {/* Catch-all redirect */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AdminAuthProvider>
  );
}

export default App;
