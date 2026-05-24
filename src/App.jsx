import { useState, useCallback } from 'react';
import Uploader from './components/Uploader';
import Dashboard from './components/Dashboard';
import { parseFile, summariseData } from './utils/parseFile';
import './index.css';

export default function App() {
  const [state, setState] = useState('idle');
  const [summary, setSummary] = useState(null);
  const [fileName, setFileName] = useState('');
  const [errMsg, setErrMsg] = useState('');

  const handleFile = useCallback(async (file) => {
    setState('loading');
    setFileName(file.name);
    try {
      const parsed = await parseFile(file);
      const sum = summariseData(parsed);
      // Artificial delay of 800ms to allow the user to perceive the transition
      // common in high-end tools to signal "complex computation"
      setTimeout(() => {
        setSummary(sum);
        setState('done');
      }, 800);
    } catch (e) {
      setErrMsg(e.message || 'Failed to parse file.');
      setState('error');
    }
  }, []);

  const reset = () => { setState('idle'); setSummary(null); setFileName(''); setErrMsg(''); };

  // High-Signal Loading State
  if (state === 'loading') {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: 'var(--bg)' }}>
        <div style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '2rem' }}>
          {/* Pulse Rings */}
          <div style={{ position: 'absolute', width: '80px', height: '80px', borderRadius: '50%', border: '1px solid var(--accent)', opacity: 0.2, animation: 'pulse-ring 2s infinite' }} />
          <div style={{ width: 48, height: 48, borderRadius: 12, background: 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 24px rgba(124,109,250,0.3)', zIndex: 1 }}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
            </svg>
          </div>
        </div>
        <div style={{ textAlign: 'center' }}>
          <p style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1.2rem', color: 'var(--text)', marginBottom: '0.5rem' }}>Architecting Dashboard...</p>
          <p style={{ color: 'var(--muted)', fontSize: '0.85rem', letterSpacing: '0.02em' }}>
            Processing <span style={{ color: 'var(--accent)', fontWeight: 600 }}>{fileName}</span> via Pulse Engine
          </p>
        </div>
      </div>
    );
  }

  if (state === 'error') {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '1.5rem', padding: '2rem' }}>
        <div style={{ padding: '1.5rem', background: 'rgba(250,109,138,0.05)', borderRadius: '16px', border: '1px solid rgba(250,109,138,0.2)', textAlign: 'center', maxWidth: '400px' }}>
           <p style={{ color: '#fa6d8a', fontSize: '0.95rem', fontWeight: 500, lineHeight: 1.5 }}>{errMsg}</p>
        </div>
        <button onClick={reset} style={{ background: 'var(--bg2)', border: '1px solid var(--border)', color: 'var(--text)', borderRadius: 12, padding: '10px 24px', cursor: 'pointer', fontWeight: 600, fontSize: '0.9rem', transition: 'all 0.2s' }}>
          Return to Uploader
        </button>
      </div>
    );
  }

  if (state === 'done' && summary) {
    return <Dashboard summary={summary} fileName={fileName} onReset={reset} />;
  }

  return <Uploader onFile={handleFile} />;
}