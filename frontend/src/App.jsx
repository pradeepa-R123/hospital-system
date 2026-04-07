import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext.jsx';
import LoginPage    from './pages/LoginPage.jsx';
import HomePage     from './pages/HomePage.jsx';
import PatientsPage from './pages/PatientsPage.jsx';
import RequestsPage from './pages/RequestsPage.jsx';
import Layout       from './components/Layout.jsx';

function PrivateRoute({ children }) {
  const { isLoggedIn } = useAuth();
  return isLoggedIn ? children : <Navigate to="/login" replace />;
}

function PublicRoute({ children }) {
  const { isLoggedIn } = useAuth();
  return isLoggedIn ? <Navigate to="/" replace /> : children;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<PublicRoute><LoginPage /></PublicRoute>} />
          <Route
            path="/"
            element={<PrivateRoute><Layout /></PrivateRoute>}
          >
            {/* ✅ FIX: index route renders HomePage at "/" */}
            <Route index         element={<HomePage />} />
            <Route path="patients" element={<PatientsPage />} />
            <Route path="requests" element={<RequestsPage />} />
            <Route path="*"        element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}