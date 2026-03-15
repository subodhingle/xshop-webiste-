import axios from 'axios';

const USE_MOCK = import.meta.env.VITE_USE_MOCK !== 'false';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000/api',
  timeout: 8000
});

api.interceptors.request.use(config => {
  const token = localStorage.getItem('admin_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  config._mock = true;
  return config;
});

const MOCK_SALES = Array.from({ length: 14 }, (_, i) => ({
  period: new Date(Date.now() - (13 - i) * 86400000).toISOString(),
  total_orders: Math.floor(Math.random() * 200 + 50),
  total_revenue: (Math.random() * 15000 + 3000).toFixed(2),
  avg_order_value: (Math.random() * 80 + 40).toFixed(2)
}));

const MOCK_USERS_DATA = Array.from({ length: 14 }, (_, i) => ({
  day: new Date(Date.now() - (13 - i) * 86400000).toISOString(),
  active_users: Math.floor(Math.random() * 500 + 100),
  new_users: Math.floor(Math.random() * 50 + 10)
}));

const MOCK_PRODUCTS = [
  { _id: '1', name: 'Apple iPhone 15 Pro', category: 'electronics', price: 999, stock_quantity: 50, is_active: true },
  { _id: '2', name: 'Samsung Galaxy S24 Ultra', category: 'electronics', price: 1199, stock_quantity: 30, is_active: true },
  { _id: '3', name: 'Sony WH-1000XM5', category: 'electronics', price: 349, stock_quantity: 120, is_active: true },
  { _id: '4', name: 'MacBook Pro 14" M3', category: 'electronics', price: 1999, stock_quantity: 8, is_active: true },
  { _id: '5', name: 'Nike Air Max 270', category: 'fashion', price: 150, stock_quantity: 200, is_active: true },
  { _id: '6', name: 'Dyson V15 Detect', category: 'home', price: 749, stock_quantity: 5, is_active: true }
];

const MOCK_ORDERS = [
  { id: 'ord-001', order_number: 'ORD-1710000001-ABC', user_id: 'user-001', status: 'pending',    items: [{}], total: 1078.92, created_at: new Date(Date.now() - 1 * 3600000).toISOString() },
  { id: 'ord-002', order_number: 'ORD-1710000002-DEF', user_id: 'user-002', status: 'confirmed',  items: [{}, {}], total: 525.96, created_at: new Date(Date.now() - 2 * 3600000).toISOString() },
  { id: 'ord-003', order_number: 'ORD-1710000003-GHI', user_id: 'user-003', status: 'shipped',    items: [{}], total: 349.00, created_at: new Date(Date.now() - 5 * 3600000).toISOString() },
  { id: 'ord-004', order_number: 'ORD-1710000004-JKL', user_id: 'user-004', status: 'delivered',  items: [{}, {}, {}], total: 2199.00, created_at: new Date(Date.now() - 86400000).toISOString() },
  { id: 'ord-005', order_number: 'ORD-1710000005-MNO', user_id: 'user-005', status: 'processing', items: [{}], total: 99.00, created_at: new Date(Date.now() - 2 * 86400000).toISOString() }
];

const MOCK_USERS = [
  { id: 'user-001', first_name: 'Alice', last_name: 'Johnson', email: 'alice@example.com', role: 'customer', is_verified: true, created_at: new Date(Date.now() - 30 * 86400000).toISOString() },
  { id: 'user-002', first_name: 'Bob', last_name: 'Smith', email: 'bob@example.com', role: 'customer', is_verified: true, created_at: new Date(Date.now() - 20 * 86400000).toISOString() },
  { id: 'user-003', first_name: 'Carol', last_name: 'White', email: 'carol@example.com', role: 'admin', is_verified: true, created_at: new Date(Date.now() - 60 * 86400000).toISOString() },
  { id: 'user-004', first_name: 'David', last_name: 'Brown', email: 'david@example.com', role: 'customer', is_verified: false, created_at: new Date(Date.now() - 5 * 86400000).toISOString() }
];

const MOCK_WAREHOUSES = [
  { id: 'wh-001', name: 'New York Warehouse', code: 'NYC-01', capacity: 50000, is_active: true },
  { id: 'wh-002', name: 'Los Angeles Warehouse', code: 'LAX-01', capacity: 75000, is_active: true },
  { id: 'wh-003', name: 'Chicago Warehouse', code: 'CHI-01', capacity: 40000, is_active: true }
];

const MOCK_FRAUD_STATS = [
  { day: new Date(Date.now() - 2 * 86400000).toISOString(), action: 'allow',  count: '342', avg_score: '12.4' },
  { day: new Date(Date.now() - 2 * 86400000).toISOString(), action: 'review', count: '23',  avg_score: '65.2' },
  { day: new Date(Date.now() - 2 * 86400000).toISOString(), action: 'block',  count: '7',   avg_score: '88.1' },
  { day: new Date(Date.now() - 1 * 86400000).toISOString(), action: 'allow',  count: '401', avg_score: '11.8' },
  { day: new Date(Date.now() - 1 * 86400000).toISOString(), action: 'review', count: '18',  avg_score: '67.3' },
  { day: new Date(Date.now() - 1 * 86400000).toISOString(), action: 'block',  count: '4',   avg_score: '91.5' }
];

if (USE_MOCK) {
  api.interceptors.response.use(null, async err => {
    const { url, method, data: body } = err.config || {};
    const parsed = (() => { try { return JSON.parse(body); } catch { return {}; } })();

    if (url?.includes('/auth/login')) {
      if (parsed.email === 'admin@shopx.com' && parsed.password === 'Admin@123') {
        const user = { id: 'admin-001', email: 'admin@shopx.com', first_name: 'Admin', last_name: 'User', role: 'admin' };
        const token = 'mock-admin-token-' + Date.now();
        localStorage.setItem('admin_token', token);
        return { data: { user, accessToken: token } };
      }
      return Promise.reject({ response: { data: { error: 'Invalid credentials. Use admin@shopx.com / Admin@123' } } });
    }

    if (url?.includes('/analytics/dashboard')) {
      return { data: { salesData: MOCK_SALES.slice(-7), topProducts: MOCK_PRODUCTS.map((p, i) => ({ product_id: p._id, views: 500 - i * 60, unique_views: 300 - i * 30 })), conversion: { product_views: 12400, cart_adds: 3200, purchases: 890, conversionRate: '7.18' }, realtime: { ordersToday: 47, revenueToday: 8432.50, activeUsers: 234 } } };
    }
    if (url?.includes('/analytics/sales'))  return { data: MOCK_SALES };
    if (url?.includes('/analytics/users'))  return { data: MOCK_USERS_DATA };

    if (url?.includes('/products') && method === 'get') return { data: { products: MOCK_PRODUCTS, total: MOCK_PRODUCTS.length } };
    if (url?.includes('/products') && method === 'post') {
      const p = { _id: 'new-' + Date.now(), ...parsed, is_active: true };
      MOCK_PRODUCTS.push(p);
      return { data: p };
    }
    if (url?.match(/\/products\//) && method === 'delete') return { data: { message: 'Deleted' } };

    if (url?.includes('/orders') && method === 'get')  return { data: { orders: MOCK_ORDERS } };
    if (url?.match(/\/orders\/.*\/status/) && method === 'patch') return { data: { ...MOCK_ORDERS[0], status: parsed.status } };

    if (url?.includes('/auth/users')) return { data: { users: MOCK_USERS } };

    if (url?.includes('/warehouse/warehouses') && method === 'get') return { data: MOCK_WAREHOUSES };
    if (url?.match(/\/warehouse\/warehouses\/.*\/inventory/)) return { data: [] };

    if (url?.includes('/fraud/stats')) return { data: MOCK_FRAUD_STATS };

    return Promise.reject(err);
  });
}

export default api;
