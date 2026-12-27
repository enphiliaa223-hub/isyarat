import { JUMLAH_SOAL_BAWAAN, ringkasHasil, susunSesi } from '../kuis.js';
import { PETA_ABJAD } from '../data/abjad.js';
import { svgHuruf } from '../hand.js';
import { catatJawaban, ringkasanProgres } from '../srs.js';
import { ikon } from '../ui.js';

export function tampilkan(akar, ctx) {
  akar.innerHTML = '<div id="kuis-akar"></div>';
  const wadah = akar.querySelector('#kuis-akar');

  let soal = [];
  let indeks = 0;
  let jawaban = [];
  let terjawab = false;

  function mulaiSesi() {
    soal = susunSesi(ctx.state.progres, Date.now(), Math.random, JUMLAH_SOAL_BAWAAN);
    indeks = 0;
    jawaban = [];
    terjawab = false;
    gambarSoal();
  }

  function gambarIntro() {
    const r = ringkasanProgres(ctx.state.progres);
    const akurasi = r.akurasi === null ? '—' : `${Math.round(r.akurasi * 100)}%`;
    wadah.innerHTML = `
      <section class="bagian bagian-atas">
      <header class="kepala-bagian">
        <p class="eyebrow">Kuis · ${JUMLAH_SOAL_BAWAAN} soal</p>
        <h1>Uji ingatanmu, <em>pelan-pelan kuat.</em></h1>
        <p class="lead">Kuis ini memakai pengulangan berjarak. Huruf yang baru atau sering salah muncul lebih dulu; huruf yang sudah lancar jarang ditanya.</p>
      </header>

      <div class="kuis-intro">
        <div class="kuis-intro-kartu">
          <h2>Kondisi belajarmu sekarang</h2>
          <dl class="statistik-kotak">
            <div><dt>Jatuh tempo</dt><dd>${r['jatuh-tempo']}</dd></div>
            <div><dt>Belum dipelajari</dt><dd>${r.baru}</dd></div>
            <div><dt>Sedang dipelajari</dt><dd>${r.belajar}</dd></div>
            <div><dt>Dikuasai</dt><dd>${r.dikuasai}</dd></div>
          </dl>
          <p class="catatan-kecil">Akurasi keseluruhan: <strong>${akurasi}</strong> · ${r.total} huruf dalam siklus.</p>
          <button type="button" class="tombol tombol-utama tombol-lebar" data-aksi="mulai">${ikon('kuis')} Mulai kuis sekarang</button>
        </div>
        <div class="kuis-intro-kartu kuis-intro-cara">
          <h2>Bagaimana nilainya bekerja</h2>
          <ol class="daftar-kotak">
            <li><span>1</span><div><strong>Jawaban benar</strong><p>Huruf naik satu kotak. Jeda kemunculannya makin panjang: 10 menit, 1 jam, 8 jam, 1 hari, lalu 3, 7, 14, dan 30 hari.</p></div></li>
            <li><span>2</span><div><strong>Jawaban salah</strong><p>Huruf kembali ke kotak 0 dan langsung masuk daftar ulang. Tidak ada hukuman lain — salah adalah bagian dari belajar.</p></div></li>
            <li><span>3</span><div><strong>Dikuasai</strong><p>Huruf di kotak 5 ke atas dihitung dikuasai. Ia tetap sesekali muncul untuk menjaga ingatan.</p></div></li>
          </ol>
          <p class="catatan-kecil">Progres tersimpan di browser ini dan bisa diekspor dari halaman <a href="#/progres">Progres</a>.</p>
        </div>
      </div>
      </section>`;
  }

  function gambarSoal() {
    const s = soal[indeks];
    const nomor = indeks + 1;
    const gambarKeHuruf = s.tipe === 'gambar-ke-huruf';
    const hurufBenar = PETA_ABJAD[s.kunci];
    wadah.innerHTML = `
      <section class="bagian bagian-atas kuis-sesi">
      <div class="kuis-atas">
        <div>
          <p class="eyebrow">Kuis · soal ${nomor} dari ${soal.length}</p>
          <h1>${gambarKeHuruf ? 'Huruf apa <em>ini?</em>' : 'Pilih isyarat untuk <em>huruf ini.</em>'}</h1>
        </div>
        <button type="button" class="tombol tombol-teks" data-aksi="keluar">${ikon('kiri')} Keluar</button>
      </div>
      <div class="bar-progres" role="progressbar" aria-label="Kemajuan kuis" aria-valuemin="0" aria-valuemax="${soal.length}" aria-valuenow="${nomor - 1}"><i style="width:${((nomor - 1) / soal.length) * 100}%"></i></div>

      <div class="kuis-kartu">
        <div class="kuis-sorot ${gambarKeHuruf ? '' : 'kuis-sorot-huruf'}">
          ${
            gambarKeHuruf
              ? `<span class="kuis-gambar" aria-hidden="true">${svgHuruf(s.huruf, { kelas: 'tangan-kuis' })}</span>`
              : `<span class="huruf-raksasa" aria-hidden="true">${s.huruf}</span><span class="kuis-kata">seperti <strong>${s.contoh}</strong></span>`
          }
        </div>

        <div class="kuis-pilihan-wrap">
          <p class="kuis-petunjuk">${gambarKeHuruf ? 'Pilih huruf yang sesuai dengan ilustrasi di samping.' : 'Pilih ilustrasi yang menurutmu tepat.'} <span>Tekan tombol 1–4 untuk menjawab.</span></p>
          <div class="kuis-pilihan ${gambarKeHuruf ? 'kuis-pilihan-huruf' : 'kuis-pilihan-gambar'}" role="group" aria-label="Pilihan jawaban">
            ${s.pilihan
              .map((opsi, i) => {
                if (gambarKeHuruf) {
                  return `<button type="button" class="opsi opsi-huruf" data-opsi="${opsi}" aria-label="Pilihan ${i + 1}: huruf ${opsi}"><kbd>${i + 1}</kbd><span>${opsi}</span></button>`;
                }
                return `<button type="button" class="opsi opsi-gambar" data-opsi="${opsi}" aria-label="Pilihan ${i + 1}"><kbd>${i + 1}</kbd><span class="opsi-gambar-svg" aria-hidden="true">${svgHuruf(opsi)}</span><span class="opsi-keterangan" aria-hidden="true"></span></button>`;
              })
              .join('')}
          </div>
          <div id="kuis-umpan" class="kuis-umpan" aria-live="polite"></div>
        </div>
      </div>
      </section>`;
    terjawab = false;
  }

  function jawab(opsi) {
    if (terjawab) return;
    const s = soal[indeks];
    const tepat = opsi === s.kunci;
    terjawab = true;
    jawaban[indeks] = opsi;
    ctx.simpanProgres(catatJawaban(ctx.state.progres, s.huruf, tepat, Date.now()));

    wadah.querySelectorAll('.opsi').forEach((tombol) => {
      const nilai = tombol.dataset.opsi;
      tombol.disabled = true;
      if (nilai === s.kunci) tombol.classList.add('opsi-benar');
      else if (nilai === opsi) tombol.classList.add('opsi-salah');
      if (s.tipe === 'huruf-ke-gambar') {
        const ket = tombol.querySelector('.opsi-keterangan');
        if (ket) ket.textContent = nilai;
      }
      tombol.setAttribute('aria-pressed', nilai === opsi ? 'true' : 'false');
    });

    const umpan = wadah.querySelector('#kuis-umpan');
    const item = PETA_ABJAD[s.kunci];
    const terakhir = indeks === soal.length - 1;
    umpan.innerHTML = `
      <div class="umpan-kotak ${tepat ? 'umpan-benar' : 'umpan-salah'}">
        <span class="umpan-ikon">${ikon(tepat ? 'centang' : 'silang')}</span>
        <div class="umpan-teks">
          <strong>${tepat ? 'Tepat!' : `Belum tepat. Jawabannya ${s.kunci}.`}</strong>
          <p>${s.kunci} seperti <strong>${item.contoh}</strong> — ${item.tips}</p>
        </div>
        <button type="button" class="tombol ${tepat ? 'tombol-utama' : 'tombol-gelap'}" data-aksi="lanjut">${terakhir ? 'Lihat hasil' : 'Soal berikutnya'} ${ikon('kanan')}</button>
      </div>`;
    const tombolLanjut = umpan.querySelector('[data-aksi="lanjut"]');
    if (tombolLanjut) tombolLanjut.focus();
  }

  function lanjut() {
    if (!terjawab) return;
    if (indeks >= soal.length - 1) {
      gambarHasil();
      return;
    }
    indeks += 1;
    gambarSoal();
    wadah.querySelector('.opsi')?.focus();
  }

  function gambarHasil() {
    const hasil = ringkasHasil(soal, jawaban);
    const pesan =
      hasil.persen >= 90
        ? 'Luar biasa! Ingatanmu sudah kuat. Huruf-huruf ini akan ditanya lagi saat waktunya tiba.'
        : hasil.persen >= 70
          ? 'Kerja bagus. Beberapa huruf masih perlu diulang, dan kuis berikutnya akan membantumu.'
          : hasil.persen >= 40
            ? 'Tidak apa-apa, ini bagian dari proses. Huruf yang salah sudah masuk daftar ulang.'
            : 'Tidak masalah — semua huruf yang salah akan sering muncul lagi sampai kamu terbiasa.';
    wadah.innerHTML = `
      <section class="bagian bagian-atas">
      <header class="kepala-bagian">
        <p class="eyebrow">Kuis selesai</p>
        <h1>Hasil kuismu.</h1>
      </header>
      <div class="hasil-kuis">
        <div class="hasil-skors">
          <div class="cincin" style="--nilai:${hasil.persen * 3.6}deg" role="img" aria-label="Skor ${hasil.persen} persen">
            <span><strong>${hasil.persen}%</strong><small>${hasil.benar} dari ${hasil.total} benar</small></span>
          </div>
          <div class="hasil-pesan">
            <h2>${hasil.benar === hasil.total ? 'Sempurna!' : hasil.benar >= hasil.total * 0.7 ? 'Mantap!' : 'Terus latih!'}</h2>
            <p>${pesan}</p>
            <div class="hasil-aksi">
              <button type="button" class="tombol tombol-utama" data-aksi="ulangi">${ikon('ulang')} Kuis lagi</button>
              <a class="tombol tombol-garis" href="#/progres">${ikon('progres')} Lihat progres</a>
            </div>
          </div>
        </div>
        <div class="hasil-rincian">
          <h3>Rincian jawaban</h3>
          <ul>
            ${hasil.rincian
              .map(
                (r, i) => `<li class="${r.tepat ? 'tepat' : 'keliru'}"><span class="rincian-nomor">${String(i + 1).padStart(2, '0')}</span><span class="rincian-huruf">${r.huruf}</span><span class="rincian-teks">${r.tepat ? 'Benar' : `Dijawab ${r.jawaban ?? '—'}`}</span><span class="rincian-ikon">${ikon(r.tepat ? 'centang' : 'silang')}</span></li>`,
              )
              .join('')}
          </ul>
        </div>
      </div>
      </section>`;
  }

  wadah.addEventListener('click', (event) => {
    const opsi = event.target.closest('[data-opsi]');
    if (opsi && wadah.contains(opsi)) {
      jawab(opsi.dataset.opsi);
      return;
    }
    const aksi = event.target.closest('[data-aksi]')?.dataset.aksi;
    if (aksi === 'mulai' || aksi === 'ulangi') mulaiSesi();
    else if (aksi === 'lanjut') lanjut();
    else if (aksi === 'keluar') gambarIntro();
  });

  function saatTombol(event) {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const tag = event.target?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (soal.length === 0) return;
    if (!terjawab && ['1', '2', '3', '4'].includes(event.key)) {
      const tombol = wadah.querySelectorAll('.opsi')[Number(event.key) - 1];
      if (tombol && !tombol.disabled) {
        event.preventDefault();
        jawab(tombol.dataset.opsi);
      }
    }
  }
  window.addEventListener('keydown', saatTombol);

  gambarIntro();

  return () => window.removeEventListener('keydown', saatTombol);
}
