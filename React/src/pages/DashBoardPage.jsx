import { useState } from 'react';
import { textToImage, imageToText } from '../api/api';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';

const MODES = [
  { id: 'text-to-image', label: 'Text → Image', icon: '✦' },
  { id: 'image-to-text', label: 'Image → Text', icon: '◈' },
];

export default function DashboardPage() {
  const { updateCredits } = useAuth();
  const [mode, setMode]   = useState('text-to-image');
  const [prompt, setPrompt]     = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [result, setResult]     = useState(null);  // { type: 'image'|'text', value: string }
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState('');

  const handleGenerate = async () => {
    if (!prompt.trim() && mode !== 'image-to-text') {
      setError('Please enter a prompt');
      return;
    }
    setError('');
    setLoading(true);
    setResult(null);

    try {
      if (mode === 'text-to-image') {
        const res = await textToImage(prompt);
        setResult({ type: 'image', value: res.data.imageUrl });
        if (res.data.creditsRemaining !== undefined) {
          updateCredits(res.data.creditsRemaining);
        }
    } else if (mode === 'image-to-text') {

      if (!imageFile) {
        setError('Please select an image');
        setLoading(false);
        return;
      }

      const res = await imageToText(
        prompt || 'Describe this image',
        imageFile
      );

      setResult({
        type: 'text',
        value: res.data.description
      });
    }
   } catch (err) {
      setError(err.response?.data?.error || err.response?.data?.message || 'Generation failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Navbar />
      <div style={styles.page}>
        <div style={styles.glow} />

        <div style={styles.container}>
          {/* Mode selector */}
          <div style={styles.modeRow}>
            {MODES.map((m) => (
              <button
                key={m.id}
                onClick={() => { setMode(m.id); setResult(null); setError(''); }}
                style={{ ...styles.modeBtn, ...(mode === m.id ? styles.modeBtnActive : {}) }}
              >
                <span>{m.icon}</span> {m.label}
              </button>
            ))}
          </div>

          {/* Main panel */}
          <div style={styles.panel}>
            {/* Left: inputs */}
            <div style={styles.inputSide}>
              <h2 style={styles.panelTitle}>
                {mode === 'text-to-image' ? '✦ Text to Image' : '◈ Image to Text'}
              </h2>

              <div style={styles.fieldGroup}>
                <label style={styles.label}>PROMPT</label>
                <textarea
                  style={styles.textarea}
                  placeholder={
                    mode === 'text-to-image'
                      ? 'a futuristic city at night, neon lights, ultra detailed...'
                      : 'Describe what you want to know about the image...'
                  }
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  rows={4}
                />
              </div>

              {mode === 'image-to-text' && (
                <div style={styles.fieldGroup}>
                  <label style={styles.label}>UPLOAD IMAGE</label>

                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setImageFile(e.target.files[0])}
                    style={styles.input}
                  />

                  {imageFile && (
                    <>
                      <img
                        src={URL.createObjectURL(imageFile)}
                        alt="preview"
                        style={{
                          marginTop: "10px",
                          width: "220px",
                          borderRadius: "10px",
                          border: "1px solid rgba(167,139,250,0.3)"
                        }}
                      />

                      <p
                        style={{
                          color: "#8b7aa8",
                          fontSize: "0.75rem",
                          marginTop: "6px"
                        }}
                      >
                        {imageFile.name}
                      </p>
                    </>
                  )}
                </div>
              )}

              {error && <div style={styles.error}>{error}</div>}

              <button
                onClick={handleGenerate}
                disabled={loading}
                style={{ ...styles.generateBtn, ...(loading ? styles.generateBtnLoading : {}) }}
              >
                {loading ? (
                  <span style={styles.spinner}>◌ Generating...</span>
                ) : (
                  '⬡ Generate'
                )}
              </button>

              <p style={styles.costNote}>Each generation costs 1 credit</p>
            </div>

            {/* Right: result */}
            <div style={styles.resultSide}>
              {!result && !loading && (
                <div style={styles.placeholder}>
                  <div style={styles.placeholderIcon}>⬡</div>
                  <p style={styles.placeholderText}>Your result will appear here</p>
                </div>
              )}

              {loading && (
                <div style={styles.placeholder}>
                  <div style={{ ...styles.placeholderIcon, animation: 'pulse 1.5s infinite' }}>◌</div>
                  <p style={styles.placeholderText}>Processing with ComfyUI...</p>
                  <p style={{ ...styles.placeholderText, fontSize: '0.75rem', marginTop: '0.3rem' }}>
                    This can take 10–30 seconds
                  </p>
                </div>
              )}

              {result?.type === 'image' && (
                <div style={styles.imageResult}>
                  <img
                    src={result.value}
                    alt="Generated"
                    style={styles.resultImage}
                    onError={(e) => {
                      e.target.style.display = 'none';
                      setError('Image generated but could not be displayed. Check ComfyUI is running.');
                    }}
                  />
                  <a href={result.value} target="_blank" rel="noreferrer" style={styles.viewLink}>
                    ↗ Open full image
                  </a>
                </div>
              )}

              {result?.type === 'text' && (
                <div style={styles.textResult}>
                  <p style={styles.resultText}>{result.value}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.3; }
        }
      `}</style>
    </>
  );
}

const styles = {
  page: {
    minHeight: '100vh', background: '#0a0a0f',
    paddingTop: '80px', position: 'relative',
  },
  glow: {
    position: 'fixed', top: '20%', left: '50%', transform: 'translateX(-50%)',
    width: '600px', height: '300px', borderRadius: '50%',
    background: 'radial-gradient(ellipse, rgba(124,58,237,0.08) 0%, transparent 70%)',
    pointerEvents: 'none',
  },
  container: { maxWidth: '1100px', margin: '0 auto', padding: '2rem' },
  modeRow: { display: 'flex', gap: '1rem', marginBottom: '1.5rem' },
  modeBtn: {
    display: 'flex', alignItems: 'center', gap: '0.5rem',
    background: 'rgba(167,139,250,0.05)', border: '1px solid rgba(167,139,250,0.15)',
    borderRadius: '8px', padding: '8px 20px', color: '#8b7aa8',
    fontFamily: "'Courier New', monospace", fontSize: '0.85rem',
    letterSpacing: '0.05em', cursor: 'pointer', transition: 'all 0.2s',
  },
  modeBtnActive: {
    background: 'rgba(167,139,250,0.12)', border: '1px solid rgba(167,139,250,0.4)',
    color: '#e2d9f3',
  },
  panel: {
    display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem',
    background: 'rgba(15,12,26,0.8)', border: '1px solid rgba(167,139,250,0.12)',
    borderRadius: '16px', padding: '2rem',
  },
  inputSide: { display: 'flex', flexDirection: 'column', gap: '1.2rem' },
  panelTitle: {
    fontFamily: "'Courier New', monospace", color: '#e2d9f3',
    fontSize: '1.1rem', letterSpacing: '0.1em', margin: 0,
  },
  fieldGroup: { display: 'flex', flexDirection: 'column', gap: '0.5rem' },
  label: {
    fontFamily: "'Courier New', monospace", fontSize: '0.7rem',
    letterSpacing: '0.12em', color: '#8b7aa8',
  },
  textarea: {
    background: 'rgba(167,139,250,0.05)', border: '1px solid rgba(167,139,250,0.2)',
    borderRadius: '8px', padding: '12px', color: '#e2d9f3',
    fontFamily: 'monospace', fontSize: '0.9rem', resize: 'vertical', outline: 'none',
    lineHeight: 1.6,
  },
  input: {
    background: 'rgba(167,139,250,0.05)', border: '1px solid rgba(167,139,250,0.2)',
    borderRadius: '8px', padding: '10px 12px', color: '#e2d9f3',
    fontFamily: 'monospace', fontSize: '0.9rem', outline: 'none',
  },
  error: {
    background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.25)',
    color: '#f87171', padding: '10px 14px', borderRadius: '6px',
    fontFamily: 'monospace', fontSize: '0.82rem',
  },
  generateBtn: {
    background: 'linear-gradient(135deg, #7c3aed, #a78bfa)',
    border: 'none', borderRadius: '8px', padding: '14px',
    color: '#fff', fontFamily: "'Courier New', monospace",
    fontSize: '1rem', letterSpacing: '0.1em', cursor: 'pointer',
    transition: 'opacity 0.2s',
  },
  generateBtnLoading: { opacity: 0.7, cursor: 'not-allowed' },
  spinner: { display: 'inline-block' },
  costNote: { color: '#6b5a8a', fontFamily: 'monospace', fontSize: '0.75rem', margin: 0 },
  resultSide: {
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    background: 'rgba(167,139,250,0.03)', border: '1px solid rgba(167,139,250,0.08)',
    borderRadius: '12px', minHeight: '360px', padding: '1rem',
  },
  placeholder: { textAlign: 'center' },
  placeholderIcon: { fontSize: '3rem', color: 'rgba(167,139,250,0.25)', display: 'block', marginBottom: '1rem' },
  placeholderText: { color: '#6b5a8a', fontFamily: 'monospace', fontSize: '0.85rem', margin: 0 },
  imageResult: { width: '100%', textAlign: 'center' },
  resultImage: { width: '100%', borderRadius: '8px', border: '1px solid rgba(167,139,250,0.2)' },
  viewLink: {
    display: 'inline-block', marginTop: '0.8rem',
    color: '#a78bfa', fontFamily: 'monospace', fontSize: '0.8rem', textDecoration: 'none',
  },
  textResult: {
    background: 'rgba(167,139,250,0.05)', border: '1px solid rgba(167,139,250,0.15)',
    borderRadius: '8px', padding: '1.2rem', width: '100%',
  },
  resultText: { color: '#c4b5e8', fontFamily: 'monospace', fontSize: '0.9rem', lineHeight: 1.7, margin: 0 },
};