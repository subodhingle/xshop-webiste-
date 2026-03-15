# ShopX — Production-Grade E-Commerce Platform

A full-stack, microservices-based e-commerce platform inspired by Amazon/Flipkart. Built to scale to millions of users with AI-powered recommendations, real-time analytics, fraud detection, and live delivery tracking.

---

## Live URLs (local dev)

| App | URL |
|-----|-----|
| Storefront | http://localhost:5173 |
| Admin Panel | http://localhost:5174 |
| API Gateway | http://localhost:3000 |

---

## Tech Stack

**Frontend:** React 18, Vite, Tailwind CSS, Redux Toolkit, React Query, WebSockets  
**Backend:** Node.js, Express.js, Microservices  
**Databases:** PostgreSQL, MongoDB, Redis  
**Search:** Elasticsearch  
**Messaging:** Kafka + Zookeeper  
**AI:** OpenAI GPT-4o-mini, custom recommendation engine  
**Payments:** Stripe, Razorpay  
**Auth:** JWT, Google OAuth  
**Infra:** Docker, Kubernetes, Nginx  

---

## Project Structure

```
shopx/
├── frontend/                  # React storefront (Vite + Tailwind)
├── admin-panel/               # React admin dashboard
├── api-gateway/               # Reverse proxy + auth middleware
├── services/
│   ├── auth-service/          # JWT, OAuth, user accounts
│   ├── product-service/       # Catalog, inventory, Elasticsearch
│   ├── cart-service/          # Redis-backed cart + coupons
│   ├── order-service/         # Order lifecycle state machine
│   ├── payment-service/       # Stripe + Razorpay integration
│   ├── recommendation-service/# ML-based product recommendations
│   ├── fraud-detection-service/# Risk scoring engine
│   ├── warehouse-service/     # Multi-warehouse inventory
│   ├── delivery-service/      # Shipment tracking + WebSocket GPS
│   ├── analytics-service/     # Kafka pipeline + real-time metrics
│   └── chatbot-service/       # OpenAI-powered support bot
├── infrastructure/
│   └── kubernetes/            # Deployments, HPA, Ingress, Secrets
├── docker-compose.yml
└── .env.example
```

---

## Quick Start

### Option 1 — Frontend only (mock mode, no Docker needed)

```bash
cd frontend
npm install --legacy-peer-deps
npm run dev
```

```bash
cd admin-panel
npm install --legacy-peer-deps
npm run dev
```

Admin login: `admin@shopx.com` / `Admin@123`

### Option 2 — Full stack with Docker

1. Copy and fill in your environment variables:

```bash
cp .env.example .env
```

2. Start all infrastructure:

```bash
docker-compose up -d
```

3. Switch mock mode off in both API files:

```js
// frontend/src/lib/api.js
// admin-panel/src/lib/api.js
const USE_MOCK = false;
```

4. Start the frontend and admin panel:

```bash
cd frontend && npm run dev
cd admin-panel && npm run dev
```

---

## Environment Variables

Copy `.env.example` to `.env` and fill in:

```env
JWT_SECRET=your_secret_min_32_chars
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
STRIPE_SECRET_KEY=sk_test_...
RAZORPAY_KEY_ID=rzp_test_...
RAZORPAY_KEY_SECRET=...
OPENAI_API_KEY=sk-...
```

All database URLs are pre-configured for Docker Compose and don't need changes locally.

---

## Database Architecture

This platform uses 5 databases, each chosen for a specific purpose.

### PostgreSQL (port 5432)
Handles all transactional and relational data where ACID compliance matters.
- Users, sessions, refresh tokens, password reset tokens
- Orders, order status history
- Payments, refunds
- Warehouses, inventory, stock movements, suppliers
- Shipments, tracking events, delivery agents
- Fraud check logs
- Analytics events and daily metrics

### MongoDB (port 27017)
Handles flexible, document-based data with varying schemas.
- Product catalog (with variants, attributes, images, review summaries)
- Product categories
- User behavior events (views, purchases, searches, ratings)
- User preference profiles for recommendations
- Product similarity scores
- Shopping cart persistence
- Chatbot conversation history

### Redis (port 6379)
Handles caching, sessions, and real-time counters with sub-millisecond reads.
- JWT blacklist (revoked tokens)
- Product and search result caching (5 min TTL)
- Recommendation caching (5–10 min TTL)
- Cart data (30-day TTL)
- Fraud detection counters (rapid transaction windows, blocked IPs, failure counts)
- Real-time analytics counters (active users, per-minute event counts, daily revenue)

### Elasticsearch (port 9200)
Handles full-text product search with relevance scoring.
- Full-text search across name, description, brand, tags
- Fuzzy matching and typo tolerance
- Autocomplete / search suggestions
- Faceted aggregations (filter by category, brand, price range, rating)

### Kafka (port 9092)
Acts as the event bus between all microservices.

