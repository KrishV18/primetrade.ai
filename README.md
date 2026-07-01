# PrimeTrade API — Scalable REST API with Authentication & RBAC

A full-stack task management application with **JWT authentication**, **role-based access control (RBAC)**, **CRUD operations**, **Redis caching**, **Winston logging**, **Docker deployment**, and a premium **React frontend**.

## 🚀 Tech Stack

| Layer | Technology |
|---|---|
| **Backend** | Node.js, Express.js (v5) |
| **Database** | MongoDB + Mongoose (with in-memory fallback) |
| **Caching** | Redis (ioredis) — optional, graceful fallback |
| **Logging** | Winston + Daily Rotate File + Morgan |
| **Auth** | JWT (jsonwebtoken) + bcryptjs |
| **Validation** | express-validator |
| **API Docs** | Swagger UI (swagger-jsdoc) |
| **Security** | Helmet, CORS, Rate Limiting |
| **Frontend** | React 19 (Vite), Axios, React Router v7 |
| **Deployment** | Docker + Docker Compose + Nginx |

---

## 📦 Prerequisites

### For Local Development
- **Node.js** v18+ ([Download](https://nodejs.org/))
- **MongoDB** (optional — auto-falls back to in-memory MongoDB)
- **Redis** (optional — app works without it, caching is skipped)

### For Docker Deployment
- **Docker** & **Docker Compose** ([Download](https://docs.docker.com/get-docker/))

---

## ⚡ Quick Start (Local Development)

### 1. Clone & Install

```bash
git clone https://github.com/KrishV18/primetrade.ai.git
cd primetrade.ai

# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### 2. Configure Environment

```bash
cd backend
cp .env.example .env
# Edit .env if needed (defaults work out of the box)
```

### 3. Run the Application

**Terminal 1 — Backend:**
```bash
cd backend
npm run dev
```

**Terminal 2 — Frontend:**
```bash
cd frontend
npm run dev
```

### 4. Open in Browser

- **Frontend:** [http://localhost:5173](http://localhost:5173)
- **API Docs (Swagger):** [http://localhost:5000/api-docs](http://localhost:5000/api-docs)
- **Health Check:** [http://localhost:5000/health](http://localhost:5000/health)

---

## 🐳 Docker Deployment

Run the entire stack (MongoDB + Redis + Backend + Frontend) with a single command:

```bash
# Build and start all services
docker-compose up --build

# Run in background
docker-compose up --build -d

# Stop all services
docker-compose down

# Stop and remove volumes (clears data)
docker-compose down -v
```

**Docker Services:**
| Service | Port | Description |
|---------|------|-------------|
| `frontend` | 80 | Nginx serving React app |
| `api` | 5000 | Express.js backend |
| `mongo` | 27017 | MongoDB 7 database |
| `redis` | 6379 | Redis 7 cache |

After running `docker-compose up --build`, open [http://localhost](http://localhost).

---

## 🗂️ Project Structure

```
primetrade.ai/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   ├── db.js          # MongoDB connection (with memory fallback)
│   │   │   ├── env.js         # Environment variables
│   │   │   ├── logger.js      # Winston logger configuration
│   │   │   ├── redis.js       # Redis cache client (graceful fallback)
│   │   │   └── swagger.js     # Swagger/OpenAPI configuration
│   │   ├── controllers/       # Request handlers (auth, task, admin)
│   │   ├── middleware/        # Auth, role guard, validation, error handler
│   │   ├── models/            # Mongoose schemas (User, Task)
│   │   ├── routes/v1/         # Versioned API routes
│   │   ├── utils/             # ApiError utility class
│   │   ├── validators/        # express-validator chains
│   │   └── app.js             # Express app setup
│   ├── logs/                  # Auto-generated log files (gitignored)
│   ├── server.js              # Entry point
│   ├── Dockerfile             # Production Docker image
│   ├── .dockerignore
│   ├── package.json
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── api/               # Axios client with JWT interceptor
│   │   ├── components/        # Reusable UI components
│   │   ├── context/           # Auth context (React Context API)
│   │   └── pages/             # Login, Register, Dashboard, Admin
│   ├── Dockerfile             # Multi-stage build (Node → Nginx)
│   ├── nginx.conf             # Nginx config with API proxy
│   ├── .dockerignore
│   ├── vite.config.js
│   └── package.json
├── docker-compose.yml         # Full stack orchestration
├── README.md
├── SCALABILITY.md
└── .gitignore
```

---

## 🔗 API Endpoints (v1)

### Authentication (`/api/v1/auth`)

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| `POST` | `/register` | Public | Register new user |
| `POST` | `/login` | Public | Login, returns JWT |
| `GET`  | `/me` | Auth | Get current user profile |

### Tasks (`/api/v1/tasks`)

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| `GET` | `/` | Auth | List own tasks (filter, sort, paginate) |
| `GET` | `/:id` | Auth | Get single task (owner only) |
| `POST` | `/` | Auth | Create a new task |
| `PUT` | `/:id` | Auth | Update own task |
| `DELETE` | `/:id` | Auth | Delete own task |

**Query Parameters for GET /tasks:**
- `status` — `todo | in_progress | done`
- `priority` — `low | medium | high`
- `page` — Page number (default: 1)
- `limit` — Items per page (default: 10, max: 100)
- `sort` — Sort field (e.g., `-createdAt`, `dueDate`, `-priority`)

### Admin (`/api/v1/admin`)

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| `GET` | `/users` | Admin | List all users |
| `GET` | `/tasks` | Admin | List all tasks |
| `DELETE` | `/users/:id` | Admin | Delete user + their tasks |

---

## 🔒 Security Features

| Feature | Implementation |
|---------|----------------|
| **Password Hashing** | bcrypt with 12 salt rounds |
| **JWT Tokens** | Short-lived (24h), signed with secret |
| **Input Sanitization** | `escape()`, `trim()`, `normalizeEmail()` via express-validator |
| **HTTP Security Headers** | Helmet middleware |
| **CORS** | Whitelist frontend origin |
| **Rate Limiting** | 100 req/15min (general) |
| **Body Size Limit** | 10kb max request body |
| **No Secrets in Responses** | Password field uses `select: false` |

---

## ⚡ Redis Caching

The API uses **Redis** with a cache-aside pattern for optimized read performance:

| Operation | Cache Behavior |
|-----------|----------------|
| `GET /tasks` | Cache HIT → return cached, MISS → query DB + cache (2 min TTL) |
| `POST /tasks` | Invalidate user's task cache |
| `PUT /tasks/:id` | Invalidate user's task cache |
| `DELETE /tasks/:id` | Invalidate user's task cache |

**Graceful Fallback:** If Redis is not running, the app works normally without caching. No errors, no crashes.

---

## 📝 Logging (Winston)

Structured logging with **Winston** and daily rotating log files:

| Transport | Level | Location |
|-----------|-------|----------|
| Console | debug (dev) | Terminal output with colors |
| Combined File | info+ | `backend/logs/combined-YYYY-MM-DD.log` |
| Error File | error | `backend/logs/error-YYYY-MM-DD.log` |

- HTTP request logs piped from **Morgan** → Winston
- Auto-rotation: max 20MB/file, 14 days retention (30 for errors)
- Structured metadata (status codes, paths, methods)

---

## 🗄️ Database Schema

### User
| Field | Type | Constraints |
|-------|------|-------------|
| `name` | String | required, 2-50 chars |
| `email` | String | required, unique, lowercase |
| `password` | String | required, min 6 chars, bcrypt hashed |
| `role` | String | `user` or `admin`, default: `user` |

### Task
| Field | Type | Constraints |
|-------|------|-------------|
| `title` | String | required, max 200 chars |
| `description` | String | max 2000 chars |
| `status` | String | `todo`, `in_progress`, `done` |
| `priority` | String | `low`, `medium`, `high` |
| `dueDate` | Date | optional |
| `owner` | ObjectId | ref: User |

---

## 🧪 Testing with Swagger

1. Start the backend: `cd backend && npm run dev`
2. Open [http://localhost:5000/api-docs](http://localhost:5000/api-docs)
3. Register a user using `POST /api/v1/auth/register`
4. Copy the JWT token from the response
5. Click **"Authorize"** button at the top → paste token
6. Test any authenticated endpoint

---

## 📄 License

ISC
