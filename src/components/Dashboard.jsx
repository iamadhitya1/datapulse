import MetricCards from './MetricCards';
import AIInsights from './AIInsights';
import { TimeSeriesChart, BarChartComp, DonutChart, ScatterPlot, GroupedBarChart } from './Charts';

export default function Dashboard({ summary, fileName, onReset }) {
  const { metrics, timeSeriesData, barData, pieData, scatterData, numericCols, categoricalCols, rowCount } = summary;
  const hasMultiMetric = numericCols.length >= 2 && timeSeriesData.length > 0;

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

        <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
          <div style={{ textAlign: 'right', display: 'none', display: 'md-block' }}>
            <p style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text)' }}>{fileName}</p>
            <p style={{ fontSize: '0.65rem', color: 'var(--muted)' }}>{rowCount.toLocaleString()} rows synced</p>
          </div>
          
          <div style={{ display: 'flex', gap: '8px' }}>
            <button 
              onClick={() => window.print()} 
              style={{
                background: 'transparent', border: '1px solid var(--border)',
                color: 'var(--muted)', borderRadius: '8px',
                padding: '6px 12px', fontSize: '0.75rem', cursor: 'pointer', fontWeight: 500
              }}>
              Export PDF
            </button>
            <button onClick={onReset} style={{
              background: 'var(--accent)', border: 'none',
              color: 'white', borderRadius: '8px',
              padding: '6px 14px', fontSize: '0.75rem', cursor: 'pointer', fontWeight: 600,
              boxShadow: '0 4px 12px rgba(124,109,250,0.2)'
            }}>
              New File
            </button>
          </div>
        </div>
      </header>

      <main style={{ maxWidth: 1200, margin: '0 auto', padding: '3rem 1.5rem' }}>
        <div className="fade-up" style={{ marginBottom: '2rem' }}>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(1.4rem, 4vw, 2rem)', fontWeight: 800, letterSpacing: '-0.03em', marginBottom: '0.3rem' }}>
            {fileName}
          </h1>
          <p style={{ color: 'var(--muted)', fontSize: '0.85rem' }}>
            {rowCount.toLocaleString()} rows
            {categoricalCols.length > 0 && ` · grouped by ${categoricalCols[0].col}`}
            {` · ${numericCols.length} numeric column${numericCols.length !== 1 ? 's' : ''}`}
          </p>
        </div>

        <AIInsights summary={{ metrics, barData, numericCols, categoricalCols, rowCount }} fileName={fileName} />

        <MetricCards metrics={metrics} />

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(480px, 1fr))',
          gap: 24,
          marginTop: '1.5rem'
        }}>
          {timeSeriesData.length > 0 && (
            <TimeSeriesChart data={timeSeriesData} numericCols={numericCols} />
          )}

          {barData.length > 0 && (
            <BarChartComp data={barData} label={categoricalCols[0]?.col} />
          )}

          {pieData.length > 0 && (
            <DonutChart data={pieData} />
          )}

          {scatterData.length > 0 && numericCols.length >= 2 && (
            <ScatterPlot data={scatterData} numericCols={numericCols} />
          )}

          {hasMultiMetric && (
            <GroupedBarChart data={timeSeriesData} numericCols={numericCols} />
          )}
        </div>

        {metrics.length === 0 && barData.length === 0 && (
          <div style={{ textAlign: 'center', padding: '6rem 2rem', background: 'var(--bg2)', borderRadius: '24px', border: '1px dashed var(--border)', marginTop: '2rem' }}>
            <p style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: '0.5rem' }}>No numeric data signals detected</p>
            <p style={{ color: 'var(--muted)', fontSize: '0.875rem', maxWidth: '350px', margin: '0 auto' }}>
              This system requires numeric inputs to architect charts. Please try a dataset with quantitative columns.
            </p>
          </div>
        )}
      </main>
    </div>
  );
}