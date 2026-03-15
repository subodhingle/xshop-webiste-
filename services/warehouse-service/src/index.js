const express = require('express');
require('dotenv').config();
const { connectDB } = require('./db/postgres');
const { connectProducer } = require('./services/kafkaProducer');
const { getWarehouses, createWarehouse, getInventory, updateInventory, reserveStock, selectWarehouse } = require('./controllers/warehouseController');

const app = express();
const PORT = process.env.PORT || 3008;
app.use(express.json());

app.get('/health', (req, res) => res.json({ status: 'ok' }));
app.get('/warehouses',                          getWarehouses);
app.post('/warehouses',                         createWarehouse);
app.get('/warehouses/:warehouseId/inventory',   getInventory);
app.put('/warehouses/:warehouseId/inventory/:productId', updateInventory);
app.post('/reserve',                            reserveStock);
app.post('/select',                             selectWarehouse);

app.use((err, req, res, next) => res.status(500).json({ error: err.message }));

async function start() {
  await connectDB();
  await connectProducer().catch(e => console.warn('Kafka unavailable:', e.message));
  app.listen(PORT, () => console.log(`Warehouse service on port ${PORT}`));
}
start();
