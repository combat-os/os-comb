# 🔍 AUDIT V3 — OS Combat Platform
**Tanggal:** 6 April 2026  
**Status:** ⚠️ BELUM SIAP DEPLOY — 2 Bug Fatal Baru + 3 Masalah Signifikan

---

## ✅ PERBAIKAN YANG SUDAH BENAR (dari Audit V2)

| # | Fix | Status |
|---|-----|--------|
| 1 | `PrajuritPage.jsx` — double `/api` prefix dihapus dari semua 6 endpoint | ✅ Fixed |
| 2 | `LoginPage.jsx` — `getRedirect()` handle SUPER_ADMIN dengan benar | ✅ Fixed |
| 3 | `routes/auth.js` — login rate limiter (max 10/15 menit) | ✅ Fixed |
| 4 | `docker-compose.yml` — postgres healthcheck + `condition: service_healthy` | ✅ Fixed |
| 5 | `routes/admin.js` — pakai `requireAdmin` dari rbac.js | ✅ (dari v1) |
| 6 | `default.conf` — Nginx proxy ke `http://api:4000` | ✅ (dari v1) |

---

## 🚨 BUG FATAL #1 — `start.sh` Rusak: Baris Asing Sebelum Shebang

**File:** `server/start.sh`  
**Severity:** CRITICAL 🔴

### Root Cause

Ini yang terjadi saat file dibuka secara raw:

```
npm run db:push       ← baris 1 (ASING, bukan shebang)
#!/bin/sh             ← baris 2
set -e

npx prisma db push --accept-data-loss
node prisma/seed.js
exec node src/index.js
```

Baris `npm run db:push` **tidak boleh ada**. Shell interpreter memperlakukan baris pertama sebagai shebang. Karena baris 1 bukan `#!/bin/sh`, sistem mencoba mengeksekusi file dengan interpreter `npm` — yang tidak ada sebagai interpreter. Hasilnya:

```
exec format error: /app/start.sh: no such file or interpreter
```

Container crash setiap kali start. Seluruh API tidak jalan.

### Fix

```sh
#!/bin/sh
set -e

npx prisma db push --accept-data-loss
node prisma/seed.js
exec node src/index.js
```

Hapus baris pertama `npm run db:push`. Hanya itu.

---

## 🚨 BUG FATAL #2 — Upload Path Mismatch: Foto Diupload ke Tempat Salah

**File:** `server/src/middleware/upload.js` + `server/src/index.js`  
**Severity:** CRITICAL 🔴

### Root Cause

Ada dua path berbeda yang saling bertentangan:

```js
// upload.js — foto DISIMPAN ke:
const uploadDir = path.join(process.cwd(), 'server', 'uploads');
// Di Docker (WORKDIR /app): /app/server/uploads
```

```js
// index.js — foto DIAKSES via:
app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));
// Di Docker: /app/uploads
```

```yaml
# docker-compose.yml — volume di-mount ke:
- server_uploads:/app/uploads
# Bukan /app/server/uploads!
```

Akibatnya:
- Foto diupload → disimpan ke `/app/server/uploads/` (tidak ada di volume)
- Request `/uploads/namafile.jpg` → mencari di `/app/uploads/` (kosong)
- **Foto tidak bisa diakses**, dan **tidak persist** saat container restart

### Fix

Ubah `upload.js` agar konsisten dengan static serve dan volume:

```js
// upload.js — GANTI ke:
const uploadDir = path.join(process.cwd(), 'uploads');
// Di Docker: /app/uploads — match dengan volume dan static serve
```

---

## ⚠️ MASALAH SIGNIFIKAN #3 — `server/.env.example` DATABASE_URL Pakai `localhost`

**File:** `server/.env.example`  
**Severity:** HIGH 🟠

### Root Cause

```env
# .env.example — salah untuk Docker
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/oscombatdb"
```

Di dalam Docker network, service PostgreSQL tidak bisa diakses via `localhost`. Harus menggunakan nama service Docker Compose yaitu `postgres`.

Jika pengguna mengikuti instruksi standar (`cp server/.env.example server/.env`) tanpa tahu harus mengubah host, koneksi database **gagal total** saat deploy dengan Docker.

Selain itu, `JWT_SECRET=change-me-in-production` harus diganti tapi tidak ada peringatan yang jelas di `.env.example`.

### Fix

```env
# server/.env.example — untuk Docker
NODE_ENV=production
PORT=4000
JWT_SECRET=GANTI_DENGAN_STRING_RANDOM_MINIMAL_32_KARAKTER
DATABASE_URL="postgresql://postgres:postgres@postgres:5432/oscombatdb"
CORS_ORIGIN="http://localhost:8080"
GEO_RADIUS_METERS=120
MAX_UPLOAD_MB=3
PUBLIC_BASE_URL="http://localhost:8080"
```

Atau tambahkan di `docker-compose.yml`:
```yaml
api:
  environment:
    DATABASE_URL: postgresql://postgres:postgres@postgres:5432/oscombatdb
```

