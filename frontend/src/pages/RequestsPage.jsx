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
  const [selected, setSelected] = useState(null);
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
    <div style={{ position: 'relative' }}>
      {toast && <Toast message={toast.message} type={toast.type} onClose={hideToast} />}

      {/* Header */}
      <div style={{ marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ fontSize: '1.3rem', fontWeight: 800, color: '#1a4a6b' }}>Blood Requests</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.82rem', marginTop: '2px' }}>
            All requests sent to Blood Bank (Velachery, Chennai)
          </p>
        </div>
       
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '12px', marginBottom: '20px' }}>
        <StatCard icon="📋" value={stats?.total      ?? '—'} label="Total Requests" color="#1a4a6b" loading={loading} />
        <StatCard icon="⏳" value={stats?.pending    ?? '—'} label="Pending"        color="#e65100" loading={loading} />
        <StatCard icon="❌" value={stats?.rejected   ?? '—'} label="Rejected"       color="#c62828" loading={loading} />
        <StatCard icon="⚙️" value={stats?.processing ?? '—'} label="Processing"     color="#1565c0" loading={loading} />
        <StatCard icon="✅" value={stats?.fulfilled  ?? '—'} label="Fulfilled"      color="#2d6a4f" loading={loading} />
      </div>

      {/* Filter pills */}
      <div style={{ display: 'flex', gap: '6px', marginBottom: '16px', flexWrap: 'wrap' }}>
        {FILTER_OPTS.map(opt => (
          <button
            key={opt.key}
            onClick={() => setFilter(opt.key)}
            style={{
              padding: '6px 14px', borderRadius: '20px', border: '1.5px solid',
              fontSize: '0.78rem', fontWeight: 600, cursor: 'pointer', transition: 'all 0.15s',
              borderColor: filter === opt.key ? '#1a4a6b' : 'var(--border)',
              background:  filter === opt.key ? '#1a4a6b' : 'white',
              color:       filter === opt.key ? 'white'   : 'var(--text-muted)',
            }}
          >
            {opt.label}
          </button>
        ))}
      </div>

      {/* Table */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '60px', color: '#9aacba' }}>
          <div style={{ fontSize: '2rem', marginBottom: '10px' }}>⏳</div>
          Loading requests...
        </div>
      ) : filtered.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px', background: 'white', borderRadius: '14px', border: '1px solid var(--border)', color: '#9aacba' }}>
          <div style={{ fontSize: '2.5rem', marginBottom: '10px' }}>📭</div>
          No {filter !== 'all' ? filter.toLowerCase() + ' ' : ''}requests found.
        </div>
      ) : (
        <div style={{ background: 'white', borderRadius: '14px', border: '1px solid var(--border)', overflow: 'hidden', boxShadow: 'var(--shadow-sm)' }}>
          {/* Table Head */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: '1.8fr 0.8fr 0.8fr 0.9fr 1.1fr 1.2fr 0.6fr',
            padding: '10px 18px',
            background: '#f0f5fb',
            borderBottom: '1.5px solid var(--border)',
            fontSize: '0.7rem',
            fontWeight: 700,
            color: '#5a6a7a',
            textTransform: 'uppercase',
            letterSpacing: '0.06em',
            gap: '8px',
          }}>
            <div>Patient</div>
            <div>Blood</div>
            <div>Units</div>
            <div>Status</div>
            <div>Location</div>
            <div>Date & Time</div>
            <div style={{ textAlign: 'center' }}>Details</div>
          </div>

          {/* Rows */}
          {filtered.map((req, idx) => (
            <RequestRow
              key={req._id}
              request={req}
              idx={idx}
              onView={() => setSelected(req)}
            />
          ))}
        </div>
      )}

      {/* Detail Drawer */}
      {selected && (
        <RequestDrawer request={selected} onClose={() => setSelected(null)} />
      )}
    </div>
  );
}

