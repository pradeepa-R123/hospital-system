import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const SECTIONS = ['home', 'about', 'services', 'doctors', 'contact'];

const services = [
  { icon: '🚨', title: 'Emergency Care', desc: '24/7 trauma unit with rapid triage, critical care ICU, and on-call specialists always ready.', color: '#EBF5FF', accent: '#1565C0' },
  { icon: '❤️', title: 'Cardiology', desc: 'Angiography, angioplasty, bypass surgery, and complete cardiac rehabilitation programs.', color: '#FFF0F0', accent: '#C62828' },
  { icon: '🧠', title: 'Neurology', desc: 'Expert care for stroke, epilepsy, Parkinson\'s, and complex brain and spine conditions.', color: '#F3F0FF', accent: '#4527A0' },
  { icon: '🍼', title: 'Pediatrics', desc: 'Specialized care for infants, children, and adolescents including NICU and pediatric surgery.', color: '#FFF8E1', accent: '#F57F17' },
  { icon: '🦴', title: 'Orthopedics', desc: 'Joint replacement, sports injury management, spine surgery, and advanced physiotherapy.', color: '#E8F5E9', accent: '#2E7D32' },
  { icon: '🩺', title: 'General Medicine', desc: 'OPD consultation, preventive health checks, and chronic disease management programs.', color: '#E3F2FD', accent: '#1565C0' },
];

const doctors = [
  { dept: 'Cardiology',        icon: '❤️', name: 'Dr. Arjun Mehta',    spec: 'Cardiologist',         exp: '15+', bg: '#DBEAFE', color: '#1E40AF', iconBg: '#FFF0F0' },
  { dept: 'Neurology',         icon: '🧠', name: 'Dr. Priya Sharma',   spec: 'Neurologist',          exp: '12+', bg: '#D1FAE5', color: '#065F46', iconBg: '#F3F0FF' },
  { dept: 'Orthopedics',       icon: '🦴', name: 'Dr. Ravi Kumar',     spec: 'Orthopedic Surgeon',   exp: '18+', bg: '#EDE9FE', color: '#4C1D95', iconBg: '#E8F5E9' },
  { dept: 'Pediatrics',        icon: '🍼', name: 'Dr. Sunita Pillai',  spec: 'Pediatrician',         exp: '10+', bg: '#FEF3C7', color: '#92400E', iconBg: '#FFF8E1' },
  { dept: 'General Medicine',  icon: '🩺', name: 'Dr. Kavitha Nair',   spec: 'General Physician',    exp: '14+', bg: '#E3F2FD', color: '#1565C0', iconBg: '#E3F2FD' },
  { dept: 'Emergency Care',    icon: '🚨', name: 'Dr. Sanjay Verma',   spec: 'Emergency Specialist', exp: '11+', bg: '#FFEBEE', color: '#B71C1C', iconBg: '#FFCDD2' },
];

const whyUs = [
  {
    icon: '🚑',
    title: '24/7 Emergency Support',
    desc: 'Round-the-clock emergency services with rapid response teams and fully equipped trauma bays.',
    bg: '#EBF5FF',
  },
  {
    icon: '🧬',
    title: 'Modern Equipment',
    desc: 'State-of-the-art diagnostic and surgical technology including MRI, CT, and robotic-assisted surgery.',
    bg: '#E8F5E9',
  },
  {
    icon: '👨‍⚕️',
    title: 'Expert Doctors',
    desc: 'Over 200 experienced specialists across 25+ departments dedicated to exceptional patient outcomes.',
    bg: '#EBF5FF',
  },
  {
    icon: '💚',
    title: 'Patient-Centered Care',
    desc: 'Personalized treatment plans, compassionate nursing, and a healing environment built around you.',
    bg: '#E8F5E9',
  },
];

const milestones = [
  { year: '2001', event: 'LifeCare Hospital founded with 100 beds and a vision for accessible healthcare.' },
  { year: '2008', event: 'Expanded to 300 beds; launched the Cardiology & Neurology centres of excellence.' },
  { year: '2015', event: 'Achieved NABH accreditation and ISO 9001:2015 certification.' },
  { year: '2019', event: 'Opened the Advanced Robotic Surgery wing and Level-1 Trauma Centre.' },
  { year: '2024', event: 'Crossed 50,000 successful surgeries and launched tele-consultation services.' },
];

