import React from 'react';

const STATUS_STYLES = {
  Pending:    { bg: '#fff3cd', color: '#856404' },
  Processing: { bg: '#e3f2fd', color: '#1565c0' },
  Notified:   { bg: '#e8f5e9', color: '#2d6a4f' },
  Fulfilled:  { bg: '#e8f5e9', color: '#2d6a4f' },
  Rejected:   { bg: '#ffebee', color: '#c62828' },
  Active:     { bg: '#e8f5e9', color: '#2d6a4f' },
  Critical:   { bg: '#ffebee', color: '#c62828' },
  Discharged: { bg: '#f0f4f8', color: '#5a6a7a' },
  Sent:       { bg: '#e8f5e9', color: '#2d6a4f' },
};

export default function StatusBadge({ status }) {
  const s = STATUS_STYLES[status] || { bg: '#f0f4f8', color: '#5a6a7a' };
  return (
    <span style={{
      padding: '3px 10px',
      borderRadius: '20px',
      fontSize: '0.7rem',
      fontWeight: 700,
      background: s.bg,
      color: s.color,
      whiteSpace: 'nowrap',
    }}>
      {status}
    </span>
  );
}
