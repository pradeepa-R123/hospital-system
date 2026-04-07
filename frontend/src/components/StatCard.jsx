import React from 'react';

export default function StatCard({ icon, value, label, color = '#1a4a6b', loading = false }) {
  return (
    <div style={{
      background: 'white',
      borderRadius: '14px',
      padding: '18px 20px',
      border: '1px solid var(--border)',
      boxShadow: 'var(--shadow-sm)',
      display: 'flex',
      alignItems: 'center',
      gap: '14px',
    }}>
      <span style={{ fontSize: '1.8rem', flexShrink: 0 }}>{icon}</span>
      <div>
        <div style={{ fontSize: '1.9rem', fontWeight: 800, color, lineHeight: 1 }}>
          {loading ? '—' : value}
        </div>
        <div style={{ fontSize: '0.72rem', fontWeight: 600, color: 'var(--text-muted)', marginTop: '3px' }}>
          {label}
        </div>
      </div>
    </div>
  );
}
