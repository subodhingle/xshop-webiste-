const express = require('express');
const passport = require('passport');
require('dotenv').config();

const { connectDB } = require('./db/postgres');
const { connectRedis } = require('./db/redis');
const authRoutes = require('./routes/auth');
const { setupPassport } = require('./config/passport');
const { errorHandler } = require('./middleware/errorHandler');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(express.json());
app.use(passport.initialize());
setupPassport(passport);

app.get('/health', (req, res) => res.json({ status: 'ok' }));
app.use('/', authRoutes);
app.use(errorHandler);

async function start() {
  await connectDB();
  await connectRedis();
  app.listen(PORT, () => console.log(`Auth service on port ${PORT}`));
}

start();
