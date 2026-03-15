const { Pool } = require('pg');
let pool;

async function connectDB() {
  try {
    pool = new Pool({ connectionString: process.env.DATABASE_URL });
    await pool.query('SELECT 1');
    await runMigrations();
    console.log('Delivery DB connected');
  } catch (e) {
    console.warn('Delivery DB unavailable:', e.message);
    pool = null;
  }
}

async function runMigrations() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS shipments (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      order_id UUID NOT NULL,
      tracking_number VARCHAR(100) UNIQUE NOT NULL,
      carrier VARCHAR(100),
      status VARCHAR(50) DEFAULT 'order_placed',
      warehouse_id UUID,
      origin_address JSONB,
      destination_address JSONB NOT NULL,
      estimated_delivery TIMESTAMPTZ,
      actual_delivery TIMESTAMPTZ,
      weight DECIMAL(8,2),
      dimensions JSONB,
      shipping_cost DECIMAL(10,2),
      label_url TEXT,
      created_at TIMESTAMPTZ DEFAULT NOW(),
      updated_at TIMESTAMPTZ DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS tracking_events (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      shipment_id UUID REFERENCES shipments(id) ON DELETE CASCADE,
      status VARCHAR(50) NOT NULL,
      location VARCHAR(255),
      latitude DECIMAL(10,8),
      longitude DECIMAL(11,8),
      description TEXT,
      timestamp TIMESTAMPTZ DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS delivery_agents (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      name VARCHAR(255) NOT NULL,
      phone VARCHAR(20),
      vehicle_type VARCHAR(50),
      current_latitude DECIMAL(10,8),
      current_longitude DECIMAL(11,8),
      is_available BOOLEAN DEFAULT true,
      warehouse_id UUID,
      created_at TIMESTAMPTZ DEFAULT NOW()
    );

    CREATE INDEX IF NOT EXISTS idx_shipments_order ON shipments(order_id);
    CREATE INDEX IF NOT EXISTS idx_shipments_tracking ON shipments(tracking_number);
    CREATE INDEX IF NOT EXISTS idx_tracking_shipment ON tracking_events(shipment_id);
  `);
}

function getPool() { return pool; }
module.exports = { connectDB, getPool };
