import { tokenEjaan, MAKS_HURUF_EJA } from '../eja.js';
import { svgHuruf } from '../hand.js';
import { ikon } from '../ui.js';

const CONTOH_KATA = ['HALO', 'TERIMA KASIH', 'SELAMAT PAGI', 'INDONESIA', 'BISINDO', 'TERIMA KASIH BANYAK'];

function kartuToken(token) {
  if (token.tipe === 'spasi') return '<span class="eja-spasi" aria-hidden="true"></span>';
  const bergerak = token.huruf === 'J' || token.huruf === 'Z';
  return `
    <a class="kartu-eja" href="#/belajar/${token.huruf}" aria-label="Huruf ${token.huruf}${bergerak ? ' (ada gerakan)' : ''}">
      <span class="kartu-eja-gambar" aria-hidden="true">${svgHuruf(token.huruf)}</span>
      <span class="kartu-eja-huruf">${token.huruf}</span>
      ${bergerak ? '<span class="lencana-gerak">gerak</span>' : ''}
    </a>`;
}

export function tampilkan(akar, ctx) {
  akar.innerHTML = `
  <section class="bagian bagian-atas">
    <header class="kepala-bagian">
      <p class="eyebrow">Mode eja</p>
      <h1>Ketik kata, lihat <em>ejaan jarinya.</em></h1>
      <p class="lead">Setiap huruf muncul sebagai kartu isyarat yang bisa diklik untuk membuka pelajarannya. Spasi dipertahankan supaya kata tetap mudah dibaca.</p>
    </header>

    <div class="eja-panel">
      <label class="eja-label" for="eja-masukan">Kata atau kalimat singkat</label>
      <div class="eja-kendali">
        <input id="eja-masukan" class="eja-input" type="text" value="ISYARAT" placeholder="Contoh: SELAMAT PAGI" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="80" aria-describedby="eja-info" />
        <button id="eja-bersihkan" class="tombol tombol-garis" type="button">Bersihkan</button>
      </div>
      <div class="eja-contoh" aria-label="Contoh kata">
        <span>Contoh:</span>
        ${CONTOH_KATA.map((kata) => `<button type="button" class="chip-kata" data-kata="${kata}">${kata}</button>`).join('')}
      </div>
      <p class="eja-info" id="eja-info" aria-live="polite"></p>
    </div>

    <div id="eja-hasil" class="eja-hasil" aria-live="polite"></div>

    <div class="kotak-info">
      <span class="kotak-info-ikon">${ikon('info')}</span>
      <div>
        <h2>Huruf J dan Z punya gerakan.</h2>
        <p>Kedua huruf itu tidak berhenti pada bentuk tangan: kelingking (J) atau telunjuk (Z) bergerak membentuk huruf di udara. Kartunya diberi tanda <em>gerak</em>, dan garis putus-putus di ilustrasi menunjukkan arah gerakannya.</p>
      </div>
    </div>
  </section>`;

  const masukan = akar.querySelector('#eja-masukan');
  const hasil = akar.querySelector('#eja-hasil');
  const info = akar.querySelector('#eja-info');

  function perbarui() {
    const { token, jumlahHuruf, terpotong, teks } = tokenEjaan(masukan.value, MAKS_HURUF_EJA);
    if (jumlahHuruf === 0) {
      info.textContent = `Huruf yang bisa dieja: A–Z. Maksimal ${MAKS_HURUF_EJA} huruf.`;
      hasil.innerHTML = `
        <div class="eja-kosong">
          <span class="eja-kosong-tangan" aria-hidden="true">${svgHuruf('A')}</span>
          <div><strong>Belum ada huruf untuk dieja.</strong><p>Tulis kata di atas atau pilih salah satu contoh kata.</p></div>
        </div>`;
      return;
    }
    info.textContent = `${jumlahHuruf} huruf · ${teks}${terpotong ? ` — ditampilkan ${MAKS_HURUF_EJA} huruf pertama saja` : ''}`;
    hasil.innerHTML = `<div class="eja-deret" aria-label="Ejaan untuk ${teks}">${token.map(kartuToken).join('')}</div>`;
  }

  masukan.addEventListener('input', perbarui);
  akar.querySelector('#eja-bersihkan').addEventListener('click', () => {
    masukan.value = '';
    masukan.focus();
    perbarui();
  });
  akar.querySelectorAll('.chip-kata').forEach((tombol) => {
    tombol.addEventListener('click', () => {
      masukan.value = tombol.dataset.kata;
      masukan.focus();
      perbarui();
    });
  });

  perbarui();
  return null;
}
