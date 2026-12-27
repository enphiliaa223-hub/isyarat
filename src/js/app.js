/** Titik masuk aplikasi: memuat data lokal, mengatur rute hash, dan merender tampilan. */

import { buatPenyimpanan } from './store.js';
import { progresKosong, validasiProgres } from './srs.js';
import { templateKosong, validasiTemplate } from './template.js';
import { ikon, logoSvg, tampilkanToast } from './ui.js';
import { DAFTAR_HURUF } from './data/abjad.js';

import * as viewBeranda from './views/beranda.js';
import * as viewBelajar from './views/belajar.js';
import * as viewEja from './views/eja.js';
import * as viewKuis from './views/kuis.js';
import * as viewKamera from './views/kamera.js';
import * as viewProgres from './views/progres.js';
import * as viewTentang from './views/tentang.js';

export const VERSI = '0.1.0';

const RUTE = {
  beranda: { label: 'Beranda', ikon: 'beranda', view: viewBeranda, judul: 'Beranda' },
  belajar: { label: 'Belajar', ikon: 'belajar', view: viewBelajar, judul: 'Belajar huruf' },
  eja: { label: 'Eja', ikon: 'eja', view: viewEja, judul: 'Mode eja' },
  kuis: { label: 'Kuis', ikon: 'kuis', view: viewKuis, judul: 'Kuis' },
  kamera: { label: 'Studio Kamera', ikon: 'kamera', view: viewKamera, judul: 'Studio Kamera' },
  progres: { label: 'Progres', ikon: 'progres', view: viewProgres, judul: 'Progres & data' },
  tentang: { label: 'Tentang', ikon: 'tentang', view: viewTentang, judul: 'Tentang Isyarat' },
};

const URUTAN_NAV = ['beranda', 'belajar', 'eja', 'kuis', 'kamera', 'progres', 'tentang'];

const store = buatPenyimpanan();
const state = {
  progres: bacaProgres(),
  templates: bacaTemplate(),
};

function bacaProgres() {
  const mentah = store.baca('progres', null);
  if (!mentah) return progresKosong();
  const hasil = validasiProgres(mentah);
  return hasil.ok ? hasil.data : progresKosong();
}

function bacaTemplate() {
  const mentah = store.baca('templates', null);
  if (!mentah) return templateKosong();
  const hasil = validasiTemplate(mentah);
  return hasil.ok ? hasil.data : templateKosong();
}

const ctx = {
  store,
  state,
  versi: VERSI,
  toast: tampilkanToast,
  navigasi(rute) {
    window.location.hash = `#/${rute}`;
  },
  simpanProgres(progres) {
    state.progres = progres;
    store.tulis('progres', progres);
    perbaruiKepala();
  },
  simpanTemplate(templates) {
    state.templates = templates;
    store.tulis('templates', templates);
  },
  renderUlang() {
    render();
  },
};

let bersihkan = null;
let kepalaDibangun = false;

function parseRute() {
  const mentah = window.location.hash.replace(/^#\/?/, '');
  const [namaMentah, ...sisa] = mentah.split('/');
  const nama = decodeURIComponent(namaMentah || 'beranda').toLowerCase();
  return { nama: Object.hasOwn(RUTE, nama) ? nama : 'beranda', argumen: sisa.filter(Boolean).map((s) => decodeURIComponent(s)) };
}

function bangunKepala() {
  const kepala = document.getElementById('kepala');
  if (!kepala) return;
  kepala.innerHTML = `
    <div class="kepala-dalam">
      <a class="merek" href="#/beranda" aria-label="Isyarat — ke beranda">
        ${logoSvg('logo')}
        <span class="merek-teks"><strong>Isyarat</strong><small>BISINDO luring</small></span>
      </a>
      <nav class="nav" aria-label="Navigasi utama">
        ${URUTAN_NAV.map(
          (nama) => `<a class="nav-tautan" data-rute="${nama}" href="#/${nama}">${ikon(RUTE[nama].ikon)}<span>${RUTE[nama].label}</span></a>`,
        ).join('')}
      </nav>
      <a class="kepala-progres" href="#/progres" aria-label="Lihat progres belajar">
        <span class="kepala-progres-label">Dikuasai</span>
        <span class="kepala-progres-nilai" id="kepala-progres-nilai">0/26</span>
        <span class="kepala-progres-bar" aria-hidden="true"><i id="kepala-progres-isi" style="width:0%"></i></span>
      </a>
    </div>`;
  kepalaDibangun = true;
}

function perbaruiKepala() {
  if (!kepalaDibangun) return;
  const aktif = parseRute().nama;
  document.querySelectorAll('.nav-tautan').forEach((tautan) => {
    if (tautan.dataset.rute === aktif) tautan.setAttribute('aria-current', 'page');
    else tautan.removeAttribute('aria-current');
  });
  // Di layar sempit nav bisa digulir mendatar: pastikan tautan aktif terlihat
  // tanpa menggeser halaman.
  const nav = document.querySelector('.nav');
  const tautanAktif = document.querySelector('.nav-tautan[aria-current="page"]');
  if (nav && tautanAktif && nav.scrollWidth > nav.clientWidth) {
    const kotakNav = nav.getBoundingClientRect();
    const kotakTautan = tautanAktif.getBoundingClientRect();
    nav.scrollLeft += kotakTautan.left - kotakNav.left - (nav.clientWidth - kotakTautan.width) / 2;
  }
  let dikuasai = 0;
  for (const huruf of DAFTAR_HURUF) {
    const entri = state.progres.huruf[huruf];
    if (entri && entri.kotak >= 5) dikuasai += 1;
  }
  const nilai = document.getElementById('kepala-progres-nilai');
  const isi = document.getElementById('kepala-progres-isi');
  if (nilai) nilai.textContent = `${dikuasai}/26`;
  if (isi) isi.style.width = `${Math.round((dikuasai / 26) * 100)}%`;
}

function render() {
  if (typeof bersihkan === 'function') {
    try {
      bersihkan();
    } catch (galat) {
      console.error('Gagal membersihkan tampilan sebelumnya', galat);
    }
    bersihkan = null;
  }
  if (!kepalaDibangun) bangunKepala();

  const rute = parseRute();
  const definisi = RUTE[rute.nama];
  const akar = document.getElementById('app');
  document.title = `${definisi.judul} · Isyarat`;
  window.scrollTo({ top: 0, behavior: 'auto' });
  akar.innerHTML = '';
  try {
    bersihkan = definisi.view.tampilkan(akar, { ...ctx, argumen: rute.argumen, rute: rute.nama }) ?? null;
  } catch (galat) {
    console.error(galat);
    akar.innerHTML = `<section class="bagian"><div class="kotak-galat"><h1>Ada yang tersendat</h1><p>Tampilan gagal dimuat. Coba kembali ke beranda atau muat ulang halaman.</p><a class="tombol tombol-utama" href="#/beranda">Kembali ke beranda</a></div></section>`;
  }
  perbaruiKepala();
  const judul = akar.querySelector('h1');
  if (judul) {
    judul.setAttribute('tabindex', '-1');
  }
}

window.addEventListener('hashchange', render);
window.addEventListener('pagehide', () => {
  if (typeof bersihkan === 'function') bersihkan();
});

if (!window.location.hash) {
  window.history.replaceState(null, '', '#/beranda');
}
render();
