function auth() {
  return 'Basic ' + Buffer.from(
    `${process.env.RAZORPAY_KEY_ID}:${process.env.RAZORPAY_KEY_SECRET}`
  ).toString('base64');
}

async function verifyPro(subscriptionId) {
  if (!subscriptionId) return false;
  try {
    const r = await fetch(
      `https://api.razorpay.com/v1/subscriptions/${subscriptionId}`,
      { headers: { Authorization: auth() } }
    );
    const data = await r.json();
    return ['active', 'authenticated'].includes(data.status);
  } catch { return false; }
}

function fmt(n) {
  if (n == null) return '—';
  if (Math.abs(n) >= 1_000_000) return (n / 1_000_000).toFixed(1) + 'M';
  if (Math.abs(n) >= 1_000)     return (n / 1_000).toFixed(1) + 'K';
  return (Math.round(n * 100) / 100).toLocaleString();
}

function buildContext({ fileName, rowCount, metrics, barData, numericCols, categoricalCols }) {
  const metricsText = metrics.map(m =>
    `${m.label}: avg ${m.formatted}, min ${fmt(m.min)}, max ${fmt(m.max)}, total ${fmt(m.sum)}`
  ).join('\n');
  const topCats = barData.slice(0, 5).map(b => `${b.name}: ${b.value}`).join(', ');
  return `File: ${fileName}
Rows: ${rowCount.toLocaleString()}
Numeric columns: ${numericCols.map(c => c.col).join(', ')}
${categoricalCols.length > 0 ? `Categories: ${categoricalCols.map(c => c.col).join(', ')}` : ''}
Key metrics:
${metricsText}
${topCats ? `Top values by category: ${topCats}` : ''}`;
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();

  const { summaryData, question, subscriptionId } = req.body;

  const isPro = await verifyPro(subscriptionId);
  if (!isPro) return res.status(403).json({ error: 'Pro subscription required.' });

  const context = buildContext(summaryData);

  const systemPrompt = `You are a concise, expert data analyst. You have been given a dataset summary. Answer questions about it clearly and specifically, using the numbers provided. Keep responses to 2-4 sentences. No bullet points unless specifically asked. Be direct and insightful.

Dataset context:
${context}`;

  const userMessage = question
    ? question
    : 'Analyze this dataset and write 2–3 plain English sentences about what the data shows. Be specific with numbers. Focus on the most interesting or actionable insight.';

  try {
    const r = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
      },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user',   content: userMessage },
        ],
        temperature: 0.3,
        max_tokens: 300,
      }),
    });

    const data = await r.json();
    if (!r.ok) throw new Error(data.error?.message || `Groq error ${r.status}`);
    res.json({ insight: data.choices?.[0]?.message?.content?.trim() ?? '' });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
}
