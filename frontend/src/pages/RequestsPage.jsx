import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import BloodGroupBadge from '../components/BloodGroupBadge.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import StatCard from '../components/StatCard.jsx';
import Toast from '../components/Toast.jsx';
import { useToast } from '../components/useToast.js';
import { useWebSocket } from '../context/useWebSocket.js';

export default function RequestsPage() {
  const [requests, setRequests] = useState([]);
  const [stats,    setStats]    = useState(null);
  const [loading,  setLoading]  = useState(true);
  const [filter,   setFilter]   = useState('all');
  const { toast, showToast, hideToast } = useToast();

  const fetchData = useCallback(async () => {
    try {
      const [rRes, sRes] = await Promise.all([
        axios.get('/api/blood-requests'),
        axios.get('/api/blood-requests/stats'),
      ]);
      setRequests(rRes.data);
      setStats(sRes.data);
    } catch (err) {
      showToast(err.response?.data?.error || 'Failed to load requests', 'error');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  useWebSocket(msg => {
    if (msg.type === 'BLOOD_REQUEST_SENT') fetchData();
  });

  const filtered = filter === 'all'
    ? requests
    : requests.filter(r => r.status === filter);

  const FILTER_OPTS = [
    { key: 'all',        label: 'All' },
    { key: 'Pending',    label: 'Pending' },
    { key: 'Processing', label: 'Processing' },
    { key: 'Notified',   label: 'Notified' },
    { key: 'Fulfilled',  label: 'Fulfilled' },
    { key: 'Rejected',   label: 'Rejected' },
  ];

  return (
    <div>
      {toast && <Toast message={toast.message} type={toast.type} onClose={hideToast} />}

      {/* Header */}
      <div style={{ marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ fontSize: '1.3rem', fontWeight: 800, color: '#1a4a6b' }}>Blood Requests</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.82rem', marginTop: '2px' }}>
            All requests sent to Blood Bank (Velachery, Chennai)
          </p>
        </div>
        <button
          onClick={fetchData}
          style={{
            padding: '8px 16px', background: 'white',
            border: '1px solid var(--border)', borderRadius: '8px',
            fontSize: '0.8rem', fontWeight: 600, color: '#1a4a6b', cursor: 'pointer',
          }}
        >
          ↺ Refresh
        </button>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '12px', marginBottom: '20px' }}>
        <StatCard icon="📋" value={stats?.total ?? '—'}     label="Total Requests"   color="#1a4a6b" loading={loading} />
        <StatCard icon="⏳" value={stats?.pending ?? '—'}   label="Pending"          color="#e65100" loading={loading} />
        <StatCard icon="⚙️" value={stats?.processing ?? '—'} label="Processing"      color="#1565c0" loading={loading} />
        <StatCard icon="✅" value={stats?.fulfilled ?? '—'} label="Fulfilled"        color="#2d6a4f" loading={loading} />
      </div>

      {/* Filter pills */}
      <div style={{ display: 'flex', gap: '6px', marginBottom: '16px', flexWrap: 'wrap' }}>
        {FILTER_OPTS.map(opt => (
          <button
            key={opt.key}
            onClick={() => setFilter(opt.key)}
            style={{
              padding: '6px 14px',
              borderRadius: '20px',
              border: '1.5px solid',
              fontSize: '0.78rem',
              fontWeight: 600,
              cursor: 'pointer',
              transition: 'all 0.15s',
              borderColor: filter === opt.key ? '#1a4a6b' : 'var(--border)',
              background: filter === opt.key ? '#1a4a6b' : 'white',
              color: filter === opt.key ? 'white' : 'var(--text-muted)',
            }}
          >
            {opt.label}
          </button>
        ))}
      </div>

      {/* Request list */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '60px', color: '#9aacba' }}>
          <div style={{ fontSize: '2rem', marginBottom: '10px' }}>⏳</div>
          Loading requests...
        </div>
      ) : filtered.length === 0 ? (
        <div style={{
          textAlign: 'center', padding: '60px', background: 'white',
          borderRadius: '14px', border: '1px solid var(--border)', color: '#9aacba',
        }}>
          <div style={{ fontSize: '2.5rem', marginBottom: '10px' }}>📭</div>
          No {filter !== 'all' ? filter.toLowerCase() + ' ' : ''}requests found.
        </div>
      ) : (
        <div style={{ display: 'grid', gap: '10px' }}>
          {filtered.map(req => (
            <RequestCard key={req._id} request={req} />
          ))}
        </div>
      )}
    </div>
  );
}

function RequestCard({ request: r }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div style={{
      background: 'white',
      borderRadius: '12px',
      border: `1px solid ${expanded ? '#b5cce8' : 'var(--border)'}`,
      boxShadow: expanded ? 'var(--shadow-md)' : 'var(--shadow-sm)',
      overflow: 'hidden',
      transition: 'all 0.2s',
    }}>
      {/* Main row */}
      <div
        onClick={() => setExpanded(v => !v)}
        style={{
          padding: '14px 18px',
          display: 'flex',
          alignItems: 'center',
          gap: '14px',
          cursor: 'pointer',
          flexWrap: 'wrap',
        }}
      >
        <span style={{ fontSize: '1.5rem', flexShrink: 0 }}>🩸</span>
        <div style={{ flex: 1, minWidth: '160px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px', flexWrap: 'wrap' }}>
            <span style={{ fontWeight: 700, fontSize: '0.92rem' }}>{r.patientName}</span>
            <BloodGroupBadge group={r.bloodGroup} />
            <StatusBadge status={r.status} />
          </div>
          <div style={{ fontSize: '0.73rem', color: 'var(--text-muted)', display: 'flex', gap: '14px', flexWrap: 'wrap' }}>
            <span>💉 {r.requiredUnits} units</span>
            <span>📍 {r.location}</span>
            <span>🕐 {new Date(r.createdAt).toLocaleString()}</span>
          </div>
        </div>
        <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem', flexShrink: 0 }}>
          {expanded ? '▲' : '▼'}
        </span>
      </div>

      {/* Expanded details */}
      {expanded && (
        <div style={{
          borderTop: '1px solid var(--border-light)',
          padding: '14px 18px',
          background: '#f7fafc',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
          gap: '10px',
        }}>
          {[
            { label: 'Request ID',    value: r._id?.toString().slice(-8) + '...' },
            { label: 'Blood Group',   value: r.bloodGroup },
            { label: 'Units Needed',  value: r.requiredUnits },
            { label: 'Hospital Lat',  value: r.hospitalLat },
            { label: 'Hospital Lon',  value: r.hospitalLon },
            { label: 'BB Request ID', value: r.bbRequestId || 'Pending connection' },
            { label: 'Status',        value: r.status },
            { label: 'Created',       value: new Date(r.createdAt).toLocaleString() },
          ].map(item => (
            <div key={item.label}>
              <div style={{ fontSize: '0.68rem', fontWeight: 700, color: '#5a6a7a', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '2px' }}>
                {item.label}
              </div>
              <div style={{ fontSize: '0.8rem', fontWeight: 600, color: '#1a202c' }}>
                {item.value}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
