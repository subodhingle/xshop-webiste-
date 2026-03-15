const { Pool } = require('pg');
let pool;

async function connectDB() {
  try {
    pool = new Pool({ connectionString: process.env.DATABASE_URL });
    await pool.query('SELECT 1');
    await runMigrations();
    console.log('Order DB connected');
  } catch (e) {
    console.warn('Order DB unavailable:', e.message);
    pool = null;
  }
}

async function runMigrations() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS orders (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      order_number VARCHAR(50) UNIQUE NOT NULL,
      user_id UUID NOT NULL,
      status VARCHAR(30) DEFAULT 'pending',
      payment_status VARCHAR(30) DEFAULT 'pending',
      items JSONB NOT NULL,
      shipping_address JSONB NOT NULL,
      billing_address JSONB,
      subtotal DECIMAL(12,2) NOT NULL,
      discount DECIMAL(12,2) DEFAULT 0,
      shipping_cost DECIMAL(12,2) DEFAULT 0,
      tax DECIMAL(12,2) DEFAULT 0,
      total DECIMAL(12,2) NOT NULL,
      currency VARCHAR(10) DEFAULT 'USD',
      coupon_code VARCHAR(50),
      notes TEXT,
      estimated_delivery TIMESTAMPTZ,
      delivered_at TIMESTAMPTZ,
      cancelled_at TIMESTAMPTZ,
      cancel_reason TEXT,
      created_at TIMESTAMPTZ DEFAULT NOW(),
      updated_at TIMESTAMPTZ DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS order_status_history (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      order_id UUID REFERENCES orders(id) ON DELETE CASCADE,
      status VARCHAR(30) NOT NULL,
      note TEXT,
      created_by UUID,
      created_at TIMESTAMPTZ DEFAULT NOW()
    );

    CREATE INDEX IF NOT EXISTS idx_orders_user ON orders(user_id);
    CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
    CREATE INDEX IF NOT EXISTS idx_orders_created ON orders(created_at DESC);
  `);
}

function getPool() { return pool; }
module.exports = { connectDB, getPool };
