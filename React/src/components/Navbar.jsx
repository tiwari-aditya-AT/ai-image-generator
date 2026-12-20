import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate         = useNavigate();
  const location         = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isActive = (path) => location.pathname === path;

  return (
    <nav style={styles.nav}>
      {/* Logo */}
      <Link to="/dashboard" style={styles.logo}>
        <span style={styles.logoIcon}>⬡</span>
        <span style={styles.logoText}>IMAGENIX</span>
      </Link>

      {/* Nav links */}
      {user && (
        <div style={styles.links}>
          <Link to="/dashboard" style={{ ...styles.link, ...(isActive('/dashboard') ? styles.linkActive : {}) }}>
            Generate
          </Link>
          <Link to="/history" style={{ ...styles.link, ...(isActive('/history') ? styles.linkActive : {}) }}>
            History
          </Link>
        </div>
      )}

      {/* Right side */}
      {user && (
        <div style={styles.right}>
          <div style={styles.credits}>
            <span style={styles.creditsIcon}>◈</span>
            <span style={styles.creditsNum}>{user.credits}</span>
            <span style={styles.creditsLabel}>credits</span>
          </div>
          <span style={styles.username}>@{user.username}</span>
          <button onClick={handleLogout} style={styles.logoutBtn}>Logout</button>
        </div>
      )}
    </nav>
  );
}

const styles = {
  nav: {
    position: 'fixed', top: 0, left: 0, right: 0, zIndex: 100,
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    padding: '0 2rem', height: '60px',
    background: 'rgba(10,10,15,0.85)',
    backdropFilter: 'blur(20px)',
    borderBottom: '1px solid rgba(167,139,250,0.15)',
  },
  logo: {
    display: 'flex', alignItems: 'center', gap: '0.5rem',
    textDecoration: 'none',
  },
  logoIcon: { fontSize: '1.4rem', color: '#a78bfa' },
  logoText: {
    fontFamily: "'Courier New', monospace", fontWeight: 700,
    fontSize: '1.1rem', letterSpacing: '0.15em', color: '#e2d9f3',
  },
  links: { display: 'flex', gap: '2rem' },
  link: {
    fontFamily: "'Courier New', monospace", fontSize: '0.85rem',
    letterSpacing: '0.1em', color: '#8b7aa8', textDecoration: 'none',
    textTransform: 'uppercase', transition: 'color 0.2s',
  },
  linkActive: { color: '#a78bfa' },
  right: { display: 'flex', alignItems: 'center', gap: '1.2rem' },
  credits: {
    display: 'flex', alignItems: 'center', gap: '0.3rem',
    background: 'rgba(167,139,250,0.1)', border: '1px solid rgba(167,139,250,0.3)',
    borderRadius: '20px', padding: '4px 12px',
  },
  creditsIcon:  { color: '#a78bfa', fontSize: '0.9rem' },
  creditsNum:   { color: '#e2d9f3', fontWeight: 700, fontFamily: 'monospace', fontSize: '0.95rem' },
  creditsLabel: { color: '#8b7aa8', fontSize: '0.75rem', fontFamily: 'monospace' },
  username: {
    color: '#8b7aa8', fontFamily: 'monospace', fontSize: '0.82rem',
  },
  logoutBtn: {
    background: 'transparent', border: '1px solid rgba(167,139,250,0.3)',
    color: '#8b7aa8', padding: '5px 14px', borderRadius: '4px',
    fontFamily: "'Courier New', monospace", fontSize: '0.78rem',
    letterSpacing: '0.08em', cursor: 'pointer', textTransform: 'uppercase',
    transition: 'all 0.2s',
  },
};