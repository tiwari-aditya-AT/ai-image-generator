import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { register } from '../api/api';
import { useAuth } from '../context/AuthContext';

export default function RegisterPage() {
  const [form, setForm]       = useState({ username: '', email: '', password: '' });
  const [error, setError]     = useState('');
  const [loading, setLoading] = useState(false);
  const { saveLogin }         = useAuth();
  const navigate              = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }
    setLoading(true);
    try {
      const res = await register(form);
      saveLogin(res.data.token, {
        username: res.data.username,
        credits:  res.data.credits,
      });
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.grid} />
      <div style={styles.card}>
        <div style={styles.header}>
          <span style={styles.logoIcon}>⬡</span>
          <h1 style={styles.title}>IMAGENIX</h1>
          <p style={styles.subtitle}>Create your account — get 10 free credits</p>
        </div>

        <form onSubmit={handleSubmit} style={styles.form}>
          {['username', 'email', 'password'].map((field) => (
            <div key={field} style={styles.fieldGroup}>
              <label style={styles.label}>{field.toUpperCase()}</label>
              <input
                style={styles.input}
                type={field === 'password' ? 'password' : field === 'email' ? 'email' : 'text'}
                placeholder={field === 'email' ? 'you@example.com' : field === 'password' ? '••••••••' : 'your_username'}
                value={form[field]}
                onChange={(e) => setForm({ ...form, [field]: e.target.value })}
                required
              />
            </div>
          ))}

          {error && <div style={styles.error}>{error}</div>}

          <button type="submit" disabled={loading} style={styles.btn}>
            {loading ? 'Creating account...' : 'Create Account →'}
          </button>
        </form>

        <p style={styles.footer}>
          Already have an account?{' '}
          <Link to="/login" style={styles.footerLink}>Sign in</Link>
        </p>
      </div>
    </div>
  );
}

const styles = {
  page: {
    minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
    background: '#0a0a0f', position: 'relative', overflow: 'hidden',
  },
  grid: {
    position: 'absolute', inset: 0,
    backgroundImage: 'linear-gradient(rgba(167,139,250,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(167,139,250,0.05) 1px, transparent 1px)',
    backgroundSize: '40px 40px',
  },
  card: {
    position: 'relative', zIndex: 1,
    background: 'rgba(15,12,26,0.9)', border: '1px solid rgba(167,139,250,0.2)',
    borderRadius: '12px', padding: '2.5rem', width: '100%', maxWidth: '400px',
    boxShadow: '0 0 60px rgba(167,139,250,0.08)',
  },
  header: { textAlign: 'center', marginBottom: '2rem' },
  logoIcon: { fontSize: '2rem', color: '#a78bfa' },
  title: {
    fontFamily: "'Courier New', monospace", color: '#e2d9f3',
    fontSize: '1.6rem', letterSpacing: '0.25em', margin: '0.5rem 0 0.3rem',
  },
  subtitle: { color: '#8b7aa8', fontFamily: 'monospace', fontSize: '0.82rem', margin: 0 },
  form: { display: 'flex', flexDirection: 'column', gap: '1.2rem' },
  fieldGroup: { display: 'flex', flexDirection: 'column', gap: '0.4rem' },
  label: {
    fontFamily: "'Courier New', monospace", fontSize: '0.72rem',
    letterSpacing: '0.12em', color: '#8b7aa8', textTransform: 'uppercase',
  },
  input: {
    background: 'rgba(167,139,250,0.05)', border: '1px solid rgba(167,139,250,0.2)',
    borderRadius: '6px', padding: '10px 14px', color: '#e2d9f3',
    fontFamily: 'monospace', fontSize: '0.95rem', outline: 'none',
  },
  error: {
    background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)',
    color: '#f87171', padding: '10px 14px', borderRadius: '6px',
    fontFamily: 'monospace', fontSize: '0.82rem',
  },
  btn: {
    background: 'linear-gradient(135deg, #7c3aed, #a78bfa)',
    border: 'none', borderRadius: '6px', padding: '12px',
    color: '#fff', fontFamily: "'Courier New', monospace",
    fontSize: '0.9rem', letterSpacing: '0.1em', cursor: 'pointer', marginTop: '0.5rem',
  },
  footer: { textAlign: 'center', marginTop: '1.5rem', color: '#8b7aa8', fontFamily: 'monospace', fontSize: '0.82rem' },
  footerLink: { color: '#a78bfa', textDecoration: 'none' },
};