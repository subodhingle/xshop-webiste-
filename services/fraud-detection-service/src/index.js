const express = require('express');
require('dotenv').config();
const { connectDB } = require('./db/postgres');
const { connectRedis } = require('./db/redis');
const { connectProducer } = require('./services/kafkaProducer');
const { check, getFraudHistory, getFraudStats } = require('./controllers/fraudController');

const app = express();
const PORT = process.env.PORT || 3007;
app.use(express.json());
app.get('/health', (req, res) => res.json({ status: 'ok' }));
app.post('/check', check);
app.get('/history/:userId', getFraudHistory);
app.get('/stats', getFraudStats);
app.use((err, req, res, next) => res.status(500).json({ error: err.message }));

async function start() {
  await connectDB();
  await connectRedis();
  await connectProducer().catch(e => console.warn('Kafka unavailable:', e.message));
  app.listen(PORT, () => console.log(`Fraud detection service on port ${PORT}`));
}
start();
