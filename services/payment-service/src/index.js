const express = require('express');
require('dotenv').config();
const { connectDB } = require('./db/postgres');
const { connectProducer } = require('./services/kafkaProducer');
const paymentRoutes = require('./routes/payments');

const app = express();
const PORT = process.env.PORT || 3004;

app.use((req, res, next) => {
  if (req.originalUrl === '/webhook/stripe') next();
  else express.json()(req, res, next);
});

app.get('/health', (req, res) => res.json({ status: 'ok' }));
app.use('/', paymentRoutes);
app.use((err, req, res, next) => res.status(500).json({ error: err.message }));

async function start() {
  await connectDB();
  await connectProducer().catch(e => console.warn('Kafka unavailable:', e.message));
  app.listen(PORT, () => console.log(`Payment service on port ${PORT}`));
}
start();
