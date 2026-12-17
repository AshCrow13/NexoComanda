# NexoComanda — End-to-End Restaurant & Kitchen Management System

**Language / Idioma:** [Español](README.md) | **English**

Full-stack application for daily restaurant operations: combines an **interactive public menu** with a **role-based operational dashboard (RBAC)** to manage tables, multi-dish orders, dish recipes, ingredient inventory with low-stock alerts, warehouses, suppliers, shifts, and staff.

**Live Demo:** [nexocomanda.onrender.com](https://nexocomanda.onrender.com) *(Render Free tier: may take ~30–50s to wake up after inactivity; includes 1-click demo login buttons at `/login`)*

> This project started as a university Software Engineering assignment and was **comprehensively refactored** for production and portfolio standards: security and data hardening, normalized relational schema, standardized REST API with OpenAPI/Swagger docs, unified Tailwind CSS UI, automated tests, Docker Compose, and GitHub Actions CI.

---

## Key Features

- **Public Menu (`/menu`):** filtering by category (`entrada`, `plato_principal`, `ensalada`, `postre`, `bebida`), real-time search, availability, and ingredients.
- **JWT Authentication & RBAC (`/login`):** `HS256` JWT issued in `HttpOnly` cookie and `Authorization: Bearer` header, plus **1-click demo access** to test all 4 system roles.
- **Operational Dashboard (`/dashboard`):** real-time metrics (active orders, table occupancy, sales by category, top 5 most-ordered dishes, low-stock alerts, today's shifts, and CSV export).
- **Kitchen Display System / KDS (`/cocina`):** FIFO Kanban board for kitchen staff with elapsed timers, visual urgency indicators, auto-refresh, and **global dark mode** accessible from the navigation bar.
- **Multi-Dish Orders (`/pedidos`):** order builder with server-side totals, **automatic recipe-based ingredient stock deduction** (and restoration on cancellation), and status workflow (`pendiente` → `en_preparacion` → `listo` → `entregado` / `cancelado`).
- **Floor Control (`/mesas`):** visual table board with seating capacity and quick status toggle (`disponible`, `ocupada`, `reservada`).
- **Recipes & Menu Management (`/gestion-menu`):** dish CRUD with atomic ingredient and quantity assignment.
- **Inventory, Ingredients & Suppliers:** warehouse tracking, minimum-stock alerts, and supplier directory.
- **Shifts & Staff (`/turnos`, `/empleados`):** shift scheduling and employee management.

---

## Screenshots

| Operational Dashboard | Kitchen Display System (KDS) | Public Menu |
| :---: | :---: | :---: |
| ![Operational Dashboard](docs/screenshots/dashboard.png) | ![Kitchen Display System KDS](docs/screenshots/kds-cocina.png) | ![Public Menu](docs/screenshots/menu-publico.png) |

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 18, Vite 6, React Router 7, Tailwind CSS 3, Axios, Lucide React |
| **Backend** | Node.js (ESM), Express 4, TypeORM 1, Joi, Jose (JWT), Bcryptjs, Helmet, Rate Limit |
| **Database** | PostgreSQL 16 (production / Docker) · `sql.js` (integration tests and zero-DB demo mode) |
| **API Docs** | OpenAPI 3.0 + Swagger UI (`/api/docs`) |
| **Testing & Quality** | Vitest 5, Supertest, React Testing Library, ESLint, Prettier, GitHub Actions CI |
| **Containers** | Docker, Docker Compose, Nginx (`/api` reverse proxy + SPA) |

---

## Architecture

```mermaid
flowchart LR
    FE["Frontend (React + Vite + Tailwind)"] -->|"/api/* (HttpOnly Cookie / Bearer JWT)"| API["Express API (Helmet + CORS + RateLimit)"]
    API --> AUTH["JWT + RBAC (requireRoles)"]
    AUTH --> VAL["Joi Validation Middleware"]
    VAL --> CTRL["Controllers -> Services"]
    CTRL --> ORM["TypeORM Repositories"]
    ORM --> DB[("PostgreSQL / sql.js")]
```

---

## Role Matrix (RBAC)

| Module | Public | Mesero | Chef | JefeCocina | Administrador |
| :--- | :---: | :---: | :---: | :---: | :---: |
| Public Menu (`GET /api/plato`) | Yes | Yes | Yes | Yes | Yes |
| Dashboard (`GET /api/dashboard/resumen`) | — | Yes | Yes | Yes | Yes |
| Tables (`GET` / status / CRUD) | — | View + Status | View | View + Status | Full |
| Orders (`GET` / create / status / delete) | — | Create + Status | View + Status | Create + Status | Full |
| Dish Management (`POST/PUT/DELETE /api/plato`) | — | — | — | Yes | Yes |
| Ingredients (`/api/ingrediente`) | — | — | Yes | Yes | Yes |
| Inventory (`/api/inventario`) | — | — | Read | Yes | Yes |
| Suppliers (`/api/proveedor`) | — | — | — | Read | Full |
| Shifts (`/api/turno`) | — | Read | Read | Full | Full |
| Staff (`/api/empleado`) | — | — | — | — | Full |

---

## Preloaded Demo Accounts

On first startup, an idempotent *seed* populates sample data. Common password for all demo accounts: **`Demo1234!`**

| Role | Name | Email |
| :--- | :--- | :--- |
| `Administrador` | Camila Rojas | `admin@nexocomanda.cl` |
| `JefeCocina` | Martín Vera | `jefe@nexocomanda.cl` |
| `Chef` | Sofía Paredes | `chef@nexocomanda.cl` |
| `Mesero` | Lucas Morales | `mesero@nexocomanda.cl` |

---

## Quick Start

### Option 1: Docker Compose (recommended, 1 command)

Automatically starts **PostgreSQL 16 + Backend + Frontend (Nginx)**:

```bash
docker compose up --build
```

- Frontend: `http://localhost:8080`
- Backend API: `http://localhost:3000/api`
- Swagger UI: `http://localhost:3000/api/docs`

### Option 2: Instant Local Demo Mode (no PostgreSQL required)

Ideal for developing or testing locally with Node.js only (uses in-memory `sql.js` with the full seed and `ENABLE_DEMO_MODE=true`):

```bash
# Terminal 1: Backend in local mode with auto-reload (nodemon + sql.js)
cd backend
npm install
npm run dev:local

# Terminal 2: Frontend
cd frontend
npm install
npm run dev
```

*(If you prefer running without `nodemon`, use `npm run dev:demo` in `backend/`.)*

Open `http://localhost:5173` in your browser.

### Option 3: Local with your own PostgreSQL

> Requires a running PostgreSQL 16 instance (`npm run dev` defaults to `DB_TYPE=postgres`).

1. Copy the example environment files:
   - `backend/.env.example` → `backend/.env` (configure `DB_HOST`, `DB_USERNAME`, `DB_PASSWORD`, `DB_NAME`, `ACCESS_TOKEN_SECRET`).
   - `frontend/.env.example` → `frontend/.env`.
2. Start both services:
   ```bash
   cd backend && npm install && npm run dev
   cd frontend && npm install && npm run dev
   ```

### Option 4: Free Render Deployment (1-Click Blueprint with `sql.js`)

The repository includes [`render.yaml`](render.yaml) to deploy frontend + backend as a single free Web Service (`plan: free`) using `DB_TYPE=sqljs` and `SERVE_FRONTEND=true` (Express serves `frontend/dist` and `/api`):

1. In Render, create a **New → Blueprint** and connect this repository.
2. Render automatically generates `ACCESS_TOKEN_SECRET` and boots the app with the demo seed ready at `/api/health`.

---

## OpenAPI / Swagger Documentation

With the backend running, visit:

- **Swagger UI:** `http://localhost:3000/api/docs`
- **JSON Spec:** `http://localhost:3000/api/docs.json`

---

## Database Migrations (TypeORM)

The database schema is versioned with formal migrations (`backend/src/migrations/`, `synchronize: false`):

```bash
cd backend
npm run migration:show    # Check pending migrations
npm run migration:run     # Apply pending migrations
npm run migration:revert  # Revert the latest migration
```

---

## Automated Tests & Linting

```bash
# Backend (Vitest + Supertest against in-memory DB)
cd backend
npm run lint
npm test

# Frontend (Vitest + React Testing Library + Build)
cd frontend
npm run lint
npm test
npm run build
```
