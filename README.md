# OS Combat Fullstack

Platform fullstack untuk alur keluar/masuk prajurit dengan dashboard admin.

**✅ STATUS**: Production Ready | **📊 [Lihat Test Results](TEST_RESULTS.md)** | All 21 test cases passing

## Fitur produksi yang sudah aktif

- Autentikasi JWT + role-based access
- Hardening backend: Helmet, CORS whitelist, rate limit, compression
- Upload foto nyata (multipart) dengan validasi ukuran/format
- Validasi geofence GPS terhadap titik pos
- Static serving untuk bukti foto (`/uploads/*`)
- Containerized deployment via Docker Compose
- Observability dasar: request-id dan structured JSON log
- Audit trail untuk aksi perubahan status oleh admin
- Otomasi backup database + retensi file upload

## Menjalankan lokal (tanpa Docker)

### Backend

```bash
cd server
cp .env.example .env
npm install
npm run db:push
npm run db:seed
npm run dev
```

### Frontend

```bash
cd client
npm install
npm run dev
```

## Menjalankan produksi lokal dengan Docker

1. Siapkan file env backend:

```bash
cp server/.env.example server/.env
```

2. Jalankan compose:

```bash
docker compose up -d --build
```

3. Akses layanan:

- Frontend: `http://localhost:8080`
- Backend API: `http://localhost:4001`

## Operasional produksi (bertahap)

### Phase 1 - Security & Real Operations
- ✅ Backend hardening: Helmet CSP headers, CORS whitelist, rate limit (300 req/15min per IP)
- ✅ Environment validation via Zod schema at startup
- ✅ Real file upload (multipart) dengan Multer: JPG/PNG/WEBP max 3MB
- ✅ Geofence validation (Haversine): default 120m radius dari pos
- ✅ Static serving untuk uploaded photos di `/uploads/*` path

### Phase 2 - Observability
- ✅ Request-id middleware: UUID v4 per request, attached to all responses via `x-request-id` header
- ✅ Structured JSON logging ke stdout: timestamp, level, message, metadata
- ✅ Morgan integration dengan request-id untuk HTTP access logs

### Phase 3 - Audit & Compliance  
- ✅ AuditLog schema model untuk tracking admin actions on activities
- ✅ Automatic audit trail capture: action, actor, entity, timestamp, detail
- ✅ GET `/api/admin/audits` endpoint untuk lihat history perubahan status
- ✅ Database backup script dengan retention cleanup (default 7 hari)
- ✅ Upload pruning script untuk delete file lama (default 14 hari)

### Deployment container

```bash
# Jalankan stack (automatic volume creation, db migration, seed)
docker compose up -d --build

# Verify services
docker compose ps
curl http://localhost:4001/health
curl http://localhost:8080/
```

### Monitoring API & observability

```bash
# Health check dengan request-id
curl -I http://localhost:4001/health

# Tail logs dengan request-id tracing
docker logs -f os-combat-api

# Check audit trail (requires admin token)
ADMIN_TOKEN="eyJ..." # dari login endpoint
curl http://localhost:4001/api/admin/audits \
  -H "Authorization: Bearer $ADMIN_TOKEN"
```

### Database & file management

```bash
# Manual database backup
cd server
npm run backup:db

# List backups
ls -lh prisma/backups/

# Prune old uploads (older than UPLOAD_RETENTION_DAYS)
npm run prune:uploads

# Database migration
npm run db:push
```

### Troubleshooting

**Prisma auditLog model not found at runtime:**
- Root cause: Old schema in persisted Docker volume
- Fix: `docker compose down -v && docker compose up -d --build`

**Port already in use:**
- API default: 4000 (exposed as 4001 via docker-compose)
- Web default: 8080
- Change in docker-compose.yml if needed

**Seed data not present:**
```bash
docker exec os-combat-api npm run db:seed
```

## Akun seed

- Admin: `nrp: admin01 / password: admin123`
- Prajurit: `nrp: 01 / password: 123`

## API endpoints

### Authentication
- `POST /api/auth/login` - Login dengan nrp + password

### Prajurit (role: PRAJURIT)
- `GET /api/prajurit/status` - Check current status (DI_DALAM / DI_LUAR)
- `POST /api/prajurit/exit` - Keluar pos dengan foto + GPS
- `POST /api/prajurit/entry` - Masuk kembali ke pos
- `GET /api/prajurit/history` - Riwayat aktivitas prajurit

### Admin (role: ADMIN)
- `GET /api/admin/overview` - Dashboard overview
- `GET /api/admin/activities` - Semua aktivitas dengan filter
- `PATCH /api/admin/activities/:id/status` - Update status + audit log
- `GET /api/admin/audits` - Audit trail semua perubahan

### Utilities
- `POST /api/uploads/photo` - Upload foto (authenticated, multipart)
- `GET /health` - Health check endpoint

## Environment variables

Backend (server/.env):
- `NODE_ENV`: production / development
- `PORT`: API port (default 4000)
- `JWT_SECRET`: Min 16 chars, untuk sign token
- `DATABASE_URL`: SQLite path (default: file:prisma/dev.db)
- `CORS_ORIGIN`: Whitelist frontend URL (comma-separated)
- `GEO_RADIUS_METERS`: Geofence radius (default 120)
- `MAX_UPLOAD_MB`: Max file size (default 3)
- `UPLOAD_RETENTION_DAYS`: Auto-delete files older than N days (default 14)
- `PUBLIC_BASE_URL`: URL untuk foto paths di response (e.g. http://localhost:4001)
