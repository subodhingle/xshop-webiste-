const { getPool } = require('../db/postgres');
const { publishEvent } = require('../services/kafkaProducer');

async function getWarehouses(req, res) {
  const pool = getPool();
  const { rows } = await pool.query('SELECT * FROM warehouses WHERE is_active = true ORDER BY name');
  res.json(rows);
}

async function createWarehouse(req, res) {
  const pool = getPool();
  const { name, code, address, latitude, longitude, capacity, contactEmail, contactPhone } = req.body;
  const { rows } = await pool.query(
    'INSERT INTO warehouses (name, code, address, latitude, longitude, capacity, contact_email, contact_phone) VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *',
    [name, code, JSON.stringify(address), latitude, longitude, capacity, contactEmail, contactPhone]
  );
  res.status(201).json(rows[0]);
}

async function getInventory(req, res) {
  const pool = getPool();
  const { warehouseId } = req.params;
  const { productId, lowStock } = req.query;

  let query = 'SELECT i.*, w.name as warehouse_name FROM inventory i JOIN warehouses w ON i.warehouse_id = w.id WHERE i.warehouse_id = $1';
  const params = [warehouseId];

  if (productId) { query += ' AND i.product_id = $2'; params.push(productId); }
  if (lowStock === 'true') query += ` AND i.available_quantity <= i.reorder_point`;

  const { rows } = await pool.query(query, params);
  res.json(rows);
}

async function updateInventory(req, res) {
  const pool = getPool();
  const { warehouseId, productId } = req.params;
  const { quantity, operation = 'set', sku, unitCost, locationCode } = req.body;

  const existing = await pool.query(
    'SELECT * FROM inventory WHERE warehouse_id = $1 AND product_id = $2',
    [warehouseId, productId]
  );

  let result;
  if (existing.rows[0]) {
    const newQty = operation === 'increment' ? existing.rows[0].quantity + quantity
                 : operation === 'decrement' ? existing.rows[0].quantity - quantity
                 : quantity;
    result = await pool.query(
      'UPDATE inventory SET quantity = $1, updated_at = NOW() WHERE warehouse_id = $2 AND product_id = $3 RETURNING *',
      [Math.max(0, newQty), warehouseId, productId]
    );
  } else {
    result = await pool.query(
      'INSERT INTO inventory (warehouse_id, product_id, quantity, sku, unit_cost, location_code) VALUES ($1,$2,$3,$4,$5,$6) RETURNING *',
      [warehouseId, productId, quantity, sku, unitCost, locationCode]
    );
  }

  await pool.query(
    'INSERT INTO stock_movements (warehouse_id, product_id, type, quantity, created_by) VALUES ($1,$2,$3,$4,$5)',
    [warehouseId, productId, operation, quantity, req.headers['x-user-id']]
  );

  res.json(result.rows[0]);
}

async function reserveStock(req, res) {
  const pool = getPool();
  const { items, orderId } = req.body;

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    for (const item of items) {
      const { rows } = await client.query(
        'SELECT * FROM inventory WHERE product_id = $1 AND available_quantity >= $2 ORDER BY available_quantity DESC LIMIT 1',
        [item.productId, item.quantity]
      );
      if (!rows[0]) throw new Error(`Insufficient stock for product ${item.productId}`);

      await client.query(
        'UPDATE inventory SET reserved_quantity = reserved_quantity + $1 WHERE id = $2',
        [item.quantity, rows[0].id]
      );

      await client.query(
        'INSERT INTO stock_movements (warehouse_id, product_id, type, quantity, reference_id, reference_type) VALUES ($1,$2,$3,$4,$5,$6)',
        [rows[0].warehouse_id, item.productId, 'reserve', item.quantity, orderId, 'order']
      );
    }

    await client.query('COMMIT');
    await publishEvent('warehouse.stock_reserved', { orderId, items });
    res.json({ success: true, orderId });
  } catch (err) {
    await client.query('ROLLBACK');
    res.status(400).json({ error: err.message });
  } finally {
    client.release();
  }
}

async function selectWarehouse(req, res) {
  const pool = getPool();
  const { productId, quantity, shippingAddress } = req.body;

  // Select warehouse with available stock, closest to shipping address
  // In production, use geospatial queries with PostGIS
  const { rows } = await pool.query(
    `SELECT i.warehouse_id, w.name, w.latitude, w.longitude, i.available_quantity
     FROM inventory i
     JOIN warehouses w ON i.warehouse_id = w.id
     WHERE i.product_id = $1 AND i.available_quantity >= $2 AND w.is_active = true
     ORDER BY i.available_quantity DESC
     LIMIT 1`,
    [productId, quantity]
  );

  if (!rows[0]) return res.status(404).json({ error: 'No warehouse with sufficient stock' });
  res.json(rows[0]);
}

module.exports = { getWarehouses, createWarehouse, getInventory, updateInventory, reserveStock, selectWarehouse };
