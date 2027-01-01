# DriveElite Car Rental System

A full-stack car rental platform built with **Java 21**, **Spring Boot 3.3.4**, **Spring Cloud Gateway**, **Netflix Eureka**, **OpenFeign**, **Spring Security + JWT**, **Flyway**, **MySQL 8.4**, and **React + Vite + Tailwind CSS**.

---

## Architecture Overview

```
React SPA (:5173 -> nginx :8080)
      │
      ▼
API Gateway (:8080)  ──▶  Eureka Service Registry (:8761)
      ├── /api/auth/**, /api/users/**, /api/admin/users/**                      ──▶ auth-service (:8081)    [auth_db]
      ├── /api/cars/**, /api/garages/**, /api/brands/**, /api/*/favorites/**   ──▶ fleet-service (:8082)   [fleet_db]
      ├── /api/customer/cars/check-availability, /api/customer/bookings/**,
      │   /api/customer/reviews/**, /api/customer/complaints/**,
      │   /api/public/reviews/**, /api/owner/**, /api/admin/bookings/**,
      │   /api/admin/dashboard, /api/admin/analytics, /api/admin/complaints/** ──▶ booking-service (:8083) [booking_db]
      └── /api/payments/**, /api/admin/payments/**                             ──▶ payment-service (:8084) [payment_db]
```

### Services & Ownership

| Module | Port | Database | Responsibilities |
|---|---|---|---|
| `service-registry` | `8761` | — | Netflix Eureka discovery server (bound to localhost in Compose) |
| `api-gateway` | `8080` | — | Single entry point, rate limiting, CORS, JWT verification, live `auth-status` revocation checks, blocks `/internal/**` |
| `auth-service` | `8081` | `auth_db` | Registration, login, BCrypt hashing, HS256 JWT tokens, profile updates, admin user moderation |
| `fleet-service` | `8082` | `fleet_db` | Brands, cities, garages, cars, JPA Specification filtering, public DTO PII masking, customer favorites |
| `booking-service` | `8083` | `booking_db` | Availability checks, pessimistic DB row locking + optimistic locking, server-side pricing, reviews, complaints, dashboards & analytics |
| `payment-service` | `8084` | `payment_db` | Payment initiation, simulated capture, immutable `payment_attempts` audit trail, refunds, admin payment stats |
| `frontend` | `5173` | — | Non-root Nginx SPA (`nginxinc/nginx-unprivileged`) proxying `/api/` to `api-gateway` |

---

## Required Environment Variables

Copy [`.env.example`](.env.example) to `.env` before running Docker Compose or production profiles. **Never commit `.env` or real secret values to Git.**

| Variable | Required In | Description |
|---|---|---|
| `JWT_SECRET` | `api-gateway`, `auth`, `fleet`, `booking`, `payment` | Shared HS256 HMAC secret (at least 64 hex chars / 256-bit random). Services fail fast at startup if unset outside `dev`/`h2` profiles. |
| `INTERNAL_SECRET` | `api-gateway`, `auth`, `fleet`, `booking`, `payment` | Shared `X-Internal-Secret` token authenticating service-to-service OpenFeign and gateway status calls. |
| `MYSQL_ROOT_PASSWORD` | `mysql`, backup/restore scripts | MySQL root password for initial schema/user setup and `mysqldump` backups. |
| `AUTH_DB_USERNAME` / `AUTH_DB_PASSWORD` | `auth-service` | Scoped MySQL credentials for `auth_db` (default username `auth_svc`). |
| `FLEET_DB_USERNAME` / `FLEET_DB_PASSWORD` | `fleet-service` | Scoped MySQL credentials for `fleet_db` (default username `fleet_svc`). |
| `BOOKING_DB_USERNAME` / `BOOKING_DB_PASSWORD` | `booking-service` | Scoped MySQL credentials for `booking_db` (default username `booking_svc`). |
| `PAYMENT_DB_USERNAME` / `PAYMENT_DB_PASSWORD` | `payment-service` | Scoped MySQL credentials for `payment_db` (default username `payment_svc`). |
| `MYSQL_USE_SSL` / `MYSQL_REQUIRE_SSL` | All DB services | Set to `true` when connecting over TLS to managed cloud MySQL; keep `MYSQL_ALLOW_PUBLIC_KEY_RETRIEVAL=false` with TLS. |
| `CORS_ALLOWED_ORIGINS` | `api-gateway` | Comma-separated frontend origins allowed by CORS (e.g. `https://app.yourdomain.com`). |
| `APP_SEED_DEMO` | `auth-service` | Keep `false` in production. Only enable in local/demo environments to seed sample accounts. |
| `INITIAL_ADMIN_EMAIL` / `INITIAL_ADMIN_PASSWORD` | `auth-service` | Optional bootstrap credentials to create the initial `ROLE_ADMIN` account on first boot if absent. |
| `SPRING_PROFILES_ACTIVE` | All services | Use `mysql` for microservices, `prod` on `api-gateway`, and `h2` / `dev` only for local development/tests. |

