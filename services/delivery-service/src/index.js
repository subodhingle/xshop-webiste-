const express = require('express');
const http = require('http');
require('dotenv').config();
const { connectDB } = require('./db/postgres');
const { connectProducer } = require('./services/kafkaProducer');
const { setupWebSocket } = require('./services/wsServer');
const { createShipment, getShipment, updateShipmentStatus, updateAgentLocation } = require('./controllers/deliveryController');

const app = express();
const server = http.createServer(app);
const PORT = process.env.PORT || 3009;

app.use(express.json());
app.get('/health', (req, res) => res.json({ status: 'ok' }));
app.post('/shipments',                          createShipment);
app.get('/shipments/:id',                       getShipment);
app.patch('/shipments/:id/status',              updateShipmentStatus);
app.patch('/agents/:agentId/location',          updateAgentLocation);

app.use((err, req, res, next) => res.status(500).json({ error: err.message }));

async function start() {
  await connectDB();
  await connectProducer().catch(e => console.warn('Kafka unavailable:', e.message));
  setupWebSocket(server);
  server.listen(PORT, () => console.log(`Delivery service on port ${PORT}`));
}
start();
