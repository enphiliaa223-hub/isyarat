import { DAFTAR_HURUF } from '../data/abjad.js';
import { ambilEntri, KOTAK_MAKS, progresKosong, ringkasanProgres, statusHuruf } from '../srs.js';
import { ringkasanTemplate, templateKosong } from '../template.js';
import { bacaCadangan, buatCadangan, teksCadangan } from '../cadangan.js';
import { formatRelatif, formatTanggal, ikon, tampilkanToast } from '../ui.js';

const LABEL_STATUS = {
  baru: 'Belum dipelajari',
  'jatuh-tempo': 'Saatnya diulang',
  belajar: 'Sedang dipelajari',
  dikuasai: 'Sudah dikuasai',
};

function tanggalBerkas(sekarang = new Date()) {
  const p = (n) => String(n).padStart(2, '0');
  return `${sekarang.getFullYear()}${p(sekarang.getMonth() + 1)}${p(sekarang.getDate())}-${p(sekarang.getHours())}${p(sekarang.getMinutes())}`;
}

export function tampilkan(akar, ctx) {
  const sekarang = Date.now();
  const r = ringkasanProgres(ctx.state.progres, sekarang);
  const template = ringkasanTemplate(ctx.state.templates);
  const satuTangan = Object.values(template.perHuruf).reduce((j, x) => j + x.satu, 0);
  const duaTangan = Object.values(template.perHuruf).reduce((j, x) => j + x.dua, 0);
  const akurasi = r.akurasi === null ? '—' : `${Math.round(r.akurasi * 100)}%`;
  const permanen = ctx.store.tersimpanPermanen;

  akar.innerHTML = `
  <section class="bagian bagian-atas">
    <header class="kepala-bagian">
      <p class="eyebrow">Progres &amp; data</p>
      <h1>Lihat sejauh mana <em>kamu melangkah.</em></h1>
      <p class="lead">Semua catatan ini tersimpan di browser perangkatmu. Ekspor sesekali sebagai cadangan, atau impor untuk memindahkannya ke perangkat lain.</p>
    </header>

    ${
      permanen
        ? ''
        : `<div class="kotak-info kotak-info-hangat"><span class="kotak-info-ikon">${ikon('perhatian')}</span><div><h2>Penyimpanan permanen tidak tersedia.</h2><p>Browser ini memblokir penyimpanan lokal (mungkin mode privat atau kuota penuh). Progres dan template hanya bertahan selama halaman terbuka — ekspor cadangan sebelum menutup tab.</p></div></div>`
    }

    <div class="ringkas-progres">
      <div class="ringkas-kartu ringkas-utama">
        <span class="ringkas-label">Huruf dikuasai</span>
        <strong class="ringkas-angka">${r.dikuasai}<small>/26</small></strong>
        <div class="bar-progres" role="img" aria-label="${r.dikuasai} dari 26 huruf dikuasai"><i style="width:${(r.dikuasai / 26) * 100}%"></i></div>
        <span class="catatan-kecil">Huruf di kotak 5 ke atas dihitung dikuasai.</span>
      </div>
      <div class="ringkas-kartu"><span class="ringkas-label">Jatuh tempo</span><strong class="ringkas-angka">${r['jatuh-tempo']}</strong><span class="catatan-kecil">Siap diulang sekarang</span></div>
      <div class="ringkas-kartu"><span class="ringkas-label">Sedang dipelajari</span><strong class="ringkas-angka">${r.belajar}</strong><span class="catatan-kecil">Menunggu jadwal ulang</span></div>
      <div class="ringkas-kartu"><span class="ringkas-label">Belum dipelajari</span><strong class="ringkas-angka">${r.baru}</strong><span class="catatan-kecil">Masih menunggu giliran</span></div>
      <div class="ringkas-kartu"><span class="ringkas-label">Akurasi kuis</span><strong class="ringkas-angka">${akurasi}</strong><span class="catatan-kecil">Dari seluruh jawaban</span></div>
    </div>

    <div class="progres-tata">
      <div class="kartu-tabel">
        <div class="kartu-tabel-kepala">
          <div>
            <h2>Peta 26 huruf</h2>
            <p class="catatan-kecil">Kotak menunjukkan tingkat penguasaan (0–8). Klik huruf untuk membuka pelajarannya.</p>
          </div>
          <a class="tombol tombol-utama tombol-kecil" href="#/kuis">${ikon('kuis')} Latih yang jatuh tempo</a>
        </div>
        <ul class="daftar-progres">
          ${DAFTAR_HURUF.map((huruf) => {
            const status = statusHuruf(ctx.state.progres, huruf, sekarang);
            const entri = ambilEntri(ctx.state.progres, huruf);
            const kapan = entri.terakhir === null ? 'Belum pernah dikuis' : entri.jatuhTempo <= sekarang ? 'Siap diulang sekarang' : `Berikutnya ${formatRelatif(entri.jatuhTempo, sekarang)}`;
            return `
              <li class="baris-progres">
                <a class="baris-progres-utama" href="#/belajar/${huruf}" aria-label="Huruf ${huruf}: ${LABEL_STATUS[status]}. ${kapan}">
                  <span class="baris-huruf">${huruf}</span>
                  <span class="baris-info"><strong>${LABEL_STATUS[status]}</strong><small>${kapan}</small></span>
                  <span class="baris-kotak" aria-hidden="true">${Array.from({ length: KOTAK_MAKS }, (_, i) => `<i class="${i < entri.kotak ? 'terisi' : ''}"></i>`).join('')}</span>
                  <span class="baris-skor" aria-hidden="true"><span class="skor-benar">${ikon('centang')} ${entri.benar}</span><span class="skor-salah">${ikon('silang')} ${entri.salah}</span></span>
                  <span class="status-titik status-${status}" title="${LABEL_STATUS[status]}"></span>
                </a>
              </li>`;
          }).join('')}
        </ul>
      </div>

      <aside class="progres-samping">
        <div class="kartu-samping">
          <h2>Template gerakan</h2>
          <p class="angka-besar">${template.total}<small> contoh tersimpan</small></p>
          <p class="catatan-kecil">${template.hurufTerisi} dari 26 huruf punya contoh · ${satuTangan} contoh satu tangan · ${duaTangan} contoh dua tangan.</p>
          <div class="bar-progres bar-progres-tipis" role="img" aria-label="${template.hurufTerisi} dari 26 huruf punya contoh"><i style="width:${(template.hurufTerisi / 26) * 100}%"></i></div>
          <div class="kerikil-huruf" aria-label="Huruf yang punya contoh gerakan">
            ${DAFTAR_HURUF.map((h) => {
              const info = template.perHuruf[h];
              return `<a class="kerikil${info.total > 0 ? ' terisi' : ''}" href="#/kamera/${h}" title="${h}: ${info.total} contoh"><span>${h}</span>${info.total > 0 ? `<small>${info.total}</small>` : ''}</a>`;
            }).join('')}
          </div>
          <a class="tombol tombol-garis tombol-lebar tombol-kecil" href="#/kamera">${ikon('kamera')} Buka Studio Kamera</a>
        </div>

        <div class="kartu-samping">
          <h2>Cadangkan data</h2>
          <p class="catatan-kecil">Berkas cadangan berisi progres kuis dan template gerakan dalam satu JSON. Tidak ada data yang dikirim ke server.</p>
          <div class="tombol-tumpuk">
            <button type="button" class="tombol tombol-utama tombol-lebar" data-aksi="ekspor">${ikon('unduh')} Ekspor cadangan (.json)</button>
            <label class="tombol tombol-garis tombol-lebar" for="impor-berkas">${ikon('unggah')} Impor cadangan</label>
            <input id="impor-berkas" class="hanya-pembaca-layar" type="file" accept="application/json,.json" />
          </div>
          <p class="catatan-kecil" id="info-cadangan">Terakhir diekspor: belum ada di sesi ini.</p>
          <hr class="pemisah" />
          <h3 class="judul-kecil">Mulai ulang</h3>
          <div class="tombol-tumpuk">
            <button type="button" class="tombol tombol-garis tombol-lebar tombol-kecil" data-aksi="reset-progres">Reset progres kuis</button>
            <button type="button" class="tombol tombol-garis tombol-lebar tombol-kecil" data-aksi="reset-template">Hapus semua template</button>
          </div>
          <p class="catatan-kecil">Tindakan ini langsung berlaku dan tidak bisa dibatalkan. Ekspor dulu bila ragu.</p>
        </div>
      </aside>
    </div>
  </section>`;

  const wadah = akar;
  const infoCadangan = wadah.querySelector('#info-cadangan');
  const inputImpor = wadah.querySelector('#impor-berkas');

  function ekspor() {
    const cadangan = buatCadangan({ progres: ctx.state.progres, templates: ctx.state.templates, sekarang: new Date() });
    const blob = new Blob([teksCadangan(cadangan)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const tautan = document.createElement('a');
    tautan.href = url;
    tautan.download = `isyarat-cadangan-${tanggalBerkas()}.json`;
    document.body.appendChild(tautan);
    tautan.click();
    tautan.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
    infoCadangan.textContent = `Terakhir diekspor: ${formatTanggal(cadangan.dieksporPada)} · ${template.total} contoh template.`;
    tampilkanToast('Cadangan diekspor ke folder unduhan.', 'sukses');
  }

  async function impor(berkas) {
    if (!berkas) return;
    try {
      const teks = await berkas.text();
      const hasil = bacaCadangan(teks);
      if (!hasil.ok) {
        tampilkanToast(hasil.pesan, 'galat');
        return;
      }
      const setuju = window.confirm(
        `Impor cadangan ini akan MENGGANTI data di perangkat.\n\n${hasil.pesan}\n\nLanjutkan impor?`,
      );
      if (!setuju) {
        tampilkanToast('Impor dibatalkan. Data lama tidak berubah.', 'info');
        return;
      }
      if (hasil.adaProgres && hasil.progres) ctx.simpanProgres(hasil.progres);
      if (hasil.adaTemplate && hasil.templates) ctx.simpanTemplate(hasil.templates);
      tampilkanToast('Cadangan berhasil diimpor.', 'sukses');
      ctx.renderUlang();
    } catch (galat) {
      console.error(galat);
      tampilkanToast('Berkas gagal dibaca. Pastikan itu cadangan JSON dari Isyarat.', 'galat');
    }
  }

  function aturKlik(event) {
    const aksi = event.target.closest('[data-aksi]')?.dataset.aksi;
    if (!aksi) return;
    if (aksi === 'ekspor') {
      ekspor();
    } else if (aksi === 'reset-progres') {
      if (!window.confirm('Reset seluruh progres kuis? Semua catatan benar/salah dan jadwal ulang akan hilang.')) return;
      ctx.simpanProgres(progresKosong());
      tampilkanToast('Progres kuis direset.', 'info');
      ctx.renderUlang();
    } else if (aksi === 'reset-template') {
      if (!window.confirm('Hapus semua template gerakan? Kamu perlu merekam ulang contoh di Studio Kamera.')) return;
      ctx.simpanTemplate(templateKosong());
      tampilkanToast('Semua template gerakan dihapus.', 'info');
      ctx.renderUlang();
    }
  }

  function aturImpor() {
    const berkas = inputImpor.files?.[0];
    inputImpor.value = '';
    impor(berkas);
  }

  wadah.addEventListener('click', aturKlik);
  inputImpor.addEventListener('change', aturImpor);

  return () => {
    wadah.removeEventListener('click', aturKlik);
    inputImpor.removeEventListener('change', aturImpor);
  };
}
