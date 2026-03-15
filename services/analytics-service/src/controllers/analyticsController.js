const { getPool } = require('../db/postgres');
const { getRedis } = require('../db/redis');
const { getRealTimeMetrics } = require('../services/kafkaConsumer');

async function trackEvent(req, res) {
  const pool = getPool();
  const redis = getRedis();
  const { eventType, productId, category, page, referrer, deviceType, metadata } = req.body;
  const userId = req.headers['x-user-id'];
  const sessionId = req.headers['x-session-id'];

  await pool.query(
    'INSERT INTO analytics_events (event_type, user_id, session_id, product_id, category, page, referrer, device_type, metadata) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)',
    [eventType, userId, sessionId, productId, category, page, referrer, deviceType, JSON.stringify(metadata || {})]
  );

  if (userId) {
    await redis.setEx(`analytics:active_users`, 300, '1');
    await redis.pfadd(`analytics:dau:${new Date().toISOString().split('T')[0]}`, userId);
  }

  res.json({ ok: true });
}

async function getDashboard(req, res) {
  const pool = getPool();
  const redis = getRedis();
  const { from = '7 days', to } = req.query;

  const [
    salesData,
    topProducts,
    conversionData,
    realtimeMetrics
  ] = await Promise.all([
    pool.query(`
      SELECT DATE_TRUNC('day', created_at) as day, COUNT(*) as orders, SUM(amount) as revenue
      FROM analytics_events
      WHERE event_type = 'order_placed' AND created_at > NOW() - INTERVAL '${from}'
      GROUP BY day ORDER BY day
    `),
    pool.query(`
      SELECT product_id, COUNT(*) as views, COUNT(DISTINCT user_id) as unique_views
      FROM analytics_events
      WHERE event_type = 'product_view' AND created_at > NOW() - INTERVAL '${from}'
      GROUP BY product_id ORDER BY views DESC LIMIT 10
    `),
    pool.query(`
      SELECT
        COUNT(DISTINCT CASE WHEN event_type = 'product_view' THEN session_id END) as product_views,
        COUNT(DISTINCT CASE WHEN event_type = 'cart_add' THEN session_id END) as cart_adds,
        COUNT(DISTINCT CASE WHEN event_type = 'order_placed' THEN session_id END) as purchases
      FROM analytics_events
      WHERE created_at > NOW() - INTERVAL '${from}'
    `),
    getRealTimeMetrics()
  ]);

  const conv = conversionData.rows[0];
  const conversionRate = conv.product_views > 0
    ? ((conv.purchases / conv.product_views) * 100).toFixed(2)
    : 0;

  res.json({
    salesData: salesData.rows,
    topProducts: topProducts.rows,
    conversion: { ...conv, conversionRate },
    realtime: realtimeMetrics
  });
}

async function getSalesReport(req, res) {
  const pool = getPool();
  const { period = 'daily', from, to } = req.query;

  const truncMap = { daily: 'day', weekly: 'week', monthly: 'month' };
  const trunc = truncMap[period] || 'day';

  const { rows } = await pool.query(`
    SELECT
      DATE_TRUNC('${trunc}', created_at) as period,
      COUNT(*) as total_orders,
      SUM(amount) as total_revenue,
      AVG(amount) as avg_order_value
    FROM analytics_events
    WHERE event_type = 'order_placed'
      AND created_at BETWEEN $1 AND $2
    GROUP BY period
    ORDER BY period DESC
  `, [from || new Date(Date.now() - 30 * 86400000), to || new Date()]);

  res.json(rows);
}

async function getUserMetrics(req, res) {
  const pool = getPool();
  const { rows } = await pool.query(`
    SELECT
      DATE_TRUNC('day', created_at) as day,
      COUNT(DISTINCT user_id) as active_users,
      COUNT(DISTINCT CASE WHEN event_type = 'user_signup' THEN user_id END) as new_users
    FROM analytics_events
    WHERE created_at > NOW() - INTERVAL '30 days'
    GROUP BY day ORDER BY day DESC
  `);
  res.json(rows);
}

module.exports = { trackEvent, getDashboard, getSalesReport, getUserMetrics };
