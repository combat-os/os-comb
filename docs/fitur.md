# Fitur OS Combat

## 1. Dashboard Admin

1. Dashboard Overview
   1. Ringkasan data: total prajurit aktif, aktivitas hari ini, jumlah pos, aktivitas terbaru
   2. Quick stats (card UI)
   3. Recent activity (log terbaru)
2. Monitoring Logs Aktivitas
   1. Tabel aktivitas: nama prajurit, NRP, pos, waktu, alasan

## 2. Pengguna (Prajurit)

1. Autentikasi (Login)
   1. Login menggunakan NRP dan password
   2. Validasi kredensial, generate JWT token, session aman (auto logout jika expired)
2. Halaman Utama (Home)
   1. Menampilkan nama prajurit dan status saat ini (di dalam/di luar)
