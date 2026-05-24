function fmt(n) {
  if (n == null) return '—';
  if (Math.abs(n) >= 1_000_000) return (n / 1_000_000).toFixed(1) + 'M';
  if (Math.abs(n) >= 1_000)     return (n / 1_000).toFixed(1) + 'K';
  return (Math.round(n * 100) / 100).toLocaleString();
}

function buildPrompt({ fileName, rowCount, metrics, barData, numericCols, categoricalCols }) {
  const metricsText = metrics.map(m =>
    `${m.label}: avg ${m.formatted}, min ${fmt(m.min)}, max ${fmt(m.max)}`
  ).join('\n');

  const topCats = barData.slice(0, 5).map(b => `${b.name}: ${b.value}`).join(', ');

  return `You are a concise data analyst. Analyze this dataset and write 2–3 plain English sentences about what the data shows. Be specific with numbers. No bullet points, no jargon — just a short paragraph a non-technical person can immediately understand.

File: ${fileName}
Rows: ${rowCount.toLocaleString()}
Numeric columns: ${numericCols.map(c => c.col).join(', ')}
${categoricalCols.length > 0 ? `Categories: ${categoricalCols.map(c => c.col).join(', ')}` : ''}

Key metrics:
${metricsText}
${topCats ? `\nTop values by category: ${topCats}` : ''}`;
}

export async function getInsights(provider, apiKey, summaryData) {
  const prompt = buildPrompt(summaryData);

  if (provider === 'groq') {
    const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.3,
        max_tokens: 220,
      }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err?.error?.message || `Groq error ${res.status}`);
    }
    const data = await res.json();
    return data.choices?.[0]?.message?.content?.trim() ?? '';
  }

  // Gemini
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.3, maxOutputTokens: 220 },
      }),
    }
  );
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err?.error?.message || `Gemini error ${res.status}`);
  }
  const data = await res.json();
  return data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() ?? '';
}
