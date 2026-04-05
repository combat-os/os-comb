# UI E2E Checklist - Tahap Lanjutan
Tanggal: 2026-04-05

## Scope Tahap Ini
- Integrasi upload foto nyata pada flow prajurit.
- Dukungan kamera mobile (capture environment) + pilihan galeri.
- Sinkronisasi riwayat aktivitas prajurit dari API.
- Queue toast untuk feedback multi-aksi.

## File Yang Diubah
- 0/pengguna.html
- 0/dashboardadmin.html

## Verifikasi Teknis
1. Kompilasi JSX
- Perintah: `npx -y esbuild /workspaces/c/0/pengguna.html --loader:.html=jsx --bundle --external:react --external:lucide-react --outfile=/tmp/pengguna.bundle.js`
- Hasil: PASS

2. Smoke test login + history
- Login prajurit: PASS
- Endpoint `/api/prajurit/history`: PASS
- Data history terambil: 3 item (saat test)

3. Smoke test upload + submit exit (tahap sebelumnya, tetap relevan)
- Upload `/api/uploads/photo`: PASS
- Submit `/api/prajurit/exit` dengan `photoUrl` hasil upload: PASS

## Checklist Manual UI (Desktop + Mobile)
1. Login prajurit
- Input kredensial valid.
- Toast sukses muncul.
- Redirect ke beranda.

2. Beranda
- Step progress terlihat.
- Panel Riwayat Terakhir memuat data dari backend.

3. Scan
- Layar scan tampil.
- Setelah timeout simulasi, lanjut ke form.

4. Form keluar
- Tombol kamera membuka kamera pada perangkat mobile.
- Tombol galeri membuka file picker biasa.
- Saat upload, state loading tampil.
- Setelah upload sukses, preview foto tampil.
- Tombol submit aktif hanya jika tujuan + foto valid.

5. Submit
- Request ke endpoint `/api/prajurit/exit` sukses.
- Layar success tampil.
- Riwayat aktivitas terbaru tampil.

6. Logout
- Token dan state user dibersihkan.
- Kembali ke layar login.

## Catatan
- Diagnostics editor pada file `.html` dapat memunculkan false-positive JSX karena mode parser HTML.
- Validasi utama untuk source ini menggunakan compile check esbuild, yang saat ini PASS.