function RequestRow({ request: r, idx, onView }) {
  const [hovered, setHovered] = useState(false);

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        display: 'grid',
        gridTemplateColumns: '1.8fr 0.8fr 0.8fr 0.9fr 1.1fr 1.2fr 0.6fr',
        padding: '12px 18px',
        gap: '8px',
        alignItems: 'center',
        borderBottom: '1px solid #f0f4f8',
        background: hovered ? '#f7fbff' : 'white',
        transition: 'background 0.15s',
      }}
    >
      {/* Patient */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        <div style={{
          width: '32px', height: '32px', borderRadius: '50%', flexShrink: 0,
          background: 'linear-gradient(135deg, #fff0f0, #fecdd3)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1rem',
        }}>🩸</div>
        <div style={{ fontWeight: 700, fontSize: '0.88rem', color: '#1a2e44' }}>{r.patientName}</div>
      </div>

      {/* Blood Group */}
      <div><BloodGroupBadge group={r.bloodGroup} /></div>

      {/* Units */}
      <div style={{ fontSize: '0.82rem', color: '#5a6a7a' }}>💉 {r.requiredUnits}</div>

      {/* Status */}
      <div><StatusBadge status={r.status} /></div>

      {/* Location */}
      <div style={{ fontSize: '0.8rem', color: '#5a6a7a', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
        📍 {r.location}
      </div>

      {/* Date */}
      <div style={{ fontSize: '0.78rem', color: '#9aacba' }}>
        🕐 {new Date(r.createdAt).toLocaleString()}
      </div>

      {/* View */}
      <div style={{ textAlign: 'center' }}>
        <button
          onClick={onView}
          style={{
            padding: '5px 10px', borderRadius: '7px',
            border: '1.5px solid #b5cce8', background: 'white',
            color: '#1a4a6b', fontSize: '0.72rem', fontWeight: 700, cursor: 'pointer',
          }}
        >
          👁 View
        </button>
      </div>
    </div>
  );
}

// ── Request Detail Drawer ──────────────────────────────────────────────────────
function RequestDrawer({ request: r, onClose }) {
  return (
    <>
      <div onClick={onClose} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.35)', zIndex: 200 }} />
      <div style={{
        position: 'fixed', top: 0, right: 0, height: '100vh',
        width: '360px', background: 'white', zIndex: 201,
        boxShadow: '-8px 0 32px rgba(0,0,0,0.15)',
        display: 'flex', flexDirection: 'column', overflowY: 'auto',
      }}>
        {/* Header */}
        <div style={{ padding: '20px 24px', borderBottom: '1px solid #e8f0f8', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#f0f5fb' }}>
          <div>
            <div style={{ fontWeight: 800, fontSize: '1rem', color: '#1a4a6b' }}>Request Details</div>
            <div style={{ fontSize: '0.75rem', color: '#9aacba', marginTop: '2px' }}>Full request information</div>
          </div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', fontSize: '1.3rem', cursor: 'pointer', color: '#5a6a7a' }}>✕</button>
        </div>

        {/* Icon + Name */}
        <div style={{ padding: '24px', textAlign: 'center', borderBottom: '1px solid #f0f4f8' }}>
          <div style={{
            width: '64px', height: '64px', borderRadius: '50%', margin: '0 auto 12px',
            background: 'linear-gradient(135deg, #fff0f0, #fecdd3)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.8rem',
          }}>🩸</div>
          <div style={{ fontWeight: 800, fontSize: '1.1rem', color: '#1a2e44', marginBottom: '6px' }}>{r.patientName}</div>
          <div style={{ display: 'flex', gap: '8px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <BloodGroupBadge group={r.bloodGroup} />
            <StatusBadge status={r.status} />
          </div>
        </div>

        {/* Details */}
        <div style={{ padding: '20px 24px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {[
            { label: 'Request ID',    value: r._id?.toString().slice(-10),           icon: '🆔' },
            { label: 'Blood Group',   value: r.bloodGroup,                            icon: '🩸' },
            { label: 'Units Needed',  value: `${r.requiredUnits} units`,              icon: '💉' },
            { label: 'Location',      value: r.location,                              icon: '📍' },
            { label: 'Status',        value: r.status,                                icon: '📋' },
            { label: 'BB Request ID', value: r.bbRequestId || 'Pending connection',   icon: '🏥' },
            { label: 'Created At',    value: new Date(r.createdAt).toLocaleString(),  icon: '🕐' },
          ].map(item => (
            <div key={item.label} style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', padding: '11px 13px', background: '#f7fafc', borderRadius: '10px', border: '1px solid #e8f0f8' }}>
              <span style={{ fontSize: '1rem', flexShrink: 0 }}>{item.icon}</span>
              <div>
                <div style={{ fontSize: '0.67rem', fontWeight: 700, color: '#9aacba', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '2px' }}>{item.label}</div>
                <div style={{ fontSize: '0.85rem', fontWeight: 600, color: '#1a2e44', wordBreak: 'break-all' }}>{item.value}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}