import React from 'react';

const COLORS = {
  'O+':  { bg: '#e8f5e9', color: '#2d6a4f' },
  'O-':  { bg: '#ffebee', color: '#c62828' },
  'A+':  { bg: '#e3f2fd', color: '#1565c0' },
  'A-':  { bg: '#f3e5f5', color: '#6a1b9a' },
  'B+':  { bg: '#fff3e0', color: '#e65100' },
  'B-':  { bg: '#fce4ec', color: '#880e4f' },
  'AB+': { bg: '#e0f7fa', color: '#00695c' },
  'AB-': { bg: '#f9fbe7', color: '#558b2f' },
};

export default function BloodGroupBadge({ group }) {
  const style = COLORS[group] || { bg: '#f0f4f8', color: '#1a4a6b' };
  return (
    <span style={{
      display: 'inline-block',
      padding: '2px 8px',
      borderRadius: '20px',
      fontSize: '0.7rem',
      fontWeight: 800,
      background: style.bg,
      color: style.color,
      letterSpacing: '0.02em',
    }}>
      {group}
    </span>
  );
}
