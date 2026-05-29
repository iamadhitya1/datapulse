import crypto from 'crypto';

export default function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();

  const { razorpay_payment_id, razorpay_subscription_id, razorpay_signature } = req.body;

  const body     = `${razorpay_payment_id}|${razorpay_subscription_id}`;
  const expected = crypto
    .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
    .update(body)
    .digest('hex');

  if (expected !== razorpay_signature) {
    return res.status(400).json({ error: 'Invalid signature' });
  }
  res.json({ ok: true });
}
