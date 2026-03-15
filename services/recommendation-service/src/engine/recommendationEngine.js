const UserBehavior = require('../models/UserBehavior');
const ProductSimilarity = require('../models/ProductSimilarity');
const { getRedis } = require('../db/redis');
const axios = require('axios');

const PRODUCT_SERVICE = process.env.PRODUCT_SERVICE_URL || 'http://localhost:3002';
const EVENT_WEIGHTS = { purchase: 5, cart: 3, wishlist: 2, view: 1, rating: 4 };

async function trackEvent(userId, event) {
  const weight = EVENT_WEIGHTS[event.type] || 1;
  await UserBehavior.findOneAndUpdate(
    { userId },
    {
      $push: { events: { ...event, weight, timestamp: new Date() } },
      $addToSet: event.type === 'purchase' ? { purchasedProducts: event.productId } : { viewedProducts: event.productId },
      $set: { updatedAt: new Date() }
    },
    { upsert: true, new: true }
  );

  // Update category/brand preference scores
  if (event.category) {
    await UserBehavior.findOneAndUpdate(
      { userId },
      { $inc: { [`preferences.categories.${event.category}`]: weight } }
    );
  }
  if (event.brand) {
    await UserBehavior.findOneAndUpdate(
      { userId },
      { $inc: { [`preferences.brands.${event.brand}`]: weight } }
    );
  }
}

async function getPersonalizedRecommendations(userId, limit = 10) {
  const redis = getRedis();
  const cacheKey = `recs:personal:${userId}`;
  const cached = await redis.get(cacheKey);
  if (cached) return JSON.parse(cached);

  const behavior = await UserBehavior.findOne({ userId });
  if (!behavior || behavior.events.length < 3) {
    return getTrendingProducts(limit);
  }

  // Get top categories and brands by score
  const topCategories = [...(behavior.preferences.categories || new Map())]
    .sort((a, b) => b[1] - a[1]).slice(0, 3).map(([k]) => k);
  const topBrands = [...(behavior.preferences.brands || new Map())]
    .sort((a, b) => b[1] - a[1]).slice(0, 3).map(([k]) => k);

  // Fetch products from preferred categories, excluding already purchased
  const params = new URLSearchParams({ limit: limit * 2, sort: '-purchase_count' });
  if (topCategories[0]) params.append('category', topCategories[0]);

  const { data } = await axios.get(`${PRODUCT_SERVICE}?${params}`).catch(() => ({ data: { products: [] } }));
  const filtered = data.products.filter(p => !behavior.purchasedProducts.includes(p._id?.toString()));
  const result = filtered.slice(0, limit);

  await redis.setEx(cacheKey, 300, JSON.stringify(result));
  return result;
}

async function getSimilarProducts(productId, limit = 8) {
  const redis = getRedis();
  const cacheKey = `recs:similar:${productId}`;
  const cached = await redis.get(cacheKey);
  if (cached) return JSON.parse(cached);

  const similarity = await ProductSimilarity.findOne({ productId });
  if (similarity?.similar?.length) {
    const ids = similarity.similar.slice(0, limit).map(s => s.productId);
    const results = await Promise.all(ids.map(id => axios.get(`${PRODUCT_SERVICE}/${id}`).then(r => r.data).catch(() => null)));
    const valid = results.filter(Boolean);
    await redis.setEx(cacheKey, 600, JSON.stringify(valid));
    return valid;
  }

  // Fallback: get products from same category
  const { data: product } = await axios.get(`${PRODUCT_SERVICE}/${productId}`).catch(() => ({ data: null }));
  if (!product) return [];

  const { data } = await axios.get(`${PRODUCT_SERVICE}?category=${product.category}&limit=${limit + 1}`).catch(() => ({ data: { products: [] } }));
  const similar = data.products.filter(p => p._id?.toString() !== productId).slice(0, limit);
  await redis.setEx(cacheKey, 600, JSON.stringify(similar));
  return similar;
}

async function getFrequentlyBoughtTogether(productId, limit = 4) {
  // Analyze co-purchase patterns from user behavior
  const behaviors = await UserBehavior.find({ purchasedProducts: productId }).limit(100);
  const coCount = {};

  for (const b of behaviors) {
    for (const pid of b.purchasedProducts) {
      if (pid !== productId) coCount[pid] = (coCount[pid] || 0) + 1;
    }
  }

  const topIds = Object.entries(coCount).sort((a, b) => b[1] - a[1]).slice(0, limit).map(([id]) => id);
  if (!topIds.length) return getSimilarProducts(productId, limit);

  const results = await Promise.all(topIds.map(id => axios.get(`${PRODUCT_SERVICE}/${id}`).then(r => r.data).catch(() => null)));
  return results.filter(Boolean);
}

async function getTrendingProducts(limit = 10) {
  const redis = getRedis();
  const cacheKey = `recs:trending`;
  const cached = await redis.get(cacheKey);
  if (cached) return JSON.parse(cached);

  const { data } = await axios.get(`${PRODUCT_SERVICE}?sort=-purchase_count&limit=${limit}`).catch(() => ({ data: { products: [] } }));
  await redis.setEx(cacheKey, 600, JSON.stringify(data.products));
  return data.products;
}

module.exports = { trackEvent, getPersonalizedRecommendations, getSimilarProducts, getFrequentlyBoughtTogether, getTrendingProducts };
