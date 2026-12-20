import { useState, useEffect } from 'react';
import { getHistory } from '../api/api';
import Navbar from '../components/Navbar';

export default function HistoryPage() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState('');
  const [selected, setSelected] = useState(null); // lightbox

  useEffect(() => {
    getHistory()
      .then((res) => setHistory(res.data))
      .catch(() => setError('Failed to load history'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <Navbar />
      <div style={styles.page}>
        <div style={styles.container}>
          <div style={styles.header}>
            <h1 style={styles.title}>◈ Generation History</h1>
            <p style={styles.subtitle}>{history.length} images generated</p>
          </div>

          {loading && (
            <div style={styles.center}>
              <p style={styles.loadingText}>Loading history...</p>
            </div>
          )}

          {error && (
            <div style={styles.error}>{error}</div>
          )}

          {!loading && history.length === 0 && (
            <div style={styles.center}>
              <div style={styles.emptyIcon}>⬡</div>
              <p style={styles.emptyText}>No images yet — go generate something!</p>
            </div>
          )}

          {/* Grid */}
          <div style={styles.grid}>
            {history.map((item) => (
              <div
                key={item.id}
                style={styles.card}
                onClick={() => setSelected(item)}
              >
                <div style={styles.imageWrap}>
                  <img
                    src={item.imageUrl}
                    alt={item.prompt}
                    style={styles.image}
                    onError={(e) => { e.target.src = ''; e.target.style.display = 'none'; }}
                  />
                  <div style={styles.overlay}>
                    <span style={styles.overlayText}>View</span>
                  </div>
                </div>
                <div style={styles.cardBody}>
                  <p style={styles.prompt}>{item.prompt}</p>
                  <div style={styles.meta}>
                    <span style={styles.credit}>◈ {item.credits} credit</span>
                    <span style={styles.date}>
                      {new Date(item.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Lightbox */}
        {selected && (
          <div style={styles.lightbox} onClick={() => setSelected(null)}>
            <div style={styles.lightboxInner} onClick={(e) => e.stopPropagation()}>
              <button style={styles.closeBtn} onClick={() => setSelected(null)}>✕</button>
              <img src={selected.imageUrl} alt={selected.prompt} style={styles.lightboxImage} />
              <div style={styles.lightboxInfo}>
                <p style={styles.lightboxPrompt}>{selected.prompt}</p>
                <div style={styles.lightboxMeta}>
                  <span style={styles.credit}>◈ {selected.credits} credit used</span>
                  <span style={styles.date}>{new Date(selected.createdAt).toLocaleString()}</span>
                </div>
                <a href={selected.imageUrl} target="_blank" rel="noreferrer" style={styles.downloadLink}>
                  ↗ Open full size
                </a>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}

const styles = {
  page: { minHeight: '100vh', background: '#0a0a0f', paddingTop: '80px' },
  container: { maxWidth: '1200px', margin: '0 auto', padding: '2rem' },
  header: { marginBottom: '2rem' },
  title: {
    fontFamily: "'Courier New', monospace", color: '#e2d9f3',
    fontSize: '1.4rem', letterSpacing: '0.12em', margin: '0 0 0.3rem',
  },
  subtitle: { color: '#8b7aa8', fontFamily: 'monospace', fontSize: '0.82rem', margin: 0 },
  center: { textAlign: 'center', padding: '4rem 0' },
  loadingText: { color: '#8b7aa8', fontFamily: 'monospace' },
  emptyIcon: { fontSize: '3rem', color: 'rgba(167,139,250,0.2)', marginBottom: '1rem' },
  emptyText: { color: '#6b5a8a', fontFamily: 'monospace' },
  error: {
    background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.25)',
    color: '#f87171', padding: '12px 16px', borderRadius: '8px',
    fontFamily: 'monospace', fontSize: '0.85rem', marginBottom: '1rem',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
    gap: '1.2rem',
  },
  card: {
    background: 'rgba(15,12,26,0.9)', border: '1px solid rgba(167,139,250,0.12)',
    borderRadius: '10px', overflow: 'hidden', cursor: 'pointer',
    transition: 'border-color 0.2s, transform 0.2s',
  },
  imageWrap: { position: 'relative', aspectRatio: '1', overflow: 'hidden', background: '#0f0c1a' },
  image: { width: '100%', height: '100%', objectFit: 'cover', display: 'block' },
  overlay: {
    position: 'absolute', inset: 0, background: 'rgba(124,58,237,0.5)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    opacity: 0, transition: 'opacity 0.2s',
  },
  overlayText: { color: '#fff', fontFamily: 'monospace', fontSize: '0.9rem', letterSpacing: '0.1em' },
  cardBody: { padding: '0.9rem' },
  prompt: {
    color: '#c4b5e8', fontFamily: 'monospace', fontSize: '0.82rem',
    margin: '0 0 0.6rem', lineHeight: 1.5,
    display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden',
  },
  meta: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  credit: { color: '#a78bfa', fontFamily: 'monospace', fontSize: '0.75rem' },
  date:   { color: '#6b5a8a', fontFamily: 'monospace', fontSize: '0.72rem' },

  // Lightbox
  lightbox: {
    position: 'fixed', inset: 0, background: 'rgba(5,4,10,0.9)',
    zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center',
    padding: '2rem',
  },
  lightboxInner: {
    background: '#0f0c1a', border: '1px solid rgba(167,139,250,0.2)',
    borderRadius: '12px', padding: '1.5rem', maxWidth: '600px', width: '100%',
    position: 'relative',
  },
  closeBtn: {
    position: 'absolute', top: '1rem', right: '1rem',
    background: 'transparent', border: 'none', color: '#8b7aa8',
    fontSize: '1.1rem', cursor: 'pointer',
  },
  lightboxImage: { width: '100%', borderRadius: '8px', marginBottom: '1rem' },
  lightboxInfo: { display: 'flex', flexDirection: 'column', gap: '0.6rem' },
  lightboxPrompt: { color: '#e2d9f3', fontFamily: 'monospace', fontSize: '0.9rem', margin: 0 },
  lightboxMeta: { display: 'flex', justifyContent: 'space-between' },
  downloadLink: { color: '#a78bfa', fontFamily: 'monospace', fontSize: '0.8rem', textDecoration: 'none' },
};