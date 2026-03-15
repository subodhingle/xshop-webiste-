const express = require('express');
require('dotenv').config();
const { connectDB } = require('./db/postgres');
const { connectProducer } = require('./services/kafkaProducer');
const orderRoutes = require('./routes/orders');

const app = express();
const PORT = process.env.PORT || 3003;
app.use(express.json());
app.get('/health', (req, res) => res.json({ status: 'ok' }));
app.use('/', orderRoutes);
app.use((err, req, res, next) => res.status(500).json({ error: err.message }));

async function start() {
  await connectDB();
  await connectProducer().catch(e => console.warn('Kafka unavailable:', e.message));
  app.listen(PORT, () => console.log(`Order service on port ${PORT}`));
}
start();
