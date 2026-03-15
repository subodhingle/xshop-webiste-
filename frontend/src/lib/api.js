import axios from 'axios';
import { MOCK_PRODUCTS, MOCK_ORDERS } from './mockData';

const USE_MOCK = import.meta.env.VITE_USE_MOCK !== 'false';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  timeout: 8000
});

api.interceptors.request.use(config => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// ─── Mock handler ────────────────────────────────────────────────────────────
// Intercepts on the REQUEST side so responses are instant (no network call)
if (USE_MOCK) {
  api.interceptors.request.use(config => {
    const { url = '', method = 'get' } = config;
    const body = (() => { try { return JSON.parse(config.data); } catch { return {}; } })();

    const respond = (data) => {
      // Cancel the real request and return mock data immediately
      const source = axios.CancelToken.source();
      config.cancelToken = source.token;
      source.cancel({ __mock: true, data });
      return config;
    };

    // ── Auth ──────────────────────────────────────────────────────────────
    if (url.includes('/auth/login') && method === 'post') {
      return respond({ user: { id: 'user-001', email: body.email || 'demo@shopx.com', first_name: 'Demo', last_name: 'User', role: 'customer', is_verified: true, created_at: new Date().toISOString() }, accessToken: 'mock-jwt-' + Date.now(), refreshToken: 'mock-refresh' });
    }
    if (url.includes('/auth/register') && method === 'post') {
      return respond({ user: { id: 'user-' + Date.now(), email: body.email, first_name: body.firstName, last_name: body.lastName, role: 'customer', is_verified: false, created_at: new Date().toISOString() }, accessToken: 'mock-jwt-' + Date.now(), refreshToken: 'mock-refresh' });
    }
    if (url.includes('/auth/me')) {
      return respond({ id: 'user-001', email: 'demo@shopx.com', first_name: 'Demo', last_name: 'User', role: 'customer', is_verified: true, created_at: new Date().toISOString() });
    }

    // ── Products ──────────────────────────────────────────────────────────
    if (url.includes('/products/search') || (url.includes('/products') && url.includes('q='))) {
      const q = new URL('http://x' + url).searchParams.get('q') || '';
      const hits = MOCK_PRODUCTS.filter(p =>
        p.name.toLowerCase().includes(q.toLowerCase()) ||
        p.brand.toLowerCase().includes(q.toLowerCase()) ||
        p.category.toLowerCase().includes(q.toLowerCase())
      );
      return respond({ hits: hits.map(p => ({ id: p._id, ...p })), total: hits.length, aggregations: { categories: { buckets: [] } } });
    }
    if (url.match(/\/products\/[^/?]+(\?.*)?$/) && method === 'get') {
      const id = url.split('/products/')[1]?.split('?')[0];
      const product = MOCK_PRODUCTS.find(p => p._id === id || p.slug === id) || MOCK_PRODUCTS[0];
      return respond(product);
    }
    if (url.includes('/products') && method === 'get') {
      const params = new URL('http://x' + url).searchParams;
      const category = params.get('category');
      const sort = params.get('sort') || '-createdAt';
      let products = category ? MOCK_PRODUCTS.filter(p => p.category === category) : [...MOCK_PRODUCTS];
      if (sort === 'price')           products.sort((a, b) => a.price - b.price);
      if (sort === '-price')          products.sort((a, b) => b.price - a.price);
      if (sort === '-purchase_count') products.sort((a, b) => (b.review_summary?.total_reviews || 0) - (a.review_summary?.total_reviews || 0));
      return respond({ products, total: products.length, page: 1, pages: 1 });
    }

    // ── Recommendations ───────────────────────────────────────────────────
    if (url.includes('/recommendations/trending'))       return respond({ recommendations: MOCK_PRODUCTS.slice(0, 10), type: 'trending' });
    if (url.includes('/recommendations/for-you'))        return respond({ recommendations: MOCK_PRODUCTS.slice(2, 10), type: 'personalized' });
    if (url.includes('/recommendations/similar'))        return respond({ recommendations: MOCK_PRODUCTS.slice(0, 6), type: 'similar' });
    if (url.includes('/recommendations/bought-together')) return respond({ recommendations: MOCK_PRODUCTS.slice(0, 4), type: 'bought_together' });

    // ── Cart ──────────────────────────────────────────────────────────────
    const cartKey = 'mock_cart';
    const getCart = () => JSON.parse(localStorage.getItem(cartKey) || '{"items":[],"subtotal":0,"total":0,"coupon":null,"discount":0}');
    const saveCart = c => { localStorage.setItem(cartKey, JSON.stringify(c)); return c; };

    if (url.includes('/cart/coupon') && method === 'post') {
      const cart = getCart();
      const coupons = { SAVE10: { type: 'percent', value: 10 }, FLAT50: { type: 'flat', value: 50 } };
      const coupon = coupons[body.code?.toUpperCase()];
      if (!coupon) {
        const source = axios.CancelToken.source();
        config.cancelToken = source.token;
        source.cancel({ __mock: true, data: null, error: 'Invalid coupon code' });
        return config;
      }
      cart.coupon = { code: body.code.toUpperCase(), ...coupon };
      cart.discount = coupon.type === 'percent' ? (cart.subtotal * coupon.value) / 100 : coupon.value;
      cart.total = Math.max(0, cart.subtotal - cart.discount);
      return respond(saveCart(cart));
    }
    if (url.includes('/cart/items') && method === 'post') {
      const cart = getCart();
      const product = MOCK_PRODUCTS.find(p => p._id === body.productId);
      if (!product) return respond({ error: 'Product not found' });
      const idx = cart.items.findIndex(i => i.productId === body.productId);
      if (idx >= 0) cart.items[idx].quantity += body.quantity || 1;
      else cart.items.push({ productId: product._id, name: product.name, price: product.price, image: product.images?.[0]?.url, quantity: body.quantity || 1 });
      cart.subtotal = cart.items.reduce((s, i) => s + i.price * i.quantity, 0);
      cart.total = cart.subtotal;
      return respond(saveCart(cart));
    }
    if (url.match(/\/cart\/items\//) && method === 'put') {
      const cart = getCart();
      const productId = url.split('/cart/items/')[1];
      const idx = cart.items.findIndex(i => i.productId === productId);
      if (idx >= 0) {
        if (body.quantity <= 0) cart.items.splice(idx, 1);
        else cart.items[idx].quantity = body.quantity;
      }
      cart.subtotal = cart.items.reduce((s, i) => s + i.price * i.quantity, 0);
      cart.total = cart.subtotal;
      return respond(saveCart(cart));
    }
    if (url.match(/\/cart\/items\//) && method === 'delete') {
      const cart = getCart();
      const productId = url.split('/cart/items/')[1];
      cart.items = cart.items.filter(i => i.productId !== productId);
      cart.subtotal = cart.items.reduce((s, i) => s + i.price * i.quantity, 0);
      cart.total = cart.subtotal;
      return respond(saveCart(cart));
    }
    if (url.includes('/cart') && method === 'delete') {
      localStorage.removeItem(cartKey);
      return respond({ items: [], subtotal: 0, total: 0 });
    }
    if (url.includes('/cart') && method === 'get') {
      return respond(getCart());
    }

    // ── Orders ────────────────────────────────────────────────────────────
    if (url.includes('/orders') && method === 'post') {
      const subtotal = body.items?.reduce((s, i) => s + i.price * i.quantity, 0) || 0;
      const order = { id: 'ord-' + Date.now(), order_number: 'ORD-' + Date.now(), status: 'pending', payment_status: 'pending', ...body, subtotal, shipping_cost: subtotal > 50 ? 0 : 9.99, tax: subtotal * 0.08, discount: 0, total: subtotal + (subtotal > 50 ? 0 : 9.99) + subtotal * 0.08, created_at: new Date().toISOString(), estimated_delivery: new Date(Date.now() + 5 * 86400000).toISOString() };
      const orders = JSON.parse(localStorage.getItem('mock_orders') || '[]');
      orders.unshift(order);
      localStorage.setItem('mock_orders', JSON.stringify(orders));
      return respond(order);
    }
    if (url.match(/\/orders\/[^/?]+$/) && method === 'get') {
      const id = url.split('/orders/')[1]?.split('?')[0];
      const all = [...JSON.parse(localStorage.getItem('mock_orders') || '[]'), ...MOCK_ORDERS];
      const order = all.find(o => o.id === id) || MOCK_ORDERS[0];
      return respond({ ...order, history: [{ status: order.status, created_at: order.created_at, note: 'Order created' }] });
    }
    if (url.includes('/orders') && method === 'get') {
      const stored = JSON.parse(localStorage.getItem('mock_orders') || '[]');
      return respond({ orders: [...stored, ...MOCK_ORDERS] });
    }

    // ── Payments ──────────────────────────────────────────────────────────
    if (url.includes('/payments/initiate')) {
      return respond({ payment: { id: 'pay-' + Date.now(), status: 'pending' }, clientSecret: 'mock_secret' });
    }

    // ── Chatbot ───────────────────────────────────────────────────────────
    if (url.includes('/chatbot/message') && method === 'post') {
      const msg = body.message?.toLowerCase() || '';
      let reply;

      if (msg.match(/order|track|where|shipment|delivery/)) {
        reply = "I can help track your order! Please share your order number (e.g. ORD-123) and I'll look it up for you.";
      } else if (msg.match(/return|refund|exchange/)) {
        reply = "Our return policy allows returns within 30 days of delivery. Items must be unused and in original packaging. Refunds are processed in 5–7 business days.";
      } else if (msg.match(/recommend|suggest|best|top|popular/)) {
        reply = "Our top picks right now are the iPhone 15 Pro, Sony WH-1000XM5 headphones, and the MacBook Pro M3. Want me to show you more details on any of these?";
      } else if (msg.match(/price|cost|cheap|discount|offer|deal/)) {
        reply = "We have great deals today! Use coupon SAVE10 for 10% off or FLAT50 for $50 off orders. Check the Electronics section for the biggest discounts.";
      } else if (msg.match(/cancel/)) {
        reply = "Orders can be cancelled within 1 hour of placement if they haven't been processed yet. Go to My Orders and click Cancel on the order.";
      } else if (msg.match(/payment|pay|card|upi/)) {
        reply = "We accept Visa, Mastercard, American Express via Stripe, and UPI/Netbanking via Razorpay. All transactions are secured with 256-bit encryption.";
      } else if (msg.match(/hello|hi|hey|help/)) {
        reply = "Hi there! I'm your ShopX assistant. I can help you with product recommendations, order tracking, returns, payments, and more. What do you need?";
      } else if (msg.match(/shipping|deliver|fast|express/)) {
        reply = "Standard delivery takes 3–5 business days. Express delivery (1–2 days) is available at checkout. Orders over $50 get free standard shipping!";
      } else {
        const fallbacks = [
          "I'm here to help! You can ask me about products, orders, returns, shipping, or payments.",
          "Great question! Let me help you with that. Could you give me a bit more detail?",
          "I'd be happy to assist. Try asking about a specific product, your order status, or our return policy."
        ];
        reply = fallbacks[Math.floor(Math.random() * fallbacks.length)];
      }

      return respond({ message: reply, intent: 'general', sessionId: body.sessionId });
    }

    // ── Analytics (fire and forget) ───────────────────────────────────────
    if (url.includes('/analytics')) return respond({ ok: true });

    return config; // pass through anything unmatched
  });

  // Catch the cancel and resolve with mock data
  api.interceptors.response.use(
    res => res,
    err => {
      if (axios.isCancel(err) && err.message?.__mock) {
        if (err.message.error) {
          return Promise.reject(err.message.error);
        }
        return Promise.resolve({ data: err.message.data });
      }
      return Promise.reject(err);
    }
  );
}

export default api;
