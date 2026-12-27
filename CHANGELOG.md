# Changelog

Semua perubahan penting pada Isyarat dicatat di berkas ini.

Format mengikuti [Keep a Changelog](https://keepachangelog.com/id/1.1.0/) dan versi mengikuti [Semantic Versioning](https://semver.org/lang/id/).

## [0.1.0] - 2026-12-27

Rilis awal.

### Ditambahkan

- **Belajar 26 huruf** — kartu A–Z dengan ilustrasi tangan SVG buatan sendiri, nama pola, contoh kata, deskripsi, tips mengingat, status penguasaan, navigasi panah kiri/kanan, dan pemilih huruf.
- **Mode Eja** — ketik kata atau kalimat singkat (maksimal 40 huruf) dan lihat kartu isyarat tiap huruf; spasi dipertahankan; huruf J dan Z diberi penanda gerak.
- **Kuis berjarak** — sesi 10 soal tipe campuran (gambar ke huruf dan huruf ke gambar), pilihan ganda 4 opsi, pintasan tombol 1–4, umpan balik langsung, dan ringkasan hasil.
  - Sistem kotak 0–8 dengan interval 10 menit, 1 jam, 8 jam, 1 hari, 3, 7, 14, dan 30 hari; jawaban salah mengembalikan ke kotak 0.
  - Huruf di kotak 5 ke atas dihitung dikuasai.
- **Studio Kamera** — memakai MediaPipe Hand Landmarker lokal:
  - hingga 2 tangan, mode 1 atau 2 tangan, 8 contoh per huruf per mode;
  - fitur landmark yang tidak berubah terhadap geser dan skala, 63 angka per tangan;
  - pengenalan k-NN kosinus (k = 5) dengan augmentasi cermin;
  - ambang keyakinan dan selisih, jendela stabil 7 bingkai, tangkap huruf untuk menyusun kata;
  - rekam, hapus contoh per huruf/mode, dan peringatan jujur bahwa tidak ada model BISINDO terlatih di dalamnya.
- **Progres & data** — ringkasan penguasaan, peta 26 huruf, ringkasan template, ekspor cadangan JSON, impor dengan validasi dan konfirmasi, serta reset terpisah.
- **Penyimpanan lokal** — `localStorage` dengan awalan `isyarat.v1.`; jatuh ke memori dengan peringatan bila penyimpanan diblokir atau penuh.
- **Luring penuh** — semua font (Plus Jakarta Sans, Fraunces), MediaPipe Tasks Vision 1.5.0, dan model `hand_landmarker.task` disertakan di repositori; tidak ada CDN atau permintaan internet.
- **Server statis tanpa dependensi** (`server.mjs`) di `http://localhost:4173`, hanya melayani berkas publik, menolak traversal path dan metode selain GET/HEAD.
- **CSP & header keamanan** — `Content-Security-Policy` (header dari server dan `<meta>` di `index.html`) dengan `connect-src 'self'`, ditambah `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Cross-Origin-Opener-Policy`, `Cross-Origin-Resource-Policy`, dan `Permissions-Policy`. Kebijakan ini memblokir upaya log bawaan MediaPipe ke `odml.pa.googleapis.com` sehingga sesi Studio Kamera hanya meminta berkas dari server lokal.
- **Antarmuka** — desain responsif dari 380 px sampai layar lebar, dukungan `prefers-reduced-motion`, navigasi hash, dan halaman Tentang berisi FAQ, catatan privasi, serta lisensi.
- **Pengujian** — 55 uji `node --test` untuk data huruf, ilustrasi, fitur, k-NN, template, SRS, kuis, eja, cadangan, penyimpanan, server, dan CSP; CI GitHub Actions untuk Node 20, 22, dan 24.
- **Dokumentasi** — README (Indonesia & Inggris), panduan kontribusi, kebijakan keamanan dan privasi, pemberitahuan pihak ketiga, peta jalan, contoh berkas cadangan, dan skrip pemeriksaan rilis.

### Catatan

- Bentuk huruf yang diilustrasikan adalah ragam satu tangan yang lazim dipakai untuk belajar. BISINDO beragam antardaerah dan komunitas; bentuk dua tangan dapat direkam sendiri di Studio Kamera.
- Ilustrasi dan teks huruf adalah panduan ingat, bukan rujukan resmi.