| Topic | Producer | Consumer |
|-------|----------|----------|
| `order.created` | Order Service | Analytics, Warehouse |
| `order.status_updated` | Order Service | Notification, Delivery |
| `payment.completed` | Payment Service | Order, Analytics |
| `payment.failed` | Payment Service | Order |
| `payment.refunded` | Payment Service | Analytics |
| `product.created` | Product Service | Recommendation |
| `product.updated` | Product Service | Recommendation |
| `product.low_stock` | Product Service | Notification |
| `fraud.blocked` | Fraud Service | Analytics, Notification |
| `shipment.created` | Delivery Service | Notification |
| `shipment.status_updated` | Delivery Service | Analytics |
| `warehouse.stock_reserved` | Warehouse Service | Order |

### Which service uses what

| Service | PostgreSQL | MongoDB | Redis | Elasticsearch | Kafka |
|---------|:---:|:---:|:---:|:---:|:---:|
| Auth | ✓ | | ✓ | | |
| Product | | ✓ | ✓ | ✓ | ✓ |
| Cart | | ✓ | ✓ | | |
| Order | ✓ | | ✓ | | ✓ |
| Payment | ✓ | | | | ✓ |
| Fraud Detection | ✓ | | ✓ | | ✓ |
| Warehouse | ✓ | | | | ✓ |
| Delivery | ✓ | | ✓ | | ✓ |
| Recommendation | | ✓ | ✓ | | ✓ |
| Analytics | ✓ | | ✓ | | ✓ |
| Chatbot | | ✓ | ✓ | | |

---

## Services & Ports

| Service | Port |
|---------|------|
| API Gateway | 3000 |
| Auth Service | 3001 |
| Product Service | 3002 |
| Order Service | 3003 |
| Payment Service | 3004 |
| Cart Service | 3005 |
| Recommendation Service | 3006 |
| Fraud Detection Service | 3007 |
| Warehouse Service | 3008 |
| Delivery Service | 3009 |
| Analytics Service | 3010 |
| Chatbot Service | 3011 |
| PostgreSQL | 5432 |
| MongoDB | 27017 |
| Redis | 6379 |
| Elasticsearch | 9200 |
| Kafka | 9092 |

---

## Features

### Storefront
- Product catalog with category/price/brand filters
- Elasticsearch full-text search with fuzzy matching and autocomplete
- AI-powered recommendations (personalized, similar, frequently bought together, trending)
- Shopping cart with coupon support (`SAVE10`, `FLAT50`)
- 3-step checkout (address → payment → review)
- Stripe and Razorpay payment integration
- Real-time order tracking with WebSocket live updates
- Google OAuth + email/password login
- AI chat assistant (bottom-right widget)

### Admin Panel
- Real-time dashboard with live WebSocket metrics
- Revenue, orders, and conversion funnel charts
- Order management with one-click status transitions
- Product CRUD with stock management
- Inventory monitoring across multiple warehouses
- Fraud detection logs with risk scores
- User management

### AI Systems
- Recommendation engine using collaborative filtering and co-purchase analysis
- Fraud detection with rule-based risk scoring (amount anomaly, rapid transactions, IP reputation, device signals)
- GPT-4o-mini chatbot with intent detection and order/product context injection

### Infrastructure
- Horizontal Pod Autoscaler (3–20 replicas based on CPU/memory)
- Nginx Ingress with TLS termination
- Kafka event streaming across all services
- Redis caching with TTL on products and recommendations
- PostgreSQL for all transactional data
- MongoDB for product catalog and user behavior

---

## Kubernetes Deployment

```bash
kubectl apply -f infrastructure/kubernetes/namespace.yaml
kubectl apply -f infrastructure/kubernetes/secrets.yaml
kubectl apply -f infrastructure/kubernetes/api-gateway.yaml
kubectl apply -f infrastructure/kubernetes/services.yaml
kubectl apply -f infrastructure/kubernetes/hpa.yaml
kubectl apply -f infrastructure/kubernetes/ingress.yaml
```

Update `infrastructure/kubernetes/secrets.yaml` with real credentials before deploying to production.

---

## API Reference

All requests go through the API Gateway at `http://localhost:3000/api`.

```
POST   /api/auth/register
POST   /api/auth/login
POST   /api/auth/refresh
GET    /api/auth/me

GET    /api/products
GET    /api/products/:id
GET    /api/products/search?q=
GET    /api/products/suggest?q=

GET    /api/cart
POST   /api/cart/items
PUT    /api/cart/items/:productId
DELETE /api/cart/items/:productId
POST   /api/cart/coupon

POST   /api/orders
GET    /api/orders
GET    /api/orders/:id
PATCH  /api/orders/:id/status

POST   /api/payments/initiate
POST   /api/payments/verify/razorpay
POST   /api/payments/refund

GET    /api/recommendations/for-you
GET    /api/recommendations/similar/:productId
GET    /api/recommendations/bought-together/:productId
GET    /api/recommendations/trending

POST   /api/chatbot/message

GET    /api/delivery/shipments/:id
GET    /api/analytics/dashboard
```

---

## Coupons (mock mode)

| Code | Discount |
|------|----------|
| `SAVE10` | 10% off |
| `FLAT50` | $50 off |
#   x s h o p - w e b i s t e -  
 #   x s h o p - w e b i s t e -  
 