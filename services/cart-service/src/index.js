const express = require('express');
require('dotenv').config();
const cartRoutes = require('./routes/cart');
const { connectRedis } = require('./db/redis');

const app = express();
const PORT = process.env.PORT || 3005;
app.use(express.json());
app.get('/health', (req, res) => res.json({ status: 'ok' }));
app.use('/', cartRoutes);
app.use((err, req, res, next) => res.status(500).json({ error: err.message }));

async function start() {
  await connectRedis();
  app.listen(PORT, () => console.log(`Cart service on port ${PORT}`));
}
start();
