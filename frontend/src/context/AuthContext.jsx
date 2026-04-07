import React, { createContext, useContext, useState, useCallback } from 'react';
import axios from 'axios';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user,  setUser]  = useState(() => {
    try { return JSON.parse(localStorage.getItem('h_user')); } catch { return null; }
  });
  const [token, setToken] = useState(() => localStorage.getItem('h_token') || null);

  const login = useCallback((userData, tok) => {
    setUser(userData);
    setToken(tok);
    localStorage.setItem('h_user',  JSON.stringify(userData));
    localStorage.setItem('h_token', tok);
    axios.defaults.headers.common['Authorization'] = `Bearer ${tok}`;
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('h_user');
    localStorage.removeItem('h_token');
    delete axios.defaults.headers.common['Authorization'];
  }, []);

  // Restore axios header on reload
  if (token) axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;

  return (
    <AuthContext.Provider value={{ user, token, login, logout, isLoggedIn: !!token }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
