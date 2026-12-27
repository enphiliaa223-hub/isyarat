# Pemberitahuan Pihak Ketiga

Kode Isyarat dirilis di bawah lisensi MIT (lihat `LICENSE`). Berkas pihak ketiga di bawah ini tetap milik pemegang haknya masing-masing dan disertakan apa adanya agar aplikasi bisa berjalan luring.

## Ringkasan

| Komponen | Versi | Lisensi | Lokasi | Sumber |
| --- | --- | --- | --- | --- |
| MediaPipe Tasks Vision (`@mediapipe/tasks-vision`) | 1.5.0 | Apache-2.0 | `vendor/mediapipe/` | npm `@mediapipe/tasks-vision`, <https://github.com/google-ai-edge/mediapipe> |
| Model Hand Landmarker (`hand_landmarker.task`) | — | Apache-2.0 | `vendor/mediapipe/hand_landmarker.task` | Model card MediaPipe Hand Landmarker, <https://ai.google.dev/edge/mediapipe/solutions/vision/hand_landmarker> |
| Font Plus Jakarta Sans (subset Latin) | — | SIL OFL 1.1 | `src/fonts/plus-jakarta-sans-latin.woff2` | <https://github.com/tokotype/PlusJakartaSans> |
| Font Fraunces (subset Latin, reguler & miring) | — | SIL OFL 1.1 | `src/fonts/fraunces-latin.woff2`, `src/fonts/fraunces-italic-latin.woff2` | <https://github.com/undercasetype/Fraunces> |

Teks lisensi lengkap:

- `vendor/mediapipe/LICENSE` — Apache License 2.0 (termasuk lisensi komponen di dalamnya, mis. Abseil).
- `vendor/mediapipe/NOTICE` — pemberitahuan MediaPipe Tasks.
- `src/fonts/OFL-PlusJakartaSans.txt` — SIL Open Font License 1.1, Copyright 2020 The Plus Jakarta Sans Project Authors.
- `src/fonts/OFL-Fraunces.txt` — SIL Open Font License 1.1, Copyright 2018 The Fraunces Project Authors.

## MediaPipe Tasks Vision

`vendor/mediapipe/vision_bundle.mjs`, `vendor/mediapipe/wasm/vision_wasm_internal.js`, `vendor/mediapipe/wasm/vision_wasm_internal.wasm`, dan `vendor/mediapipe/package.json` diambil dari paket npm `@mediapipe/tasks-vision` versi 1.5.0 (Apache-2.0).

`vendor/mediapipe/hand_landmarker.task` adalah model Hand Landmarker yang dipublikasikan Google untuk MediaPipe Tasks (Apache-2.0). Model ini hanya mendeteksi 21 titik tangan; ia **tidak** mengenali huruf BISINDO. Semua arti huruf berasal dari template yang direkam pengguna.

Catatan privasi MediaPipe: `NOTICE` upstream menyebut bahwa MediaPipe Tasks dapat mengirim metrik kinerja/penggunaan. Bundel 1.5.0 yang disertakan memang membawa kode log yang mencoba POST ke `https://odml.pa.googleapis.com/v1/log` saat model dimuat/ditutup (metrik penggunaan, bukan video atau gambar). Isyarat memblokir permintaan itu dengan CSP `connect-src 'self'` — melalui header dari `server.mjs` dan `<meta>` di `index.html` — sehingga uji ujung-ke-ujung di Chrome hanya mencatat permintaan ke server lokal selama sesi Studio Kamera. Isyarat tidak menambahkan analitik apa pun. Rincian ada di `PRIVACY.md`; berkas MediaPipe tidak dimodifikasi.

## Font

- **Plus Jakarta Sans** — Copyright 2020 The Plus Jakarta Sans Project Authors (<https://github.com/tokotype/PlusJakartaSans>), SIL Open Font License 1.1.
- **Fraunces** — Copyright 2018 The Fraunces Project Authors (<https://github.com/undercasetype/Fraunces>), SIL Open Font License 1.1.

Keduanya disertakan sebagai berkas WOFF2 subset Latin tanpa modifikasi bentuk huruf.

## Tanpa dependensi runtime lain

Isyarat tidak memuat kerangka kerja, pustaka analitik, ikon eksternal, atau CDN. Seluruh ilustrasi tangan adalah SVG yang dihasilkan sendiri oleh `src/js/hand.js`.
