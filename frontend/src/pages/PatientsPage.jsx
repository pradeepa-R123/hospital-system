import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import BloodGroupBadge from '../components/BloodGroupBadge.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import Toast from '../components/Toast.jsx';
import { useToast } from '../components/useToast.js';
import { useWebSocket } from '../context/useWebSocket.js';

const BLOOD_GROUPS = ['', 'O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'];

export default function PatientsPage() {
  const [patients, setPatients]   = useState([]);
  const [loading,  setLoading]    = useState(true);
  const [search,   setSearch]     = useState('');
  const [bgFilter, setBgFilter]   = useState('');
  const [sending,  setSending]    = useState({});
  const { toast, showToast, hideToast } = useToast();

  const fetchPatients = useCallback(async () => {
    try {
      const params = {};
      if (search)   params.search     = search;
      if (bgFilter) params.bloodGroup = bgFilter;
      const { data } = await axios.get('/api/patients', { params });
      setPatients(data);
    } catch (err) {
      showToast(err.response?.data?.error || 'Failed to load patients', 'error');
    } finally {
      setLoading(false);
    }
  }, [search, bgFilter]);

  useEffect(() => {
    const t = setTimeout(fetchPatients, 300);
    return () => clearTimeout(t);
  }, [fetchPatients]);

  useWebSocket(msg => {
    if (['NEW_PATIENT', 'UPDATE_PATIENT'].includes(msg.type)) fetchPatients();
  });

  const sendBloodRequest = async (patient) => {
    setSending(prev => ({ ...prev, [patient._id]: true }));
    try {
      await axios.post('/api/blood-requests', {
        patientId:     patient._id,
        patientName:   patient.name,
        bloodGroup:    patient.bloodGroup,
        requiredUnits: patient.requiredUnits,
        location:      patient.location,
      });
      showToast(`🩸 Blood request sent for ${patient.name} → Blood Bank`, 'success');
      fetchPatients();
    } catch (err) {
      showToast(err.response?.data?.error || 'Failed to send request', 'error');
    } finally {
      setSending(prev => ({ ...prev, [patient._id]: false }));
    }
  };

  const sent  = patients.filter(p =>  p.bloodRequestSent).length;
  const total = patients.length;

  return (
    <div>
      {toast && <Toast message={toast.message} type={toast.type} onClose={hideToast} />}

      {/* Page header */}
      <div style={{ marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h1 style={{ fontSize: '1.3rem', fontWeight: 800, color: '#1a4a6b' }}>Patient List</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.82rem', marginTop: '2px' }}>
            {total} patients &nbsp;·&nbsp; {sent} requests sent &nbsp;·&nbsp; {total - sent} pending
          </p>
        </div>
        <button
          onClick={fetchPatients}
          style={{
            padding: '8px 16px', background: 'white',
            border: '1px solid var(--border)', borderRadius: '8px',
            fontSize: '0.8rem', fontWeight: 600, color: '#1a4a6b', cursor: 'pointer',
          }}
        >
          ↺ Refresh
        </button>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: '10px', marginBottom: '16px', flexWrap: 'wrap' }}>
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="🔍 Search by name or disease..."
          style={{
            flex: 1, minWidth: '200px', padding: '10px 14px',
            border: '1.5px solid var(--border)', borderRadius: '9px',
            fontSize: '0.85rem', background: 'white', color: 'var(--text)',
          }}
        />
        <select
          value={bgFilter}
          onChange={e => setBgFilter(e.target.value)}
          style={{
            padding: '10px 14px', border: '1.5px solid var(--border)',
            borderRadius: '9px', fontSize: '0.85rem',
            background: 'white', color: 'var(--text)', cursor: 'pointer',
          }}
        >
          {BLOOD_GROUPS.map(bg => (
            <option key={bg} value={bg}>{bg || 'All Blood Groups'}</option>
          ))}
        </select>
      </div>

      {/* Patient list */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '60px', color: '#9aacba' }}>
          <div style={{ fontSize: '2rem', marginBottom: '10px' }}>⏳</div>
          Loading patients...
        </div>
      ) : patients.length === 0 ? (
        <div style={{
          textAlign: 'center', padding: '60px', background: 'white',
          borderRadius: '14px', border: '1px solid var(--border)', color: '#9aacba',
        }}>
          <div style={{ fontSize: '2.5rem', marginBottom: '10px' }}>🔍</div>
          No patients found.
        </div>
      ) : (
        <div style={{ display: 'grid', gap: '10px' }}>
          {patients.map(patient => (
            <PatientRow
              key={patient._id}
              patient={patient}
              sending={sending[patient._id]}
              onRequest={() => sendBloodRequest(patient)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function PatientRow({ patient, sending, onRequest }) {
  const [hovered, setHovered] = useState(false);

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        background: 'white',
        borderRadius: '12px',
        padding: '14px 18px',
        border: `1px solid ${hovered ? '#b5cce8' : 'var(--border)'}`,
        display: 'flex',
        alignItems: 'center',
        gap: '14px',
        boxShadow: hovered ? 'var(--shadow-md)' : 'var(--shadow-sm)',
        transition: 'all 0.2s',
        flexWrap: 'wrap',
      }}
    >
      {/* Avatar */}
      <div style={{
        width: '42px', height: '42px', borderRadius: '50%',
        background: 'linear-gradient(135deg, #e3f2fd, #bbdefb)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: '1.2rem', flexShrink: 0,
      }}>🧑‍🦽</div>

      {/* Info */}
      <div style={{ flex: 1, minWidth: '160px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px', flexWrap: 'wrap' }}>
          <span style={{ fontWeight: 700, fontSize: '0.92rem' }}>{patient.name}</span>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Age {patient.age}</span>
          <BloodGroupBadge group={patient.bloodGroup} />
          <StatusBadge status={patient.status} />
        </div>
        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', gap: '14px', flexWrap: 'wrap' }}>
          <span>🦠 {patient.disease}</span>
          <span>💉 {patient.requiredUnits} units needed</span>
          <span>📍 {patient.location}</span>
        </div>
      </div>

    


      {/* Request Blood button */}
      <button
        onClick={onRequest}
        disabled={patient.bloodRequestSent || sending}
        style={{
          padding: '8px 16px',
          borderRadius: '8px',
          border: 'none',
          background: patient.bloodRequestSent || sending
            ? '#f0f4f8'
            : 'linear-gradient(135deg, #c62828, #e63946)',
          color: patient.bloodRequestSent || sending ? '#9aacba' : 'white',
          fontWeight: 700,
          fontSize: '0.78rem',
          cursor: patient.bloodRequestSent || sending ? 'not-allowed' : 'pointer',
          opacity: sending ? 0.7 : 1,
          transition: 'all 0.2s',
          whiteSpace: 'nowrap',
          flexShrink: 0,
          boxShadow: patient.bloodRequestSent || sending ? 'none' : '0 2px 8px rgba(198,40,40,0.25)',
        }}
      >
        {sending
          ? '⏳ Sending...'
          : patient.bloodRequestSent
          ? '✅ Sent'
          : '🩸 Request Blood'}
      </button>
    </div>
  );
}
