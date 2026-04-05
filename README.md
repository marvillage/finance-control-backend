# BlueLedger Finance Backend

A clean backend submission for the finance data processing and access control assignment. The project focuses on API clarity, role-aware behavior, reliable data handling, and review-friendly structure.

## Highlights

- Fastify + TypeScript API with schema-driven validation and Swagger docs
- SQLite persistence using `better-sqlite3`
- JWT authentication with backend-enforced role checks
- User management with active/inactive status and last-admin protection
- Financial record CRUD with filtering, pagination, and soft delete
- Dashboard endpoints for totals, category breakdowns, recent activity, and trends
- Branded landing page and dark API docs for a cleaner assignment presentation
- Test coverage for authentication, RBAC, records, and dashboard flows

## Roles

- `viewer`: can access dashboard summary, trends, and recent activity
- `analyst`: can access dashboard endpoints and read financial records
- `admin`: full access to users and financial records

## Demo Credentials

- `admin@blueledger.local` / `Admin@12345`
- `analyst@blueledger.local` / `Analyst@12345`
- `viewer@blueledger.local` / `Viewer@12345`

Seed data is inserted automatically on first startup unless `SEED_DEMO_DATA=false`.

## Setup

```bash
npm install
# create .env from .env.example
npm run dev
```

Server URLs:

- Landing page: `http://localhost:3000/`
- Swagger docs: `http://localhost:3000/docs`
- Health check: `http://localhost:3000/health`

## Core Endpoints

### Auth

- `POST /api/auth/login`

### Users

- `GET /api/users`
- `POST /api/users`
- `GET /api/users/me`
- `GET /api/users/:id`
- `PATCH /api/users/:id`

### Records

- `GET /api/records`
- `GET /api/records/:id`
- `POST /api/records`
- `PATCH /api/records/:id`
- `DELETE /api/records/:id`

### Dashboard

- `GET /api/dashboard/summary`
- `GET /api/dashboard/trends`
- `GET /api/dashboard/recent-activity`

## Example Login Request

```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"admin@blueledger.local\",\"password\":\"Admin@12345\"}"
```

## Filtering and Analytics Notes

- `GET /api/records` supports `page`, `pageSize`, `type`, `category`, `startDate`, `endDate`, `search`, `sort`, and `order`
- Dashboard summary accepts optional `startDate` and `endDate`
- Trends support `interval=monthly` or `interval=weekly`
- Delete is implemented as soft delete to preserve analytics intent and auditability

## Project Structure

```text
src/
  app.ts
  config.ts
  db/
  lib/
  modules/
    auth/
    dashboard/
    records/
    users/
  test/
```

## Assumptions and Tradeoffs

- JWT auth is intentionally simple for assignment purposes and uses seeded demo users
- SQLite is chosen to keep setup friction low while still demonstrating real persistence
- Synchronous SQLite access is acceptable here because the goal is correctness and clarity, not horizontal scale
- Viewer access is limited to dashboard-level data, matching the assignment's example role expectations

## Validation

```bash
npm run test
npm run typecheck
```
