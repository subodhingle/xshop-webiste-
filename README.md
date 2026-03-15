Production-Grade E-Commerce Platform

![ShopX Banner](https://img.shields.io/badge/Microservices-Ecommerce-blue)
![Node](https://img.shields.io/badge/Backend-Node.js-green)
![React](https://img.shields.io/badge/Frontend-React-blue)
![Docker](https://img.shields.io/badge/Container-Docker-blue)
![Kubernetes](https://img.shields.io/badge/Orchestration-Kubernetes-blue)
![Kafka](https://img.shields.io/badge/Event%20Streaming-Kafka-black)

A **production-scale microservices e-commerce platform inspired by Amazon / Flipkart**, designed to support **millions of users** with:

* AI recommendations
* fraud detection
* real-time delivery tracking
* event-driven architecture
* microservices with Kubernetes autoscaling

---

# 🧭 System Architecture

```mermaid
flowchart LR

User --> Storefront
Admin --> AdminPanel

Storefront --> APIGateway
AdminPanel --> APIGateway

APIGateway --> AuthService
APIGateway --> ProductService
APIGateway --> CartService
APIGateway --> OrderService
APIGateway --> PaymentService
APIGateway --> RecommendationService
APIGateway --> ChatbotService

OrderService --> Kafka
PaymentService --> Kafka
ProductService --> Kafka
DeliveryService --> Kafka

Kafka --> AnalyticsService
Kafka --> WarehouseService
Kafka --> RecommendationService
Kafka --> FraudService

ProductService --> MongoDB
AuthService --> PostgreSQL
OrderService --> PostgreSQL
PaymentService --> PostgreSQL
WarehouseService --> PostgreSQL
DeliveryService --> PostgreSQL

CartService --> Redis
RecommendationService --> Redis
AnalyticsService --> Redis

ProductService --> Elasticsearch
```

---

# 🧩 Microservices Architecture

```mermaid
graph TD

A[API Gateway]

A --> B[Auth Service]
A --> C[Product Service]
A --> D[Cart Service]
A --> E[Order Service]
A --> F[Payment Service]
A --> G[Recommendation Service]
A --> H[Fraud Detection]
A --> I[Warehouse Service]
A --> J[Delivery Service]
A --> K[Analytics Service]
A --> L[Chatbot Service]

B --> Postgres
E --> Postgres
F --> Postgres
I --> Postgres
J --> Postgres

C --> MongoDB
G --> MongoDB
D --> MongoDB
L --> MongoDB

C --> Elasticsearch

D --> Redis
G --> Redis
K --> Redis
```

---

# 🧠 AI Systems

```mermaid
flowchart LR

UserBehavior --> Kafka
Orders --> Kafka
SearchQueries --> Kafka

Kafka --> RecommendationEngine
Kafka --> FraudDetection

RecommendationEngine --> RedisCache
RecommendationEngine --> ProductAPI

FraudDetection --> RiskScore
RiskScore --> PaymentService
```

---

# 📦 Database Architecture

```mermaid
erDiagram

USERS ||--o{ ORDERS : places
ORDERS ||--o{ PAYMENTS : has
ORDERS ||--o{ SHIPMENTS : ships
WAREHOUSES ||--o{ INVENTORY : contains
PRODUCTS ||--o{ INVENTORY : stored

USERS {
  uuid id
  string email
  string password
}

ORDERS {
  uuid id
  uuid user_id
  decimal total
  string status
}

PAYMENTS {
  uuid id
  uuid order_id
  string provider
  string status
}

PRODUCTS {
  uuid id
  string name
  float price
}

SHIPMENTS {
  uuid id
  uuid order_id
  string status
}
```

---

# 🖥 Tech Stack

## Frontend

* React 18
* Vite
* TailwindCSS
* Redux Toolkit
* React Query
* WebSockets

## Backend

* Node.js
* Express.js
* Microservices architecture

## Databases

| Database      | Purpose            |
| ------------- | ------------------ |
| PostgreSQL    | transactional data |
| MongoDB       | product catalog    |
| Redis         | caching + sessions |
| Elasticsearch | product search     |
| Kafka         | event streaming    |

---

# 📁 Project Structure

```
shopx/
├── frontend/
├── admin-panel/
├── api-gateway/
├── services/
│   ├── auth-service/
│   ├── product-service/
│   ├── cart-service/
│   ├── order-service/
│   ├── payment-service/
│   ├── recommendation-service/
│   ├── fraud-detection-service/
│   ├── warehouse-service/
│   ├── delivery-service/
│   ├── analytics-service/
│   └── chatbot-service/
├── infrastructure/
│   └── kubernetes/
├── docker-compose.yml
└── .env.example
```

---

# 🚀 Quick Start

## Run Frontend Only

```bash
cd frontend
npm install
npm run dev
```

```bash
cd admin-panel
npm install
npm run dev
```

---

## Run Full Stack

```bash
cp .env.example .env
```

```bash
docker-compose up -d
```

Start frontend

```bash
cd frontend && npm run dev
```

---

# 🔌 API Reference

All APIs run through:

```
http://localhost:3000/api
```

Example endpoints

```
POST /api/auth/login
GET  /api/products
POST /api/orders
POST /api/payments/initiate
GET  /api/recommendations/trending
POST /api/chatbot/message
```

---

# 📊 Event Streaming (Kafka)

| Topic             | Producer         | Consumer       |
| ----------------- | ---------------- | -------------- |
| order.created     | Order Service    | Analytics      |
| payment.completed | Payment Service  | Order          |
| product.updated   | Product Service  | Recommendation |
| fraud.blocked     | Fraud Service    | Analytics      |
| shipment.created  | Delivery Service | Notification   |

---

# ☸ Kubernetes Deployment

```bash
kubectl apply -f infrastructure/kubernetes/namespace.yaml
kubectl apply -f infrastructure/kubernetes/secrets.yaml
kubectl apply -f infrastructure/kubernetes/api-gateway.yaml
kubectl apply -f infrastructure/kubernetes/services.yaml
kubectl apply -f infrastructure/kubernetes/hpa.yaml
kubectl apply -f infrastructure/kubernetes/ingress.yaml
```

---

# 🎯 Features

## Storefront

✔ AI recommendations
✔ Elasticsearch search
✔ Stripe & Razorpay payments
✔ real-time delivery tracking
✔ WebSocket updates
✔ AI chatbot support

## Admin Panel

✔ real-time analytics dashboard
✔ fraud detection logs
✔ order lifecycle management
✔ warehouse inventory monitoring

---

# 📈 Scaling Strategy

```
Horizontal Pod Autoscaler
3 → 20 pods per service
```

Traffic handled via

```
Nginx Ingress Controller
```

Caching handled via

```
Redis
```

Event processing handled via

```
Kafka
```

---

