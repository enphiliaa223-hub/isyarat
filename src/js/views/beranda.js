import { DAFTAR_HURUF } from '../data/abjad.js';
import { svgHuruf } from '../hand.js';
import { ikon } from '../ui.js';
import { ringkasanProgres } from '../srs.js';
import { ringkasanTemplate } from '../template.js';

export function tampilkan(akar, ctx) {
  const ringkas = ringkasanProgres(ctx.state.progres);
  const template = ringkasanTemplate(ctx.state.templates);
  const sudahMulai = ringkas.total - ringkas.baru > 0;

  akar.innerHTML = `
  <section class="hero">
    <div class="hero-teks">
      <p class="eyebrow">Studio belajar BISINDO · luring</p>
      <h1>Isyarat di <em>ujung jari.</em></h1>
      <p class="lead">Kenali 26 huruf abjad BISINDO, eja kata, uji ingatan dengan kuis berjarak, lalu latih gerakanmu di depan kamera. Semua berjalan di browser, tanpa akun dan tanpa internet.</p>
      <div class="hero-aksi">
        <a class="tombol tombol-utama" href="#/belajar">${ikon('belajar')} Mulai belajar ${ikon('kanan')}</a>
        <a class="tombol tombol-garis" href="#/kuis">${ikon('kuis')} Coba kuis</a>
      </div>
      <ul class="hero-catat">
        <li>${ikon('centang')} Tanpa akun</li>
        <li>${ikon('centang')} Tanpa unggah data</li>
        <li>${ikon('centang')} Bisa dipasang luring</li>
      </ul>
    </div>
    <div class="hero-seni" aria-hidden="true">
      <div class="seni-kartu seni-kartu-1">${svgHuruf('A')}<span>A</span></div>
      <div class="seni-kartu seni-kartu-2">${svgHuruf('C')}<span>C</span></div>
      <div class="seni-kartu seni-kartu-3">${svgHuruf('H')}<span>H</span></div>
      <div class="seni-tempel">26 huruf<br /><strong>siap dipelajari</strong></div>
    </div>
  </section>

  <section class="pita-statistik" aria-label="Ringkasan Isyarat">
    <div><strong>26</strong><span>huruf abjad</span></div>
    <div><strong>2</strong><span>mode kuis</span></div>
    <div><strong>8</strong><span>contoh per huruf</span></div>
    <div><strong>${template.total}</strong><span>contoh gerakan tersimpan</span></div>
  </section>

  <section class="bagian">
    <div class="kepala-bagian">
      <p class="eyebrow">Tiga cara belajar</p>
      <h2>Dari mengenal bentuk sampai <em>berani menirukan.</em></h2>
    </div>
    <div class="kisi-fiturd">
      <article class="kartu-fitur kartu-fitur-utama">
        <span class="fitur-ikon">${ikon('belajar')}</span>
        <h3>Belajar</h3>
        <p>26 kartu huruf dengan ilustrasi tangan, ciri bentuk, contoh kata, dan tips mengingat. Geser dengan tombol panah atau pilih langsung dari abjad.</p>
        <a class="tautan-panah" href="#/belajar">Buka pelajaran ${ikon('panah')}</a>
      </article>
      <article class="kartu-fitur">
        <span class="fitur-ikon">${ikon('kuis')}</span>
        <h3>Kuis berjarak</h3>
        <p>Tebak huruf dari gambar atau pilih gambar yang tepat. Jawabanmu menentukan kapan huruf itu muncul lagi, jadi fokusmu jatuh ke yang masih goyah.</p>
        <a class="tautan-panah" href="#/kuis">Mulai kuis ${ikon('panah')}</a>
      </article>
      <article class="kartu-fitur">
        <span class="fitur-ikon">${ikon('kamera')}</span>
        <h3>Studio Kamera</h3>
        <p>Rekam beberapa contoh gerakanmu sendiri, lalu biarkan kamera mencocokkannya. MediaPipe hanya membaca titik tangan; arti huruf datang dari contohmu.</p>
        <a class="tautan-panah" href="#/kamera">Buka studio ${ikon('panah')}</a>
      </article>
    </div>
  </section>

  ${
    sudahMulai
      ? `<section class="bagian bagian-rapat">
    <div class="ajakan-lanjut">
      <div>
        <p class="eyebrow">Lanjutkan perjalananmu</p>
        <h2>${ringkas.dikuasai} huruf sudah dikuasai, ${ringkas['jatuh-tempo']} menunggu diulang.</h2>
      </div>
      <a class="tombol tombol-utama" href="#/progres">Lihat progres ${ikon('kanan')}</a>
    </div>
  </section>`
      : ''
  }

  <section class="bagian">
    <div class="kepala-bagian kepala-bagian-sebaris">
      <div>
        <p class="eyebrow">Sekilas abjad</p>
        <h2>26 huruf, satu per satu.</h2>
      </div>
      <p class="catatan-kecil">Klik huruf untuk membuka kartunya.</p>
    </div>
    <div class="strip-abjad">
      ${DAFTAR_HURUF.map(
        (huruf) => `<a class="strip-huruf" href="#/belajar/${huruf}" aria-label="Belajar huruf ${huruf}">${svgHuruf(huruf, { kelas: 'tangan-strip' })}<span>${huruf}</span></a>`,
      ).join('')}
    </div>
  </section>

  <section class="bagian">
    <div class="kepala-bagian">
      <p class="eyebrow">Cara kerja</p>
      <h2>Tiga langkah, tanpa ribet.</h2>
    </div>
    <ol class="langkah">
      <li>
        <span class="langkah-nomor">01</span>
        <h3>Kenali bentuknya</h3>
        <p>Baca deskripsi dan tips di kartu huruf. Perhatikan jari mana yang berdiri, menggenggam, atau membentuk lingkaran.</p>
      </li>
      <li>
        <span class="langkah-nomor">02</span>
        <h3>Uji dengan kuis</h3>
        <p>Setiap jawaban tercatat di perangkatmu. Huruf yang sering salah akan lebih sering muncul lagi sampai kamu hafal.</p>
      </li>
      <li>
        <span class="langkah-nomor">03</span>
        <h3>Cocokkan gerakanmu</h3>
        <p>Di Studio Kamera, rekam gerakan acuanmu. Kamera membandingkan posisi titik tangan dengan contoh itu, sepenuhnya di perangkat.</p>
      </li>
    </ol>
  </section>

  <section class="bagian bagian-rapat">
    <div class="kotak-info kotak-info-hangat">
      <span class="kotak-info-ikon">${ikon('perhatian')}</span>
      <div>
        <h2>BISINDO tidak seragam di semua daerah.</h2>
        <p>Bentuk isyarat bisa berbeda antardaerah dan komunitas, dan banyak huruf di Jakarta dibentuk dengan dua tangan. Ilustrasi di Isyarat adalah acuan satu tangan yang umum dipakai sebagai panduan ingat, bukan satu-satunya bentuk yang sah. Belajarlah juga bersama penutur BISINDO di sekitarmu.</p>
      </div>
    </div>
  </section>`;
}
