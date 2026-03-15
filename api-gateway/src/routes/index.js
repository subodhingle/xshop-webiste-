const { createProxyMiddleware } = require('http-proxy-middleware');

const services = {
  auth:           process.env.AUTH_SERVICE_URL           || 'http://localhost:3001',
  product:        process.env.PRODUCT_SERVICE_URL        || 'http://localhost:3002',
  order:          process.env.ORDER_SERVICE_URL          || 'http://localhost:3003',
  payment:        process.env.PAYMENT_SERVICE_URL        || 'http://localhost:3004',
  cart:           process.env.CART_SERVICE_URL           || 'http://localhost:3005',
  recommendation: process.env.RECOMMENDATION_SERVICE_URL || 'http://localhost:3006',
  fraud:          process.env.FRAUD_SERVICE_URL          || 'http://localhost:3007',
  warehouse:      process.env.WAREHOUSE_SERVICE_URL      || 'http://localhost:3008',
  delivery:       process.env.DELIVERY_SERVICE_URL       || 'http://localhost:3009',
  analytics:      process.env.ANALYTICS_SERVICE_URL      || 'http://localhost:3010',
  chatbot:        process.env.CHATBOT_SERVICE_URL        || 'http://localhost:3011',
};

function proxy(target, pathRewrite) {
  return createProxyMiddleware({
    target,
    changeOrigin: true,
    pathRewrite,
    on: {
      error: (err, req, res) => {
        res.status(502).json({ error: 'Service temporarily unavailable' });
      }
    }
  });
}

function setupRoutes(app, authMiddleware, authLimiter) {
  app.use('/api/auth',           authLimiter, proxy(services.auth,           { '^/api/auth': '' }));
  app.use('/api/products',                    proxy(services.product,        { '^/api/products': '' }));
  app.use('/api/search',                      proxy(services.product,        { '^/api/search': '/search' }));
  app.use('/api/cart',           authMiddleware, proxy(services.cart,        { '^/api/cart': '' }));
  app.use('/api/orders',         authMiddleware, proxy(services.order,       { '^/api/orders': '' }));
  app.use('/api/payments',       authMiddleware, proxy(services.payment,     { '^/api/payments': '' }));
  app.use('/api/recommendations',             proxy(services.recommendation, { '^/api/recommendations': '' }));
  app.use('/api/warehouse',      authMiddleware, proxy(services.warehouse,   { '^/api/warehouse': '' }));
  app.use('/api/delivery',       authMiddleware, proxy(services.delivery,    { '^/api/delivery': '' }));
  app.use('/api/analytics',      authMiddleware, proxy(services.analytics,   { '^/api/analytics': '' }));
  app.use('/api/chatbot',                     proxy(services.chatbot,        { '^/api/chatbot': '' }));
}

module.exports = { setupRoutes };
