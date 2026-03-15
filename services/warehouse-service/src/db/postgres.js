const { Pool } = require('pg');
let pool;

async function connectDB() {
  try {
    pool = new Pool({ connectionString: process.env.DATABASE_URL });
    await pool.query('SELECT 1');
    await runMigrations();
    console.log('Warehouse DB connected');
  } catch (e) {
    console.warn('Warehouse DB unavailable:', e.message);
    pool = null;
  }
}

async function runMigrations() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS warehouses (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      name VARCHAR(255) NOT NULL,
      code VARCHAR(50) UNIQUE NOT NULL,
      address JSONB NOT NULL,
      latitude DECIMAL(10,8),
      longitude DECIMAL(11,8),
      capacity INTEGER,
      is_active BOOLEAN DEFAULT true,
      contact_email VARCHAR(255),
      contact_phone VARCHAR(20),
      created_at TIMESTAMPTZ DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS inventory (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      warehouse_id UUID REFERENCES warehouses(id),
      product_id VARCHAR(255) NOT NULL,
      sku VARCHAR(255),
      quantity INTEGER DEFAULT 0,
      reserved_quantity INTEGER DEFAULT 0,
      available_quantity INTEGER GENERATED ALWAYS AS (quantity - reserved_quantity) STORED,
      reorder_point INTEGER DEFAULT 10,
      reorder_quantity INTEGER DEFAULT 100,
      unit_cost DECIMAL(12,2),
      location_code VARCHAR(50),
      last_counted_at TIMESTAMPTZ,
      updated_at TIMESTAMPTZ DEFAULT NOW(),
      UNIQUE(warehouse_id, product_id)
    );

    CREATE TABLE IF NOT EXISTS stock_movements (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      warehouse_id UUID REFERENCES warehouses(id),
      product_id VARCHAR(255) NOT NULL,
      type VARCHAR(30) NOT NULL,
      quantity INTEGER NOT NULL,
      reference_id VARCHAR(255),
      reference_type VARCHAR(50),
      notes TEXT,
      created_by UUID,
      created_at TIMESTAMPTZ DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS suppliers (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      name VARCHAR(255) NOT NULL,
      email VARCHAR(255),
      phone VARCHAR(20),
      address JSONB,
      is_active BOOLEAN DEFAULT true,
      created_at TIMESTAMPTZ DEFAULT NOW()
    );

    CREATE INDEX IF NOT EXISTS idx_inventory_warehouse ON inventory(warehouse_id);
    CREATE INDEX IF NOT EXISTS idx_inventory_product ON inventory(product_id);
    CREATE INDEX IF NOT EXISTS idx_stock_movements_product ON stock_movements(product_id);
  `);
}

function getPool() { return pool; }
module.exports = { connectDB, getPool };
