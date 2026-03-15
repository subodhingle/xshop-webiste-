const { checkFraud } = require('../engine/fraudEngine');
const { getPool } = require('../db/postgres');
const { publishEvent } = require('../services/kafkaProducer');

async function check(req, res) {
  const result = await checkFraud(req.body);
  const pool = getPool();

  await pool.query(
    `INSERT INTO fraud_checks (user_id, order_id, amount, ip_address, score, action, signals)
     VALUES ($1,$2,$3,$4,$5,$6,$7)`,
    [req.body.userId, req.body.orderId, req.body.amount, req.body.ip, result.score, result.action, JSON.stringify(result.signals)]
  );

  if (result.action === 'block') {
    await publishEvent('fraud.blocked', { userId: req.body.userId, orderId: req.body.orderId, score: result.score });
  }

  res.json(result);
}

async function getFraudHistory(req, res) {
  const pool = getPool();
  const { rows } = await pool.query(
    'SELECT * FROM fraud_checks WHERE user_id = $1 ORDER BY created_at DESC LIMIT 50',
    [req.params.userId]
  );
  res.json(rows);
}

async function getFraudStats(req, res) {
  const pool = getPool();
  const { rows } = await pool.query(`
    SELECT
      action,
      COUNT(*) as count,
      AVG(score) as avg_score,
      DATE_TRUNC('day', created_at) as day
    FROM fraud_checks
    WHERE created_at > NOW() - INTERVAL '30 days'
    GROUP BY action, day
    ORDER BY day DESC
  `);
  res.json(rows);
}

module.exports = { check, getFraudHistory, getFraudStats };
