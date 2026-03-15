const { v4: uuidv4 } = require('uuid');
const { getPool } = require('../db/postgres');
const { publishEvent } = require('../services/kafkaProducer');
const { broadcastTracking } = require('../services/wsServer');

const SHIPMENT_STAGES = ['order_placed', 'packed', 'shipped', 'out_for_delivery', 'delivered'];

function generateTrackingNumber() {
  return 'TRK' + Date.now().toString(36).toUpperCase() + Math.random().toString(36).substr(2, 4).toUpperCase();
}

async function createShipment(req, res) {
  const pool = getPool();
  const { orderId, destinationAddress, warehouseId, weight, dimensions, carrier = 'FedEx' } = req.body;

  const trackingNumber = generateTrackingNumber();
  const estimatedDelivery = new Date(Date.now() + 5 * 24 * 60 * 60 * 1000);

  const { rows } = await pool.query(
    `INSERT INTO shipments (order_id, tracking_number, carrier, warehouse_id, destination_address, estimated_delivery, weight, dimensions)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *`,
    [orderId, trackingNumber, carrier, warehouseId, JSON.stringify(destinationAddress), estimatedDelivery, weight, JSON.stringify(dimensions)]
  );

  await pool.query(
    'INSERT INTO tracking_events (shipment_id, status, description) VALUES ($1,$2,$3)',
    [rows[0].id, 'order_placed', 'Order has been placed and is being processed']
  );

  await publishEvent('shipment.created', { shipmentId: rows[0].id, orderId, trackingNumber });
  res.status(201).json(rows[0]);
}

async function getShipment(req, res) {
  const pool = getPool();
  const { id } = req.params;

  const { rows } = await pool.query(
    'SELECT * FROM shipments WHERE id = $1 OR tracking_number = $1',
    [id]
  );
  if (!rows[0]) return res.status(404).json({ error: 'Shipment not found' });

  const events = await pool.query(
    'SELECT * FROM tracking_events WHERE shipment_id = $1 ORDER BY timestamp ASC',
    [rows[0].id]
  );

  res.json({ ...rows[0], tracking_events: events.rows });
}

async function updateShipmentStatus(req, res) {
  const pool = getPool();
  const { id } = req.params;
  const { status, location, latitude, longitude, description } = req.body;

  if (!SHIPMENT_STAGES.includes(status)) {
    return res.status(400).json({ error: `Invalid status. Must be one of: ${SHIPMENT_STAGES.join(', ')}` });
  }

  const { rows } = await pool.query(
    'UPDATE shipments SET status = $1, updated_at = NOW() WHERE id = $2 RETURNING *',
    [status, id]
  );
  if (!rows[0]) return res.status(404).json({ error: 'Shipment not found' });

  if (status === 'delivered') {
    await pool.query('UPDATE shipments SET actual_delivery = NOW() WHERE id = $1', [id]);
  }

  await pool.query(
    'INSERT INTO tracking_events (shipment_id, status, location, latitude, longitude, description) VALUES ($1,$2,$3,$4,$5,$6)',
    [id, status, location, latitude, longitude, description || `Package ${status.replace(/_/g, ' ')}`]
  );

  const trackingUpdate = { shipmentId: id, orderId: rows[0].order_id, status, location, timestamp: new Date().toISOString() };
  broadcastTracking(rows[0].order_id, trackingUpdate);
  await publishEvent('shipment.status_updated', trackingUpdate);

  res.json(rows[0]);
}

async function updateAgentLocation(req, res) {
  const pool = getPool();
  const { agentId } = req.params;
  const { latitude, longitude } = req.body;

  await pool.query(
    'UPDATE delivery_agents SET current_latitude = $1, current_longitude = $2 WHERE id = $3',
    [latitude, longitude, agentId]
  );

  // Broadcast to customers tracking this agent's shipments
  const { rows } = await pool.query(
    `SELECT s.order_id FROM shipments s
     JOIN delivery_agents da ON da.id = $1
     WHERE s.status = 'out_for_delivery' AND s.warehouse_id = da.warehouse_id`,
    [agentId]
  );

  for (const row of rows) {
    broadcastTracking(row.order_id, { type: 'agent_location', agentId, latitude, longitude });
  }

  res.json({ ok: true });
}

module.exports = { createShipment, getShipment, updateShipmentStatus, updateAgentLocation };
