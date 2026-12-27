import { DAFTAR_HURUF, PETA_ABJAD, POLA } from '../data/abjad.js';
import { svgHuruf } from '../hand.js';
import { ambilEntri, statusHuruf } from '../srs.js';
import { ikon } from '../ui.js';

const LABEL_STATUS = {
  baru: 'Belum dipelajari',
  'jatuh-tempo': 'Saatnya diulang',
  belajar: 'Sedang dipelajari',
  dikuasai: 'Sudah dikuasai',
};

export function tampilkan(akar, ctx) {
  const diminta = String(ctx.argumen?.[0] ?? '').toUpperCase();
  const huruf = DAFTAR_HURUF.includes(diminta) ? diminta : 'A';
  const item = PETA_ABJAD[huruf];
  const indeks = DAFTAR_HURUF.indexOf(huruf);
  const sebelum = DAFTAR_HURUF[(indeks + DAFTAR_HURUF.length - 1) % DAFTAR_HURUF.length];
  const sesudah = DAFTAR_HURUF[(indeks + 1) % DAFTAR_HURUF.length];
  const status = statusHuruf(ctx.state.progres, huruf);
  const entri = ambilEntri(ctx.state.progres, huruf);
  const pola = POLA[item.pola];

  akar.innerHTML = `
  <section class="bagian bagian-atas">
    <header class="kepala-bagian">
      <p class="eyebrow">Belajar · huruf ${String(indeks + 1).padStart(2, '0')} dari 26</p>
      <h1>Kenali bentuk, ingat cirinya.</h1>
      <p class="lead">Pilih huruf di deretan abjad atau gunakan tombol panah kiri dan kanan di papan ketik.</p>
    </header>

    <div class="papan-belajar">
      <div class="kartu-panggung">
        <div class="panggung-atas">
          <span class="lencana">${String(indeks + 1).padStart(2, '0')} / 26</span>
          <span class="lencana lencana-pola">${pola.label}</span>
        </div>
        <div class="panggung-gambar" aria-hidden="true">${svgHuruf(huruf, { kelas: 'tangan-panggung' })}</div>
        <div class="panggung-kaki">
          <div class="panggung-huruf">
            <span class="huruf-besar">${huruf}</span>
            <span class="panggung-kata">seperti <strong>${item.contoh}</strong></span>
          </div>
          <div class="panggung-nav">
            <a class="tombol-ikon" href="#/belajar/${sebelum}" aria-label="Huruf sebelumnya: ${sebelum}" title="Sebelumnya (←)">${ikon('kiri')}</a>
            <a class="tombol-ikon" href="#/belajar/${sesudah}" aria-label="Huruf berikutnya: ${sesudah}" title="Berikutnya (→)">${ikon('kanan')}</a>
          </div>
        </div>
      </div>

      <aside class="detail-huruf">
        <div class="detail-atas">
          <span class="status-huruf status-${status}">${LABEL_STATUS[status]}</span>
          <span class="detail-kotak">Kotak ${entri.kotak}/8 · ${entri.benar} benar, ${entri.salah} salah</span>
        </div>
        <h2>Cara membentuk huruf <em>${huruf}</em></h2>
        <p class="detail-deskripsi">${item.deskripsi}</p>

        <div class="kotak-tips">
          <span class="kotak-tips-ikon">${ikon('info')}</span>
          <div><strong>Tips ingat</strong><p>${item.tips}</p></div>
        </div>

        <dl class="detail-fakta">
          <div><dt>Pola</dt><dd>${pola.label}</dd></div>
          <div><dt>Ciri pola</dt><dd>${pola.keterangan}</dd></div>
          <div><dt>Contoh kata</dt><dd><strong>${item.contoh}</strong> — ${huruf} di awal</dd></div>
        </dl>

        <div class="detail-aksi">
          <a class="tombol tombol-utama" href="#/kamera/${huruf}">${ikon('kamera')} Rekam gerakan ini</a>
          <a class="tombol tombol-garis" href="#/eja">${ikon('eja')} Eja kata</a>
        </div>
      </aside>
    </div>

    <div class="pemilih-huruf" role="navigation" aria-label="Pilih huruf A sampai Z">
      ${DAFTAR_HURUF.map((h) => {
        const s = statusHuruf(ctx.state.progres, h);
        return `<a class="pemilih-huruf-tombol${h === huruf ? ' aktif' : ''}" href="#/belajar/${h}" ${h === huruf ? 'aria-current="true"' : ''} aria-label="Huruf ${h}: ${LABEL_STATUS[s]}"><span>${h}</span><i class="titik-status titik-${s}" aria-hidden="true"></i></a>`;
      }).join('')}
    </div>

    <div class="kotak-info">
      <span class="kotak-info-ikon">${ikon('info')}</span>
      <div>
        <h2>Acuan satu tangan, bukan patokan tunggal.</h2>
        <p>Bentuk pada ilustrasi adalah ragam satu tangan yang lazim dipakai untuk belajar. Di daerah dan komunitas lain, huruf yang sama bisa dibentuk berbeda, termasuk dengan dua tangan. Di <a href="#/kamera/${huruf}">Studio Kamera</a> kamu bisa merekam acuan satu atau dua tangan sesuai yang kamu pelajari.</p>
      </div>
    </div>
  </section>`;

  function saatTombol(event) {
    const tag = event.target?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      window.location.hash = `#/belajar/${sebelum}`;
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      window.location.hash = `#/belajar/${sesudah}`;
    }
  }
  window.addEventListener('keydown', saatTombol);

  return () => window.removeEventListener('keydown', saatTombol);
}