/* ─── Reusable "Why Choose Us" grid ─────────────────────────────────────── */
function WhyChooseUsGrid({ columns = 4 }) {
  return (
    <div style={{
      display: 'grid',
      gridTemplateColumns: `repeat(${columns}, 1fr)`,
      gap: 16,
      maxWidth: columns === 4 ? 1100 : 860,
      margin: '0 auto',
    }}>
      {whyUs.map(w => (
        columns === 4 ? (
          /* Home layout – icon on top */
          <div key={w.title} style={{ background: w.bg, borderRadius: 14, padding: '22px 18px', border: '1px solid #E2ECF5', textAlign: 'center' }}>
            <div style={{ fontSize: 28, marginBottom: 10 }}>{w.icon}</div>
            <div style={{ fontWeight: 700, fontSize: 14, color: '#0D2137', marginBottom: 6 }}>{w.title}</div>
            <div style={{ fontSize: 12, color: '#546E7A', lineHeight: 1.65 }}>{w.desc}</div>
          </div>
        ) : (
          /* About layout – icon left, text right */
          <div key={w.title} style={{ background: '#fff', border: '1px solid #E2ECF5', borderRadius: 14, padding: '20px', display: 'flex', alignItems: 'flex-start', gap: 14, textAlign: 'left' }}>
            <div style={{ width: 46, height: 46, background: w.bg, borderRadius: 11, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, flexShrink: 0 }}>{w.icon}</div>
            <div>
              <div style={{ fontWeight: 700, fontSize: 14, color: '#0D2137', marginBottom: 5 }}>{w.title}</div>
              <div style={{ fontSize: 13, color: '#546E7A', lineHeight: 1.65 }}>{w.desc}</div>
            </div>
          </div>
        )
      ))}
    </div>
  );
}

/* ─── Doctor card ────────────────────────────────────────────────────────── */
function DoctorCard({ d }) {
  return (
    <div
      style={{ background: '#fff', border: '1px solid #E2ECF5', borderRadius: 14, overflow: 'hidden', transition: 'transform .18s, border-color .18s', cursor: 'pointer' }}
      onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-3px)'; e.currentTarget.style.borderColor = '#1565C0'; }}
      onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.borderColor = '#E2ECF5'; }}
    >
      <div style={{ height: 88, background: d.bg, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 4 }}>
        <div style={{ width: 44, height: 44, background: d.iconBg, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22 }}>{d.icon}</div>
        <div style={{ fontSize: 11, fontWeight: 800, color: d.color, textTransform: 'uppercase', letterSpacing: '.06em' }}>{d.dept}</div>
      </div>
      <div style={{ padding: '14px 16px', textAlign: 'center' }}>
        <div style={{ fontWeight: 800, fontSize: 13, color: '#0D2137', marginBottom: 3 }}>{d.name}</div>
        <div style={{ fontSize: 12, color: '#1565C0', fontWeight: 700, marginBottom: 4 }}>{d.spec}</div>
        <div style={{ fontSize: 11, color: '#546E7A' }}>{d.exp} years experience</div>
      </div>
    </div>
  );
}

/* ─── Section badge helper ───────────────────────────────────────────────── */
const Badge = ({ label }) => (
  <div style={{ display: 'inline-block', background: '#E3F2FD', color: '#1565C0', fontSize: 11, fontWeight: 700, padding: '4px 14px', borderRadius: 20, textTransform: 'uppercase', letterSpacing: '.08em', marginBottom: 12 }}>
    {label}
  </div>
);

