const { getRedis } = require('../db/redis');
const axios = require('axios');

const CART_TTL = 60 * 60 * 24 * 30; // 30 days
const PRODUCT_SERVICE = process.env.PRODUCT_SERVICE_URL || 'http://localhost:3002';

function cartKey(userId) { return `cart:${userId}`; }

async function getCart(req, res) {
  const userId = req.headers['x-user-id'];
  const redis = getRedis();
  const data = await redis.get(cartKey(userId));
  const cart = data ? JSON.parse(data) : { items: [], coupon: null };
  res.json(cart);
}

async function addToCart(req, res) {
  const userId = req.headers['x-user-id'];
  const { productId, quantity = 1, variantId } = req.body;
  if (!productId) return res.status(400).json({ error: 'productId required' });

  let productData;
  try {
    const { data } = await axios.get(`${PRODUCT_SERVICE}/${productId}`);
    productData = data;
  } catch {
    return res.status(404).json({ error: 'Product not found' });
  }

  if (productData.stock_quantity < quantity) return res.status(400).json({ error: 'Insufficient stock' });

  const redis = getRedis();
  const raw = await redis.get(cartKey(userId));
  const cart = raw ? JSON.parse(raw) : { items: [], coupon: null };

  const existingIdx = cart.items.findIndex(i => i.productId === productId && i.variantId === variantId);
  if (existingIdx >= 0) {
    cart.items[existingIdx].quantity += quantity;
  } else {
    cart.items.push({
      productId,
      variantId: variantId || null,
      name: productData.name,
      price: productData.price,
      image: productData.images?.[0]?.url,
      quantity,
      sku: productData.sku
    });
  }

  cart.subtotal = cart.items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  await redis.setEx(cartKey(userId), CART_TTL, JSON.stringify(cart));
  res.json(cart);
}

async function updateCartItem(req, res) {
  const userId = req.headers['x-user-id'];
  const { productId } = req.params;
  const { quantity, variantId } = req.body;

  const redis = getRedis();
  const raw = await redis.get(cartKey(userId));
  if (!raw) return res.status(404).json({ error: 'Cart not found' });

  const cart = JSON.parse(raw);
  const idx = cart.items.findIndex(i => i.productId === productId && i.variantId === (variantId || null));
  if (idx < 0) return res.status(404).json({ error: 'Item not in cart' });

  if (quantity <= 0) {
    cart.items.splice(idx, 1);
  } else {
    cart.items[idx].quantity = quantity;
  }

  cart.subtotal = cart.items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  await redis.setEx(cartKey(userId), CART_TTL, JSON.stringify(cart));
  res.json(cart);
}

async function removeFromCart(req, res) {
  const userId = req.headers['x-user-id'];
  const { productId } = req.params;

  const redis = getRedis();
  const raw = await redis.get(cartKey(userId));
  if (!raw) return res.status(404).json({ error: 'Cart not found' });

  const cart = JSON.parse(raw);
  cart.items = cart.items.filter(i => i.productId !== productId);
  cart.subtotal = cart.items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  await redis.setEx(cartKey(userId), CART_TTL, JSON.stringify(cart));
  res.json(cart);
}

async function clearCart(req, res) {
  const userId = req.headers['x-user-id'];
  const redis = getRedis();
  await redis.del(cartKey(userId));
  res.json({ message: 'Cart cleared' });
}

async function applyCoupon(req, res) {
  const userId = req.headers['x-user-id'];
  const { code } = req.body;

  const coupons = { SAVE10: { type: 'percent', value: 10 }, FLAT50: { type: 'flat', value: 50 } };
  const coupon = coupons[code?.toUpperCase()];
  if (!coupon) return res.status(400).json({ error: 'Invalid coupon code' });

  const redis = getRedis();
  const raw = await redis.get(cartKey(userId));
  if (!raw) return res.status(404).json({ error: 'Cart not found' });

  const cart = JSON.parse(raw);
  cart.coupon = { code: code.toUpperCase(), ...coupon };
  cart.discount = coupon.type === 'percent' ? (cart.subtotal * coupon.value) / 100 : coupon.value;
  cart.total = Math.max(0, cart.subtotal - cart.discount);
  await redis.setEx(cartKey(userId), CART_TTL, JSON.stringify(cart));
  res.json(cart);
}

module.exports = { getCart, addToCart, updateCartItem, removeFromCart, clearCart, applyCoupon };
