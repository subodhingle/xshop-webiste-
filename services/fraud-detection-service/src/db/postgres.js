const { Pool } = require('pg');
let pool;
async function connectDB() {
  try {
    pool = new Pool({ connectionString: process.env.DATABASE_URL });
    await pool.query(`
      CREATE TABLE IF NOT EXISTS fraud_checks (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID,
        order_id UUID,
        amount DECIMAL(12,2),
        ip_address VARCHAR(50),
        score INTEGER,
        action VARCHAR(20),
        signals JSONB,
        created_at TIMESTAMPTZ DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS idx_fraud_user ON fraud_checks(user_id);
      CREATE INDEX IF NOT EXISTS idx_fraud_action ON fraud_checks(action);
    `);
    console.log('Fraud DB connected');
  } catch (e) {
    console.warn('Fraud DB unavailable:', e.message);
    pool = null;
  }
}
function getPool() { return pool; }
module.exports = { connectDB, getPool };
