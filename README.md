# OS Combat Fullstack Platform

Production-ready platform for prajurit entry/exit workflow and admin dashboard.

Status: Production Ready
All 21 test cases passing ([Test Results](TEST_RESULTS.md)).

## 1. Features

1. JWT authentication and role-based access
2. Backend hardening: Helmet, CORS whitelist, rate limit, compression
3. Real photo upload (multipart) with size/format validation
4. Geofence GPS validation
5. Static serving for uploaded photos (`/uploads/*`)
6. Containerized deployment (Docker Compose)
7. Observability: request-id, structured JSON log
8. Audit trail for admin actions
9. Automated DB backup and upload retention

## 2. Local Development (No Docker)

### 2.1 Backend

1. `cd server`
2. `cp .env.example .env`
3. `npm install`
4. `npm run db:push`
5. `npm run db:seed`
6. `npm run dev`

### 2.2 Frontend

1. `cd client`
2. `npm install`
3. `npm run dev`

## 3. Local Production with Docker

1. Prepare backend env file: `cp server/.env.example server/.env`
2. Run compose: `docker compose up -d --build`
3. Access services:
   1. Frontend: <http://localhost:8080>
   2. Backend API: <http://localhost:4001>

## 4. Production Operations (Phased)

### 4.1 Security & Real Operations

1. Backend hardening: Helmet, CORS, rate limit (300 req/15min/IP)
2. Env validation (Zod schema)
3. File upload: JPG/PNG/WEBP max 3MB
4. Geofence validation (120m radius)
5. Static serving for uploads

### 4.2 Observability

1. Request-id middleware (UUID v4)
2. Structured JSON logging
3. Morgan HTTP access logs

### 4.3 Audit & Compliance

1. AuditLog schema for admin actions
2. Automatic audit trail capture
3. GET `/api/admin/audits` for history
4. DB backup script (7-day retention)
5. Upload pruning script (14-day retention)

## 5. Deployment

1. `docker compose up -d --build` (auto volume, migration, seed)
2. Verify: `docker compose ps`, `curl http://localhost:4001/health`, `curl http://localhost:8080/`

## 6. Monitoring & Troubleshooting

### 6.1 API & Observability

1. Health check: `curl -I http://localhost:4001/health`
2. Logs: `docker logs -f os-combat-api`
3. Audit trail: `curl http://localhost:4001/api/admin/audits -H "Authorization: Bearer $ADMIN_TOKEN"`

### 6.2 Database & File Management

1. Manual backup: `cd server && npm run backup:db`
2. List backups: `ls -lh prisma/backups/`
3. Prune uploads: `npm run prune:uploads`
4. DB migration: `npm run db:push`

### 6.3 Common Issues

1. Prisma auditLog model not found: Remove old Docker volume, rebuild stack
2. Port in use: API 4000 (exposed as 4001), Web 8080 (edit docker-compose.yml if needed)
3. Seed data missing: `docker exec os-combat-api npm run db:seed`

## 7. Seed Accounts

1. Admin: nrp: admin01 / password: admin123
2. Prajurit: nrp: 01 / password: 123

## 8. API Endpoints

### 8.1 Authentication

1. POST /api/auth/login: Login with nrp + password

### 8.2 Prajurit (PRAJURIT role)

1. GET /api/prajurit/status: Check status
2. POST /api/prajurit/exit: Exit with photo + GPS
3. POST /api/prajurit/entry: Re-enter post
4. GET /api/prajurit/history: Activity history

### 8.3 Admin (ADMIN role)

1. GET /api/admin/overview: Dashboard
2. GET /api/admin/activities: Activities with filter
3. PATCH /api/admin/activities/:id/status: Update status + audit log
4. GET /api/admin/audits: Audit trail

### 8.4 Utilities

1. POST /api/uploads/photo: Upload photo (auth, multipart)
2. GET /health: Health check

## 9. Environment Variables (server/.env)

1. NODE_ENV: production/development
2. PORT: API port (default 4000)
3. JWT_SECRET: Min 16 chars
4. DATABASE_URL: SQLite path (default: file:prisma/dev.db)
5. CORS_ORIGIN: Whitelist frontend URL (comma-separated)
6. GEO_RADIUS_METERS: Geofence radius (default 120)
7. MAX_UPLOAD_MB: Max file size (default 3)
8. UPLOAD_RETENTION_DAYS: Auto-delete files older than N days (default 14)
9. PUBLIC_BASE_URL: URL for photo paths in response (e.g. <http://localhost:4001>)
