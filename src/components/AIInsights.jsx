import { useState } from 'react';
import { getInsights } from '../utils/llm';

const PROVIDERS = {
  groq:   { label: 'Groq (Free)',   placeholder: 'gsk_...', link: 'https://console.groq.com/keys',          linkText: 'Get a free Groq key →' },
  gemini: { label: 'Gemini (Free)', placeholder: 'AIza...', link: 'https://aistudio.google.com/app/apikey', linkText: 'Get a free Gemini key →' },
};

function Spinner() {
  return (
    <svg style={{ animation: 'spin 0.9s linear infinite', width: 14, height: 14, flexShrink: 0 }}
      viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" opacity="0.2" />
      <path fill="currentColor" opacity="0.8"
        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
    </svg>
  );
}

export default function AIInsights({ summary, fileName }) {
  const [provider, setProvider] = useState('groq');
  const [apiKey,   setApiKey]   = useState('');
  const [showKey,  setShowKey]  = useState(false);
  const [insight,  setInsight]  = useState('');
  const [loading,  setLoading]  = useState(false);
  const [error,    setError]    = useState('');
  const [done,     setDone]     = useState(false);

  const p = PROVIDERS[provider];

  async function analyze() {
    if (!apiKey.trim()) { setError('Enter an API key first.'); return; }
    setLoading(true); setError(''); setInsight('');
    try {
      const result = await getInsights(provider, apiKey.trim(), { fileName, ...summary });
      setInsight(result);
      setDone(true);
    } catch (e) {
      setError(e.message || 'Failed to get insights. Check your API key.');
    } finally { setLoading(false); }
  }

  return (
    <div className="fade-up" style={{
      background: 'var(--bg2)',
      border: '1px solid var(--border2)',
      borderRadius: 'var(--radius)',
      padding: '1.5rem',
      marginBottom: '2rem',
      position: 'relative',
      overflow: 'hidden',
    }}>
      {/* Top accent gradient line */}
      <div style={{
        position: 'absolute', top: 0, left: 0, right: 0, height: 2,
        background: 'linear-gradient(90deg, var(--accent), var(--accent2))',
      }} />

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: '1rem' }}>
        <div style={{
          width: 28, height: 28, borderRadius: 8,
          background: 'rgba(124,109,250,0.12)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none"
            stroke="var(--accent)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 013 3L7 19l-4 1 1-4L16.5 3.5z"/>
          </svg>
        </div>
        <p style={{ fontWeight: 700, fontSize: '0.85rem', color: 'var(--text)', margin: 0 }}>
          AI Insight
        </p>
        <span style={{
          marginLeft: 'auto', fontSize: '0.65rem', color: 'var(--muted)',
          background: 'var(--bg3)', padding: '2px 10px', borderRadius: 99,
          border: '1px solid var(--border)',
        }}>
          Bring your own key · Free
        </span>
      </div>

      {/* ── Result state ── */}
      {done && insight ? (
        <div>
          <p style={{ fontSize: '0.9rem', color: 'var(--text)', lineHeight: 1.75, marginBottom: '1rem' }}>
            {insight}
          </p>
          <button
            onClick={() => { setDone(false); setInsight(''); setApiKey(''); setError(''); }}
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--muted)', fontSize: '0.75rem', padding: 0 }}>
            ↩ Analyze again
          </button>
        </div>

      ) : (
        /* ── Input state ── */
        <div>
          <p style={{ fontSize: '0.85rem', color: 'var(--muted)', marginBottom: '1rem', lineHeight: 1.6 }}>
            Add a free API key to get a plain English summary of what your data actually means.
          </p>

          {/* Provider selector */}
          <div style={{ display: 'flex', gap: 6, marginBottom: '0.75rem' }}>
            {Object.entries(PROVIDERS).map(([key, val]) => (
              <button key={key}
                onClick={() => { setProvider(key); setApiKey(''); setError(''); }}
                style={{
                  padding: '4px 14px', borderRadius: 8, fontSize: '0.75rem',
                  fontWeight: 600, cursor: 'pointer',
                  border: `1px solid ${provider === key ? 'var(--accent)' : 'var(--border)'}`,
                  background: provider === key ? 'rgba(124,109,250,0.1)' : 'transparent',
                  color: provider === key ? 'var(--accent)' : 'var(--muted)',
                  transition: 'all 0.15s',
                }}>
                {val.label}
              </button>
            ))}
          </div>

          {/* Key input + Analyze button */}
          <div style={{ display: 'flex', gap: 8 }}>
            <div style={{
              flex: 1, display: 'flex', alignItems: 'center',
              background: 'var(--bg3)', border: '1px solid var(--border2)',
              borderRadius: 10, padding: '0 12px', gap: 8,
            }}>
              <input
                type={showKey ? 'text' : 'password'}
                value={apiKey}
                onChange={e => { setApiKey(e.target.value); setError(''); }}
                placeholder={p.placeholder}
                onKeyDown={e => e.key === 'Enter' && analyze()}
                style={{
                  flex: 1, background: 'none', border: 'none', outline: 'none',
                  color: 'var(--text)', fontSize: '0.8rem', padding: '9px 0',
                  fontFamily: 'monospace',
                }}
              />
              <button onClick={() => setShowKey(v => !v)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--muted)', fontSize: '0.7rem', padding: '4px 0', flexShrink: 0 }}>
                {showKey ? 'hide' : 'show'}
              </button>
            </div>
            <button
              onClick={analyze}
              disabled={loading || !apiKey.trim()}
              style={{
                padding: '9px 18px', borderRadius: 10, fontWeight: 700,
                fontSize: '0.8rem', whiteSpace: 'nowrap',
                cursor: loading || !apiKey.trim() ? 'not-allowed' : 'pointer',
                background: loading || !apiKey.trim() ? 'var(--bg3)' : 'var(--accent)',
                border: 'none',
                color: loading || !apiKey.trim() ? 'var(--muted)' : 'white',
                display: 'flex', alignItems: 'center', gap: 7,
                transition: 'all 0.15s',
                boxShadow: loading || !apiKey.trim() ? 'none' : '0 4px 14px rgba(124,109,250,0.25)',
              }}>
              {loading ? <><Spinner /> Analyzing…</> : 'Analyze'}
            </button>
          </div>

          {error && (
            <p style={{ fontSize: '0.78rem', color: 'var(--accent2)', marginTop: '0.5rem' }}>{error}</p>
          )}

          <a href={p.link} target="_blank" rel="noopener noreferrer"
            style={{ display: 'inline-block', marginTop: '0.6rem', fontSize: '0.72rem', color: 'var(--muted)', textDecoration: 'none' }}>
            {p.linkText}
          </a>
        </div>
      )}
    </div>
  );
}
