import { useState } from 'react';
import { getInsights } from '../utils/llm';

/* ── Free (BYOK) providers ─────────────────────────────── */
const PROVIDERS = {
  groq:   { label: 'Groq',   placeholder: 'gsk_...', link: 'https://console.groq.com/keys',          linkText: 'Get a free Groq key →' },
  gemini: { label: 'Gemini', placeholder: 'AIza...', link: 'https://aistudio.google.com/app/apikey', linkText: 'Get a free Gemini key →' },
};

function Spinner() {
  return (
    <svg style={{ animation: 'spin 0.9s linear infinite', width: 14, height: 14, flexShrink: 0 }}
      viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" opacity="0.2" />
      <path fill="currentColor" opacity="0.8" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
    </svg>
  );
}

/* ── Pro: server-side AI + follow-up questions ─────────── */
function ProInsights({ summary, fileName, getSubscriptionId, onUpgrade }) {
  const [insight,  setInsight]  = useState('');
  const [loading,  setLoading]  = useState(false);
  const [error,    setError]    = useState('');
  const [done,     setDone]     = useState(false);
  const [question, setQuestion] = useState('');
  const [qLoading, setQLoading] = useState(false);
  const [answers,  setAnswers]  = useState([]);

  async function analyze(q = null) {
    const setter = q ? setQLoading : setLoading;
    setter(true); setError('');
    try {
      const subscriptionId = getSubscriptionId();
      const r = await fetch('/api/ai-insights', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ summaryData: { fileName, ...summary }, question: q || null, subscriptionId }),
      });
      const data = await r.json();
      if (!r.ok) throw new Error(data.error || 'AI error');
      if (q) { setAnswers(prev => [...prev, { q, a: data.insight }]); setQuestion(''); }
      else   { setInsight(data.insight); setDone(true); }
    } catch (e) { setError(e.message); }
    finally { setter(false); }
  }

  if (!done) return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: '0.75rem' }}>
        <span style={{ fontSize: '0.65rem', color: 'var(--accent)', fontWeight: 700, background: 'rgba(124,109,250,0.12)', padding: '2px 8px', borderRadius: 99, letterSpacing: '0.04em', textTransform: 'uppercase' }}>Pro</span>
        <p style={{ fontSize: '0.82rem', color: 'var(--muted)', margin: 0 }}>One-click analysis — no API key needed.</p>
      </div>
      <button onClick={() => analyze()} disabled={loading} style={{
        padding: '9px 20px', borderRadius: 10, fontWeight: 700, fontSize: '0.82rem',
        cursor: loading ? 'not-allowed' : 'pointer',
        background: loading ? 'var(--bg3)' : 'var(--accent)',
        color: loading ? 'var(--muted)' : 'white', border: 'none',
        display: 'flex', alignItems: 'center', gap: 7,
        boxShadow: loading ? 'none' : '0 4px 14px rgba(124,109,250,0.25)', transition: 'all 0.15s',
      }}>
        {loading ? <><Spinner /> Analyzing…</> : '✦ Analyze with AI'}
      </button>
      {error && <p style={{ fontSize: '0.78rem', color: '#fa6d8a', marginTop: '0.5rem' }}>{error}</p>}
    </div>
  );

  return (
    <div>
      <p style={{ fontSize: '0.9rem', color: 'var(--text)', lineHeight: 1.75, marginBottom: '1rem' }}>{insight}</p>

      {answers.map((item, i) => (
        <div key={i} style={{ marginBottom: '1rem', paddingLeft: '0.75rem', borderLeft: '2px solid rgba(124,109,250,0.3)' }}>
          <p style={{ fontSize: '0.72rem', color: 'var(--accent)', fontWeight: 600, marginBottom: '0.25rem' }}>↳ {item.q}</p>
          <p style={{ fontSize: '0.875rem', color: 'var(--text)', lineHeight: 1.7, margin: 0 }}>{item.a}</p>
        </div>
      ))}

      <div style={{ display: 'flex', gap: 8, marginTop: '0.75rem' }}>
        <input
          type="text" value={question}
          onChange={e => setQuestion(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && question.trim() && analyze(question.trim())}
          placeholder="Ask a follow-up question…"
          style={{ flex: 1, background: 'var(--bg3)', border: '1px solid var(--border2)', borderRadius: 10, padding: '8px 12px', color: 'var(--text)', fontSize: '0.8rem', outline: 'none' }}
        />
        <button onClick={() => question.trim() && analyze(question.trim())} disabled={qLoading || !question.trim()} style={{
          padding: '8px 16px', borderRadius: 10, fontWeight: 600, fontSize: '0.8rem',
          cursor: qLoading || !question.trim() ? 'not-allowed' : 'pointer',
          background: qLoading || !question.trim() ? 'var(--bg3)' : 'var(--accent)',
          color: qLoading || !question.trim() ? 'var(--muted)' : 'white', border: 'none',
          display: 'flex', alignItems: 'center', gap: 6, transition: 'all 0.15s',
        }}>
          {qLoading ? <Spinner /> : 'Ask'}
        </button>
      </div>
      {error && <p style={{ fontSize: '0.78rem', color: '#fa6d8a', marginTop: '0.5rem' }}>{error}</p>}
      <button onClick={() => { setDone(false); setInsight(''); setAnswers([]); setError(''); }}
        style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--muted)', fontSize: '0.72rem', padding: 0, marginTop: '0.75rem' }}>
        ↩ Re-analyze
      </button>
    </div>
  );
}

