const { v4: uuidv4 } = require('uuid');
const { getPool } = require('../db/postgres');
const { publishEvent } = require('../services/kafkaProducer');

const VALID_TRANSITIONS = {
  pending:    ['confirmed', 'cancelled'],
  confirmed:  ['processing', 'cancelled'],
  processing: ['shipped', 'cancelled'],
  shipped:    ['out_for_delivery'],
  out_for_delivery: ['delivered', 'failed_delivery'],
  delivered:  [],
  cancelled:  [],
  failed_delivery: ['out_for_delivery', 'returned']
};

function generateOrderNumber() {
  return 'ORD-' + Date.now() + '-' + Math.random().toString(36).substr(2, 5).toUpperCase();
}

async function createOrder(req, res) {
  const userId = req.headers['x-user-id'];
  const { items, shippingAddress, billingAddress, couponCode, notes } = req.body;

  if (!items?.length) return res.status(400).json({ error: 'Order must have items' });
  if (!shippingAddress) return res.status(400).json({ error: 'Shipping address required' });

  const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const discount = 0;
  const shippingCost = subtotal > 50 ? 0 : 9.99;
  const tax = subtotal * 0.08;
  const total = subtotal - discount + shippingCost + tax;

  const pool = getPool();
  const { rows } = await pool.query(
    `INSERT INTO orders (order_number, user_id, items, shipping_address, billing_address, subtotal, discount, shipping_cost, tax, total, coupon_code, notes, estimated_delivery)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12, NOW() + INTERVAL '5 days') RETURNING *`,
    [generateOrderNumber(), userId, JSON.stringify(items), JSON.stringify(shippingAddress),
     JSON.stringify(billingAddress || shippingAddress), subtotal, discount, shippingCost, tax, total, couponCode, notes]
  );

  const order = rows[0];
  await pool.query(
    'INSERT INTO order_status_history (order_id, status, note) VALUES ($1,$2,$3)',
    [order.id, 'pending', 'Order created']
  );

  await publishEvent('order.created', { orderId: order.id, userId, items, total });
  res.status(201).json(order);
}

async function getOrders(req, res) {
  const userId = req.headers['x-user-id'];
  const role = req.headers['x-user-role'];
  const { page = 1, limit = 10, status } = req.query;
  const offset = (page - 1) * limit;

  const pool = getPool();
  let query = 'SELECT * FROM orders';
  const params = [];

  if (role !== 'admin') {
    query += ' WHERE user_id = $1';
    params.push(userId);
    if (status) { query += ' AND status = $2'; params.push(status); }
  } else if (status) {
    query += ' WHERE status = $1';
    params.push(status);
  }

  query += ` ORDER BY created_at DESC LIMIT ${limit} OFFSET ${offset}`;
  const { rows } = await pool.query(query, params);
  res.json({ orders: rows, page: Number(page) });
}

async function getOrder(req, res) {
  const userId = req.headers['x-user-id'];
  const role = req.headers['x-user-role'];
  const pool = getPool();

  const { rows } = await pool.query('SELECT * FROM orders WHERE id = $1', [req.params.id]);
  if (!rows[0]) return res.status(404).json({ error: 'Order not found' });

  if (role !== 'admin' && rows[0].user_id !== userId) return res.status(403).json({ error: 'Forbidden' });

  const history = await pool.query('SELECT * FROM order_status_history WHERE order_id = $1 ORDER BY created_at', [req.params.id]);
  res.json({ ...rows[0], history: history.rows });
}

async function updateOrderStatus(req, res) {
  const { status, note } = req.body;
  const pool = getPool();

  const { rows } = await pool.query('SELECT * FROM orders WHERE id = $1', [req.params.id]);
  if (!rows[0]) return res.status(404).json({ error: 'Order not found' });

  const order = rows[0];
  const allowed = VALID_TRANSITIONS[order.status] || [];
  if (!allowed.includes(status)) {
    return res.status(400).json({ error: `Cannot transition from ${order.status} to ${status}` });
  }

  const updates = { status };
  if (status === 'delivered') updates.delivered_at = new Date();
  if (status === 'cancelled') updates.cancelled_at = new Date();

  const { rows: updated } = await pool.query(
    'UPDATE orders SET status = $1, updated_at = NOW() RETURNING *',
    [status]
  );

  await pool.query(
    'INSERT INTO order_status_history (order_id, status, note, created_by) VALUES ($1,$2,$3,$4)',
    [req.params.id, status, note, req.headers['x-user-id']]
  );

  await publishEvent('order.status_updated', { orderId: req.params.id, status, previousStatus: order.status });
  res.json(updated[0]);
}

async function cancelOrder(req, res) {
  const userId = req.headers['x-user-id'];
  const { reason } = req.body;
  const pool = getPool();

  const { rows } = await pool.query('SELECT * FROM orders WHERE id = $1 AND user_id = $2', [req.params.id, userId]);
  if (!rows[0]) return res.status(404).json({ error: 'Order not found' });

  if (!['pending', 'confirmed'].includes(rows[0].status)) {
    return res.status(400).json({ error: 'Order cannot be cancelled at this stage' });
  }

  await pool.query(
    'UPDATE orders SET status = $1, cancelled_at = NOW(), cancel_reason = $2, updated_at = NOW() WHERE id = $3',
    ['cancelled', reason, req.params.id]
  );

  await publishEvent('order.cancelled', { orderId: req.params.id, userId, reason });
  res.json({ message: 'Order cancelled' });
}

module.exports = { createOrder, getOrders, getOrder, updateOrderStatus, cancelOrder };
