const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const { getPool } = require('../db/postgres');
const { getRedis } = require('../db/redis');

const ACCESS_TOKEN_EXPIRY = '15m';
const REFRESH_TOKEN_EXPIRY = '7d';
const REFRESH_TOKEN_EXPIRY_MS = 7 * 24 * 60 * 60 * 1000;

function generateTokens(user) {
  const payload = { userId: user.id, email: user.email, role: user.role };
  const accessToken = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: ACCESS_TOKEN_EXPIRY });
  const refreshToken = jwt.sign({ userId: user.id }, process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET, { expiresIn: REFRESH_TOKEN_EXPIRY });
  return { accessToken, refreshToken };
}

async function register(req, res) {
  const { email, password, firstName, lastName, phone } = req.body;
  const pool = getPool();

  const existing = await pool.query('SELECT id FROM users WHERE email = $1', [email]);
  if (existing.rows[0]) return res.status(409).json({ error: 'Email already registered' });

  const passwordHash = await bcrypt.hash(password, 12);
  const { rows } = await pool.query(
    'INSERT INTO users (email, password_hash, first_name, last_name, phone) VALUES ($1,$2,$3,$4,$5) RETURNING id, email, first_name, last_name, role',
    [email, passwordHash, firstName, lastName, phone]
  );

  const user = rows[0];
  const { accessToken, refreshToken } = generateTokens(user);
  const expiresAt = new Date(Date.now() + REFRESH_TOKEN_EXPIRY_MS);
  await pool.query('INSERT INTO refresh_tokens (user_id, token, expires_at) VALUES ($1,$2,$3)', [user.id, refreshToken, expiresAt]);

  res.status(201).json({ user, accessToken, refreshToken });
}

async function login(req, res) {
  const { email, password } = req.body;
  const pool = getPool();

  const { rows } = await pool.query('SELECT * FROM users WHERE email = $1 AND is_active = true', [email]);
  const user = rows[0];
  if (!user || !user.password_hash) return res.status(401).json({ error: 'Invalid credentials' });

  const valid = await bcrypt.compare(password, user.password_hash);
  if (!valid) return res.status(401).json({ error: 'Invalid credentials' });

  const { accessToken, refreshToken } = generateTokens(user);
  const expiresAt = new Date(Date.now() + REFRESH_TOKEN_EXPIRY_MS);
  await pool.query('INSERT INTO refresh_tokens (user_id, token, expires_at) VALUES ($1,$2,$3)', [user.id, refreshToken, expiresAt]);

  const { password_hash, ...safeUser } = user;
  res.json({ user: safeUser, accessToken, refreshToken });
}

async function refreshToken(req, res) {
  const { refreshToken: token } = req.body;
  if (!token) return res.status(400).json({ error: 'Refresh token required' });

  const pool = getPool();
  const { rows } = await pool.query(
    'SELECT rt.*, u.* FROM refresh_tokens rt JOIN users u ON rt.user_id = u.id WHERE rt.token = $1 AND rt.expires_at > NOW()',
    [token]
  );
  if (!rows[0]) return res.status(401).json({ error: 'Invalid or expired refresh token' });

  const user = rows[0];
  const tokens = generateTokens(user);
  const expiresAt = new Date(Date.now() + REFRESH_TOKEN_EXPIRY_MS);

  await pool.query('DELETE FROM refresh_tokens WHERE token = $1', [token]);
  await pool.query('INSERT INTO refresh_tokens (user_id, token, expires_at) VALUES ($1,$2,$3)', [user.user_id, tokens.refreshToken, expiresAt]);

  res.json(tokens);
}

async function logout(req, res) {
  const { refreshToken: token } = req.body;
  const authHeader = req.headers['authorization'];
  const pool = getPool();
  const redis = getRedis();

  if (token) await pool.query('DELETE FROM refresh_tokens WHERE token = $1', [token]);

  if (authHeader?.startsWith('Bearer ')) {
    const accessToken = authHeader.split(' ')[1];
    try {
      const decoded = jwt.decode(accessToken);
      const ttl = decoded.exp - Math.floor(Date.now() / 1000);
      if (ttl > 0) await redis.setEx(`blacklist:${accessToken}`, ttl, '1');
    } catch {}
  }

  res.json({ message: 'Logged out successfully' });
}

async function getMe(req, res) {
  const pool = getPool();
  const { rows } = await pool.query(
    'SELECT id, email, first_name, last_name, phone, role, avatar_url, is_verified, created_at FROM users WHERE id = $1',
    [req.user.userId]
  );
  if (!rows[0]) return res.status(404).json({ error: 'User not found' });
  res.json(rows[0]);
}

module.exports = { register, login, refreshToken, logout, getMe };