/* ── Free: BYOK ─────────────────────────────────────────── */
function FreeInsights({ summary, fileName, onUpgrade }) {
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
      setInsight(result); setDone(true);
    } catch (e) { setError(e.message || 'Failed. Check your API key.'); }
    finally { setLoading(false); }
  }

  if (done && insight) return (
    <div>
      <p style={{ fontSize: '0.9rem', color: 'var(--text)', lineHeight: 1.75, marginBottom: '0.75rem' }}>{insight}</p>
      <div style={{ background: 'rgba(124,109,250,0.06)', border: '1px solid rgba(124,109,250,0.15)', borderRadius: 8, padding: '8px 12px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginBottom: '0.75rem' }}>
        <p style={{ fontSize: '0.75rem', color: 'var(--muted)', margin: 0 }}>Want to ask follow-up questions?</p>
        <button onClick={onUpgrade} style={{ background: 'var(--accent)', color: 'white', border: 'none', borderRadius: 6, padding: '3px 10px', fontSize: '0.72rem', fontWeight: 600, cursor: 'pointer', whiteSpace: 'nowrap' }}>Go Pro →</button>
      </div>
      <button onClick={() => { setDone(false); setInsight(''); setApiKey(''); setError(''); }}
        style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--muted)', fontSize: '0.72rem', padding: 0 }}>
        ↩ Analyze again
      </button>
    </div>
  );

  return (
    <div>
      <p style={{ fontSize: '0.82rem', color: 'var(--muted)', marginBottom: '0.75rem', lineHeight: 1.6 }}>
        Add a free API key for AI analysis.{' '}
        <button onClick={onUpgrade} style={{ background: 'none', border: 'none', color: 'var(--accent)', fontSize: '0.82rem', cursor: 'pointer', padding: 0, fontWeight: 600 }}>
          Or upgrade to Pro — no key needed.
        </button>
      </p>
      <div style={{ display: 'flex', gap: 6, marginBottom: '0.75rem' }}>
        {Object.entries(PROVIDERS).map(([key, val]) => (
          <button key={key} onClick={() => { setProvider(key); setApiKey(''); setError(''); }}
            style={{ padding: '4px 14px', borderRadius: 8, fontSize: '0.75rem', fontWeight: 600, cursor: 'pointer', border: `1px solid ${provider === key ? 'var(--accent)' : 'var(--border)'}`, background: provider === key ? 'rgba(124,109,250,0.1)' : 'transparent', color: provider === key ? 'var(--accent)' : 'var(--muted)', transition: 'all 0.15s' }}>
            {val.label}
          </button>
        ))}
      </div>
      <div style={{ display: 'flex', gap: 8 }}>
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', background: 'var(--bg3)', border: '1px solid var(--border2)', borderRadius: 10, padding: '0 12px', gap: 8 }}>
          <input type={showKey ? 'text' : 'password'} value={apiKey}
            onChange={e => { setApiKey(e.target.value); setError(''); }}
            placeholder={p.placeholder} onKeyDown={e => e.key === 'Enter' && analyze()}
            style={{ flex: 1, background: 'none', border: 'none', outline: 'none', color: 'var(--text)', fontSize: '0.8rem', padding: '9px 0', fontFamily: 'monospace' }} />
          <button onClick={() => setShowKey(v => !v)}
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--muted)', fontSize: '0.7rem', padding: '4px 0', flexShrink: 0 }}>
            {showKey ? 'hide' : 'show'}
          </button>
        </div>
        <button onClick={analyze} disabled={loading || !apiKey.trim()} style={{
          padding: '9px 18px', borderRadius: 10, fontWeight: 700, fontSize: '0.8rem',
          whiteSpace: 'nowrap', border: 'none',
          cursor: loading || !apiKey.trim() ? 'not-allowed' : 'pointer',
          background: loading || !apiKey.trim() ? 'var(--bg3)' : 'var(--accent)',
          color: loading || !apiKey.trim() ? 'var(--muted)' : 'white',
          display: 'flex', alignItems: 'center', gap: 7, transition: 'all 0.15s',
          boxShadow: loading || !apiKey.trim() ? 'none' : '0 4px 14px rgba(124,109,250,0.25)',
        }}>
          {loading ? <><Spinner /> Analyzing…</> : 'Analyze'}
        </button>
      </div>
      {error && <p style={{ fontSize: '0.78rem', color: '#fa6d8a', marginTop: '0.5rem' }}>{error}</p>}
      <a href={p.link} target="_blank" rel="noopener noreferrer"
        style={{ display: 'inline-block', marginTop: '0.5rem', fontSize: '0.72rem', color: 'var(--muted)', textDecoration: 'none' }}>
        {p.linkText}
      </a>
    </div>
  );
}

