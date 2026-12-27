# Isyarat

**Isyarat** — studio belajar dan latihan BISINDO luring, berjalan di browser tanpa dependensi dan tanpa build.

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![GitHub repo](https://img.shields.io/badge/GitHub-Repository-blue)](https://github.com/enphiliaa223-hub/isyarat)
[![PRIVATE](https://img.shields.io/badge/Repository-Private-lightgrey.svg)]()

## Deskripsi

Aplikasi web statis yang memungkinkan pengguna:

- **Belajar 26 huruf BISINDO** — kartu A–Z dengan ilustrasi tangan SVG, nama pola, contoh kata, deskripsi, dan tips mengingat.
- **Mode Eja** — ketik kata atau kalimat (maksimal 40 huruf) dan lihat kartu isyarat tiap huruf.
- **Kuis berjarak** — sesi 10 soal tipe campuran (gambar ke huruf dan huruf ke gambar), pilihan ganda 4 opsi, umpan balik langsung, dan ringkasan hasil dengan sistem pelacakan jarak waktu (SRS).
- **Studio Kamera** — merekam template gerakan tangan dengan MediaPipe Hand Landmarker lokal (1/2 tangan, maksimal 8 contoh per huruf per mode); pengenalan k-NN kosinus (k=5) dengan augmentasi cermin; stabilitas 7 bingkai.
- **Progres & data** — ringkasan penguasaan, peta 26 huruf, ringkasan template, ekspor cadangan JSON, impor dengan validasi dan konfirmasi, serta reset terpisah.

Semua data disimpan di `localStorage` browser hanya di perangkat pengguna; tidak ada server, tidak ada akun, tidak ada analitik.

## Fitur Teknis

- **Nol dependensi**: semua kode ES module, berjalan langsung di browser dan Node 20+.
- **Tanpa build**: `npm start` menjalankan server statis `server.mjs` tanpa tahap bundling.
- **CSP & keamanan**: `Content-Security-Policy` dengan `connect-src 'self'` memblokir log bawaan MediaPipe ke `odml.pa.googleapis.com`; header keamanan lainnya (nosniff, DENY, no-referrer, COOP, CORP, Permissions-Policy kamera).
- **Aset luring di dalam repositori**: font Plus Jakarta Sans & Fraunces (WOFF2), MediaPipe Tasks Vision 1.5.0 + model `hand_landmarker.task`, tanpa CDN atau permintaan internet saat runtime.
- **Server hanya melayani berkas publik**: `http://127.0.0.1:4173`, menolak traversal path, metode selain GET/HEAD, dan berkas non-publik.

## Cara Menjalankan Secara Lokal

```bash
# 1. Clone atau ekstrak repositori ini
# 2. Install Node.js >= 20
# 3. Jalankan:
npm start

# Aplikasi akan tersedia di http://127.0.0.1:4173
```

Atau untuk pengembangan:

```bash
npm run dev    # server dengan auto-reload (node --watch)
npm test       # jalankan 55 uji node --test
npm run check  # periksa berkas wajib, ukuran, dan sinkron versi
npm run coverage # cakupan uji (Node 24)
```

## Lisensi

Kode Isyarat dirilis di bawah lisensi **MIT**. Lihat `LICENSE` untuk detail.

Berkas pihak ketiga (MediaPipe Tasks Vision, font Plus Jakarta Sans, font Fraunces) memiliki lisensi masing-masing — lihat `THIRD-PARTY-NOTICES.md`.

## Kontribusi

Terima kasih sudah tertarik membantu! Lihat `CONTRIBUTING.md` untuk panduan kontribusi, gaya kode, dan checklist sebelum membuka pull request.

- [ ] `npm run check` lolos.
- [ ] `npm test` lolos di Node 20, 22, atau 24.
- [ ] Tidak ada token, kata sandi, data pribadi, atau berkas cadangan pribadi dalam diff.
- [ ] `CHANGELOG.md` diperbarui untuk perubahan yang terlihat pengguna.

---

Dibuat oleh **Muhammad Reinaldi** — 27 Desember 2026.