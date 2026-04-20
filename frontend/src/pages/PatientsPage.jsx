import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import BloodGroupBadge from '../components/BloodGroupBadge.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import Toast from '../components/Toast.jsx';
import { useToast } from '../components/useToast.js';
import { useWebSocket } from '../context/useWebSocket.js';

const BLOOD_GROUPS = ['', 'O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'];

export default function PatientsPage() {
  const [patients,   setPatients]   = useState([]);
  const [loading,    setLoading]    = useState(true);
  const [search,     setSearch]     = useState('');
  const [bgFilter,   setBgFilter]   = useState('');
  const [sending,    setSending]    = useState({});
  const [cancelling, setCancelling] = useState({});
  const [selected,   setSelected]   = useState(null);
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
      showToast(`🩸 Blood request sent for ${patient.name}`, 'success');
      fetchPatients();
    } catch (err) {
      showToast(err.response?.data?.error || 'Failed to send request', 'error');
    } finally {
      setSending(prev => ({ ...prev, [patient._id]: false }));
    }
  };

  const cancelBloodRequest = async (patient) => {
    if (!window.confirm(`Cancel blood request for ${patient.name}?`)) return;
    setCancelling(prev => ({ ...prev, [patient._id]: true }));
    try {
      const { data: requests } = await axios.get('/api/blood-requests');
      const activeReq = requests.find(
        r => r.patientId === patient._id &&
          !['Fulfilled', 'Rejected'].includes(r.status)
      );
      if (!activeReq) {
        showToast('No active request found', 'error');
        return;
      }
      await axios.post(`/api/blood-requests/${activeReq._id}/cancel`);
      showToast(`❌ Request cancelled for ${patient.name}`, 'info');
      fetchPatients();
    } catch (err) {
      showToast(err.response?.data?.error || 'Failed to cancel', 'error');
    } finally {
      setCancelling(prev => ({ ...prev, [patient._id]: false }));
    }
  };

  const sent  = patients.filter(p => p.bloodRequestSent).length;
  const total = patients.length;

  return (
    <div style={{ position: 'relative' }}>
      {toast && <Toast message={toast.message} type={toast.type} onClose={hideToast} />}

      {/* Header */}
      <div style={{ marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h1 style={{ fontSize: '1.3rem', fontWeight: 800, color: '#1a4a6b' }}>Patient List</h1>
         
          
        </div>
       
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: '10px', marginBottom: '16px', flexWrap: 'wrap' }}>
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="🔍 Search by name or disease..."
          style={{ flex: 1, minWidth: '200px', padding: '10px 14px', border: '1.5px solid var(--border)', borderRadius: '9px', fontSize: '0.85rem', background: 'white', color: 'var(--text)', outline: 'none' }}
        />
        <select
          value={bgFilter}
          onChange={e => setBgFilter(e.target.value)}
          style={{ padding: '10px 14px', border: '1.5px solid var(--border)', borderRadius: '9px', fontSize: '0.85rem', background: 'white', color: 'var(--text)', cursor: 'pointer', outline: 'none' }}
        >
          {BLOOD_GROUPS.map(bg => (
            <option key={bg} value={bg}>{bg || 'All Blood Groups'}</option>
          ))}
        </select>
      </div>

      {/* Table */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '60px', color: '#9aacba' }}>
          <div style={{ fontSize: '2rem', marginBottom: '10px' }}>⏳</div>
          Loading patients...
        </div>
      ) : patients.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px', background: 'white', borderRadius: '14px', border: '1px solid var(--border)', color: '#9aacba' }}>
          <div style={{ fontSize: '2.5rem', marginBottom: '10px' }}>🔍</div>
          No patients found.
        </div>
      ) : (
        <div style={{ background: 'white', borderRadius: '14px', border: '1px solid var(--border)', overflow: 'hidden', boxShadow: 'var(--shadow-sm)' }}>
          {/* Table Head */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: '2fr 0.6fr 0.8fr 1.2fr 1fr 0.9fr 1.4fr',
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
            <div>Age</div>
            <div>Blood</div>
            <div>Disease</div>
            <div>Units</div>
            <div>Status</div>
            <div style={{ textAlign: 'right' }}>Actions</div>
          </div>

          {/* Table Rows */}
          {patients.map((patient, idx) => (
            <PatientRow
              key={patient._id}
              patient={patient}
              idx={idx}
              sending={sending[patient._id]}
              cancelling={cancelling[patient._id]}
              onRequest={() => sendBloodRequest(patient)}
              onCancel={() => cancelBloodRequest(patient)}
              onView={() => setSelected(patient)}
            />
          ))}
        </div>
      )}

      {/* Detail Drawer */}
      {selected && (
        <PatientDrawer patient={selected} onClose={() => setSelected(null)} />
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// State matrix (based on your actual backend):
//
//  bloodRequestSent | bloodRequestStatus | isActive | canRequest
//  ─────────────────────────────────────────────────────────────
//  false            | null               | false    | true   ← never requested
//  true             | 'Pending'          | true     | false  ← in-flight
//  true             | 'Processing'       | true     | false  ← in-flight
//  true             | 'Fulfilled'        | false    | true   ← done, re-request allowed
//  false            | 'Rejected'         | false    | true   ← cancelled, re-request allowed
// ─────────────────────────────────────────────────────────────────────────────
function PatientRow({ patient, idx, sending, cancelling, onRequest, onCancel, onView }) {
  const [hovered, setHovered] = useState(false);

  const isActive =
    patient.bloodRequestSent === true &&
    patient.bloodRequestStatus !== 'Fulfilled' &&
    patient.bloodRequestStatus !== 'Rejected';

  const canRequest = !isActive;

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        display: 'grid',
        gridTemplateColumns: '2fr 0.6fr 0.8fr 1.2fr 1fr 0.9fr 1.4fr',
        padding: '12px 18px',
        gap: '8px',
        alignItems: 'center',
        borderBottom: idx !== undefined ? '1px solid #f0f4f8' : 'none',
        background: hovered ? '#f7fbff' : 'white',
        transition: 'background 0.15s',
        cursor: 'default',
      }}
    >
      {/* Patient Name */}
      <div
        onClick={onView}
        style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }}
        title="View details"
      >
        <div style={{
          width: '34px', height: '34px', borderRadius: '50%', flexShrink: 0,
          background: 'linear-gradient(135deg, #e3f2fd, #bbdefb)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1rem',
        }}>🧑‍🦽</div>
        <div>
          <div style={{ fontWeight: 700, fontSize: '0.88rem', color: '#1a2e44' }}>{patient.name}</div>
          <div style={{ fontSize: '0.7rem', color: '#9aacba' }}>📍 {patient.location}</div>
        </div>
      </div>

      {/* Age */}
      <div style={{ fontSize: '0.83rem', color: '#5a6a7a' }}>{patient.age}</div>

      {/* Blood Group */}
      <div><BloodGroupBadge group={patient.bloodGroup} /></div>

      {/* Disease */}
      <div style={{ fontSize: '0.8rem', color: '#5a6a7a', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
        🦠 {patient.disease}
      </div>

      {/* Units */}
      <div style={{ fontSize: '0.83rem', color: '#5a6a7a' }}>💉 {patient.requiredUnits} units</div>

      {/* Status */}
      <div><StatusBadge status={patient.status} /></div>

      {/* Actions */}
      <div style={{ display: 'flex', gap: '6px', justifyContent: 'flex-end', alignItems: 'center' }}>

        {/* View — always visible */}
        <button
          onClick={onView}
          style={{
            padding: '6px 10px', borderRadius: '7px',
            border: '1.5px solid #b5cce8', background: 'white',
            color: '#1a4a6b', fontSize: '0.72rem', fontWeight: 700, cursor: 'pointer',
          }}
        >
          👁 View
        </button>

        {/* Cancel — only shown while request is active (Pending or Processing) */}
        {isActive && (
          <button
            onClick={onCancel}
            disabled={!!cancelling}
            style={{
              padding: '6px 10px', borderRadius: '7px',
              border: '1.5px solid #e53e3e',
              background: 'white',
              color: '#e53e3e',
              fontSize: '0.72rem', fontWeight: 700,
              cursor: cancelling ? 'not-allowed' : 'pointer',
              opacity: cancelling ? 0.6 : 1,
              whiteSpace: 'nowrap',
            }}
          >
            {cancelling ? '⏳ Cancelling...' : '✕ Cancel'}
          </button>
        )}

        {/* Request Blood button — always visible, state changes based on isActive */}
        <button
          onClick={canRequest && !sending ? onRequest : undefined}
          disabled={!canRequest || !!sending}
          style={{
            padding: '6px 12px', borderRadius: '7px', border: 'none',
            background: (!canRequest || sending) ? '#f0f4f8' : 'linear-gradient(135deg, #c62828, #e63946)',
            color: (!canRequest || sending) ? '#9aacba' : 'white',
            fontSize: '0.72rem', fontWeight: 700,
            cursor: (!canRequest || sending) ? 'not-allowed' : 'pointer',
            whiteSpace: 'nowrap',
            boxShadow: (!canRequest || sending) ? 'none' : '0 2px 8px rgba(198,40,40,0.25)',
          }}
        >
          {sending ? '⏳' : isActive ? '✅ Sent' : '🩸 Request'}
        </button>
      </div>
    </div>
  );
}


