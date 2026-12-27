# Kebijakan Privasi

Terakhir diperbarui: 27 Desember 2026

Isyarat adalah aplikasi belajar BISINDO yang berjalan sepenuhnya di browser. Tidak ada akun, tidak ada server aplikasi, dan tidak ada analitik.

## Data yang tidak dikumpulkan

- Tidak ada nama, email, nomor telepon, atau akun.
- Tidak ada pelacak, cookie iklan, atau sidik jari browser.
- Tidak ada video, gambar, atau audio yang direkam, diunggah, atau dikirim ke mana pun.
- Tidak ada telemetri penggunaan.

## Data yang tersimpan di perangkat

Dua hal disimpan di `localStorage` browser dengan awalan `isyarat.v1.`:

| Kunci | Isi |
| --- | --- |
| `isyarat.v1.progres` | Catatan kotak pengulangan berjarak per huruf: kotak 0–8, jumlah benar/salah, waktu terakhir, jadwal jatuh tempo. |
| `isyarat.v1.templates` | Angka fitur gerakan (63 angka per tangan) dari contoh yang kamu rekam di Studio Kamera, maksimal 8 contoh per huruf per mode tangan, beserta waktu perekaman. Tidak ada gambar atau video yang disimpan. |

Data ini tidak meninggalkan perangkat kecuali **kamu sendiri** menekan tombol ekspor di halaman Progres. Berkas cadangan yang dihasilkan berisi dua kunci di atas dan tersimpan di folder unduhan perangkatmu.

Jika `localStorage` diblokir (misalnya mode privat tertentu) atau penuh, Isyarat tetap berjalan dengan penyimpanan sementara di memori; data hilang saat tab ditutup dan halaman Progres menampilkan peringatan.

## Kamera

- Kamera hanya aktif setelah kamu menekan tombol **Nyalakan kamera** dan memberi izin di browser.
- Bingkai video diproses di perangkat oleh MediaPipe Hand Landmarker yang disertakan di folder `vendor/mediapipe/`. Video tidak pernah direkam atau dikirim ke jaringan.
- Kamera berhenti saat kamu menekan **Matikan kamera** atau meninggalkan halaman Studio Kamera.

## MediaPipe dan log bawaannya

`vendor/mediapipe/vision_bundle.mjs` (MediaPipe Tasks Vision 1.5.0) membawa kode log penggunaan yang, saat model Hand Landmarker dimuat dan ditutup, mencoba mengirim POST protobuf ke `https://odml.pa.googleapis.com/v1/log`. Isi log adalah metrik kinerja/penggunaan dari MediaPipe, bukan video atau gambar.

Isyarat memblokir permintaan itu secara bawaan dengan dua lapis:

1. Header `Content-Security-Policy` dari `server.mjs` dengan `connect-src 'self'`, dan
2. `<meta http-equiv="Content-Security-Policy">` yang sama di `index.html`, sehingga pemblokiran tetap berlaku bila aplikasi disajikan server statis lain.

Pada uji ujung-ke-ujung di Chrome (27 Desember 2026) dengan kebijakan ini, sesi Studio Kamera hanya meminta empat berkas dari server lokal (bundel, JS WASM, WASM, model) dan tidak ada permintaan yang keluar ke internet. Browser mencatat pelanggaran CSP untuk `odml.pa.googleapis.com` di konsol; itu tanda pemblokiran bekerja.

Bila kamu mengubah atau menghapus CSP, atau memuat ulang bundel MediaPipe tanpa kebijakan tersebut, log di atas dapat terkirim ke Google. Bila kamu ingin memastikan sendiri, buka tab Network di alat pengembang browser saat memakai aplikasi.

MediaPipe juga dapat menyimpan model di cache HTTP browser; ini hanya berkas aplikasi, bukan data belajarmu.

## Menghapus data

- Hapus progres kuis atau template gerakan dari halaman **Progres**.
- Atau hapus data situs untuk alamat aplikasi di pengaturan browser.
- Berkas cadangan yang pernah diekspor bisa kamu hapus seperti berkas biasa.

## Perubahan

Kebijakan ini dapat diperbarui bila perilaku aplikasi berubah. Perubahan akan dicatat di `CHANGELOG.md`.
