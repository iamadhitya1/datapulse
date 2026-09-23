import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  ScatterChart, Scatter, AreaChart, Area,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';

const COLORS = ['#7c6dfa', '#fa6d8a', '#6dfabc', '#fac96d', '#a78bfa', '#60a5fa'];
const GRID = { stroke: 'rgba(255,255,255,0.03)', strokeDasharray: '3 3' };
const AXIS = {
  tick: { fill: '#6b6b80', fontSize: 10, fontWeight: 500 },
  axisLine: false,
  tickLine: false,
  interval: 'preserveStartEnd'
};

const TT = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      background: 'rgba(17, 17, 24, 0.95)',
      backdropFilter: 'blur(8px)',
      border: '1px solid var(--border2)',
      borderRadius: 12,
      padding: '12px 16px',
      boxShadow: '0 10px 30px rgba(0,0,0,0.4)',
      zIndex: 100
    }}>
      {label && <p style={{ color: 'var(--muted)', marginBottom: 8, fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>{label}</p>}
      {payload.map((p, i) => (
        <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, margin: '4px 0' }}>
          <div style={{ width: 8, height: 8, borderRadius: '50%', background: p.color }} />
          <p style={{ color: '#f0f0f5', fontSize: 13, margin: 0 }}>
            <span style={{ opacity: 0.8, fontWeight: 400 }}>{p.name}: </span>
            <strong style={{ fontWeight: 700 }}>
              {typeof p.value === 'number'
                ? p.value.toLocaleString(undefined, { maximumFractionDigits: 2 })
                : p.value}
            </strong>
          </p>
        </div>
      ))}
    </div>
  );
};

function Card({ title, subtitle, delay, children, wide }) {
  return (
    <div className={`fade-up-${delay} card-hover`} style={{
      background: 'var(--bg2)', border: '1px solid var(--border)',
      borderRadius: 'var(--radius)', padding: '1.5rem',
      gridColumn: wide ? 'span 2' : 'span 1',
      display: 'flex', flexDirection: 'column'
    }}>
      <div style={{ marginBottom: '1.25rem' }}>
        <p style={{
          fontSize: '0.7rem',
          color: 'var(--accent)',
          textTransform: 'uppercase',
          letterSpacing: '0.12em',
          fontWeight: 700,
          opacity: 0.9
        }}>{title}</p>
        {subtitle && (
          <p style={{
            fontSize: '0.72rem',
            color: 'var(--muted)',
            marginTop: '0.3rem',
            lineHeight: 1.5,
            fontWeight: 400
          }}>{subtitle}</p>
        )}
      </div>
      <div style={{ flexGrow: 1, width: '100%' }}>
        {children}
      </div>
    </div>
  );
}

const formatAxis = (v) => {
  if (Math.abs(v) >= 1_000_000) return (v / 1_000_000).toFixed(1) + 'M';
  if (Math.abs(v) >= 1_000) return (v / 1_000).toFixed(1) + 'K';
  return v;
};

export function TimeSeriesChart({ data, numericCols }) {
  if (!data?.length || !numericCols?.length) return null;
  const cols = numericCols.slice(0, 4);
  return (
    <Card
      title="Changes Over Time"
      subtitle="How each value shifts across rows in your data — rising lines mean increasing values."
      delay={3}
      wide
    >
      <ResponsiveContainer width="100%" height={280}>
        <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
          <defs>
            {cols.map((c, i) => (
              <linearGradient key={c.col} id={`grad${i}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={COLORS[i]} stopOpacity={0.2} />
                <stop offset="95%" stopColor={COLORS[i]} stopOpacity={0} />
              </linearGradient>
            ))}
          </defs>
          <CartesianGrid {...GRID} vertical={false} />
          <XAxis dataKey="label" {...AXIS} padding={{ left: 20, right: 20 }} />
          <YAxis {...AXIS} tickFormatter={formatAxis} />
          <Tooltip content={<TT />} cursor={{ stroke: 'var(--accent)', strokeWidth: 1 }} />
          <Legend iconType="circle" wrapperStyle={{ fontSize: 11, paddingTop: 20, opacity: 0.8 }} />
          {cols.map((c, i) => (
            <Area
              key={c.col}
              type="monotone"
              dataKey={c.col}
              stroke={COLORS[i]}
              strokeWidth={3}
              fill={`url(#grad${i})`}
              dot={false}
              activeDot={{ r: 4, strokeWidth: 0, fill: COLORS[i] }}
              animationDuration={1200}
            />
          ))}
        </AreaChart>
      </ResponsiveContainer>
    </Card>
  );
}

export function BarChartComp({ data, catLabel, numLabel }) {
  if (!data?.length) return null;
  const displayCat = catLabel || 'Category';
  const displayNum = numLabel || 'Value';
  return (
    <Card
      title={`Top ${displayCat}s by ${displayNum}`}
      subtitle={`Which ${displayCat.toLowerCase()} has the highest ${displayNum.toLowerCase()}? Longer bars = bigger values.`}
      delay={4}
    >
      <ResponsiveContainer width="100%" height={280}>
        <BarChart data={data} layout="vertical" margin={{ top: 0, right: 30, left: 10, bottom: 0 }}>
          <CartesianGrid {...GRID} horizontal={false} />
          <XAxis type="number" {...AXIS} tickFormatter={formatAxis} label={{ value: displayNum, position: 'insideBottomRight', offset: -5, fontSize: 9, fill: '#6b6b80' }} />
          <YAxis type="category" dataKey="name" {...AXIS} width={80} />
          <Tooltip content={<TT />} cursor={{ fill: 'rgba(255,255,255,0.02)' }} />
          <Bar dataKey="value" radius={[0, 4, 4, 0]} maxBarSize={20}>
            {data.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} opacity={0.9} />)}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </Card>
  );
}