// ── Patient Detail Drawer ──────────────────────────────────────────────────────
function PatientDrawer({ patient, onClose }) {
  const requestStatusLabel = () => {
    if (patient.bloodRequestSent) return patient.bloodRequestStatus || 'Pending';
    if (patient.bloodRequestStatus === 'Rejected') return 'Cancelled';
    if (patient.bloodRequestStatus === 'Fulfilled') return 'Fulfilled';
    return 'Not Requested';
  };

  return (
    <>
      {/* Overlay */}
      <div
        onClick={onClose}
        style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.35)', zIndex: 200 }}
      />
      {/* Drawer */}
      <div style={{
        position: 'fixed', top: 0, right: 0, height: '100vh',
        width: '360px', background: 'white', zIndex: 201,
        boxShadow: '-8px 0 32px rgba(0,0,0,0.15)',
        display: 'flex', flexDirection: 'column', overflowY: 'auto',
      }}>
        {/* Drawer Header */}
        <div style={{ padding: '20px 24px', borderBottom: '1px solid #e8f0f8', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#f0f5fb' }}>
          <div>
            <div style={{ fontWeight: 800, fontSize: '1rem', color: '#1a4a6b' }}>Patient Details</div>
            <div style={{ fontSize: '0.75rem', color: '#9aacba', marginTop: '2px' }}>Full information</div>
          </div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', fontSize: '1.3rem', cursor: 'pointer', color: '#5a6a7a' }}>✕</button>
        </div>

        {/* Avatar + Name */}
        <div style={{ padding: '24px', textAlign: 'center', borderBottom: '1px solid #f0f4f8' }}>
          <div style={{
            width: '68px', height: '68px', borderRadius: '50%', margin: '0 auto 12px',
            background: 'linear-gradient(135deg, #e3f2fd, #bbdefb)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2rem',
          }}>🧑‍🦽</div>
          <div style={{ fontWeight: 800, fontSize: '1.1rem', color: '#1a2e44', marginBottom: '6px' }}>{patient.name}</div>
          <div style={{ display: 'flex', gap: '8px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <BloodGroupBadge group={patient.bloodGroup} />
            <StatusBadge status={patient.status} />
          </div>
        </div>

        {/* Details Grid */}
        <div style={{ padding: '20px 24px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {[
            { label: 'Age',            value: `${patient.age} years`,          icon: '🎂' },
            { label: 'Disease',        value: patient.disease,                  icon: '🦠' },
            { label: 'Blood Group',    value: patient.bloodGroup,               icon: '🩸' },
            { label: 'Units Required', value: `${patient.requiredUnits} units`, icon: '💉' },
            { label: 'Location',       value: patient.location,                 icon: '📍' },
            { label: 'Request Status', value: requestStatusLabel(),             icon: '📋' },
          ].map(item => (
            <div key={item.label} style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', padding: '12px 14px', background: '#f7fafc', borderRadius: '10px', border: '1px solid #e8f0f8' }}>
              <span style={{ fontSize: '1.1rem', flexShrink: 0 }}>{item.icon}</span>
              <div>
                <div style={{ fontSize: '0.68rem', fontWeight: 700, color: '#9aacba', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '2px' }}>{item.label}</div>
                <div style={{ fontSize: '0.88rem', fontWeight: 600, color: '#1a2e44' }}>{item.value}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}