const { Pool } = require('pg');
let pool;

async function connectDB() {
  try {
    pool = new Pool({ connectionString: process.env.DATABASE_URL });
    await pool.query('SELECT 1');
    await runMigrations();
    console.log('Analytics DB connected');
  } catch (e) {
    console.warn('Analytics DB unavailable:', e.message);
    pool = null;
  }
}

async function runMigrations() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS analytics_events (
      id BIGSERIAL PRIMARY KEY,
      event_type VARCHAR(100) NOT NULL,
      user_id UUID,
      session_id VARCHAR(255),
      product_id VARCHAR(255),
      category VARCHAR(100),
      order_id UUID,
      amount DECIMAL(12,2),
      page VARCHAR(255),
      referrer VARCHAR(500),
      device_type VARCHAR(50),
      country VARCHAR(100),
      metadata JSONB,
      created_at TIMESTAMPTZ DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS daily_metrics (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      date DATE NOT NULL,
      metric_type VARCHAR(100) NOT NULL,
      value DECIMAL(20,4) NOT NULL,
      dimensions JSONB,
      created_at TIMESTAMPTZ DEFAULT NOW(),
      UNIQUE(date, metric_type, dimensions)
    );

    CREATE INDEX IF NOT EXISTS idx_events_type ON analytics_events(event_type);
    CREATE INDEX IF NOT EXISTS idx_events_user ON analytics_events(user_id);
    CREATE INDEX IF NOT EXISTS idx_events_created ON analytics_events(created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_events_product ON analytics_events(product_id);
  `);
}

function getPool() { return pool; }
module.exports = { connectDB, getPool };
