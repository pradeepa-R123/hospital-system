import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext.jsx';

export default function LoginPage() {
  const [form,    setForm]    = useState({ email: 'nurse@lifecare.com', password: 'Staff@123' });
  const [error,   setError]   = useState('');
  const [loading, setLoading] = useState(false);
  const { login }  = useAuth();
  const navigate   = useNavigate();

  const handleChange = e =>
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async e => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const { data } = await axios.post('/api/auth/login', form);
      login(data.user, data.token);
      navigate('/dashboard', { replace: true }); // ✅ Fixed: go to dashboard after login
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
  background: 'linear-gradient(135deg, #a4b8d1 0%, #e1e9f3 50%, #c7d1df 100%)',
      position: 'relative',
      overflow: 'hidden',
    }}>
      {/* Background pattern */}
      <div style={{
        position: 'absolute', inset: 0, opacity: 0.05,
        backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)',
        backgroundSize: '40px 40px',
      }} />

      {/* ✅ Back to Landing Page button */}
      <button
        onClick={() => navigate('/')}
        style={{
          position: 'absolute',
          top: '20px',
          left: '20px',
          background: 'lightgray',
          color: '#3b3a3a',
          border: '1px solid rgba(255,255,255,0.25)',
          borderRadius: '9px',
          padding: '8px 16px',
          fontSize: '0.83rem',
          fontWeight: 600,
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          zIndex: 10,
          transition: 'background 0.18s',
        }}
        onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.22)'}
        onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.12)'}
      >
        ← Back to Home
      </button>

      <div style={{
        background: 'white',
        borderRadius: '24px',
        padding: '48px 42px',
        width: '100%',
        maxWidth: '420px',
        boxShadow: '0 24px 80px rgba(0,0,0,0.3)',
        position: 'relative',
        zIndex: 1,
      }}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <div style={{
            width: '64px', height: '64px', borderRadius: '16px',
            background: 'linear-gradient(135deg, #1a4a6b, #2563a0)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '28px', margin: '0 auto 14px',
            boxShadow: '0 8px 24px rgba(26,74,107,0.3)',
          }}>🏥</div>
          <h1 style={{ fontSize: '1.6rem', fontWeight: 800, color: '#1a4a6b' }}>LifeCare Hospital</h1>
          <p style={{ color: '#5a6a7a', fontSize: '0.85rem', marginTop: '4px' }}>
            Nurse Staff Portal
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          {/* Email */}
          <div style={{ marginBottom: '16px' }}>
            <label style={labelStyle}>Email Address</label>
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              required
              style={inputStyle}
              placeholder="nurse@lifecare.com"
              onFocus={e => (e.target.style.borderColor = '#1a4a6b')}
              onBlur={e  => (e.target.style.borderColor = '#d1dce8')}
            />
          </div>

          {/* Password */}
          <div style={{ marginBottom: '24px' }}>
            <label style={labelStyle}>Password</label>
            <input
              type="password"
              name="password"
              value={form.password}
              onChange={handleChange}
              required
              style={inputStyle}
              placeholder="••••••••"
              onFocus={e => (e.target.style.borderColor = '#1a4a6b')}
              onBlur={e  => (e.target.style.borderColor = '#d1dce8')}
            />
          </div>

          {/* Error */}
          {error && (
            <div style={{
              background: '#fff5f5', border: '1px solid #fed7d7',
              borderRadius: '9px', padding: '10px 14px', marginBottom: '16px',
              color: '#c62828', fontSize: '0.83rem', display: 'flex', gap: '8px',
            }}>
              <span>⚠️</span><span>{error}</span>
            </div>
          )}

          {/* Submit */}
          <button type="submit" disabled={loading} style={{
            width: '100%', padding: '14px',
            background: loading
              ? '#9aacba'
              : 'linear-gradient(135deg, #1a4a6b, #2563a0)',
            color: 'white', border: 'none',
            borderRadius: '10px', fontSize: '0.95rem', fontWeight: 700,
            cursor: loading ? 'not-allowed' : 'pointer',
            transition: 'opacity 0.2s',
            boxShadow: '0 4px 12px rgba(26,74,107,0.25)',
          }}>
            {loading ? '⏳ Signing in...' : '🔐 Sign In to Portal'}
          </button>
        </form>

        
      </div>
    </div>
  );
}

const labelStyle = {
  display: 'block',
  fontSize: '0.73rem',
  fontWeight: 700,
  color: '#5a6a7a',
  textTransform: 'uppercase',
  letterSpacing: '0.07em',
  marginBottom: '6px',
};

const inputStyle = {
  width: '100%',
  padding: '12px 14px',
  border: '1.5px solid #d1dce8',
  borderRadius: '10px',
  fontSize: '0.9rem',
  color: '#1a202c',
  background: 'white',
  transition: 'border-color 0.2s',
  boxSizing: 'border-box',
};