---

## Setup & Running Locally

### Option 1: Docker Compose (MySQL 8.4 + Flyway + Non-Root Containers)
1. Copy the template and fill in strong secrets:
   ```powershell
   Copy-Item .env.example .env
   ```
2. Edit `.env` with unique `JWT_SECRET`, `INTERNAL_SECRET`, `MYSQL_ROOT_PASSWORD`, and per-service DB passwords matching [`mysql-init.sql`](mysql-init.sql) (or update both for a fresh volume).
3. Start the full stack (`http://localhost:5173`):
   ```powershell
   docker compose --env-file .env up --build -d
   ```
   *(Or run [start-microservices.bat](start-microservices.bat) on Windows after configuring `.env`.)*
4. Stop cleanly:
   ```powershell
   docker compose down
   ```
   *(Or run [stop-microservices.bat](stop-microservices.bat).)*

### Option 1A: Strict Production Docker Compose + Automatic HTTPS (Caddy)
Use [`docker-compose.prod.yml`](docker-compose.prod.yml) on top of [`docker-compose.yml`](docker-compose.yml) for production servers:
- Removes all dev DB password fallbacks and requires `AUTH_DB_PASSWORD`, `FLEET_DB_PASSWORD`, `BOOKING_DB_PASSWORD`, `PAYMENT_DB_PASSWORD`, and `CORS_ALLOWED_ORIGINS` in `.env`.
- Enforces `APP_SEED_DEMO=false` and MySQL TLS defaults (`useSSL=true&requireSSL=true`).
- Removes raw HTTP ports (`8080`, `5173`) and places Caddy (`caddy:2.8-alpine` with [`deploy/Caddyfile`](deploy/Caddyfile)) on ports `80`/`443` for automatic TLS using `API_DOMAIN` and `APP_DOMAIN`:
```powershell
docker compose -f docker-compose.yml -f docker-compose.prod.yml --env-file .env up --build -d
```

### Option 1B: Render (Backend) + Vercel (Frontend) + Managed MySQL / TiDB Cloud
1. **Database:** Create `auth_db`, `fleet_db`, `booking_db`, and `payment_db` on Managed MySQL or TiDB Cloud with separate scoped users (`auth_svc`, `fleet_svc`, `booking_svc`, `payment_svc`).
2. **Backend (Render Blueprint):** Connect the repository in Render using [`render.yaml`](render.yaml). Only `driveelite-gateway` is deployed as a public `web` service; `driveelite-eureka`, `driveelite-auth`, `driveelite-fleet`, `driveelite-booking`, and `driveelite-payment` run as private `pserv` services. Populate the `sync: false` secrets and TLS JDBC URLs in Render.
3. **Frontend (Vercel):** Import the repository in Vercel with Root Directory `frontend` (`npm run build` -> `dist`, configured with security headers & SPA rewrites in [`frontend/vercel.json`](frontend/vercel.json)), set `VITE_API_URL=https://<your-gateway>.onrender.com`, and set `CORS_ALLOWED_ORIGINS=https://<your-app>.vercel.app` on `driveelite-gateway`.

