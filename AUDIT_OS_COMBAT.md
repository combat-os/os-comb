# 🔍 AUDIT MENDALAM — OS Combat Platform
**Tanggal:** 6 April 2026  
**Auditor:** Claude (Anthropic)  
**Scope:** Login tidak bisa, Landing page tidak bisa dibuka  
**Verdict:** ❌ TIDAK PRODUCTION READY — 6 Bug Kritis Ditemukan

---

## 🚨 BUG KRITIS #1 — Double `/api` Path (Login Gagal)

**File:** `client/src/context/AuthContext.jsx` line 28  
**Severity:** CRITICAL 🔴

### Root Cause
```js
// api.js — baseURL sudah mengandung '/api'
baseURL: import.meta.env.VITE_API_URL || '/api'

// AuthContext.jsx — lalu ditambah '/api/auth/me' lagi
const { data } = await api.get('/api/auth/me');
```

Saat `VITE_API_URL` tidak di-set (dev tanpa `.env`), baseURL menjadi `/api`.  
Request yang terbentuk: `/api/api/auth/me` → **404 Not Found**.

Ini juga berlaku di seluruh file yang memanggil `api.get('/api/...')`.

### Fix
```js
// AuthContext.jsx — hapus prefix /api
const { data } = await api.get('/auth/me');

// LoginPage.jsx
const { data } = await api.post('/auth/login', { nrp, password });

// Semua file yang pakai api.get('/api/...') → hapus '/api' di depannya
```

---

## 🚨 BUG KRITIS #2 — SUPER_ADMIN Tidak Bisa Login ke UI (Infinite Redirect Loop)

**File:** `client/src/App.jsx` line 13  
**Severity:** CRITICAL 🔴

### Root Cause
```jsx
// App.jsx — hanya handle ADMIN, SUPER_ADMIN masuk ke /prajurit
<Route path="/" element={
  <Navigate to={user?.role === 'ADMIN' ? '/admin' : '/prajurit'} replace />
} />

// ProtectedRoute — /admin hanya izinkan ADMIN, bukan SUPER_ADMIN
<Route element={<ProtectedRoute allowRoles={['ADMIN']} />}>
  <Route path="/admin" element={<AdminPage />} />
</Route>
```

Jika login sebagai `super-admin`, alurnya:
1. `role === 'SUPER_ADMIN'` → redirect ke `/prajurit`
2. ProtectedRoute `/prajurit` hanya izinkan `PRAJURIT` → redirect ke `/admin`
3. ProtectedRoute `/admin` hanya izinkan `ADMIN` → redirect ke `/prajurit`
4. 🔄 **Loop infinite!** Browser hang/crash.

### Fix
```jsx
// App.jsx
const getRedirect = (role) => {
  if (role === 'ADMIN' || role === 'SUPER_ADMIN') return '/admin';
  return '/prajurit';
};
<Navigate to={getRedirect(user?.role)} replace />

// ProtectedRoute
<Route element={<ProtectedRoute allowRoles={['ADMIN', 'SUPER_ADMIN']} />}>
  <Route path="/admin" element={<AdminPage />} />
</Route>
```

---

## 🚨 BUG KRITIS #3 — CORS Mismatch (Docker Production)

**File:** `docker-compose.yml`  
**Severity:** CRITICAL 🔴

### Root Cause
```yaml
# docker-compose.yml — CORS_ORIGIN mengizinkan port 8080 dan 5173
environment:
  CORS_ORIGIN: http://localhost:8080,http://localhost:5173

# Tapi VITE_API_URL di-build hardcode ke port 4001
args:
  VITE_API_URL: http://localhost:4001
```

Frontend di-build dengan `VITE_API_URL=http://localhost:4001` (bukan `/api`).  
Request dari browser ke `http://localhost:4001` akan di-block CORS karena **origin browser adalah `http://localhost:8080`**, sedangkan request cross-origin ke `4001` tidak ada di allowed origins.

Selain itu, Nginx `default.conf` memproxy `/api/` ke `http://os-combat-api:4000` (internal Docker), tapi karena `VITE_API_URL` sudah hardcode ke `localhost:4001`, proxy Nginx sama sekali tidak terpakai.

### Fix
```yaml
# docker-compose.yml — Hapus VITE_API_URL hardcode, biarkan pakai proxy Nginx
web:
  build:
    context: ./client
    # HAPUS: args: VITE_API_URL
```

Dan biarkan `api.js` menggunakan default `/api` — Nginx sudah memproxy `/api/` ke backend.

---

## 🚨 BUG KRITIS #4 — Nginx Proxy Target Salah (Landing Page Tidak Bisa Dibuka)

**File:** `client/default.conf`  
**Severity:** HIGH 🔴

### Root Cause
```nginx
location /api/ {
  proxy_pass http://os-combat-api:4000;
}
```