/* ═══════════════════════════════════════════════════════════════════════════
   MAIN COMPONENT
═══════════════════════════════════════════════════════════════════════════ */
export default function LandingPage() {
  const [active, setActive] = useState('home');
  const navigate = useNavigate();

  const handleNav = (sec) => setActive(sec);

  /* Doctors shown on the Home page (General Medicine + Emergency Care) */
  const homeDoctors = doctors.filter(d => ['General Medicine', 'Emergency Care'].includes(d.dept));

  return (
    <div style={{ fontFamily: "'DM Sans', 'Segoe UI', sans-serif", background: '#F0F5FB', minHeight: '100vh', display: 'flex', flexDirection: 'column', userSelect: 'none' }}>

      {/* ── NAVBAR ── */}
      <nav style={{
        background: '#1E3A5F',
        borderBottom: '1.5px solid #E2ECF5',
        padding: '0 40px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        height: '66px',
        position: 'sticky',
        top: 0,
        zIndex: 100,
        boxShadow: '0 2px 12px rgba(21,101,192,0.06)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 38, height: 38, background: '#1565C0', borderRadius: 9, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18 }}>🏥</div>
          <div>
            <span style={{ fontSize: 17, fontWeight: 800, color: '#fff', letterSpacing: '-.3px' }}>Life</span>
            <span style={{ fontSize: 17, fontWeight: 800, color: '#fff', letterSpacing: '-.3px' }}>Care</span>
            <span style={{ fontSize: 17, fontWeight: 700, color: '#fff', letterSpacing: '-.3px' }}> Hospital</span>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
          {SECTIONS.map(sec => (
            <button
              key={sec}
              onClick={() => handleNav(sec)}
              style={{
                background: active === sec ? '#1565C0' : 'transparent',
                color: '#fff',
                border: 'none',
                padding: '7px 16px',
                borderRadius: 8,
                fontSize: 14,
                fontWeight: 600,
                cursor: 'pointer',
                transition: 'all .18s',
                textTransform: 'capitalize',
              }}
            >
              {sec === 'home' ? 'Home' : sec === 'about' ? 'About Us' : sec.charAt(0).toUpperCase() + sec.slice(1)}
            </button>
          ))}
        </div>

        <button
          onClick={() => navigate('/login')}
          style={{ background: '#1565C0', color: '#fff', border: 'none', padding: '9px 22px', borderRadius: 9, fontSize: 14, fontWeight: 700, cursor: 'pointer' }}
          onMouseEnter={e => e.target.style.background = '#0D47A1'}
          onMouseLeave={e => e.target.style.background = '#1565C0'}
        >
          Staff Login
        </button>
      </nav>

      {/* ── MAIN CONTENT ── */}
      <main style={{ flex: 1, overflowY: 'auto' }}>

        {/* ════ HOME ════ */}
        {active === 'home' && (
          <div>

            {/* Hero */}
            <div style={{
              background: 'linear-gradient(135deg, #E3F2FD 0%, #E8F5E9 100%)',
              padding: '72px 40px 56px',
              textAlign: 'center',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
            }}>
              <div style={{
                display: 'inline-flex', alignItems: 'center', gap: 7,
                background: '#1565C0', color: '#fff',
                fontSize: 12, fontWeight: 700, padding: '5px 14px',
                borderRadius: 20, marginBottom: 20,
              }}>
                <span style={{ width: 7, height: 7, background: '#66BB6A', borderRadius: '50%', display: 'inline-block', animation: 'pulse 1.6s infinite' }} />
                Trusted by 50,000+ patients
              </div>
              <h1 style={{ fontSize: 42, fontWeight: 900, color: '#0D2137', lineHeight: 1.2, marginBottom: 16, maxWidth: 560 }}>
                Your Health is Our <span style={{ color: '#1565C0' }}>Highest Priority</span>
              </h1>
              <p style={{ fontSize: 15, color: '#546E7A', lineHeight: 1.8, marginBottom: 32, maxWidth: 480 }}>
                Advanced medical care with experienced doctors and modern facilities — because every life deserves the best.
              </p>
              <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
                <button
                  onClick={() => handleNav('services')}
                  style={{ background: '#1565C0', color: '#fff', border: 'none', padding: '13px 30px', borderRadius: 10, fontSize: 14, fontWeight: 700, cursor: 'pointer' }}
                  onMouseEnter={e => e.target.style.background = '#0D47A1'}
                  onMouseLeave={e => e.target.style.background = '#1565C0'}
                >
                  Explore Services
                </button>
                <button
                  onClick={() => handleNav('doctors')}
                  style={{ background: '#fff', color: '#1565C0', border: '2px solid #1565C0', padding: '13px 30px', borderRadius: 10, fontSize: 14, fontWeight: 700, cursor: 'pointer' }}
                  onMouseEnter={e => { e.target.style.background = '#E3F2FD'; }}
                  onMouseLeave={e => { e.target.style.background = '#fff'; }}
                >
                  Meet Our Doctors
                </button>
              </div>

              {/* Stats */}
              <div style={{ display: 'flex', gap: 40, marginTop: 40, justifyContent: 'center' }}>
                {[['200+', 'Expert Doctors'], ['50K+', 'Patients Served'], ['25+', 'Specializations'], ['24/7', 'Emergency Care']].map(([val, label]) => (
                  <div key={label} style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: 24, fontWeight: 900, color: '#1565C0' }}>{val}</div>
                    <div style={{ fontSize: 11, color: '#546E7A', fontWeight: 600 }}>{label}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* ── Why Choose Us (Home) ── */}
            <div style={{ background: '#fff', padding: '48px 40px', textAlign: 'center' }}>
              <Badge label="Why Choose Us" />
              <h2 style={{ fontSize: 26, fontWeight: 800, color: '#0D2137', marginBottom: 28 }}>Care You Can Trust</h2>
              <WhyChooseUsGrid columns={4} />
            </div>

            {/* ── Featured Doctors on Home (General Medicine & Emergency Care) ── */}
            <div style={{ background: '#F0F5FB', padding: '48px 40px', textAlign: 'center' }}>
              
              <h2 style={{ fontSize: 26, fontWeight: 800, color: '#0D2137', marginBottom: 8 }}>General and Emergency Care Doctors</h2>
              <p style={{ fontSize: 14, color: '#546E7A', marginBottom: 28 }}>
                Immediate consultations available in General Medicine and Emergency Care.
              </p>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 280px)', gap: 20, justifyContent: 'center', margin: '0 auto' }}>
                {homeDoctors.map(d => <DoctorCard key={d.name} d={d} />)}
              </div>
              <button
                onClick={() => handleNav('doctors')}
                style={{ marginTop: 28, background: '#1565C0', color: '#fff', border: 'none', padding: '11px 28px', borderRadius: 10, fontSize: 14, fontWeight: 700, cursor: 'pointer' }}
                onMouseEnter={e => e.target.style.background = '#0D47A1'}
                onMouseLeave={e => e.target.style.background = '#1565C0'}
              >
                View All Doctors →
              </button>
            </div>

          </div>
        )}

        {/* ════ ABOUT ════ */}
        {active === 'about' && (
          <div style={{ padding: '56px 40px' }}>

            {/* ── Hospital intro ── */}
            <div style={{ maxWidth: 760, margin: '0 auto 52px', textAlign: 'center' }}>
              <Badge label="About Us" />
              <h2 style={{ fontSize: 32, fontWeight: 900, color: '#0D2137', marginBottom: 14 }}>LifeCare Hospital</h2>
          
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'center' }}>
                {['200+ Doctors', '500+ Beds', '25 Specializations', 'NABH Accredited', 'ISO 9001:2015'].map(chip => (
                  <span key={chip} style={{ background: '#E8F5E9', color: '#1B5E20', fontSize: 12, fontWeight: 700, padding: '6px 14px', borderRadius: 20 }}>{chip}</span>
                ))}
              </div>
            </div>

            {/* ── Our Journey (timeline) ── */}
            <div style={{ maxWidth: 760, margin: '0 auto 52px' }}>
              <div style={{ textAlign: 'center', marginBottom: 24 }}>
                <Badge label="Our Journey" />
                <h3 style={{ fontSize: 22, fontWeight: 800, color: '#0D2137' }}>Two Decades of Excellence</h3>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
                {milestones.map((m, i) => (
                  <div key={m.year} style={{ display: 'flex', gap: 0, alignItems: 'stretch' }}>
                    {/* Year + dot */}
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: 80, flexShrink: 0 }}>
                      <div style={{ width: 14, height: 14, borderRadius: '50%', background: '#1565C0', border: '3px solid #E3F2FD', marginTop: 18, flexShrink: 0 }} />
                      {i < milestones.length - 1 && <div style={{ width: 2, flex: 1, background: '#C5D8F0', marginTop: 2 }} />}
                    </div>
                    <div style={{ paddingBottom: 28, paddingLeft: 10, paddingTop: 12 }}>
                      <div style={{ fontSize: 13, fontWeight: 800, color: '#1565C0', marginBottom: 4 }}>{m.year}</div>
                      <div style={{ fontSize: 13, color: '#546E7A', lineHeight: 1.65 }}>{m.event}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* ── Vision & Mission ── */}
            <div style={{ maxWidth: 860, margin: '48px auto 0', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
              {[
                {
                  icon: '🎯', title: 'Our Vision', bg: '#EBF5FF',
                  body: 'To be the most trusted healthcare institution in South India, delivering equitable, compassionate, and technologically advanced medical care to every individual.',
                },
                {
                  icon: '💡', title: 'Our Mission', bg: '#E8F5E9',
                  body: 'To continually raise the standard of patient care through innovation, education, and a relentless commitment to clinical excellence — keeping the patient at the centre of everything we do.',
                },
              ].map(card => (
                <div key={card.title} style={{ background: '#fff', border: '1px solid #E2ECF5', borderRadius: 14, padding: 24, textAlign: 'left' }}>
                  <div style={{ width: 48, height: 48, background: card.bg, borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, marginBottom: 14 }}>{card.icon}</div>
                  <div style={{ fontWeight: 800, fontSize: 16, color: '#0D2137', marginBottom: 8 }}>{card.title}</div>
                  <div style={{ fontSize: 13, color: '#546E7A', lineHeight: 1.75 }}>{card.body}</div>
                </div>
              ))}
            </div>

          </div>
        )}

        {/* ════ SERVICES ════ */}
        {active === 'services' && (
          <div style={{ padding: '56px 40px', textAlign: 'center' }}>
            <div style={{ marginBottom: 36 }}>
              <Badge label="Our Services" />
              <h2 style={{ fontSize: 28, fontWeight: 900, color: '#0D2137', marginBottom: 8 }}>Comprehensive Medical Care</h2>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 18, maxWidth: 1000, margin: '0 auto' }}>
              {services.map(s => (
                <div
                  key={s.title}
                  style={{ background: '#fff', border: '1px solid #E2ECF5', borderRadius: 14, padding: 28, cursor: 'pointer', transition: 'transform .18s, border-color .18s', textAlign: 'center' }}
                  onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-3px)'; e.currentTarget.style.borderColor = '#1565C0'; }}
                  onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.borderColor = '#E2ECF5'; }}
                >
                  <div style={{ width: 54, height: 54, background: s.color, borderRadius: 13, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24, margin: '0 auto 14px' }}>{s.icon}</div>
                  <h3 style={{ fontSize: 15, fontWeight: 800, color: '#0D2137', marginBottom: 8 }}>{s.title}</h3>
                  <p style={{ fontSize: 13, color: '#546E7A', lineHeight: 1.65 }}>{s.desc}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ════ DOCTORS ════ */}
        {active === 'doctors' && (
          <div style={{ padding: '56px 40px', textAlign: 'center' }}>
            <div style={{ marginBottom: 36 }}>
              <Badge label="Our Doctors" />
              <h2 style={{ fontSize: 28, fontWeight: 900, color: '#0D2137', marginBottom: 8 }}>Meet Our Specialists</h2>
              <p style={{ fontSize: 14, color: '#546E7A' }}>Experienced professionals committed to your health and recovery.</p>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 18, maxWidth: 1000, margin: '0 auto' }}>
              {doctors.map(d => <DoctorCard key={d.name} d={d} />)}
            </div>
          </div>
        )}

        {/* ════ CONTACT ════ */}
        {active === 'contact' && (
          <div style={{ padding: '56px 40px', textAlign: 'center' }}>
            <div style={{ marginBottom: 36 }}>
              <Badge label="Contact Us" />
              <h2 style={{ fontSize: 28, fontWeight: 900, color: '#0D2137', marginBottom: 8 }}>Get in Touch</h2>
              <p style={{ fontSize: 14, color: '#546E7A' }}>We're here 24/7 — for appointments, inquiries, or emergencies.</p>
            </div>

            <div style={{ maxWidth: 640, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 14 }}>
              {/* Emergency banner */}
              <div style={{ background: '#C62828', borderRadius: 13, padding: '20px 24px', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14 }}>
                <div style={{ fontSize: 30 }}>🚨</div>
                <div style={{ textAlign: 'left' }}>
                  <div style={{ fontWeight: 800, fontSize: 16, marginBottom: 3 }}>Emergency Helpline</div>
                  <div style={{ fontSize: 13, opacity: .9 }}>+91-9000-111-999 — Active 24/7</div>
                </div>
              </div>

              {[
                { icon: '📍', label: 'Address', val: '12 OMR Road, Perungudi,\nChennai — 600 096, Tamil Nadu' },
                { icon: '📞', label: 'Phone', val: '+91-44-2200-1100 (OPD)\n+91-9000-111-999 (Emergency)' },
                { icon: '🕐', label: 'OPD Hours', val: 'Mon–Sat: 8:00 AM – 8:00 PM\nSunday: 9:00 AM – 1:00 PM' },
              ].map(row => (
                <div key={row.label} style={{ background: '#fff', border: '1px solid #E2ECF5', borderRadius: 13, padding: '18px 22px', display: 'flex', alignItems: 'center', gap: 16 }}>
                  <div style={{ width: 44, height: 44, background: '#E3F2FD', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, flexShrink: 0 }}>{row.icon}</div>
                  <div style={{ textAlign: 'left' }}>
                    <div style={{ fontWeight: 700, fontSize: 13, color: '#0D2137', marginBottom: 3 }}>{row.label}</div>
                    {row.val.split('\n').map((line, i) => (
                      <div key={i} style={{ fontSize: 13, color: '#546E7A' }}>{line}</div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      {/* ── FOOTER ── */}
      <footer style={{
        background: '#1E3A5F',
        color: '#b0b7ba',
        padding: '0 40px',
        height: 50,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 20,
        flexShrink: 0,
        fontSize: 12,
      }}>
        <div>© 2025 LifeCare Hospital. All rights reserved.</div>
        <div>🏥 NABH Accredited</div>
      </footer>

      <style>{`@keyframes pulse { 0%,100%{opacity:1} 50%{opacity:.4} }`}</style>
    </div>
  );
}