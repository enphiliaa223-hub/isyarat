# Berkontribusi ke Isyarat

Terima kasih sudah tertarik membantu! Isyarat sengaja dibuat sederhana: **tanpa dependensi npm, tanpa tahap build, tanpa kerangka kerja**. Semua kode adalah ES module yang berjalan langsung di browser dan Node 20+.

## Menyiapkan lingkungan

```bash
npm start        # server statis di http://localhost:4173
npm test         # uji unit + uji server (node --test)
npm run coverage # cakupan uji
npm run check    # berkas wajib, versi, dan penanda terlarang
```

Tidak ada `npm install` — proyek ini tidak punya dependensi.

## Struktur singkat

- `src/js/data/abjad.js` — data 26 huruf (nama, pola, contoh kata, deskripsi, tips).
- `src/js/hand.js` — pose dan generator ilustrasi SVG tangan.
- `src/js/{fitur,knn,template}.js` — fitur landmark, k-NN kosinus, dan penyimpanan template.
- `src/js/{srs,kuis,eja}.js` — pengulangan berjarak, kuis, dan ejaan kata.
- `src/js/{store,cadangan,utilitas}.js` — penyimpanan lokal, ekspor/impor, util.
- `src/js/views/*.js` — satu modul per halaman; tiap `tampilkan(akar, ctx)` mengembalikan fungsi pembersih atau `null`.
- `src/js/app.js` — router hash, kepala halaman, state, dan toast.
- `server.mjs` — server statis tanpa dependensi yang hanya melayani berkas publik.
- `test/*.test.mjs` — uji `node:test`.

## Gaya kode

- Nama fungsi, variabel, dan berkas memakai bahasa Indonesia yang ringkas; istilah teknis tetap Inggris bila lebih jelas.
- Modul murni (tanpa DOM) harus bisa diuji langsung di Node.
- Jangan menambah dependensi runtime atau alat build. Ilustrasi dibuat sebagai SVG di `hand.js`.
- Pertahankan format yang sudah ada (2 spasi, kutip tunggal, titik koma, baris maksimal wajar).
- Setiap tampilan harus punya tepat satu `<h1>`, bisa dipakai dengan papan ketik, dan tidak overflow mendatar di lebar 390 px.
- Jangan memuat sumber daya dari internet; semua berkas harus lokal.

## Menambah atau mengubah data huruf

1. Sesuaikan `src/js/data/abjad.js` untuk teks, dan `src/js/hand.js` untuk pose.
2. Jelaskan bahwa bentuk yang dipilih adalah acuan belajar, bukan satu-satunya bentuk yang benar.
3. Tambah atau sesuaikan uji di `test/abjad-hand.test.mjs`; pastikan 26 ilustrasi tetap unik.
4. Bila mengubah arti resmi bentuk BISINDO, sebutkan sumber/acuan di deskripsi PR dan sebaiknya libatkan pengajar atau anggota komunitas Tuli.

## Sebelum membuka pull request

- [ ] `npm run check` lolos.
- [ ] `npm test` lolos di Node 20, 22, atau 24.
- [ ] `npm run coverage` tidak menurunkan cakupan secara berarti.
- [ ] Halaman yang disentuh dicoba di browser (desktop dan lebar 390 px), tanpa galat di konsol.
- [ ] Tidak ada token, kata sandi, data pribadi, atau berkas cadangan pribadi dalam diff.
- [ ] `CHANGELOG.md` diperbarui untuk perubahan yang terlihat pengguna.

## Komitmen

Dengan berkontribusi, kamu setuju bahwa kontribusimu dirilis di bawah lisensi MIT proyek ini. Pihak ketiga (MediaPipe, font) tetap mengikuti lisensi masing-masing; jangan menambah berkas berlisensi tidak kompatibel.