---

## ⚠️ MASALAH SIGNIFIKAN #4 — `DashboardAdmin.jsx` Masih Skeleton Kosong

**File:** `client/src/components/DashboardAdmin.jsx`  
**Severity:** MEDIUM 🟡

### Root Cause

```jsx
export default function DashboardAdmin() {
  // TODO: Implementasikan seluruh UI dashboard admin di sini
  return <div>Dashboard Admin</div>;
}
```

Admin login → masuk `/admin` → tampil hanya teks `"Dashboard Admin"`. Tidak ada tabel aktivitas, statistik, filter, atau tombol apapun. Fitur admin **belum ada sama sekali**.

Ini bukan bug teknis tapi **fitur yang belum diimplementasi** — meski login sudah bisa, role ADMIN tidak punya UI yang bisa dipakai.

---

## ⚠️ MASALAH SIGNIFIKAN #5 — Credentials Seed Masih Tampil di UI Production

**File:** `client/src/pages/LoginPage.jsx`  
**Severity:** MEDIUM 🟡

### Root Cause

```jsx
<div className="credential-box">
  <p>Akun seed:</p>
  <p>Admin: admin01 / admin123</p>
  <p>Prajurit: 01 / 123</p>
</div>
```

Password default tampil di halaman login yang bisa diakses siapa saja. Ini security risk langsung — siapapun bisa mencoba login dengan credential ini.

### Fix

```jsx
// Sembunyikan di production, atau hapus sepenuhnya
{import.meta.env.DEV && (
  <div className="credential-box">
    <p>Akun seed (dev only):</p>
    <p>Admin: admin01 / admin123</p>
    <p>Prajurit: 01 / 123</p>
  </div>
)}
```

---

## 📝 CATATAN TEKNIS (Tidak Fatal, Tapi Perlu Diketahui)

### A. `docker-compose.override.yml` Pakai `version` Field yang Deprecated
```yaml
version: '3.8'  # ← deprecated di Docker Compose v2+
```
Docker Compose v2 mengabaikan field `version` dan menampilkan warning. Tidak crash, tapi sebaiknya dihapus.

### B. `server_data` Volume Jadi Dangling
`server_data` masih terdefinisi di `volumes:` section `docker-compose.yml`, tapi tidak dipakai oleh service manapun setelah override.yml aktif. Ini tidak berbahaya tapi membuat `docker volume ls` berantakan.

### C. Volume Override Hanya Berfungsi Jika Dijalankan dari Root Folder
`docker-compose.override.yml` hanya otomatis di-merge jika `docker compose up` dijalankan dari folder `c-main/`. Jika dijalankan dari path lain atau menggunakan `-f docker-compose.yml` tanpa menyebut override.yml, volume `server_data` yang bermasalah kembali aktif.

---

## 📊 SCORECARD LENGKAP (3 AUDIT)

| Masalah | V1 | V2 | V3 |
|---------|----|----|-----|
| Double `/api` di AuthContext | ❌ | ✅ | ✅ |
| Double `/api` di PrajuritPage | ❌ | ❌ | ✅ |
| SUPER_ADMIN redirect loop (App.jsx) | ❌ | ✅ | ✅ |
| SUPER_ADMIN redirect (LoginPage) | ❌ | ❌ | ✅ |
| Nginx hostname salah | ❌ | ✅ | ✅ |
| Admin route blokir SUPER_ADMIN | ❌ | ✅ | ✅ |
| `migrate deploy` tanpa migrations/ | ❌ | ❌ | ✅ |
| `start.sh` baris asing sebelum shebang | — | — | ❌ **BARU** |
| Upload path mismatch | — | — | ❌ **BARU** |
| Volume override prisma | ❌ | ⚠️ Parsial | ⚠️ Parsial |
| Postgres healthcheck | ❌ | ❌ | ✅ |
| Login rate limiter | ❌ | ❌ | ✅ |
| DATABASE_URL di .env.example | — | — | ⚠️ |
| DashboardAdmin skeleton | ❌ | ❌ | ❌ |
| Credentials exposed di UI | ❌ | ❌ | ❌ |

---

## 🛠️ URUTAN FIX SEBELUM DEPLOY

```
FATAL — harus fix sekarang:
1. server/start.sh          → Hapus baris 'npm run db:push' di baris 1
2. server/src/middleware/upload.js → Ganti path ke path.join(process.cwd(), 'uploads')

HIGH — fix sebelum orang lain deploy:
3. server/.env.example      → Ganti localhost → postgres di DATABASE_URL
                               Tambah peringatan JWT_SECRET harus diganti

MEDIUM — fix sebelum production launch:
4. client/src/components/DashboardAdmin.jsx → Implementasikan UI admin
5. client/src/pages/LoginPage.jsx           → Sembunyikan credential-box di production
```

Setelah fix #1 dan #2, aplikasi sudah bisa berjalan penuh untuk role PRAJURIT. Fix #3 penting agar deployment tidak memerlukan pengetahuan internal tentang Docker networking.
