import MetricCards from './MetricCards';
import AIInsights from './AIInsights';
import { TimeSeriesChart, BarChartComp, DonutChart, ScatterPlot, GroupedBarChart } from './Charts';
import { SignedIn, UserButton } from '@clerk/clerk-react';
import { formatLabel } from '../utils/parseFile';

export default function Dashboard({ summary, fileName, onReset, isPro, proLoading, getSubscriptionId, onUpgrade }) {
  const { metrics, timeSeriesData, barData, pieData, scatterData, numericCols, categoricalCols, rowCount } = summary;
  const hasMultiMetric = numericCols.length >= 2 && timeSeriesData.length > 0;

  const catLabel = categoricalCols[0] ? formatLabel(categoricalCols[0].col) : null;
  const num0Label = numericCols[0] ? formatLabel(numericCols[0].col) : null;
  const num1Label = numericCols[1] ? formatLabel(numericCols[1].col) : num0Label;

  return (
    <div style={{ minHeight: '100vh', padding: '0 0 4rem' }}>
      <header style={{
        borderBottom: '1px solid var(--border)',
        padding: '0.75rem 2rem',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        position: 'sticky', top: 0, background: 'rgba(10,10,15,0.8)',
        backdropFilter: 'blur(16px)', zIndex: 10,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ width: 32, height: 32, borderRadius: 8, background: 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
            </svg>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1 }}>
            <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '0.95rem', letterSpacing: '-0.01em' }}>DataPulse</span>
            <span style={{ fontSize: '0.6rem', color: 'var(--muted)', fontWeight: 500, letterSpacing: '0.04em', textTransform: 'uppercase', marginTop: '2px' }}>by Rewrite Labs</span>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            {!isPro && !proLoading && (
              <button onClick={onUpgrade} style={{
                background: 'rgba(124,109,250,0.1)', border: '1px solid rgba(124,109,250,0.3)',
                color: 'var(--accent)', borderRadius: '8px',
                padding: '6px 12px', fontSize: '0.72rem', cursor: 'pointer', fontWeight: 600,
              }}>
                Upgrade Pro
              </button>
            )}
            <button onClick={onReset} style={{
              background: 'var(--accent)', border: 'none',
              color: 'white', borderRadius: '8px',
              padding: '6px 14px', fontSize: '0.75rem', cursor: 'pointer', fontWeight: 600,
              boxShadow: '0 4px 12px rgba(124,109,250,0.2)'
            }}>
              New File
            </button>
            <a href="/legal.html" style={{
              fontSize: '0.75rem', color: 'var(--muted)', textDecoration: 'none',
              border: '1px solid var(--border)', borderRadius: 8, padding: '6px 12px',
            }}>
              Privacy &amp; Terms
            </a>
            <a href="mailto:rewritelabshq@gmail.com?subject=DataPulse%20Support" style={{
              fontSize: '0.75rem', color: 'var(--muted)', textDecoration: 'none',
              border: '1px solid var(--border)', borderRadius: 8, padding: '6px 12px',
            }}>
              Contact Support
            </a>
            <SignedIn><UserButton afterSignOutUrl="/" /></SignedIn>
          </div>
        </div>
      </header>

      <main style={{ maxWidth: 1200, margin: '0 auto', padding: '3rem 1.5rem' }}>

        {/* File title + plain-language summary */}
        <div className="fade-up" style={{ marginBottom: '1.5rem' }}>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(1.4rem, 4vw, 2rem)', fontWeight: 800, letterSpacing: '-0.03em', marginBottom: '0.5rem' }}>
            {fileName}
          </h1>
          <p style={{ color: 'var(--muted)', fontSize: '0.85rem', lineHeight: 1.6 }}>
            We found <strong style={{ color: 'var(--text)' }}>{rowCount.toLocaleString()} rows</strong> of data
            {numericCols.length > 0 && (
              <> with <strong style={{ color: 'var(--text)' }}>{numericCols.length} numeric column{numericCols.length !== 1 ? 's' : ''}</strong> we can measure</>
            )}
            {catLabel && (
              <> and rows grouped by <strong style={{ color: 'var(--text)' }}>{catLabel}</strong></>
            )}.
          </p>
        </div>

        {/* Data-at-a-glance chips */}
        <div className="fade-up-1" style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: '2rem' }}>
          <Chip icon="📋" label={`${rowCount.toLocaleString()} rows`} />
          {numericCols.length > 0 && (
            <Chip
              icon="📊"
              label={`Numbers: ${numericCols.slice(0, 3).map(c => formatLabel(c.col)).join(', ')}${numericCols.length > 3 ? ` +${numericCols.length - 3} more` : ''}`}
            />
          )}
          {catLabel && (
            <Chip icon="🏷️" label={`Category: ${catLabel}`} />
          )}
        </div>

        <AIInsights
          summary={{ metrics, barData, numericCols, categoricalCols, rowCount }}
          fileName={fileName}
          isPro={isPro}
          proLoading={proLoading}
          getSubscriptionId={getSubscriptionId}
          onUpgrade={onUpgrade}
        />

        {/* Section header for metrics */}
        {metrics.length > 0 && (
          <div style={{ marginBottom: '1rem' }}>
            <p style={{ fontSize: '0.7rem', color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.1em', fontWeight: 600 }}>
              Key Numbers at a Glance
            </p>
          </div>
        )}

        <MetricCards metrics={metrics} />

        {/* Charts */}
        {(barData.length > 0 || pieData.length > 0) && (
          <div style={{ marginBottom: '1rem' }}>
            <p style={{ fontSize: '0.7rem', color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.1em', fontWeight: 600 }}>
              Visual Breakdown
            </p>
          </div>
        )}

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(480px, 100%), 1fr))',
          gap: 24,
          marginTop: '0.5rem'
        }}>
          {barData.length > 0 && (
            <BarChartComp data={barData} catLabel={catLabel} numLabel={num0Label} />
          )}

          {pieData.length > 0 && (
            <DonutChart data={pieData} catLabel={catLabel} numLabel={num1Label} />
          )}

          {isPro ? (
            <>
              {timeSeriesData.length > 0 && (
                <TimeSeriesChart data={timeSeriesData} numericCols={numericCols} />
              )}
              {scatterData.length > 0 && numericCols.length >= 2 && (
                <ScatterPlot data={scatterData} numericCols={numericCols} />
              )}
              {hasMultiMetric && (
                <GroupedBarChart data={timeSeriesData} numericCols={numericCols} />
              )}
            </>
          ) : (timeSeriesData.length > 0 || (scatterData.length > 0 && numericCols.length >= 2)) && (
            <div style={{
              background: 'var(--bg2)', border: '1px dashed var(--border2)',
              borderRadius: 'var(--radius)', padding: '3rem 2rem',
              display: 'flex', flexDirection: 'column', alignItems: 'center',
              justifyContent: 'center', gap: '0.75rem', textAlign: 'center',
            }}>
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" style={{ opacity: 0.6 }}>
                <rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>
              </svg>
              <p style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--text)', margin: 0 }}>
                More charts available on Pro
              </p>
              <p style={{ color: 'var(--muted)', fontSize: '0.8rem', maxWidth: 280, margin: 0 }}>
                Unlock trend lines, scatter plots, and side-by-side comparisons with a Pro plan.
              </p>
              <button onClick={onUpgrade} style={{
                marginTop: '0.25rem', background: 'var(--accent)', color: 'white',
                border: 'none', borderRadius: 8, padding: '8px 20px',
                fontSize: '0.8rem', fontWeight: 700, cursor: 'pointer',
                boxShadow: '0 4px 14px rgba(124,109,250,0.25)',
              }}>Upgrade to Pro</button>
            </div>
          )}
        </div>

        {metrics.length === 0 && barData.length === 0 && (
          <div style={{ textAlign: 'center', padding: '6rem 2rem', background: 'var(--bg2)', borderRadius: '24px', border: '1px dashed var(--border)', marginTop: '2rem' }}>
            <p style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: '0.5rem' }}>No numbers found in your file</p>
            <p style={{ color: 'var(--muted)', fontSize: '0.875rem', maxWidth: '380px', margin: '0 auto', lineHeight: 1.6 }}>
              DataPulse works best with files that have numeric columns (like sales figures, scores, or counts). Try uploading a file with at least one column of numbers.
            </p>
          </div>
        )}
      </main>
    </div>
  );
}

function Chip({ icon, label }) {
  return (
    <div style={{
      display: 'inline-flex', alignItems: 'center', gap: 6,
      background: 'var(--bg2)', border: '1px solid var(--border)',
      borderRadius: 99, padding: '4px 12px',
      fontSize: '0.72rem', color: 'var(--muted)', fontWeight: 500,
    }}>
      <span style={{ fontSize: '0.8rem' }}>{icon}</span>
      {label}
    </div>
  );
}
