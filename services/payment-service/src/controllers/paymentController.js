const Stripe = require('stripe');
const Razorpay = require('razorpay');
const crypto = require('crypto');
const axios = require('axios');
const { getPool } = require('../db/postgres');
const { publishEvent } = require('../services/kafkaProducer');

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || 'sk_test_placeholder');
const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID || 'rzp_test_placeholder',
  key_secret: process.env.RAZORPAY_KEY_SECRET || 'placeholder'
});

const FRAUD_SERVICE = process.env.FRAUD_SERVICE_URL || 'http://localhost:3007';

async function initiatePayment(req, res) {
  const userId = req.headers['x-user-id'];
  const { orderId, amount, currency = 'USD', provider = 'stripe', paymentMethod } = req.body;

  // Fraud check
  try {
    const { data: fraudResult } = await axios.post(`${FRAUD_SERVICE}/check`, {
      userId, orderId, amount, currency, paymentMethod,
      ip: req.ip, userAgent: req.headers['user-agent']
    });
    if (fraudResult.action === 'block') {
      return res.status(403).json({ error: 'Transaction blocked due to suspicious activity' });
    }
    if (fraudResult.action === 'review') {
      await getPool().query(
        'INSERT INTO payments (order_id, user_id, amount, currency, status, provider, metadata) VALUES ($1,$2,$3,$4,$5,$6,$7)',
        [orderId, userId, amount, currency, 'under_review', provider, JSON.stringify({ fraudScore: fraudResult.score })]
      );
      return res.status(202).json({ status: 'under_review', message: 'Payment is under manual review' });
    }
  } catch (err) {
    console.warn('Fraud service unavailable:', err.message);
  }

  const pool = getPool();
  let providerData = {};

  if (provider === 'stripe') {
    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(amount * 100),
      currency: currency.toLowerCase(),
      metadata: { orderId, userId }
    });
    providerData = { clientSecret: paymentIntent.client_secret, paymentIntentId: paymentIntent.id };
  } else if (provider === 'razorpay') {
    const order = await razorpay.orders.create({
      amount: Math.round(amount * 100),
      currency,
      receipt: orderId
    });
    providerData = { razorpayOrderId: order.id, key: process.env.RAZORPAY_KEY_ID };
  }

  const { rows } = await pool.query(
    'INSERT INTO payments (order_id, user_id, amount, currency, provider, provider_order_id, payment_method) VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *',
    [orderId, userId, amount, currency, provider, providerData.paymentIntentId || providerData.razorpayOrderId, paymentMethod]
  );

  res.json({ payment: rows[0], ...providerData });
}

async function confirmStripePayment(req, res) {
  const sig = req.headers['stripe-signature'];
  let event;

  try {
    event = stripe.webhooks.constructEvent(req.rawBody, sig, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    return res.status(400).json({ error: `Webhook error: ${err.message}` });
  }

  const pool = getPool();

  if (event.type === 'payment_intent.succeeded') {
    const pi = event.data.object;
    await pool.query(
      'UPDATE payments SET status = $1, provider_payment_id = $2, updated_at = NOW() WHERE provider_order_id = $3',
      ['completed', pi.id, pi.id]
    );
    await publishEvent('payment.completed', { orderId: pi.metadata.orderId, userId: pi.metadata.userId, amount: pi.amount / 100 });
  } else if (event.type === 'payment_intent.payment_failed') {
    const pi = event.data.object;
    await pool.query(
      'UPDATE payments SET status = $1, failure_reason = $2, updated_at = NOW() WHERE provider_order_id = $3',
      ['failed', pi.last_payment_error?.message, pi.id]
    );
    await publishEvent('payment.failed', { orderId: pi.metadata.orderId });
  }

  res.json({ received: true });
}

async function verifyRazorpayPayment(req, res) {
  const { razorpayOrderId, razorpayPaymentId, razorpaySignature, orderId } = req.body;
  const expectedSig = crypto
    .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
    .update(`${razorpayOrderId}|${razorpayPaymentId}`)
    .digest('hex');

  if (expectedSig !== razorpaySignature) return res.status(400).json({ error: 'Invalid payment signature' });

  const pool = getPool();
  const { rows } = await pool.query(
    'UPDATE payments SET status = $1, provider_payment_id = $2, provider_signature = $3, updated_at = NOW() WHERE provider_order_id = $4 RETURNING *',
    ['completed', razorpayPaymentId, razorpaySignature, razorpayOrderId]
  );

  await publishEvent('payment.completed', { orderId, paymentId: rows[0]?.id });
  res.json({ success: true, payment: rows[0] });
}

async function refundPayment(req, res) {
  const { paymentId, amount, reason } = req.body;
  const pool = getPool();

  const { rows } = await pool.query('SELECT * FROM payments WHERE id = $1', [paymentId]);
  if (!rows[0]) return res.status(404).json({ error: 'Payment not found' });

  const payment = rows[0];
  if (payment.status !== 'completed') return res.status(400).json({ error: 'Only completed payments can be refunded' });

  if (payment.provider === 'stripe') {
    await stripe.refunds.create({ payment_intent: payment.provider_payment_id, amount: Math.round(amount * 100) });
  }

  await pool.query(
    'UPDATE payments SET refund_amount = $1, refunded_at = NOW(), status = $2, updated_at = NOW() WHERE id = $3',
    [amount, 'refunded', paymentId]
  );

  await publishEvent('payment.refunded', { paymentId, orderId: payment.order_id, amount });
  res.json({ message: 'Refund initiated' });
}

module.exports = { initiatePayment, confirmStripePayment, verifyRazorpayPayment, refundPayment };
