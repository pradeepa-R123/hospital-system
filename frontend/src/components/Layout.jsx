import React, { useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import styles from './Layout.module.css';

const NAV = [
  { to: '/dashboard',           label: 'Dashboard',      icon: '🏠' },
  { to: '/dashboard/patients',  label: 'Patients',       icon: '🧑‍🦽' },
  { to: '/dashboard/requests',  label: 'Blood Requests', icon: '🩸' },
];

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className={styles.shell}>
      {/* ── Sidebar ── */}
      <aside className={`${styles.sidebar} ${menuOpen ? styles.open : ''}`}>
        <div className={styles.logo}>
          <span className={styles.logoIcon}>🏥</span>
          <div>
            <div className={styles.logoName}>LifeCare</div>
            <div className={styles.logoSub}>Hospital</div>
          </div>
        </div>

        <nav className={styles.nav}>
          {NAV.map(({ to, label, icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/dashboard'}
              className={({ isActive }) =>
                `${styles.navItem} ${isActive ? styles.active : ''}`
              }
              onClick={() => setMenuOpen(false)}
            >
              <span className={styles.navIcon}>{icon}</span>
              <span className={styles.navLabel}>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className={styles.userCard}>
          <div className={styles.userAvatar}>👤</div>
          <div className={styles.userInfo}>
            <div className={styles.userName}>{user?.name}</div>
            <div className={styles.userRole}>Nurse Staff</div>
          </div>
          <button className={styles.logoutBtn} onClick={handleLogout} title="Logout">
            🚪
          </button>
        </div>
      </aside>

      {/* ── Main ── */}
      <div className={styles.main}>
        {/* Mobile topbar */}
        <header className={styles.topbar}>
          <button
            className={styles.menuToggle}
            onClick={() => setMenuOpen(v => !v)}
          >
            ☰
          </button>
          <span className={styles.topbarTitle}>LifeCare Hospital</span>
          <span className={styles.topbarUser}>{user?.name}</span>
        </header>

        <div className={styles.content}>
          <Outlet />
        </div>
      </div>

      {/* Mobile overlay */}
      {menuOpen && (
        <div className={styles.overlay} onClick={() => setMenuOpen(false)} />
      )}
    </div>
  );
}