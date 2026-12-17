# NexoComanda — Sistema de Gestión Integral para Restaurantes y Cocina

**Idioma / Language:** **Español** | [English](README.en.md)

Aplicación full-stack para la operación diaria de un restaurante: combina una **carta pública interactiva** con un **panel operativo protegido por roles (RBAC)** para administrar mesas, comandas multi-plato, recetas de platos, stock de ingredientes con alertas de reposición, bodegas, proveedores, turnos y equipo.

**Demo en vivo:** [nexocomanda.onrender.com](https://nexocomanda.onrender.com) *(plan gratuito en Render: puede tardar ~30–50 s en despertar tras inactividad; incluye botones de acceso demo en 1 clic en `/login`)*

> Este proyecto nació como un trabajo universitario de Ingeniería de Software y fue **refactorizado integralmente** para entorno productivo y portafolio: saneamiento de seguridad y datos, modelo relacional normalizado, API REST estandarizada con documentación OpenAPI/Swagger, interfaz unificada en Tailwind CSS, pruebas automatizadas, Docker Compose y CI con GitHub Actions.

---

## Funcionalidades principales

- **Carta pública (`/menu`)**: filtrado por categoría (`entrada`, `plato_principal`, `ensalada`, `postre`, `bebida`), búsqueda en tiempo real, disponibilidad e ingredientes.
- **Autenticación JWT y RBAC (`/login`)**: emisión de JWT (`HS256`) en cookie `HttpOnly` y cabecera `Authorization: Bearer`, además de **acceso demo en 1 clic** para probar los 4 roles del sistema.
- **Panel Operativo (`/dashboard`)**: métricas en tiempo real (pedidos activos, ocupación de mesas, ventas por categoría, top 5 platos más pedidos, alertas de stock bajo, turnos del día y exportación CSV).
- **Pantalla de Cocina / KDS (`/cocina`)**: tablero Kanban FIFO para cocina con tiempos transcurridos, urgencia visual, actualización automática y sincronización con el **modo oscuro global** accesible desde la barra de navegación.
- **Pedidos Multi-Plato (`/pedidos`)**: constructor de comandas con cálculo en servidor, **descuento automático de stock de ingredientes** según receta (y reposición al cancelar), y flujo de estados (`pendiente` → `en_preparacion` → `listo` → `entregado` / `cancelado`).
- **Control de Salón (`/mesas`)**: tablero visual de mesas con capacidad y cambio rápido de estado (`disponible`, `ocupada`, `reservada`).
- **Recetas & Carta (`/gestion-menu`)**: CRUD de platos y asociación atómica de ingredientes y cantidades necesarias.
- **Inventario, Ingredientes y Proveedores**: control de bodegas, stock mínimo con alertas automáticas y directorio de proveedores.
- **Turnos y Equipo (`/turnos`, `/empleados`)**: planificación horaria y administración de personal.

---

## Capturas

| Panel Operativo | Pantalla de Cocina (KDS) | Carta Pública |
| :---: | :---: | :---: |
| ![Panel Operativo](docs/screenshots/dashboard.png) | ![Pantalla de Cocina KDS](docs/screenshots/kds-cocina.png) | ![Carta Pública](docs/screenshots/menu-publico.png) |

---

## Stack Tecnológico

| Capa | Tecnologías |
| :--- | :--- |
| **Frontend** | React 18, Vite 6, React Router 7, Tailwind CSS 3, Axios, Lucide React |
| **Backend** | Node.js (ESM), Express 4, TypeORM 1, Joi, Jose (JWT), Bcryptjs, Helmet, Rate Limit |
| **Base de datos** | PostgreSQL 16 (producción / Docker) · `sql.js` (tests de integración y modo demo sin BD externa) |
| **Documentación API** | OpenAPI 3.0 + Swagger UI (`/api/docs`) |
| **Testing & Calidad** | Vitest 5, Supertest, React Testing Library, ESLint, Prettier, GitHub Actions CI |
| **Contenedores** | Docker, Docker Compose, Nginx (reverse proxy `/api` + SPA) |

---

## Arquitectura

```mermaid
flowchart LR
    FE["Frontend (React + Vite + Tailwind)"] -->|"/api/* (Cookie HttpOnly / Bearer JWT)"| API["Express API (Helmet + CORS + RateLimit)"]
    API --> AUTH["JWT + RBAC (requireRoles)"]
    AUTH --> VAL["Joi Validation Middleware"]
    VAL --> CTRL["Controllers -> Services"]
    CTRL --> ORM["TypeORM Repositories"]
    ORM --> DB[("PostgreSQL / sql.js")]
```

---

## Matriz de Roles (RBAC)

| Módulo | Público | Mesero | Chef | JefeCocina | Administrador |
| :--- | :---: | :---: | :---: | :---: | :---: |
| Carta pública (`GET /api/plato`) | Sí | Sí | Sí | Sí | Sí |
| Dashboard (`GET /api/dashboard/resumen`) | — | Sí | Sí | Sí | Sí |
| Mesas (`GET` / cambiar estado / CRUD) | — | Ver + Estado | Ver | Ver + Estado | Total |
| Pedidos (`GET` / crear / cambiar estado / eliminar) | — | Crear + Estado | Ver + Estado | Crear + Estado | Total |
| Gestión de Platos (`POST/PUT/DELETE /api/plato`) | — | — | — | Sí | Sí |
| Ingredientes (`/api/ingrediente`) | — | — | Sí | Sí | Sí |
| Inventario (`/api/inventario`) | — | — | Lectura | Sí | Sí |
| Proveedores (`/api/proveedor`) | — | — | — | Lectura | Total |
| Turnos (`/api/turno`) | — | Lectura | Lectura | Total | Total |
| Equipo (`/api/empleado`) | — | — | — | — | Total |

---

## Cuentas Demo Precargadas

Al iniciar la aplicación por primera vez se ejecuta un *seed* idempotente con datos de ejemplo. Contraseña común para todas las cuentas demo: **`Demo1234!`**

| Rol | Nombre | Correo |
| :--- | :--- | :--- |
| `Administrador` | Camila Rojas | `admin@nexocomanda.cl` |
| `JefeCocina` | Martín Vera | `jefe@nexocomanda.cl` |
| `Chef` | Sofía Paredes | `chef@nexocomanda.cl` |
| `Mesero` | Lucas Morales | `mesero@nexocomanda.cl` |

---

## Ejecución Rápida

### Opción 1: Docker Compose (recomendado, 1 comando)

Levanta **PostgreSQL 16 + Backend + Frontend (Nginx)** automáticamente:

```bash
docker compose up --build
```

- Frontend: `http://localhost:8080`
- Backend API: `http://localhost:3000/api`
- Swagger UI: `http://localhost:3000/api/docs`

### Opción 2: Modo Demo Instantáneo en Local (sin instalar PostgreSQL)

Ideal para desarrollar o probar el sistema localmente solo con Node.js (usa `sql.js` en memoria con el seed completo y `ENABLE_DEMO_MODE=true`):

```bash
# Terminal 1: Backend en modo local con recarga automática (nodemon + sql.js)
cd backend
npm install
npm run dev:local

# Terminal 2: Frontend
cd frontend
npm install
npm run dev
```

*(Si prefieres iniciar sin `nodemon`, usa `npm run dev:demo` en `backend/`.)*

Abre `http://localhost:5173` en tu navegador.

### Opción 3: Local con PostgreSQL propio

> Requiere una instancia de PostgreSQL 16 en ejecución (`npm run dev` usa `DB_TYPE=postgres` por defecto).

1. Copia los archivos de ejemplo:
   - `backend/.env.example` → `backend/.env` (configura `DB_HOST`, `DB_USERNAME`, `DB_PASSWORD`, `DB_NAME`, `ACCESS_TOKEN_SECRET`).
   - `frontend/.env.example` → `frontend/.env`.
2. Inicia ambos servicios:
   ```bash
   cd backend && npm install && npm run dev
   cd frontend && npm install && npm run dev
   ```

### Opción 4: Despliegue gratuito en Render (Blueprint 1 clic con `sql.js`)

El repositorio incluye [`render.yaml`](render.yaml) para desplegar frontend + backend como un único Web Service gratuito (`plan: free`) usando `DB_TYPE=sqljs` y `SERVE_FRONTEND=true` (Express sirve `frontend/dist` y `/api`):

1. En Render, crea un **New → Blueprint** y conecta este repositorio.
2. Render generará automáticamente `ACCESS_TOKEN_SECRET` y levantará la app con el seed demo listo en `/api/health`.

---

## Documentación OpenAPI / Swagger

Con el backend encendido, visita:

- **Swagger UI:** `http://localhost:3000/api/docs`
- **Especificación JSON:** `http://localhost:3000/api/docs.json`

---

## Migraciones de Base de Datos (TypeORM)

El esquema de base de datos está versionado con migraciones formales (`backend/src/migrations/`, `synchronize: false`):

```bash
cd backend
npm run migration:show    # Ver estado de migraciones pendientes
npm run migration:run     # Aplicar migraciones pendientes
npm run migration:revert  # Revertir la última migración
```

---

## Pruebas Automatizadas y Linting

```bash
# Backend (Vitest + Supertest contra BD en memoria)
cd backend
npm run lint
npm test

# Frontend (Vitest + React Testing Library + Build)
cd frontend
npm run lint
npm test
npm run build
```
