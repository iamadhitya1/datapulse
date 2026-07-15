import { useState, useCallback } from 'react';
import { SignedIn, SignedOut, SignInButton, UserButton } from '@clerk/clerk-react';
import Uploader from './components/Uploader';
import Dashboard from './components/Dashboard';
import PricingModal from './components/PricingModal';
import { usePro } from './hooks/usePro';
import { parseFile, summariseData } from './utils/parseFile';
import './index.css';

const FREE_ROW_LIMIT = 1000;

function AppContent() {
  const { isPro, loading: proLoading, activatePro, getSubscriptionId } = usePro();
  const [state,        setState]        = useState('idle');
  const [summary,      setSummary]      = useState(null);
  const [fileName,     setFileName]     = useState('');
  const [errMsg,       setErrMsg]       = useState('');
  const [showPricing,  setShowPricing]  = useState(false);
  const [rowsTotal,    setRowsTotal]    = useState(0);
  const [rowsTruncated, setRowsTruncated] = useState(false);

  const handleFile = useCallback(async (file) => {
    setState('loading');
    setFileName(file.name);
    setRowsTruncated(false);
    try {
      const parsed = await parseFile(file);

      // Enforce row limit for free users
      let finalParsed = parsed;
      if (!isPro && parsed.rows.length > FREE_ROW_LIMIT) {
        setRowsTotal(parsed.rows.length);
        setRowsTruncated(true);
        finalParsed = {
          ...parsed,
          rows:     parsed.rows.slice(0, FREE_ROW_LIMIT),
          rowCount: FREE_ROW_LIMIT,
        };
      }

      const sum = summariseData(finalParsed);
      setTimeout(() => { setSummary(sum); setState('done'); }, 800);
    } catch (e) {
      setErrMsg(e.message || 'Failed to parse file.');
      setState('error');
    }
  }, [isPro]);

  const reset = () => {
    setState('idle'); setSummary(null);
    setFileName(''); setErrMsg('');
    setRowsTruncated(false);
  };

  // Loading
  if (state === 'loading') return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: 'var(--bg)' }}>
      <div style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '2rem' }}>
        <div style={{ position: 'absolute', width: '80px', height: '80px', borderRadius: '50%', border: '1px solid var(--accent)', opacity: 0.2, animation: 'pulse-ring 2s infinite' }} />
        <div style={{ width: 48, height: 48, borderRadius: 12, background: 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 24px rgba(124,109,250,0.3)', zIndex: 1 }}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
          </svg>
        </div>
      </div>
      <div style={{ textAlign: 'center' }}>
        <p style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1.2rem', color: 'var(--text)', marginBottom: '0.5rem' }}>Analyzing your data...</p>
        <p style={{ color: 'var(--muted)', fontSize: '0.85rem' }}>
          Reading <span style={{ color: 'var(--accent)', fontWeight: 600 }}>{fileName}</span>
        </p>
      </div>
    </div>
  );

  // Error
  if (state === 'error') return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '1.5rem', padding: '2rem' }}>
      <div style={{ padding: '1.5rem', background: 'rgba(250,109,138,0.05)', borderRadius: '16px', border: '1px solid rgba(250,109,138,0.2)', textAlign: 'center', maxWidth: '400px' }}>
        <p style={{ color: '#fa6d8a', fontSize: '0.95rem', fontWeight: 500 }}>{errMsg}</p>
      </div>
      <button onClick={reset} style={{ background: 'var(--bg2)', border: '1px solid var(--border)', color: 'var(--text)', borderRadius: 12, padding: '10px 24px', cursor: 'pointer', fontWeight: 600, fontSize: '0.9rem' }}>
        Return to Uploader
      </button>
    </div>
  );

  // Dashboard
  if (state === 'done' && summary) return (
    <>
      {rowsTruncated && (
        <div style={{
          background: 'rgba(124,109,250,0.08)', borderBottom: '1px solid rgba(124,109,250,0.2)',
          padding: '8px 2rem', display: 'flex', alignItems: 'center', justifyContent: 'center',
          gap: 12, fontSize: '0.8rem',
        }}>
          <span style={{ color: 'var(--muted)' }}>
            Free plan — showing first {FREE_ROW_LIMIT.toLocaleString()} of {rowsTotal.toLocaleString()} rows.
          </span>
          <button onClick={() => setShowPricing(true)} style={{
            background: 'var(--accent)', color: 'white', border: 'none',
            borderRadius: 6, padding: '3px 10px', fontSize: '0.75rem',
            fontWeight: 600, cursor: 'pointer',
          }}>
            Upgrade for full analysis →
          </button>
        </div>
      )}
      <Dashboard
        summary={summary}
        fileName={fileName}
        onReset={reset}
        isPro={isPro}
        proLoading={proLoading}
        getSubscriptionId={getSubscriptionId}
        onUpgrade={() => setShowPricing(true)}
      />
      {showPricing && (
        <PricingModal
          onClose={() => setShowPricing(false)}
          onUpgrade={(subId) => { activatePro(subId); setShowPricing(false); }}
        />
      )}
    </>
  );

  // Uploader
  return (
    <>
      <Uploader onFile={handleFile} isPro={isPro} proLoading={proLoading} onUpgrade={() => setShowPricing(true)} />
      {showPricing && (
        <PricingModal
          onClose={() => setShowPricing(false)}
          onUpgrade={(subId) => { activatePro(subId); setShowPricing(false); }}
        />
      )}
    </>
  );
}

export default function App() {
  return (
    <>
      <SignedIn>
        <AppContent />
      </SignedIn>
      <SignedOut>
        <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: 'var(--bg)', padding: '2rem' }}>
          <div className="fade-up" style={{ textAlign: 'center', maxWidth: 440 }}>
            <div style={{ width: 52, height: 52, borderRadius: 14, background: 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem', boxShadow: '0 12px 32px rgba(124,109,250,0.35)' }}>
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
              </svg>
            </div>
            <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '2rem', fontWeight: 800, letterSpacing: '-0.03em', marginBottom: '0.5rem' }}>
              DataPulse
            </h1>
            <p style={{ fontSize: '0.75rem', color: 'var(--accent)', fontWeight: 600, letterSpacing: '0.05em', textTransform: 'uppercase', marginBottom: '1rem' }}>
              by Rewrite Labs
            </p>
            <p style={{ color: 'var(--muted)', fontSize: '1rem', lineHeight: 1.6, marginBottom: '2rem' }}>
              Drop any CSV or Excel file and get instant charts, stats, and AI insights. No spreadsheet skills needed.
            </p>
            <SignInButton mode="modal">
              <button style={{
                background: 'var(--accent)', color: 'white', border: 'none',
                borderRadius: 12, padding: '13px 32px', fontSize: '0.9rem',
                fontWeight: 700, cursor: 'pointer', width: '100%',
                boxShadow: '0 8px 24px rgba(124,109,250,0.3)',
              }}>
                Sign In to Get Started
              </button>
            </SignInButton>
            <p style={{ color: 'var(--muted)', fontSize: '0.75rem', marginTop: '1rem' }}>
              Free · 1,000 rows · Pro unlocks unlimited + AI
            </p>
            <p style={{ marginTop: '1.5rem' }}>
              <a href="/legal.html" style={{ color: 'var(--muted)', fontSize: '0.75rem' }}>Privacy &amp; Terms</a>
              {' · '}
              <a href="mailto:rewritelabshq@gmail.com?subject=DataPulse%20Support" style={{ color: 'var(--muted)', fontSize: '0.75rem' }}>Contact Support</a>
            </p>
          </div>
        </div>
      </SignedOut>
    </>
  );
}
