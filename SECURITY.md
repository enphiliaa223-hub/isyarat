# Kebijakan Keamanan

## Versi yang didukung

| Versi | Didukung |
| --- | --- |
| 0.1.x | Ya |
| < 0.1 | Tidak |

## Melaporkan kerentanan

Jangan membuka issue publik untuk laporan keamanan yang belum diperbaiki. Gunakan **GitHub Private Vulnerability Reporting** di tab Security repositori ini, atau hubungi pemelihara lewat fitur tersebut. Sertakan:

- versi dan browser yang dipakai,
- langkah reproduksi yang singkat,
- dampak yang mungkin terjadi,
- bila ada, saran perbaikan.

Kami berusaha membalas dalam 7 hari kerja. Repositori ini adalah proyek perorangan, jadi mohon bersabar.

## Ruang lingkup

Isyarat adalah aplikasi statis tanpa backend, tanpa autentikasi, dan tanpa data pengguna di server. Area yang relevan untuk laporan keamanan:

- **Server statis `server.mjs`** — traversal path, penyajian berkas non-publik (`server.mjs`, tes, dokumen, `.git`), metode HTTP selain GET/HEAD, dan header respons. Server mengikat ke `127.0.0.1` secara bawaan.
- **Impor cadangan** — berkas JSON diperlakukan sebagai masukan tidak tepercaya; data divalidasi dan dibersihkan sebelum disimpan, dan tidak ada HTML dari berkas yang disisipkan ke halaman.
- **Konten tampilan** — semua teks dinamis di-escape sebelum masuk ke DOM.
- **Ketergantungan pihak ketiga** — MediaPipe dan font disertakan sebagai berkas lokal di `vendor/` dan `src/fonts/`.

Di luar ruang lingkup: serangan yang membutuhkan akses fisik ke perangkat, izin kamera yang memang diberikan pengguna, serta celah pada browser atau sistem operasi yang sudah usang.

## Catatan penggunaan yang aman

- Jangan mengekspos `server.mjs` ke jaringan publik tanpa HTTPS dan tanpa peninjauan tambahan. Kamera browser membutuhkan `localhost` atau HTTPS.
- Jangan pernah mengunggah cadangan pribadi yang berisi data orang lain ke issue publik.
- Token dan kredensial tidak boleh masuk ke repositori.
