import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext.jsx';
import StatCard from '../components/StatCard.jsx';
import { useWebSocket } from '../context/useWebSocket.js';

export default function HomePage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [patientStats, setPatientStats] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchAll = async () => {
    try {
      const [ps] = await Promise.all([
        axios.get('/api/patients/stats'),
      ]);
      setPatientStats(ps.data);
    } catch (err) {
      console.error('Home fetch error:', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchAll(); }, []);

  useWebSocket(msg => {
    if (['NEW_PATIENT','UPDATE_PATIENT','BLOOD_REQUEST_SENT'].includes(msg.type)) {
      fetchAll();
    }
  });

  return (
    <div>
      {/* ── Stats ── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '14px', marginBottom: '24px' }}>
        <StatCard icon="🧑‍🦽" value={patientStats?.total    ?? '—'} label="Total Patients"      color="#1a4a6b" loading={loading} />
        <StatCard icon="⏳"    value={patientStats?.pending  ?? '—'} label="Blood Req. Pending"  color="#e65100" loading={loading} />
        <StatCard icon="✅"    value={patientStats?.sent     ?? '—'} label="Requests Sent"       color="#2d6a4f" loading={loading} />
        <StatCard icon="🚨"    value={patientStats?.critical ?? '—'} label="Critical Patients"   color="#c62828" loading={loading} />
      </div>

      {/* ── Quick Actions ── */}
      <h2 style={{ fontSize: '0.95rem', fontWeight: 700, color: '#1a4a6b', marginBottom: '12px' }}>
        ⚡ Quick Actions
      </h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px' }}>
        {[
          { icon: '🧑‍🦽', title: 'View All Patients', desc: 'Browse and manage 25 patients',    path: '/patients', color: '#e3f2fd', border: '#bbdefb', text: '#1565c0' },
          { icon: '🩸', title: 'Request Blood',      desc: 'Send urgent request to blood bank', path: '/patients', color: '#fff5f5', border: '#fecdd3', text: '#c62828' },
          { icon: '📋', title: 'Blood Requests',     desc: 'Track all requests sent',           path: '/requests', color: '#e8f5e9', border: '#a7d7c5', text: '#2d6a4f' },
        ].map(card => (
          <div
            key={card.path + card.title}
            onClick={() => navigate(card.path)}
            style={{
              background: card.color,
              border: `1px solid ${card.border}`,
              borderRadius: '12px',
              padding: '16px',
              cursor: 'pointer',
              transition: 'transform 0.15s, box-shadow 0.15s',
            }}
            onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 6px 16px rgba(0,0,0,0.10)'; }}
            onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = 'none'; }}
          >
            <div style={{ fontSize: '1.5rem', marginBottom: '6px' }}>{card.icon}</div>
            <div style={{ fontWeight: 700, color: card.text, fontSize: '0.88rem' }}>{card.title}</div>
            <div style={{ fontSize: '0.72rem', color: '#5a6a7a', marginTop: '3px' }}>{card.desc}</div>
          </div>
        ))}
      </div>
    </div>
  );
}