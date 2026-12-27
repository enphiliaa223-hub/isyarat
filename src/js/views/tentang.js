import { ikon } from '../ui.js';

export function tampilkan(akar, ctx) {
  akar.innerHTML = `
  <section class="bagian bagian-atas">
    <header class="kepala-bagian">
      <p class="eyebrow">Tentang Isyarat</p>
      <h1>Belajar dengan hormat, <em>berlatih dengan sadar.</em></h1>
      <p class="lead">Isyarat adalah studio belajar dan latihan BISINDO yang berjalan sepenuhnya di browser. Tidak ada akun, tidak ada pelacak, dan tidak ada video atau data belajar yang dikirim ke server.</p>
    </header>

    <div class="tentang-tata">
      <article class="kartu-tentang kartu-tentang-lebar">
        <h2>Apa itu BISINDO?</h2>
        <p><strong>BISINDO</strong> (Bahasa Isyarat Indonesia) adalah bahasa isyarat yang tumbuh secara alami di komunitas Tuli Indonesia. Ia berbeda dari SIBI (Sistem Isyarat Bahasa Indonesia) yang merupakan sistem buatan untuk pembelajaran di sekolah, dan berbeda pula dari ASL (bahasa isyarat Amerika) meskipun sebagian bentuk jari mirip.</p>
        <p>Seperti bahasa lain, BISINDO punya tata bahasa, ekspresi wajah, dan ragam daerah. Ejaan jari (fingerspelling) abjad A–Z adalah pintu masuk yang baik untuk pemula, tetapi bukan keseluruhan bahasanya.</p>
      </article>

      <article class="kartu-tentang">
        <span class="fitur-ikon">${ikon('tangan')}</span>
        <h2>Mengapa bentuknya bisa berbeda?</h2>
        <p>BISINDO sangat beragam antardaerah dan komunitas. Di Jakarta dan beberapa kota lain, banyak huruf dibentuk dengan dua tangan; di tempat lain dipakai satu tangan. Karena itu ilustrasi Isyarat adalah <strong>acuan satu tangan yang umum dipakai untuk belajar</strong> — panduan ingat, bukan satu-satunya bentuk yang benar.</p>
        <p>Bila kamu belajar dari komunitas atau pengajar tertentu, ikuti acuan mereka. Kamu bisa merekam acuan satu atau dua tangan sendiri di Studio Kamera.</p>
      </article>

      <article class="kartu-tentang">
        <span class="fitur-ikon">${ikon('kamera')}</span>
        <h2>Bagaimana Studio Kamera bekerja?</h2>
        <p>Kamera membaca 21 titik tangan dengan MediaPipe Hand Landmarker yang disertakan di folder aplikasi. Titik-titik itu dinormalkan terhadap pergelangan dan ukuran tangan, lalu dibandingkan dengan contoh gerakan yang <em>kamu</em> rekam memakai kemiripan kosinus dan k-NN (k = 5).</p>
        <p>Tidak ada model BISINDO terlatih di dalamnya. Pengenalan hanya seakurat contoh yang kamu berikan; pencahayaan, latar, dan sudut tangan memengaruhi hasil. Gunakan sebagai alat latihan, bukan penilaian resmi.</p>
        <p class="catatan-kecil">MediaPipe 1.5.0 mencoba mengirim log penggunaan anonim ke server Google saat model dimuat. Kebijakan keamanan konten (CSP) Isyarat memblokir permintaan itu; di konsol browser kamu mungkin melihat pesan pelanggaran CSP dari <code>vision_bundle.mjs</code>. Itu tanda pemblokiran bekerja, bukan kerusakan.</p>
      </article>

      <article class="kartu-tentang">
        <span class="fitur-ikon">${ikon('progres')}</span>
        <h2>Bagaimana kuis berjarak bekerja?</h2>
        <p>Tiap huruf punya kotak 0–8. Jawaban benar menaikkan satu kotak dan menjadwalkan kemunculan berikutnya (10 menit, 1 jam, 8 jam, 1 hari, 3, 7, 14, sampai 30 hari). Jawaban salah mengembalikan huruf ke kotak 0 agar segera diulang.</p>
        <p>Kotak 5 ke atas dihitung “dikuasai”. Semua catatan tersimpan di <code>localStorage</code> browser dan dapat diekspor atau diimpor dari halaman <a href="#/progres">Progres</a>.</p>
      </article>

      <article class="kartu-tentang">
        <span class="fitur-ikon">${ikon('tentang')}</span>
        <h2>Privasi &amp; data</h2>
        <ul class="daftar-centang">
          <li>${ikon('centang')} Tanpa akun, tanpa analitik, tanpa iklan.</li>
          <li>${ikon('centang')} Video kamera diproses di perangkat dan tidak pernah direkam atau diunggah.</li>
          <li>${ikon('centang')} Yang disimpan hanya progres kuis dan angka fitur template gerakan di <code>localStorage</code>.</li>
          <li>${ikon('centang')} Semua berkas aplikasi (font, MediaPipe, model) ada di folder ini; CSP aplikasi memblokir koneksi keluar, termasuk log bawaan MediaPipe.</li>
        </ul>
        <p class="catatan-kecil">Menghapus data situs di browser akan menghapus progres dan template. Ekspor cadangan bila ingin menyimpannya.</p>
      </article>

      <article class="kartu-tentang">
        <span class="fitur-ikon">${ikon('belajar')}</span>
        <h2>Teknologi &amp; lisensi</h2>
        <ul class="daftar-centang">
          <li>${ikon('centang')} HTML, CSS, dan JavaScript murni tanpa kerangka kerja dan tanpa tahap build.</li>
          <li>${ikon('centang')} <strong>MediaPipe Tasks Vision</strong> (Apache-2.0) untuk deteksi titik tangan, disertakan di <code>vendor/mediapipe</code>.</li>
          <li>${ikon('centang')} Huruf <strong>Fraunces</strong> dan <strong>Plus Jakarta Sans</strong> (SIL Open Font License 1.1), disertakan di <code>src/fonts</code>.</li>
          <li>${ikon('centang')} Kode Isyarat dirilis di bawah lisensi MIT.</li>
        </ul>
        <p class="catatan-kecil">Pustaka pihak ketiga tetap milik pemegang haknya masing-masing. Rincian ada di berkas <code>THIRD-PARTY-NOTICES.md</code> dan <code>LICENSE</code> repositori.</p>
      </article>

      <article class="kartu-tentang kartu-tentang-lebar">
        <h2>Pertanyaan yang sering muncul</h2>
        <div class="faq">
          <details>
            <summary>Apakah Isyarat bisa dipakai tanpa internet?</summary>
            <p>Bisa, setelah berkas aplikasi tersedia di komputer. Jalankan server lokal (<code>npm start</code>), lalu buka <code>http://localhost:4173</code>. Semua font, model, dan pustaka sudah ada di folder aplikasi, dan CSP di halaman memblokir koneksi keluar sehingga tidak ada permintaan yang lolos ke internet.</p>
          </details>
          <details>
            <summary>Apakah ini pengganti belajar dengan komunitas Tuli?</summary>
            <p>Tidak. Isyarat membantu menghafal bentuk huruf dan melatih ingatan. Bahasa isyarat yang hidup dipelajari dari interaksi dengan penuturnya: perhatikan ekspresi wajah, arah pandang, dan konteks. Gunakan Isyarat sebagai pendamping, bukan pengganti.</p>
          </details>
          <details>
            <summary>Kenapa hasil Studio Kamera sering berubah?</summary>
            <p>Pengenalan bergantung pada contoh yang kamu rekam. Rekam 3–8 contoh dengan posisi, jarak, dan sudut sedikit berbeda; pastikan pencahayaan merata dan tangan terlihat utuh. Bacaan baru dianggap stabil bila beberapa bingkai berturut-turut sepakat dengan keyakinan dan selisih yang cukup.</p>
          </details>
          <details>
            <summary>Apakah data saya aman?</summary>
            <p>Data belajar dan template tidak meninggalkan perangkat. Tidak ada backend, tidak ada telemetri. Kamera hanya aktif setelah kamu menekan tombol dan memberi izin, dan berhenti saat kamu mematikannya atau meninggalkan halaman.</p>
          </details>
          <details>
            <summary>Bolehkah Isyarat dipakai untuk kelas atau komunitas?</summary>
            <p>Boleh. Kode berlisensi MIT; pustaka MediaPipe dan font mengikuti lisensi masing-masing. Sebaiknya tetap dampingi dengan pengajar BISINDO agar bentuk yang dipelajari sesuai ragam daerah setempat.</p>
          </details>
        </div>
      </article>
    </div>

    <div class="penutup-tentang">
      <p><strong>Isyarat</strong> versi <span class="versi">v${ctx.versi ?? '0.1.0'}</span> · dibuat untuk belajar BISINDO dengan hormat.</p>
      <a class="tombol tombol-utama" href="#/belajar">Mulai dari huruf A ${ikon('kanan')}</a>
    </div>
  </section>`;
  return null;
}
