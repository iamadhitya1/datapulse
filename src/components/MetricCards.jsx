const COLORS = ['var(--accent)', 'var(--accent2)', 'var(--accent3)', 'var(--accent4)', '#a78bfa', '#60a5fa'];

export default function MetricCards({ metrics }) {
  if (!metrics || metrics.length === 0) return null;

  return (
    <div style={{ 
      display: 'grid', 
      gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', 
      gap: 16, 
      marginBottom: '2.5rem' 
    }}>
      {metrics.map((m, i) => (
        <div
          key={m.label}
          className={`fade-up-${i + 1} card-hover`}
          style={{
            background: 'var(--bg2)',
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius)',
            padding: '1.5rem',
            position: 'relative',
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            transition: 'transform 0.2s ease, border-color 0.2s ease'
          }}
        >
          {/* Accent indicator - subtle top bar */}
          <div style={{ 
            position: 'absolute', 
            top: 0, 
            left: 0, 
            width: '100%', 
            height: '3px', 
            background: COLORS[i % COLORS.length],
            opacity: 0.8
          }} />

          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
              <p style={{ 
                fontSize: '0.65rem', 
                color: 'var(--muted)', 
                textTransform: 'uppercase', 
                letterSpacing: '0.12em', 
                fontWeight: 700 
              }}>
                {m.label} <span style={{ opacity: 0.5 }}>/ AVG</span>
              </p>
              {/* Subtle sparkline-style icon placeholder for 'Pro' look */}
              <div style={{ opacity: 0.3 }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={COLORS[i % COLORS.length]} strokeWidth="2.5">
                   <path d="M23 6l-9.5 9.5-5-5L1 18" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
            </div>

            <p style={{ 
              fontFamily: 'var(--font-display)', 
              fontSize: '2rem', 
              fontWeight: 800, 
              color: 'var(--text)', 
              letterSpacing: '-0.03em',
              lineHeight: 1
            }}>
              {m.formatted}
            </p>
          </div>

          <div style={{ 
            marginTop: '1.5rem', 
            paddingTop: '1rem', 
            borderTop: '1px solid rgba(255,255,255,0.03)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontSize: '0.6rem', color: 'var(--muted)', textTransform: 'uppercase' }}>Range Min</span>
              <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text)' }}>{fmt(m.min)}</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', textAlign: 'right' }}>
              <span style={{ fontSize: '0.6rem', color: 'var(--muted)', textTransform: 'uppercase' }}>Range Max</span>
              <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text)' }}>{fmt(m.max)}</span>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function fmt(n) {
  if (n == null) return '—';
  const absN = Math.abs(n);
  if (absN >= 1_000_000) return (n / 1_000_000).toFixed(1) + 'M';
  if (absN >= 1_000) return (n / 1_000).toFixed(1) + 'K';
  // Standardizing to 2 decimal places for accuracy without clutter
  return (Math.round(n * 100) / 100).toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 2 });
}