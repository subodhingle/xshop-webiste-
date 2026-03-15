const express = require('express');
const mongoose = require('mongoose');
require('dotenv').config();

const productRoutes = require('./routes/products');
const { connectRedis } = require('./db/redis');
const { connectProducer } = require('./services/kafkaProducer');

const app = express();
const PORT = process.env.PORT || 3002;

app.use(express.json());
app.get('/health', (req, res) => res.json({ status: 'ok' }));
app.use('/', productRoutes);

app.use((err, req, res, next) => res.status(500).json({ error: err.message }));

async function start() {
  await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/products')
    .then(() => console.log('MongoDB connected'))
    .catch(e => console.warn('MongoDB unavailable:', e.message));
  await connectRedis();
  await connectProducer().catch(err => console.warn('Kafka not available:', err.message));
  app.listen(PORT, () => console.log(`Product service on port ${PORT}`));
}

start();
