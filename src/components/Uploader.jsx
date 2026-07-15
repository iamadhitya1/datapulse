import { useCallback, useState } from 'react';

export default function Uploader({ onFile }) {
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState('');

  const handle = useCallback((file) => {
    setError('');
    const ext = file.name.split('.').pop().toLowerCase();
    if (!['csv', 'xlsx', 'xls'].includes(ext)) {
      setError('Please upload a CSV, XLSX, or XLS file.');
      return;
    }
    onFile(file);
  }, [onFile]);

  const onDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handle(file);
  };

  const onChange = (e) => {
    const file = e.target.files[0];
    if (file) handle(file);
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '4rem 2rem' }}>

      <div style={{ position: 'fixed', top: 16, right: 16, zIndex: 20, display: 'flex', gap: 8 }}>
        <a
          href="/legal.html"
          style={{
            fontSize: '0.75rem', color: 'var(--muted)', textDecoration: 'none',
            border: '1px solid var(--border2)', borderRadius: 8, padding: '6px 12px',
            background: 'var(--bg2)',
          }}
        >
          Privacy &amp; Terms
        </a>
        <a
          href="mailto:rewritelabshq@gmail.com?subject=DataPulse%20Support"
          style={{
            fontSize: '0.75rem', color: 'var(--muted)', textDecoration: 'none',
            border: '1px solid var(--border2)', borderRadius: 8, padding: '6px 12px',
            background: 'var(--bg2)',
          }}
        >
          Contact Support
        </a>
      </div>

      {/* Header Section with New Branding */}
      <div className="fade-up" style={{ textAlign: 'center', marginBottom: '3rem' }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '12px', marginBottom: '1.5rem' }}>
          <div style={{ width: 38, height: 38, borderRadius: 10, background: 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
            </svg>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', lineHeight: 1.1 }}>
            <span style={{ fontFamily: 'var(--font-display)', fontSize: '1.25rem', fontWeight: 700, letterSpacing: '-0.01em' }}>DataPulse</span>
            <span style={{ fontSize: '0.65rem', color: 'var(--accent)', fontWeight: 600, letterSpacing: '0.05em', textTransform: 'uppercase' }}>by Rewrite Labs</span>
          </div>
        </div>
        
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(2.2rem, 5vw, 3.8rem)', fontWeight: 800, lineHeight: 1.1, marginBottom: '1rem', letterSpacing: '-0.02em' }}>
          Drop your data.<br />
          <span style={{ color: 'var(--accent)' }}>Get instant insights.</span>
        </h1>
        <p style={{ color: 'var(--muted)', fontSize: '1.05rem', maxWidth: 460, margin: '0 auto' }}>
          Upload any CSV or Excel file — social stats, sales reports, or analytics exports — and watch your data come alive.
        </p>
      </div>

      {/* Main Dropzone */}
      <div
        className="fade-up-1"
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        style={{
          width: '100%', maxWidth: 540,
          border: `2px dashed ${dragging ? 'var(--accent)' : 'var(--border2)'}`,
          borderRadius: '24px',
          background: dragging ? 'rgba(124,109,250,0.06)' : 'var(--bg2)',
          padding: '4rem 2rem',
          textAlign: 'center',
          cursor: 'pointer',
          transition: 'all 0.3s ease',
          boxShadow: dragging ? '0 20px 40px rgba(0,0,0,0.05)' : 'none'
        }}
        onClick={() => document.getElementById('file-input').click()}
      >
        <div style={{ marginBottom: '1.2rem' }}>
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke={dragging ? 'var(--accent)' : 'var(--muted)'} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
            <polyline points="17 8 12 3 7 8"/>
            <line x1="12" y1="3" x2="12" y2="15"/>
          </svg>
        </div>
        <p style={{ fontWeight: 600, fontSize: '1.1rem', marginBottom: '0.4rem' }}>
          {dragging ? 'Drop it now' : 'Drag & drop your file here'}
        </p>
        <p style={{ color: 'var(--muted)', fontSize: '0.875rem' }}>Support for CSV, XLSX, and XLS</p>
        <input id="file-input" type="file" accept=".csv,.xlsx,.xls" onChange={onChange} style={{ display: 'none' }} />
      </div>

      {error && (
        <p className="fade-up" style={{ marginTop: '1.2rem', color: 'var(--accent2)', fontSize: '0.875rem', fontWeight: 500 }}>{error}</p>
      )}

      {/* Trust Feature: Privacy Badge */}
      <div className="fade-up-2" style={{ marginTop: '2rem', display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--muted)', fontSize: '0.85rem', background: 'var(--bg3)', padding: '6px 16px', borderRadius: '99px', border: '1px solid var(--border)' }}>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
        <span>100% Client-Side. Your data never leaves your device.</span>
      </div>

      {/* Footer */}
      <div className="fade-up-3" style={{ marginTop: '5rem', paddingTop: '2rem', borderTop: '1px solid var(--border)', width: '100%', maxWidth: 540, textAlign: 'center' }}>
        <p style={{ fontSize: '0.78rem', color: 'var(--muted)', lineHeight: 1.7 }}>
          Built by <a href="https://rewritelabs.vercel.app/" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--accent)', textDecoration: 'none', fontWeight: 600 }}>M Adhitya · Rewrite Labs</a>
          <br />
          <span style={{ opacity: 0.5 }}>© {new Date().getFullYear()} · Your data never leaves your browser.</span>
        </p>
      </div>
    </div>
  );
}