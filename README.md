# ⚡ FlowBoard

> A production-style full-stack task & project management dashboard built with **Angular 17+** and **Spring Boot 3**.

[![CI](https://github.com/your-org/flowboard/actions/workflows/ci.yml/badge.svg)](https://github.com/your-org/flowboard/actions)

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────────────┐
│                         docker-compose.yml                          │
│                                                                     │
│  ┌───────────────────────────┐    ┌──────────────────────────────┐  │
│  │   frontend (port 4200)    │    │   backend (port 8080)        │  │
│  │                           │    │                              │  │
│  │  ┌─────────────────────┐  │    │  ┌────────────────────────┐  │  │
│  │  │   nginx:alpine      │  │    │  │  Spring Boot 3 / JVM   │  │  │
│  │  │                     │  │    │  │                        │  │  │
│  │  │  Angular 17 SPA     │  │    │  │  ┌──────────────────┐  │  │  │
│  │  │  ├─ Dashboard       │  │    │  │  │ REST Controllers  │  │  │  │
│  │  │  ├─ Projects        │  │    │  │  │  /api/auth        │  │  │  │
│  │  │  ├─ Kanban Board    │──┼────┼──┼─▶│  /api/projects   │  │  │  │
│  │  │  ├─ Team            │  │    │  │  │  /api/tasks       │  │  │  │
│  │  │  └─ Auth (JWT)      │  │    │  │  │  /api/users       │  │  │  │
│  │  │                     │  │    │  │  │  /api/dashboard   │  │  │  │
│  │  │  Angular Signals     │  │    │  │  └──────────────────┘  │  │  │
│  │  │  RxJS Observables    │  │    │  │  ┌──────────────────┐  │  │  │
│  │  │  Material UI         │  │    │  │  │ Spring Security  │  │  │  │
│  │  │  CDK DragDrop        │  │    │  │  │ JWT (HS256)      │  │  │  │
│  │  └─────────────────────┘  │    │  │  └──────────────────┘  │  │  │
│  │                           │    │  │  ┌──────────────────┐  │  │  │
│  │  /api/* → proxy to        │    │  │  │ Spring Data JPA  │  │  │  │
│  │           backend:8080    │    │  │  │ H2 In-Memory DB  │  │  │  │
│  │                           │    │  │  └──────────────────┘  │  │  │
│  └───────────────────────────┘    └──────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────────┘
                                    ▲
                    ┌───────────────┴───────────────┐
                    │     GitHub Actions CI/CD       │
                    │  ┌────────────┐ ┌───────────┐ │
                    │  │  Backend   │ │ Frontend  │ │
                    │  │  mvn test  │ │ npm build │ │
                    │  └────────────┘ └───────────┘ │
                    │     Docker image validation    │
                    └───────────────────────────────┘
```

---

## 🚀 Quick Start

### Prerequisites
- **Docker** ≥ 24 + **Docker Compose** ≥ 2.20
- (For local dev) **Java 17**, **Maven 3.9**, **Node 20**, **Angular CLI 17**

### Run with Docker Compose (Recommended)

```bash
# Clone the repository
git clone https://github.com/your-org/flowboard.git
cd flowboard

# Build and start both services
docker-compose up --build

# App is now live at:
#   Frontend → http://localhost:4200
#   Backend  → http://localhost:8080
#   H2 Console → http://localhost:8080/h2-console
```

### Default Login Credentials

| Email | Password | Role |
|-------|----------|------|
| admin@flowboard.com | password123 | ADMIN |
| sarah@flowboard.com | password123 | USER |
| mike@flowboard.com | password123 | USER |

---

## 🖥️ Local Development

### Backend (Spring Boot)

```bash
cd backend
mvn spring-boot:run

# API available at http://localhost:8080
# H2 Console at http://localhost:8080/h2-console
#   JDBC URL: jdbc:h2:mem:flowboarddb
```

### Frontend (Angular)

```bash
cd frontend
npm install
npm run start
# or: ng serve --proxy-config proxy.config.json

# App at http://localhost:4200
```

> The Angular dev proxy forwards `/api/*` → `http://localhost:8080` so CORS is handled.

---

## 🧪 Tests & CI

```bash
# Backend tests
cd backend && mvn test

# Frontend build check
cd frontend && npm run build -- --configuration production
```

GitHub Actions runs automatically on push/PR to `main`:
1. **Build & Test Backend** — Maven compile + JUnit tests
2. **Build Frontend** — npm ci + Angular production build
3. **Docker Validation** — builds both Docker images

---

## 📁 Project Structure

```
flowboard/
├── 📂 frontend/                 # Angular 17+ SPA
│   ├── src/app/
│   │   ├── core/               # Auth, interceptors, guards, services
│   │   │   ├── services/       # AuthService, ProjectService, TaskService...
│   │   │   ├── interceptors/   # JWT interceptor
│   │   │   └── guards/         # Auth guard, No-auth guard
│   │   ├── shared/             # Layout, stat cards, badges, dialogs
│   │   └── features/
│   │       ├── auth/           # Login page
│   │       ├── dashboard/      # Stats + Chart.js charts
│   │       ├── projects/       # Project CRUD
│   │       ├── board/          # Kanban with CDK DragDrop
│   │       └── team/           # Team member cards
│   ├── nginx.conf
│   └── Dockerfile
│
├── 📂 backend/                  # Spring Boot 3 + Java 17
│   └── src/main/java/com/flowboard/
│       ├── config/             # SecurityConfig, CorsConfig
│       ├── controller/         # REST endpoints
│       ├── service/            # Business logic
│       ├── repository/         # Spring Data JPA
│       ├── model/              # JPA entities
│       ├── dto/                # Request/Response DTOs
│       ├── security/           # JWT provider, filter
│       └── exception/          # Global exception handler
│
├── 📄 docker-compose.yml
├── 📂 .github/workflows/ci.yml
└── 📄 README.md
```

---

## 🔌 REST API Reference

### Authentication
```
POST /api/auth/login      Body: { email, password }        → { token, user }
POST /api/auth/register   Body: { username, email, pass }  → { token, user }
```

### Projects
```
GET    /api/projects         List all projects
POST   /api/projects         Create project
GET    /api/projects/{id}    Get project by ID
PUT    /api/projects/{id}    Update project
DELETE /api/projects/{id}    Delete project
```

### Tasks
```
GET    /api/tasks            List tasks (filter: ?projectId=)
POST   /api/tasks            Create task
GET    /api/tasks/{id}       Get task by ID
PUT    /api/tasks/{id}       Update task (status, assignee, etc.)
DELETE /api/tasks/{id}       Delete task
```

### Users & Dashboard
```
GET /api/users               List all users
GET /api/users/{id}          Get user by ID
GET /api/dashboard/stats     Aggregate dashboard statistics
```

---

## 🔐 Authentication Flow

```
1. User POSTs credentials to /api/auth/login
2. Backend validates credentials, returns JWT (HS256, 24h expiry)
3. Angular stores token in localStorage as 'flowboard_token'
4. JWT interceptor attaches 'Authorization: Bearer <token>' to every HTTP request
5. Spring Security filter validates token on each protected request
6. Auth guard blocks navigation to protected routes if not authenticated
```

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend Framework | Angular 17 (standalone components) |
| State Management | Angular Signals + RxJS |
| UI Library | Angular Material + CDK |
| Charts | Chart.js via ng2-charts |
| Backend Framework | Spring Boot 3.2 |
| Language | Java 17 |
| Security | Spring Security + JWT (JJWT 0.11.5) |
| Database | H2 in-memory (JPA / Hibernate) |
| Container Runtime | Docker + Docker Compose |
| CI/CD | GitHub Actions |

---

## 📝 Notes

- H2 database is **in-memory** — data resets on restart. Seed data loads automatically.
- JWT secret is configured in `application.yml` — change it for any real deployment.
- The Angular production build uses `environment.prod.ts` which routes API calls through nginx proxy.
