function auth() {
  return 'Basic ' + Buffer.from(
    `${process.env.RAZORPAY_KEY_ID}:${process.env.RAZORPAY_KEY_SECRET}`
  ).toString('base64');
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();

  const { subscriptionId } = req.body;
  if (!subscriptionId) return res.status(400).json({ error: 'subscriptionId required' });

  try {
    const r = await fetch(
      `https://api.razorpay.com/v1/subscriptions/${subscriptionId}`,
      { headers: { Authorization: auth() } }
    );
    const data = await r.json();
    if (!r.ok) throw new Error(data.error?.description || 'Razorpay error');
    const active = ['active', 'authenticated'].includes(data.status);
    res.json({ active, status: data.status });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
}
