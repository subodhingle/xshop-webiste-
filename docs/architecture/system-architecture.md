# System Architecture

## High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                              GLOBAL USERS                                        │
└─────────────────────────┬───────────────────────────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────────────────────────┐
│                    CDN (CloudFront / Cloudflare)                                  │
│              Static assets, images, JS bundles cached globally                   │
└─────────────────────────┬───────────────────────────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────────────────────────┐
│                  Load Balancer (AWS ALB / NGINX)                                  │
│                  SSL Termination, Rate Limiting                                   │
└──────────┬──────────────────────────────────────┬──────────────────────────────┘
           │                                      │
           ▼                                      ▼
┌──────────────────────┐              ┌───────────────────────┐
│  Frontend React App  │              │    Admin Panel         │
│  (Vite + Tailwind)   │              │    (React + Vite)      │
│  Port: 3000          │              │    Port: 3001          │
└──────────┬───────────┘              └───────────┬───────────┘
           │                                      │
           └──────────────────┬───────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────────────────────┐
│                         API GATEWAY (Port: 8080)                                  │
│   - Request routing          - Authentication middleware                          │
│   - Rate limiting            - Request/Response transformation                    │
│   - Circuit breaker          - Logging & Monitoring                               │
│   - Load balancing           - API versioning                                     │
└──┬──────┬──────┬──────┬──────┬──────┬──────┬──────┬──────┬──────┬──────┬───────┘
   │      │      │      │      │      │      │      │      │      │      │
   ▼      ▼      ▼      ▼      ▼      ▼      ▼      ▼      ▼      ▼      ▼
┌────┐ ┌────┐ ┌────┐ ┌────┐ ┌────┐ ┌────┐ ┌────┐ ┌────┐ ┌────┐ ┌────┐ ┌────┐
│Auth│ │User│ │Prod│ │Cart│ │Ordr│ │Pay │ │Revw│ │Notf│ │Srch│ │Wrhse│ │Dlvr│
│8081│ │8082│ │8083│ │8084│ │8085│ │8086│ │8087│ │8088│ │8089│ │8090│ │8091│
└────┘ └────┘ └────┘ └────┘ └────┘ └────┘ └────┘ └────┘ └────┘ └────┘ └────┘
   │      │      │      │      │      │      │      │      │      │      │
   └──────┴──────┴──────┴──────┴──────┴──────┴──────┴──────┴──────┴──────┘
                              │
              ┌───────────────┼───────────────┐
              ▼               ▼               ▼
┌─────────────────┐  ┌──────────────┐  ┌──────────────────┐
│  AI Services    │  │  Message Bus │  │  Data Stores      │
│                 │  │  (Kafka)     │  │                   │
│ - Recommend AI  │  │              │  │ - MongoDB         │
│ - Fraud Detect  │  │  Topics:     │  │ - PostgreSQL      │
│ - Chatbot       │  │  - orders    │  │ - Redis           │
│ - Analytics     │  │  - payments  │  │ - Elasticsearch   │
│                 │  │  - events    │  │ - S3              │
└─────────────────┘  └──────────────┘  └──────────────────┘
```

## Microservices Communication

```
Synchronous (REST/gRPC):
  API Gateway → Auth Service (JWT validation)
  API Gateway → Product Service (catalog queries)
  API Gateway → Cart Service (cart operations)
  Order Service → Payment Service (payment processing)
  Order Service → Warehouse Service (inventory reservation)

Asynchronous (Kafka):
  Order Service → [order.created] → Notification, Warehouse, Analytics
  Payment Service → [payment.completed] → Order, Notification, Fraud
  User Service → [user.behavior] → Recommendation AI, Analytics
  Delivery Service → [shipment.updated] → Notification, Analytics
```

## Database Assignment

```
PostgreSQL (Transactional):
  - users, sessions, addresses
  - orders, order_items
  - payments, payment_methods
  - shipments, tracking_events

MongoDB (Document):
  - products, product_variants
  - reviews, ratings
  - cart_sessions
  - warehouse_inventory
  - analytics_events

Redis (Cache/Session):
  - user sessions (TTL: 24h)
  - product cache (TTL: 1h)
  - cart data (TTL: 7d)
  - rate limiting counters
  - real-time leaderboards

Elasticsearch:
  - product search index
  - full-text search
  - faceted filtering
  - autocomplete suggestions
```
