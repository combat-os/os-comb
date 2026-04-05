# UI E2E Checklist

Tanggal: 2026-04-05

## 1. Scope

1. Integrasi upload foto nyata pada flow prajurit
2. Dukungan kamera mobile dan galeri
3. Sinkronisasi riwayat aktivitas prajurit dari API
4. Queue toast untuk feedback multi-aksi

## 2. Files Modified

1. 0/pengguna.html
2. 0/dashboardadmin.html

## 3. Technical Verification

### 3.1 Kompilasi JSX

1. Perintah: npx -y esbuild /workspaces/c/0/pengguna.html --loader:.html=jsx --bundle --external:react --external:lucide-react --outfile=/tmp/pengguna.bundle.js
2. Hasil: PASS

### 3.2 Smoke Test Login & History

1. Login prajurit: PASS
2. Endpoint /api/prajurit/history: PASS
3. Data history: 3 item

### 3.3 Smoke Test Upload & Submit Exit

1. Upload /api/uploads/photo: PASS
2. Submit /api/prajurit/exit dengan photoUrl: PASS

## 4. Manual UI Checklist (Desktop & Mobile)

1. Login prajurit
   1. Input kredensial valid
   2. Toast sukses muncul
   3. Redirect ke beranda
2. Beranda
   1. Step progress terlihat
   2. Panel Riwayat Terakhir memuat data
3. Scan
   1. Layar scan tampil
   2. Setelah timeout, lanjut ke form
4. Form keluar
   1. Tombol kamera membuka kamera mobile
   2. Tombol galeri membuka file picker
   3. State loading saat upload
   4. Preview foto tampil setelah upload
   5. Tombol submit aktif jika tujuan & foto valid
5. Submit
   1. Request ke /api/prajurit/exit sukses
   2. Layar success tampil
   3. Riwayat aktivitas terbaru tampil
6. Logout
   1. Token dan state user dibersihkan
   2. Kembali ke layar login

## 5. Catatan

1. Diagnostics editor pada file .html dapat memunculkan false-positive JSX
2. Validasi utama menggunakan compile check esbuild (PASS)
