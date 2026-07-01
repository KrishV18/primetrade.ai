# Scalability & Deployment Strategy

This document outlines the scalability considerations and deployment-readiness of the PrimeTrade API.

---

## 1. Current Architecture

The application follows a **modular monolith** pattern with clear separation of concerns:

```
Client → Nginx/CDN → Express API → MongoDB
                         ↕
                       Redis (Cache)
                         ↕
                    Winston (Logs → Files)
```

- **Versioned APIs** (`/api/v1/`) allow non-breaking changes when introducing v2
- **Modular folder structure** (controllers, models, routes, middleware) allows teams to work independently
- **Stateless JWT authentication** — no server-side session storage, enabling horizontal scaling

### ✅ Implemented Features
| Feature | Status | Details |
|---------|--------|---------|
| Redis Caching | ✅ Implemented | Cache-aside on task queries, 2min TTL, auto-invalidation on CRUD |
| Winston Logging | ✅ Implemented | Daily rotating files, error-only logs, Morgan stream integration |
| Docker Deployment | ✅ Implemented | Multi-service docker-compose (MongoDB, Redis, API, Frontend) |
| Nginx Reverse Proxy | ✅ Implemented | Serves frontend, proxies /api to backend, gzip + static caching |

---

## 2. Horizontal Scaling with Load Balancing

### Strategy
```
                ┌─── Express Instance 1
Client → LB ───┼─── Express Instance 2
                └─── Express Instance 3
```

- Since JWT auth is **stateless**, any server instance can handle any request
- Use **PM2** or **Docker Swarm / Kubernetes** to run multiple instances
- Use **Nginx** or **AWS ALB** as a reverse proxy and load balancer

### Implementation
```bash
# PM2 cluster mode (uses all CPU cores)
pm2 start server.js -i max
```

---

## 3. Caching Layer (Redis) — ✅ IMPLEMENTED

### What is cached:
| Data | TTL | Strategy | Invalidation |
|------|-----|----------|--------------|
| Task list queries (per user + filters) | 2 min | Cache-aside | On create, update, delete |

### Implementation Details:
- **Cache key format:** `tasks:{userId}:{status}:{priority}:{page}:{limit}:{sort}`
- **Graceful fallback:** If Redis is unavailable, all cache operations become no-ops
- **Cache invalidation:** Pattern-based deletion (`tasks:{userId}:*`) on any CRUD mutation
- **Location:** `backend/src/config/redis.js` + integrated in `task.controller.js`

### Future Expansion:
| Data | TTL | Strategy |
|------|-----|----------|
| User profile (`/auth/me`) | 5 min | Cache-aside |
| Admin user list | 5 min | Cache-aside |

---

## 4. Logging (Winston) — ✅ IMPLEMENTED

### Configuration:
| Transport | Level | Retention | File |
|-----------|-------|-----------|------|
| Console (dev only) | debug | — | Terminal |
| Combined daily file | info+ | 14 days, 20MB max | `logs/combined-YYYY-MM-DD.log` |
| Error daily file | error | 30 days, 20MB max | `logs/error-YYYY-MM-DD.log` |

### Integration Points:
- **Morgan → Winston stream**: All HTTP requests logged to files
- **Error handler**: Structured error logging with request context
- **Controllers**: CRUD operation logging (create, update, delete)
- **Redis**: Cache hit/miss/invalidation debug logging
- **Server lifecycle**: Startup, shutdown, connection events

---

## 5. Database Optimization

### Current Indexes
- `User.email` — unique index for O(1) lookups
- `Task.{owner, status}` — compound index for filtered queries
- `Task.{owner, createdAt}` — compound index for sorted pagination

### Future Optimizations
- **Connection Pooling**: Mongoose default pool (5 connections); increase for production
- **Read Replicas**: Route read-heavy admin queries to secondaries
- **Sharding**: Shard by `owner` field for multi-tenant scaling
- **Aggregation Pipelines**: Replace multiple queries with `$lookup` and `$facet`

---

## 6. Microservices Migration Path

As the application grows, it can be decomposed into independent services:

```
┌────────────────┐  ┌────────────────┐  ┌────────────────┐
│  Auth Service  │  │  Task Service  │  │  Admin Service │
│  (JWT + Users) │  │  (CRUD + Owner)│  │  (Analytics)   │
└───────┬────────┘  └───────┬────────┘  └───────┬────────┘
        │                   │                   │
        └──────── API Gateway (Kong / Nginx) ───┘
                            │
                      ┌─────┴─────┐
                      │  MongoDB  │
                      │ (Cluster) │
                      └───────────┘
```

**Step-by-step migration:**
1. Extract Auth into a standalone service with its own database
2. Use message queues (RabbitMQ / Kafka) for cross-service events
3. Implement API Gateway for routing, rate limiting, and auth validation

---

## 7. Docker Deployment — ✅ IMPLEMENTED

### Services
| Service | Image | Port | Purpose |
|---------|-------|------|---------|
| `mongo` | mongo:7 | 27017 | Database |
| `redis` | redis:7-alpine | 6379 | Caching |
| `api` | Custom (Node 20) | 5000 | Backend API |
| `frontend` | Custom (Nginx) | 80 | Frontend SPA |

### Features
- **Health checks** on all services
- **Persistent volumes** for MongoDB data, Redis data, and API logs
- **Bridge network** for inter-service communication
- **Multi-stage frontend build** (Node → Nginx) for optimized image size
- **Nginx reverse proxy** with gzip, static asset caching, and SPA support

### Run
```bash
docker-compose up --build -d
```

---

## 8. Monitoring & Logging — ✅ PARTIALLY IMPLEMENTED

| Tool | Purpose | Status |
|------|---------|--------|
| **Morgan** | HTTP request logging | ✅ Implemented (piped to Winston) |
| **Winston** | Structured file logging with rotation | ✅ Implemented |
| **Prometheus + Grafana** | Metrics collection and visualization | 📋 Future |
| **Sentry** | Error tracking and alerting | 📋 Future |

---

## 9. Security Hardening for Production

- [x] JWT secret from environment variable
- [x] Helmet security headers
- [x] CORS origin whitelisting
- [x] Rate limiting
- [x] Input sanitization and validation
- [ ] Enable HTTPS (TLS certificates via Let's Encrypt)
- [ ] Implement refresh tokens (short-lived access + long-lived refresh)
- [ ] Add CSRF protection for cookie-based auth
- [ ] Set up WAF (Web Application Firewall) rules
- [ ] Implement IP-based rate limiting at the Nginx level
- [ ] Add request ID tracking for distributed tracing

---

## Summary

| Concern | Current | Production-Ready |
|---------|---------|-------------------|
| Scaling | Single instance | PM2 cluster / K8s |
| Caching | ✅ Redis (cache-aside) | Scale with Redis Cluster |
| Database | MongoDB (single/memory) | Replica set + sharding |
| Deployment | ✅ Docker Compose | Docker + CI/CD pipeline |
| Monitoring | ✅ Winston + Morgan | + Prometheus + Sentry |
| Security | JWT + Helmet + Rate limit | + Refresh tokens + WAF + HTTPS |
