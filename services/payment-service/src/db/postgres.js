const { Pool } = require('pg');
let pool;

async function connectDB() {
  try {
    pool = new Pool({ connectionString: process.env.DATABASE_URL });
    await pool.query('SELECT 1');
    await runMigrations();
    console.log('Payment DB connected');
  } catch (e) {
    console.warn('Payment DB unavailable:', e.message);
    pool = null;
  }
}

async function runMigrations() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS payments (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      order_id UUID NOT NULL,
      user_id UUID NOT NULL,
      amount DECIMAL(12,2) NOT NULL,
      currency VARCHAR(10) DEFAULT 'USD',
      status VARCHAR(30) DEFAULT 'pending',
      provider VARCHAR(30) NOT NULL,
      provider_payment_id VARCHAR(255),
      provider_order_id VARCHAR(255),
      provider_signature VARCHAR(500),
      payment_method VARCHAR(50),
      failure_reason TEXT,
      refund_amount DECIMAL(12,2) DEFAULT 0,
      refunded_at TIMESTAMPTZ,
      metadata JSONB,
      created_at TIMESTAMPTZ DEFAULT NOW(),
      updated_at TIMESTAMPTZ DEFAULT NOW()
    );

    CREATE INDEX IF NOT EXISTS idx_payments_order ON payments(order_id);
    CREATE INDEX IF NOT EXISTS idx_payments_user ON payments(user_id);
    CREATE INDEX IF NOT EXISTS idx_payments_status ON payments(status);
  `);
}

function getPool() { return pool; }
module.exports = { connectDB, getPool };
