const COLORS = ['var(--accent)', 'var(--accent2)', 'var(--accent3)', 'var(--accent4)', '#a78bfa', '#60a5fa'];
const COLORS_RAW = ['#7c6dfa', '#fa6d8a', '#6dfabc', '#fac96d', '#a78bfa', '#60a5fa'];

export default function MetricCards({ metrics }) {
  if (!metrics || metrics.length === 0) return null;

  return (
    <div style={{
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
      gap: 16,
      marginBottom: '2.5rem'
    }}>
      {metrics.map((m, i) => {
        const color = COLORS_RAW[i % COLORS_RAW.length];
        const cssColor = COLORS[i % COLORS.length];

        // Position avg as % between min and max for the range bar
        const range = (m.max ?? 0) - (m.min ?? 0);
        const avgPct = range > 0
          ? Math.max(4, Math.min(96, ((m.value - m.min) / range) * 100))
          : 50;

        return (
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
            {/* Accent top bar */}
            <div style={{
              position: 'absolute', top: 0, left: 0, width: '100%', height: '3px',
              background: cssColor, opacity: 0.8
            }} />

            <div>
              {/* Column name */}
              <p style={{
                fontSize: '0.65rem',
                color: 'var(--muted)',
                textTransform: 'uppercase',
                letterSpacing: '0.12em',
                fontWeight: 700,
                marginBottom: '0.5rem'
              }}>
                {m.label}
              </p>

              {/* Average value — big number */}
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
              <p style={{ fontSize: '0.68rem', color: 'var(--muted)', marginTop: '0.3rem' }}>
                average
              </p>
            </div>

            {/* Visual range bar — shows where the average sits */}
            {m.min != null && m.max != null && (
              <div style={{ margin: '1.25rem 0 0.75rem' }}>
                <div style={{ position: 'relative', height: 4, background: 'rgba(255,255,255,0.06)', borderRadius: 2 }}>
                  {/* Filled portion up to avg */}
                  <div style={{
                    position: 'absolute', left: 0, top: 0,
                    width: `${avgPct}%`, height: '100%',
                    background: `linear-gradient(90deg, ${color}30, ${color}80)`,
                    borderRadius: 2
                  }} />
                  {/* Avg dot */}
                  <div style={{
                    position: 'absolute',
                    left: `${avgPct}%`,
                    top: '50%',
                    transform: 'translate(-50%, -50%)',
                    width: 10, height: 10,
                    borderRadius: '50%',
                    background: color,
                    boxShadow: `0 0 8px ${color}80`
                  }} />
                </div>
              </div>
            )}

            {/* Lowest / Highest row */}
            <div style={{
              paddingTop: '0.75rem',
              borderTop: '1px solid rgba(255,255,255,0.03)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <span style={{ fontSize: '0.58rem', color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Lowest</span>
                <span style={{ fontSize: '0.82rem', fontWeight: 600, color: '#60a5fa' }}>{fmt(m.min)}</span>
              </div>
              <div style={{ fontSize: '0.6rem', color: 'rgba(255,255,255,0.12)' }}>—</div>
              <div style={{ display: 'flex', flexDirection: 'column', textAlign: 'right' }}>
                <span style={{ fontSize: '0.58rem', color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Highest</span>
                <span style={{ fontSize: '0.82rem', fontWeight: 600, color: '#6dfabc' }}>{fmt(m.max)}</span>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function fmt(n) {
  if (n == null) return '—';
  const absN = Math.abs(n);
  if (absN >= 1_000_000) return (n / 1_000_000).toFixed(1) + 'M';
  if (absN >= 1_000) return (n / 1_000).toFixed(1) + 'K';
  return (Math.round(n * 100) / 100).toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 2 });
}
