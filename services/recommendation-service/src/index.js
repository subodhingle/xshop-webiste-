const express = require('express');
const mongoose = require('mongoose');
require('dotenv').config();
const { connectRedis } = require('./db/redis');
const { trackEvent, getPersonalizedRecommendations, getSimilarProducts, getFrequentlyBoughtTogether, getTrendingProducts } = require('./engine/recommendationEngine');

const app = express();
const PORT = process.env.PORT || 3006;
app.use(express.json());

app.get('/health', (req, res) => res.json({ status: 'ok' }));

app.post('/track', async (req, res) => {
  const userId = req.headers['x-user-id'] || req.body.userId;
  await trackEvent(userId, req.body);
  res.json({ ok: true });
});

app.get('/for-you', async (req, res) => {
  const userId = req.headers['x-user-id'];
  const limit = Number(req.query.limit) || 10;
  const recs = await getPersonalizedRecommendations(userId, limit);
  res.json({ recommendations: recs, type: 'personalized' });
});

app.get('/similar/:productId', async (req, res) => {
  const recs = await getSimilarProducts(req.params.productId, Number(req.query.limit) || 8);
  res.json({ recommendations: recs, type: 'similar' });
});

app.get('/bought-together/:productId', async (req, res) => {
  const recs = await getFrequentlyBoughtTogether(req.params.productId, Number(req.query.limit) || 4);
  res.json({ recommendations: recs, type: 'bought_together' });
});

app.get('/trending', async (req, res) => {
  const recs = await getTrendingProducts(Number(req.query.limit) || 10);
  res.json({ recommendations: recs, type: 'trending' });
});

app.use((err, req, res, next) => res.status(500).json({ error: err.message }));

async function start() {
  await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/recommendations')
    .then(() => console.log('Recommendation MongoDB connected'))
    .catch(e => console.warn('MongoDB unavailable:', e.message));
  await connectRedis();
  app.listen(PORT, () => console.log(`Recommendation service on port ${PORT}`));
}
start();