/* ── Main export ─────────────────────────────────────────── */
export default function AIInsights({ summary, fileName, isPro, getSubscriptionId, onUpgrade }) {
  return (
    <div className="fade-up" style={{
      background: 'var(--bg2)', border: '1px solid var(--border2)',
      borderRadius: 'var(--radius)', padding: '1.5rem', marginBottom: '2rem',
      position: 'relative', overflow: 'hidden',
    }}>
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 2, background: 'linear-gradient(90deg, var(--accent), var(--accent2))' }} />
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: '1rem' }}>
        <div style={{ width: 28, height: 28, borderRadius: 8, background: 'rgba(124,109,250,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 013 3L7 19l-4 1 1-4L16.5 3.5z"/>
          </svg>
        </div>
        <p style={{ fontWeight: 700, fontSize: '0.85rem', color: 'var(--text)', margin: 0 }}>AI Insight</p>
        {isPro
          ? <span style={{ marginLeft: 'auto', fontSize: '0.65rem', color: 'var(--accent)', background: 'rgba(124,109,250,0.12)', padding: '2px 10px', borderRadius: 99, border: '1px solid rgba(124,109,250,0.25)', fontWeight: 600 }}>Pro · Groq</span>
          : <span style={{ marginLeft: 'auto', fontSize: '0.65rem', color: 'var(--muted)', background: 'var(--bg3)', padding: '2px 10px', borderRadius: 99, border: '1px solid var(--border)' }}>Bring your own key · Free</span>
        }
      </div>
      {isPro
        ? <ProInsights summary={summary} fileName={fileName} getSubscriptionId={getSubscriptionId} onUpgrade={onUpgrade} />
        : <FreeInsights summary={summary} fileName={fileName} onUpgrade={onUpgrade} />
      }
    </div>
  );
}
