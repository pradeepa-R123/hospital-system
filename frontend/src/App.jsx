import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext.jsx';
import LoginPage    from './pages/LoginPage.jsx';
import LandingPage  from './pages/LandingPage.jsx';
import HomePage     from './pages/HomePage.jsx';
import PatientsPage from './pages/PatientsPage.jsx';
import RequestsPage from './pages/RequestsPage.jsx';
import Layout       from './components/Layout.jsx';

// Logged-in users only — others go to /login
function PrivateRoute({ children }) {
  const { isLoggedIn } = useAuth();
  return isLoggedIn ? children : <Navigate to="/login" replace />;
}

// Logged-out users only — logged-in users go back to /dashboard
function PublicRoute({ children }) {
  const { isLoggedIn } = useAuth();
  return isLoggedIn ? <Navigate to="/dashboard" replace /> : children;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>

          {/* ── Landing Page: always public ── */}
          <Route path="/" element={<LandingPage />} />

          {/* ── Login: only for logged-out users ── */}
          <Route
            path="/login"
            element={
              <PublicRoute>
                <LoginPage />
              </PublicRoute>
            }
          />

          {/* ── Dashboard: private, nested routes ── */}
          <Route
            path="/dashboard"
            element={
              <PrivateRoute>
                <Layout />
              </PrivateRoute>
            }
          >
            <Route index            element={<HomePage />} />
            <Route path="patients"  element={<PatientsPage />} />
            <Route path="requests"  element={<RequestsPage />} />
            <Route path="*"         element={<Navigate to="/dashboard" replace />} />
          </Route>

          {/* ── Fallback ── */}
          <Route path="*" element={<Navigate to="/" replace />} />

        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}