Nama container di `docker-compose.yml` adalah `os-combat-api` (`container_name`), tapi Nginx menggunakan nama service untuk DNS resolution di Docker network, bukan `container_name`. Nama service di compose adalah `api`, bukan `os-combat-api`.

Di Docker internal network, hostname yang valid adalah nama **service** (`api`), bukan `container_name`.

### Fix
```nginx
location /api/ {
  proxy_pass http://api:4000;
}

location /health {
  proxy_pass http://api:4000/health;
}
```

---

## 🚨 BUG KRITIS #5 — `start.sh` Tanpa Seed, Database Kosong

**File:** `server/start.sh`  
**Severity:** HIGH 🟠

### Root Cause
```sh
#!/bin/sh
set -e
npm run db:push        # Hanya push schema, TIDAK run seed
exec node src/index.js
```

Pertama kali deploy, database dibuat kosong. Tidak ada user `admin01`, `super-admin`, atau prajurit `01`. Login **pasti gagal** karena tabel `User` kosong.

Selain itu, `db:push` dipakai alih-alih `migrate deploy`. Di production, `db:push` berbahaya karena bisa drop data jika schema berubah.

### Fix
```sh
#!/bin/sh
set -e
npx prisma migrate deploy          # Pakai migrate di production
node prisma/seed.js                # Jalankan seed
exec node src/index.js
```

Atau tambahkan environment variable untuk kontrol seed:
```sh
if [ "$RUN_SEED" = "true" ]; then
  node prisma/seed.js
fi
```

---

## ⚠️ BUG MEDIUM #6 — Admin Route: `requireRole('ADMIN')` Blokir SUPER_ADMIN

**File:** `server/src/routes/admin.js` line 9  
**Severity:** MEDIUM 🟡

### Root Cause
```js
router.use(requireAuth, requireRole('ADMIN'));
// requireRole di auth.js mengecek exact match
// SUPER_ADMIN tidak termasuk → 403 Forbidden
```

Padahal RBAC di `rbac.js` sudah ada `requireAdmin` yang mengizinkan keduanya:
```js
// rbac.js — sudah benar, tapi tidak dipakai
const requireAdmin = (req, res, next) => {
  if (req.user.role !== Role.ADMIN && req.user.role !== Role.SUPER_ADMIN) {
    return res.status(403)...
  }
};
```

### Fix
```js
// admin.js — ganti import dan middleware
const { requireAdmin } = require('../middleware/rbac');
router.use(requireAuth, requireAdmin);
```

---

## 📋 RINGKASAN MASALAH

| # | Bug | File | Severity | Dampak |
|---|-----|------|----------|--------|
| 1 | Double `/api` path | `AuthContext.jsx`, semua halaman | 🔴 Critical | Login gagal 404 |
| 2 | SUPER_ADMIN redirect loop | `App.jsx`, `ProtectedRoute.jsx` | 🔴 Critical | Browser hang |
| 3 | CORS mismatch Docker | `docker-compose.yml` | 🔴 Critical | Semua API request blocked |
| 4 | Nginx proxy hostname salah | `default.conf` | 🔴 High | Landing page 502 Bad Gateway |
| 5 | start.sh tanpa seed | `start.sh` | 🟠 High | DB kosong, login gagal |
| 6 | Admin route blokir SUPER_ADMIN | `routes/admin.js` | 🟡 Medium | SUPER_ADMIN 403 di backend |

---

## 🛠️ URUTAN PERBAIKAN (PRIORITAS)

### Step 1 — Fix Nginx hostname (Landing Page langsung bisa)
```nginx
# client/default.conf
proxy_pass http://api:4000;
```

### Step 2 — Fix start.sh (Database punya data)
```sh
npx prisma migrate deploy
node prisma/seed.js
exec node src/index.js
```

### Step 3 — Fix double `/api` di client
Semua pemanggilan `api.get('/api/...')` atau `api.post('/api/...')` → hapus prefix `/api`.

### Step 4 — Fix docker-compose (Hapus VITE_API_URL hardcode)
Biarkan client pakai `/api` (default), proxy Nginx yang handle.

### Step 5 — Fix SUPER_ADMIN di App.jsx + ProtectedRoute

### Step 6 — Fix admin.js pakai `requireAdmin` dari rbac.js

---

## ✅ CHECKLIST SETELAH FIX

- [ ] `docker-compose up --build` berjalan tanpa error
- [ ] `http://localhost:8080` terbuka (landing/login page)
- [ ] Login `admin01 / admin123` → masuk `/admin`
- [ ] Login `super-admin / superadmin123` → masuk `/admin`
- [ ] Login `01 / 123` → masuk `/prajurit`
- [ ] `/api/health` via Nginx proxy mengembalikan `{ ok: true }`
- [ ] Restart container tidak hapus data (volume persistence)

---

*Laporan ini dibuat berdasarkan static code analysis. Testing runtime diperlukan setelah perbaikan diterapkan.*