export function DonutChart({ data, catLabel, numLabel }) {
  if (!data?.length) return null;
  const displayCat = catLabel || 'Category';
  const displayNum = numLabel || 'Value';
  return (
    <Card
      title={`Share of Total — ${displayNum} by ${displayCat}`}
      subtitle={`What percentage does each ${displayCat.toLowerCase()} contribute out of the whole? Hover a slice for details.`}
      delay={5}
    >
      <ResponsiveContainer width="100%" height={280}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="45%"
            innerRadius={70}
            outerRadius={90}
            paddingAngle={5}
            dataKey="value"
            nameKey="name"
            stroke="none"
          >
            {data.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
          </Pie>
          <Tooltip content={<TT />} />
          <Legend iconType="circle" layout="horizontal" verticalAlign="bottom" wrapperStyle={{ fontSize: 11, paddingTop: 10 }} />
        </PieChart>
      </ResponsiveContainer>
    </Card>
  );
}

export function ScatterPlot({ data, numericCols }) {
  if (!data?.length || numericCols?.length < 2) return null;
  const col1 = numericCols[0]?.col || 'X';
  const col2 = numericCols[1]?.col || 'Y';
  return (
    <Card
      title={`${col1} vs ${col2} — Do they move together?`}
      subtitle="Each dot is one row. If dots slope upward left to right, the two values tend to rise together."
      delay={6}
    >
      <ResponsiveContainer width="100%" height={280}>
        <ScatterChart margin={{ top: 20, right: 20, left: -20, bottom: 0 }}>
          <CartesianGrid {...GRID} />
          <XAxis type="number" dataKey="x" name={col1} {...AXIS} tickFormatter={formatAxis} label={{ value: col1, position: 'insideBottomRight', offset: -5, fontSize: 9, fill: '#6b6b80' }} />
          <YAxis type="number" dataKey="y" name={col2} {...AXIS} tickFormatter={formatAxis} label={{ value: col2, angle: -90, position: 'insideLeft', fontSize: 9, fill: '#6b6b80' }} />
          <Tooltip cursor={{ strokeDasharray: '3 3' }} content={<TT />} />
          <Scatter data={data} fill="var(--accent)" fillOpacity={0.6}>
            {data.map((_, i) => <Cell key={i} fill={COLORS[0]} />)}
          </Scatter>
        </ScatterChart>
      </ResponsiveContainer>
    </Card>
  );
}

export function GroupedBarChart({ data, numericCols }) {
  if (!data?.length || !numericCols?.length) return null;
  const cols = numericCols.slice(0, 3);
  return (
    <Card
      title="Side-by-Side Comparison"
      subtitle="Compare all your numeric columns at once for each entry — great for spotting which rows stand out."
      delay={7}
      wide
    >
      <ResponsiveContainer width="100%" height={260}>
        <BarChart data={data.slice(0, 15)} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
          <CartesianGrid {...GRID} vertical={false} />
          <XAxis dataKey="label" {...AXIS} />
          <YAxis {...AXIS} tickFormatter={formatAxis} />
          <Tooltip content={<TT />} cursor={{ fill: 'rgba(255,255,255,0.02)' }} />
          <Legend iconType="circle" wrapperStyle={{ fontSize: 11, paddingTop: 20 }} />
          {cols.map((c, i) => (
            <Bar
              key={c.col}
              dataKey={c.col}
              fill={COLORS[i]}
              radius={[4, 4, 0, 0]}
              maxBarSize={30}
              animationDuration={1500}
            />
          ))}
        </BarChart>
      </ResponsiveContainer>
    </Card>
  );
}
