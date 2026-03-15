const express = require('express');
const http = require('http');
require('dotenv').config();
const { connectDB } = require('./db/postgres');
const { connectRedis } = require('./db/redis');
const { startConsumer } = require('./services/kafkaConsumer');
const { setupWebSocket } = require('./services/wsServer');
const { trackEvent, getDashboard, getSalesReport, getUserMetrics } = require('./controllers/analyticsController');

const app = express();
const server = http.createServer(app);
const PORT = process.env.PORT || 3010;

app.use(express.json());
app.get('/health',   (req, res) => res.json({ status: 'ok' }));
app.post('/track',   trackEvent);
app.get('/dashboard', getDashboard);
app.get('/sales',    getSalesReport);
app.get('/users',    getUserMetrics);

app.use((err, req, res, next) => res.status(500).json({ error: err.message }));

async function start() {
  await connectDB();
  await connectRedis();
  await startConsumer().catch(e => console.warn('Kafka unavailable:', e.message));
  setupWebSocket(server);
  server.listen(PORT, () => console.log(`Analytics service on port ${PORT}`));
}
start();
