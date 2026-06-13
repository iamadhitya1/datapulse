import { useState } from 'react';
import { useUser } from '@clerk/clerk-react';

// ── Fill these in after creating plans in Razorpay dashboard ──
const MONTHLY_PLAN_ID = 'plan_Suoa3kHIOeZMHI';   // ← replace
const YEARLY_PLAN_ID  = 'plan_SuoafZL3ajHAJA';    // ← replace
const RAZORPAY_KEY    = import.meta.env.VITE_RAZORPAY_KEY_ID;

export default function PricingModal({ onClose, onUpgrade }) {
  const { user } = useUser();
  const [plan,    setPlan]    = useState('monthly');
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState('');

  async function handleCheckout() {
    setLoading(true); setError('');
    try {
      const planId = plan === 'yearly' ? YEARLY_PLAN_ID : MONTHLY_PLAN_ID;
      const r = await fetch('/api/create-subscription', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ planId, planType: plan }),
      });
      const { subscriptionId, error: err } = await r.json();
      if (err) throw new Error(err);

      const rzp = new window.Razorpay({
        key: RAZORPAY_KEY,
        subscription_id: subscriptionId,
        name: 'DataPulse',
        description: `Pro ${plan === 'yearly' ? 'Yearly' : 'Monthly'}`,
        prefill: { email: user?.primaryEmailAddress?.emailAddress || '' },
        theme: { color: '#7c6dfa' },
        handler: async (response) => {
          const v = await fetch('/api/verify-payment', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(response),
          });
          const vd = await v.json();
          if (vd.ok) { onUpgrade(subscriptionId); }
          else { setError('Payment verification failed. Contact rewritelabshq@gmail.com'); }
        },
        modal: { ondismiss: () => setLoading(false) },
      });
      rzp.open();
    } catch (e) {
      setError(e.message);
      setLoading(false);
    }
  }

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 1000,
      background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(8px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: '1rem',
    }} onClick={e => e.target === e.currentTarget && onClose()}>
      <div style={{
        background: 'var(--bg2)', border: '1px solid var(--border2)',
        borderRadius: '24px', padding: '2rem', width: '100%', maxWidth: 420,
        position: 'relative', overflow: 'hidden',
      }}>
        {/* Accent line */}
        <div style={{
          position: 'absolute', top: 0, left: 0, right: 0, height: 2,
          background: 'linear-gradient(90deg, var(--accent), var(--accent2))',
        }} />

        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: '1.25rem' }}>
          <div style={{
            width: 32, height: 32, borderRadius: 8,
            background: 'rgba(124,109,250,0.15)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none"
              stroke="var(--accent)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
            </svg>
          </div>
          <div>
            <p style={{ fontWeight: 800, fontSize: '1rem', fontFamily: 'var(--font-display)', margin: 0 }}>
              DataPulse Pro
            </p>
            <p style={{ fontSize: '0.7rem', color: 'var(--muted)', margin: 0 }}>
              Unlock the full power of your data
            </p>
          </div>
          <button onClick={onClose} style={{
            marginLeft: 'auto', background: 'none', border: 'none',
            cursor: 'pointer', color: 'var(--muted)', fontSize: '1.1rem', lineHeight: 1,
          }}>✕</button>
        </div>

        {/* Features */}
        {[
          ['Unlimited rows', 'Analyze files with 100k+ rows accurately'],
          ['One-click AI insights', 'No API key needed — powered by Groq on our servers'],
          ['Ask anything', 'Follow-up questions about your data in plain English'],
          ['All 5 chart types', 'Time series, scatter plots, grouped bar charts unlocked'],
        ].map(([title, desc]) => (
          <div key={title} style={{ display: 'flex', gap: 10, marginBottom: '0.75rem', alignItems: 'flex-start' }}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none"
              stroke="var(--accent)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
              style={{ marginTop: 2, flexShrink: 0 }}>
              <polyline points="20 6 9 17 4 12"/>
            </svg>
            <div>
              <p style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text)', margin: 0 }}>{title}</p>
              <p style={{ fontSize: '0.75rem', color: 'var(--muted)', margin: 0 }}>{desc}</p>
            </div>
          </div>
        ))}

        {/* Plan toggle */}
        <div style={{
          display: 'flex', gap: 8, marginTop: '1.25rem', marginBottom: '1rem',
          background: 'var(--bg3)', borderRadius: 10, padding: 4,
        }}>
          {['monthly', 'yearly'].map(p => (
            <button key={p} onClick={() => setPlan(p)} style={{
              flex: 1, padding: '7px 0', borderRadius: 8, fontSize: '0.8rem',
              fontWeight: 600, cursor: 'pointer', border: 'none',
              background: plan === p ? 'var(--accent)' : 'transparent',
              color: plan === p ? 'white' : 'var(--muted)',
              transition: 'all 0.15s',
            }}>
              {p === 'monthly' ? '₹199 / month' : '₹1,499 / year'}
              {p === 'yearly' && (
                <span style={{
                  marginLeft: 6, fontSize: '0.65rem',
                  background: 'rgba(255,255,255,0.2)', padding: '1px 6px', borderRadius: 99,
                }}>Save 37%</span>
              )}
            </button>
          ))}
        </div>

        <button
          onClick={handleCheckout}
          disabled={loading}
          style={{
            width: '100%', padding: '12px', borderRadius: 12,
            background: loading ? 'var(--bg3)' : 'var(--accent)',
            color: loading ? 'var(--muted)' : 'white',
            border: 'none', fontWeight: 700, fontSize: '0.9rem',
            cursor: loading ? 'not-allowed' : 'pointer',
            boxShadow: loading ? 'none' : '0 6px 20px rgba(124,109,250,0.3)',
            transition: 'all 0.2s',
          }}>
          {loading ? 'Opening checkout…' : 'Upgrade to Pro →'}
        </button>

        {error && (
          <p style={{ fontSize: '0.75rem', color: '#fa6d8a', marginTop: '0.5rem', textAlign: 'center' }}>
            {error}
          </p>
        )}

        <p style={{ fontSize: '0.7rem', color: 'var(--muted)', textAlign: 'center', marginTop: '0.75rem' }}>
          7-day money-back guarantee · Cancel anytime · rewritelabshq@gmail.com
        </p>
      </div>
    </div>
  );
}