### Option 2: Local Development Without Docker (H2 Mode on Windows)
Double-click [start-local.bat](start-local.bat) to start Eureka, the 4 microservices with H2 in-memory databases and demo seeds, API Gateway (`dev` profile), and the Vite dev server.

### Option 3: Build & Automated Tests
- **Backend (all 6 Spring Boot modules + Flyway SQL migration checks):**
  ```powershell
  mvn -B clean test
  ```
- **Frontend production bundle:**
  ```powershell
  cd frontend
  npm ci
  npm run build
  ```
- **CI Pipeline:** [`.github/workflows/ci.yml`](.github/workflows/ci.yml) runs backend verification, frontend Vite build, and `docker compose config --quiet` on pushes and pull requests to `main`/`master`.

---

## Database Migrations & Backups

- **Migrations:** Each stateful microservice (`auth-service`, `fleet-service`, `booking-service`, `payment-service`) manages its schema with **Flyway** (`src/main/resources/db/migration/V*.sql`) and runs with `spring.jpa.hibernate.ddl-auto: validate` in `mysql` mode.
- **Least-Privilege Access:** [`mysql-init.sql`](mysql-init.sql) provisions separate per-service MySQL users (`auth_svc`, `fleet_svc`, `booking_svc`, `payment_svc`), each restricted to its own schema.
- **Backup all 4 schemas (Bash / Linux / macOS / WSL):**
  ```bash
  ./scripts/backup-mysql.sh
  ```
- **Restore a single schema:**
  ```bash
  ./scripts/restore-mysql.sh booking_db ./backups/booking_db_YYYYMMDD_HHMMSS.sql.gz
  ```

---

## Production Deployment Checklist

1. **Secrets & Git History Cleanup:** Rotate any database credentials or `JWT_SECRET` values previously committed in Git history, purge sensitive commits before pushing publicly (`git filter-repo` or fresh orphan history), and store production secrets in your host/orchestrator secret manager.
2. **Environment & Database:**
   - Set unique strong values for `JWT_SECRET`, `INTERNAL_SECRET`, `MYSQL_ROOT_PASSWORD`, and all four per-service DB passwords in `.env` (and update `mysql-init.sql` before first MySQL initialization or rotate passwords via `ALTER USER`).
   - Enable `MYSQL_USE_SSL=true` & `MYSQL_REQUIRE_SSL=true` (with `MYSQL_ALLOW_PUBLIC_KEY_RETRIEVAL=false`) when connecting to managed cloud MySQL.
3. **Gateway, TLS & CORS:**
   - Place a TLS-terminating reverse proxy (Nginx / Caddy / Cloud ALB / Cloudflare) in front of ports `8080` (API Gateway) and `5173`/`80` (Frontend SPA) with HTTPS forced and `X-Forwarded-*` headers enabled.
   - Set `CORS_ALLOWED_ORIGINS` strictly to your deployed HTTPS frontend domain(s) (no wildcards).
   - Keep Eureka (`8761`) and MySQL (`3307`) firewalled or bound strictly to `127.0.0.1` / private VPC subnets.
4. **Admin Bootstrap & Demo Seeding:**
   - Verify `APP_SEED_DEMO=false`.
   - Set `INITIAL_ADMIN_EMAIL` and a strong `INITIAL_ADMIN_PASSWORD` only for initial bootstrap (or rotate the admin password immediately after first login).
5. **Backups & Monitoring:**
   - Schedule daily execution of [`scripts/backup-mysql.sh`](scripts/backup-mysql.sh) with off-host snapshot retention and periodically test [`scripts/restore-mysql.sh`](scripts/restore-mysql.sh).
   - Monitor `/actuator/health` across `api-gateway`, `auth-service`, `fleet-service`, `booking-service`, `payment-service`, and `service-registry`.
