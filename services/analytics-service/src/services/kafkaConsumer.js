const { Kafka } = require('kafkajs');
const { getPool } = require('../db/postgres');
const { getRedis } = require('../db/redis');
const { broadcastMetrics } = require('./wsServer');

const kafka = new Kafka({ clientId: 'analytics-consumer', brokers: (process.env.KAFKA_BROKERS || 'localhost:9092').split(',') });
const consumer = kafka.consumer({ groupId: 'analytics-group' });

const TOPICS = ['order.created', 'payment.completed', 'product.viewed', 'user.registered', 'cart.item_added', 'fraud.blocked'];

async function startConsumer() {
  await consumer.connect();
  await consumer.subscribe({ topics: TOPICS, fromBeginning: false });

  await consumer.run({
    eachMessage: async ({ topic, message }) => {
      try {
        const payload = JSON.parse(message.value.toString());
        await processEvent(topic, payload);
      } catch (err) {
        console.error('Analytics consumer error:', err.message);
      }
    }
  });

  console.log('Analytics Kafka consumer started');
}

async function processEvent(topic, payload) {
  const pool = getPool();
  const redis = getRedis();

  const eventMap = {
    'order.created':      { type: 'order_placed',    amount: payload.total },
    'payment.completed':  { type: 'payment_success',  amount: payload.amount },
    'product.viewed':     { type: 'product_view' },
    'user.registered':    { type: 'user_signup' },
    'cart.item_added':    { type: 'cart_add' },
    'fraud.blocked':      { type: 'fraud_blocked' }
  };

  const event = eventMap[topic];
  if (!event) return;

  await pool.query(
    'INSERT INTO analytics_events (event_type, user_id, product_id, order_id, amount, metadata) VALUES ($1,$2,$3,$4,$5,$6)',
    [event.type, payload.userId, payload.productId, payload.orderId, event.amount || null, JSON.stringify(payload)]
  );

  // Update real-time counters in Redis
  const now = new Date();
  const minuteKey = `analytics:${event.type}:${now.getFullYear()}-${now.getMonth()}-${now.getDate()}-${now.getHours()}-${now.getMinutes()}`;
  await redis.incr(minuteKey);
  await redis.expire(minuteKey, 3600);

  if (event.amount) {
    const revenueKey = `analytics:revenue:${now.toISOString().split('T')[0]}`;
    await redis.incrbyfloat(revenueKey, event.amount);
    await redis.expire(revenueKey, 86400 * 7);
  }

  // Broadcast real-time update to admin dashboard
  const metrics = await getRealTimeMetrics();
  broadcastMetrics(metrics);
}

async function getRealTimeMetrics() {
  const redis = getRedis();
  const pool = getPool();
  const now = new Date();
  const today = now.toISOString().split('T')[0];

  const [ordersToday, revenueToday, activeUsers] = await Promise.all([
    pool.query("SELECT COUNT(*) FROM analytics_events WHERE event_type = 'order_placed' AND created_at::date = $1", [today]),
    redis.get(`analytics:revenue:${today}`),
    redis.get('analytics:active_users')
  ]);

  return {
    ordersToday: Number(ordersToday.rows[0].count),
    revenueToday: Number(revenueToday || 0),
    activeUsers: Number(activeUsers || 0),
    timestamp: now.toISOString()
  };
}

module.exports = { startConsumer, getRealTimeMetrics };
