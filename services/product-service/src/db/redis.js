const { createClient } = require('redis');
let client;

async function connectRedis() {
  try {
    client = createClient({ url: process.env.REDIS_URL || 'redis://localhost:6379' });
    client.on('error', err => console.warn('Redis error:', err.message));
    await client.connect();
    console.log('Product Redis connected');
  } catch (e) {
    console.warn('Redis unavailable, caching disabled:', e.message);
    client = null;
  }
}

function getRedis() { return client; }
module.exports = { connectRedis, getRedis };
