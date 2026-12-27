import { DAFTAR_HURUF, PETA_ABJAD } from '../data/abjad.js';
import { fiturTangan, gabungFitur, jumlahTanganFitur, urutkanTangan } from '../fitur.js';
import { kenali } from '../knn.js';
import { daftarSampel, hapusHuruf, MAKS_SAMPEL_PER_HURUF, ringkasanTemplate, tambahSampel } from '../template.js';
import { ikon, persen } from '../ui.js';

const TULANG_TANGAN = [
  [0, 1], [1, 2], [2, 3], [3, 4],
  [0, 5], [5, 6], [6, 7], [7, 8],
  [5, 9], [9, 10], [10, 11], [11, 12],
  [9, 13], [13, 14], [14, 15], [15, 16],
  [13, 17], [17, 18], [18, 19], [19, 20],
  [0, 17],
];
const WARNA_TANGAN = ['#ff6b4a', '#2fb8a0'];
const JENDELA_PREDIKSI = 7;
const AMBANG_KEYAKINAN = 0.72;
const AMBANG_SELISIH = 0.1;
const AMBANG_PROPORSI = 0.75;

function pesanGalatKamera(galat) {
  const nama = galat?.name ?? '';
  if (nama === 'NotAllowedError' || nama === 'PermissionDeniedError' || nama === 'SecurityError') {
    return 'Izin kamera ditolak. Izinkan kamera untuk situs ini di pengaturan browser, lalu coba lagi.';
  }
  if (nama === 'NotFoundError' || nama === 'DevicesNotFoundError' || nama === 'OverconstrainedError') {
    return 'Kamera tidak ditemukan. Sambungkan webcam atau perangkat kamera, lalu coba lagi.';
  }
  if (nama === 'NotReadableError' || nama === 'AbortError') {
    return 'Kamera sedang dipakai aplikasi lain atau tidak bisa dibaca. Tutup aplikasi tersebut, lalu coba lagi.';
  }
  if (String(galat?.message ?? '').includes('KAMERA_TIDAK_DIDUKUNG')) {
    return 'Browser ini tidak menyediakan akses kamera. Gunakan browser terbaru dan buka lewat localhost atau HTTPS.';
  }
  return 'Kamera gagal dinyalakan. Periksa izin kamera lalu coba lagi.';
}

export function tampilkan(akar, ctx) {
  const hurufAwal = DAFTAR_HURUF.includes(String(ctx.argumen?.[0] ?? '').toUpperCase())
    ? String(ctx.argumen[0]).toUpperCase()
    : 'A';

  let hurufTarget = hurufAwal;
  let modeTangan = 1;
  let handLandmarker = null;
  let stream = null;
  let kameraAktif = false;
  let sedangMemuat = false;
  let hancur = false;
  let loopId = null;
  let videoTerakhir = -1;
  let fiturSaatIni = null;
  let prediksiStabil = null;
  let riwayat = [];
  let kata = [];
  let tandaBacaan = '';
  let tandaStatus = '';
  let tandaKontrol = '';
  let bacaanTerkini = { huruf: null, keyakinan: 0, selisih: 0, stabil: false };

  akar.innerHTML = `
  <section class="bagian bagian-atas">
    <header class="kepala-bagian">
      <p class="eyebrow">Studio Kamera · eksperimen</p>
      <h1>Latih gerakanmu di depan <em>kamera.</em></h1>
      <p class="lead">Rekam beberapa contoh gerakan untuk tiap huruf, lalu kamera mencocokkan gerakanmu dengan contoh itu. Semua proses berjalan di perangkatmu — video tidak pernah dikirim ke mana pun.</p>
    </header>

    <div class="kamera-tata">
      <div class="kamera-panggung">
        <div class="kamera-layar" id="kamera-layar">
          <video id="kamera-video" playsinline muted autoplay aria-label="Pratinjau kamera"></video>
          <canvas id="kamera-kanvas" aria-hidden="true"></canvas>
          <div class="kamera-placeholder" id="kamera-placeholder">
            <span class="placeholder-ikon">${ikon('kamera')}</span>
            <strong class="placeholder-judul" id="placeholder-judul">Kamera belum dinyalakan</strong>
            <p class="placeholder-teks" id="placeholder-teks">Tekan <em>Nyalakan kamera</em> di bawah. Browser akan meminta izin kamera, lalu memuat model pengenal tangan dari folder aplikasi.</p>
          </div>
          <div class="kamera-status" id="kamera-status" role="status" aria-live="polite">Kamera belum dinyalakan</div>
        </div>

        <div class="kamera-bacaan" id="kamera-bacaan">
          <div class="bacaan-huruf" id="bacaan-huruf" aria-hidden="true">–</div>
          <div class="bacaan-teks">
            <strong id="bacaan-judul">Menunggu gerakan</strong>
            <p id="bacaan-keterangan">Nyalakan kamera, pilih huruf, lalu rekam contoh gerakanmu.</p>
            <div class="bar-keyakinan" role="img" aria-label="Tingkat keyakinan pengenalan"><i id="bacaan-bar" style="width:0%"></i></div>
          </div>
        </div>

        <div class="kamera-kendali">
          <button type="button" class="tombol tombol-utama" id="tombol-kamera" data-aksi="kamera">${ikon('kamera')} Nyalakan kamera</button>
          <button type="button" class="tombol tombol-rekam" id="tombol-rekam" data-aksi="rekam" disabled>${ikon('rekam')} Rekam contoh</button>
          <button type="button" class="tombol tombol-garis" id="tombol-tangkap" data-aksi="tangkap" disabled>${ikon('centang')} Tangkap huruf</button>
        </div>

        <div class="kamera-kata">
          <div class="kamera-kata-kepala">
            <strong>Kata dari kamera</strong>
            <button type="button" class="tombol tombol-teks" id="tombol-kata-hapus" data-aksi="hapus-kata" disabled>Bersihkan</button>
          </div>
          <div class="kamera-kata-deret" id="kata-deret" aria-live="polite"><span class="kata-kosong">Huruf yang ditangkap saat gerakan stabil akan muncul di sini.</span></div>
        </div>
      </div>

      <aside class="kamera-panel">
        <div class="panel-blok">
          <label class="panel-label" for="pilih-huruf">Huruf yang dilatih</label>
          <select id="pilih-huruf" class="pilih-huruf">
            ${DAFTAR_HURUF.map((h) => `<option value="${h}" ${h === hurufTarget ? 'selected' : ''}>${h} — seperti ${PETA_ABJAD[h].contoh}</option>`).join('')}
          </select>
        </div>

        <div class="panel-blok">
          <span class="panel-label" id="label-mode">Mode tangan</span>
          <div class="mode-tangan" role="group" aria-labelledby="label-mode">
            <button type="button" class="mode-tombol aktif" data-mode="1" aria-pressed="true">1 tangan</button>
            <button type="button" class="mode-tombol" data-mode="2" aria-pressed="false">2 tangan</button>
          </div>
          <p class="catatan-kecil">Pilih sesuai bentuk yang kamu pelajari. Contoh satu tangan dan dua tangan disimpan terpisah.</p>
        </div>

        <div class="panel-blok panel-sampel">
          <h2 class="panel-judul">Contoh untuk <span id="sampel-huruf">${hurufTarget}</span></h2>
          <div class="titik-sampel" id="sampel-titik" aria-hidden="true"></div>
          <p class="panel-sampel-teks" id="sampel-teks"></p>
          <button type="button" class="tombol tombol-garis tombol-kecil" data-aksi="hapus-huruf" id="tombol-hapus-huruf">Hapus contoh huruf ini</button>
        </div>

        <div class="panel-blok panel-total" id="total-template"></div>

        <div class="kotak-info kotak-info-kecil">
          <span class="kotak-info-ikon">${ikon('info')}</span>
          <div>
            <h2>MediaPipe tidak mengenal BISINDO.</h2>
            <p>MediaPipe Hand Landmarker hanya menemukan 21 titik tangan. Arti tiap huruf ditentukan oleh contoh yang <em>kamu</em> rekam. Hasil bisa keliru bila pencahayaan, sudut, atau latar berubah — anggap ini alat latihan, bukan penilai resmi.</p>
          </div>
        </div>
      </aside>
    </div>

    <div class="kamera-langkah">
      <h2>Empat langkah memakai studio</h2>
      <ol class="langkah langkah-kamera">
        <li><span class="langkah-nomor">01</span><h3>Pilih huruf &amp; mode</h3><p>Tentukan huruf yang ingin dilatih dan apakah gerakannya satu atau dua tangan.</p></li>
        <li><span class="langkah-nomor">02</span><h3>Nyalakan kamera</h3><p>Izinkan browser memakai kamera. Model pengenal tangan dimuat dari berkas lokal aplikasi.</p></li>
        <li><span class="langkah-nomor">03</span><h3>Rekam 3–8 contoh</h3><p>Ubah sedikit posisi dan jarak tangan tiap contoh agar pengenalan lebih tahan variasi.</p></li>
        <li><span class="langkah-nomor">04</span><h3>Tahan gerakan, tangkap huruf</h3><p>Saat bacaan sudah stabil dan cukup yakin, tekan <em>Tangkap huruf</em> untuk menyusun kata.</p></li>
      </ol>
    </div>
  </section>`;

  const layar = akar.querySelector('#kamera-layar');
  const video = akar.querySelector('#kamera-video');
  const kanvas = akar.querySelector('#kamera-kanvas');
  const placeholder = akar.querySelector('#kamera-placeholder');
  const placeholderJudul = akar.querySelector('#placeholder-judul');
  const placeholderTeks = akar.querySelector('#placeholder-teks');
  const statusEl = akar.querySelector('#kamera-status');
  const bacaanEl = akar.querySelector('#kamera-bacaan');
  const hurufEl = akar.querySelector('#bacaan-huruf');
  const judulEl = akar.querySelector('#bacaan-judul');
  const ketEl = akar.querySelector('#bacaan-keterangan');
  const barEl = akar.querySelector('#bacaan-bar');
  const tombolKamera = akar.querySelector('#tombol-kamera');
  const tombolRekam = akar.querySelector('#tombol-rekam');
  const tombolTangkap = akar.querySelector('#tombol-tangkap');
  const tombolKataHapus = akar.querySelector('#tombol-kata-hapus');
  const pilihHuruf = akar.querySelector('#pilih-huruf');
  const kataDeret = akar.querySelector('#kata-deret');
  const sampelHurufEl = akar.querySelector('#sampel-huruf');
  const sampelTitik = akar.querySelector('#sampel-titik');
  const sampelTeks = akar.querySelector('#sampel-teks');
  const totalTemplateEl = akar.querySelector('#total-template');
  const tombolHapusHuruf = akar.querySelector('#tombol-hapus-huruf');

  function aturPlaceholder(judul, teks, jenis = '') {
    placeholderJudul.textContent = judul;
    placeholderTeks.textContent = teks;
    placeholder.dataset.jenis = jenis;
    placeholder.classList.remove('tersembunyi');
  }

  function aturStatus(teks, jenis = 'netral') {
    const tanda = `${teks}|${jenis}`;
    if (tanda === tandaStatus) return;
    tandaStatus = tanda;
    statusEl.textContent = teks;
    statusEl.dataset.jenis = jenis;
  }

  function perbaruiRingkasanSampel() {
    const ringkas = ringkasanTemplate(ctx.state.templates);
    const perHuruf = ringkas.perHuruf[hurufTarget];
    const jumlah = modeTangan === 1 ? perHuruf.satu : perHuruf.dua;
    sampelHurufEl.textContent = hurufTarget;
    sampelTitik.innerHTML = Array.from({ length: MAKS_SAMPEL_PER_HURUF }, (_, i) => `<i class="${i < jumlah ? 'terisi' : ''}"></i>`).join('');
    let teks = `${jumlah} dari ${MAKS_SAMPEL_PER_HURUF} contoh · mode ${modeTangan} tangan.`;
    if (jumlah >= MAKS_SAMPEL_PER_HURUF) teks += ' Penuh: contoh baru akan menggantikan yang terlama.';
    else if (jumlah < 3) teks += ' Disarankan minimal 3 contoh dengan posisi sedikit berbeda.';
    sampelTeks.textContent = teks;
    const kunciHuruf = ctx.state.templates.sampel[hurufTarget] ?? [];
    const adaYangDihapus = kunciHuruf.some((s) => jumlahTanganFitur(s.v) === modeTangan);
    tombolHapusHuruf.disabled = !adaYangDihapus;
    tombolHapusHuruf.textContent = `Hapus contoh ${hurufTarget} (${modeTangan} tangan)`;
    totalTemplateEl.innerHTML = `
      <h2 class="panel-judul">Total template</h2>
      <p class="panel-total-angka"><strong>${ringkas.total}</strong> contoh untuk <strong>${ringkas.hurufTerisi}</strong> dari 26 huruf.</p>
      <div class="bar-progres bar-progres-tipis" role="img" aria-label="${ringkas.hurufTerisi} dari 26 huruf punya contoh"><i style="width:${(ringkas.hurufTerisi / 26) * 100}%"></i></div>`;
  }

  function gambarKata() {
    if (kata.length === 0) {
      kataDeret.innerHTML = '<span class="kata-kosong">Huruf yang ditangkap saat gerakan stabil akan muncul di sini.</span>';
    } else {
      kataDeret.innerHTML = kata.map((h, i) => `<span class="kata-huruf" title="Huruf ke-${i + 1}">${h}</span>`).join('');
    }
    tombolKataHapus.disabled = kata.length === 0;
  }

  function aturBacaan({ huruf = null, keyakinan = 0, selisih = 0, stabil = false, judul, keterangan }) {
    bacaanTerkini = { huruf, keyakinan, selisih, stabil };
    const tanda = [huruf, Math.round(keyakinan * 100), stabil, judul, keterangan].join('|');
    if (tanda !== tandaBacaan) {
      tandaBacaan = tanda;
      hurufEl.textContent = huruf ?? '–';
      judulEl.textContent = judul;
      ketEl.textContent = keterangan;
      barEl.style.width = `${Math.round(Math.max(0, Math.min(1, keyakinan)) * 100)}%`;
      bacaanEl.dataset.stabil = stabil ? 'ya' : 'tidak';
      const stabilBaru = Boolean(stabil && huruf);
      if (stabilBaru !== Boolean(prediksiStabil)) {
        prediksiStabil = stabilBaru ? { huruf, keyakinan, selisih } : null;
        perbaruiKontrol();
      }
    }
  }

  function perbaruiKontrol() {
    const tanda = [kameraAktif, sedangMemuat, Boolean(handLandmarker), Boolean(prediksiStabil && prediksiStabil.huruf)].join('|');
    if (tanda === tandaKontrol) return;
    tandaKontrol = tanda;
    tombolKamera.disabled = sedangMemuat;
    if (kameraAktif) {
      tombolKamera.innerHTML = `${ikon('silang')} Matikan kamera`;
      tombolKamera.classList.remove('tombol-utama');
      tombolKamera.classList.add('tombol-garis');
    } else {
      tombolKamera.innerHTML = `${ikon('kamera')} ${sedangMemuat ? 'Menyiapkan…' : 'Nyalakan kamera'}`;
      tombolKamera.classList.add('tombol-utama');
      tombolKamera.classList.remove('tombol-garis');
    }
    tombolRekam.disabled = !(kameraAktif && handLandmarker);
    tombolTangkap.disabled = !(kameraAktif && handLandmarker && prediksiStabil && prediksiStabil.huruf);
  }

  async function muatModel() {
    const visi = await import('/vendor/mediapipe/vision_bundle.mjs');
    const fileset = await visi.FilesetResolver.forVisionTasks('/vendor/mediapipe/wasm');
    const opsi = {
      baseOptions: { modelAssetPath: '/vendor/mediapipe/hand_landmarker.task', delegate: 'GPU' },
      runningMode: 'VIDEO',
      numHands: 2,
      minHandDetectionConfidence: 0.5,
      minHandPresenceConfidence: 0.5,
      minTrackingConfidence: 0.5,
    };
    try {
      return await visi.HandLandmarker.createFromOptions(fileset, opsi);
    } catch (galatGpu) {
      console.warn('Delegate GPU gagal, mencoba CPU:', galatGpu);
      const opsiCpu = { ...opsi, baseOptions: { ...opsi.baseOptions, delegate: 'CPU' } };
      return await visi.HandLandmarker.createFromOptions(fileset, opsiCpu);
    }
  }

  function bersihkanKanvas() {
    const konteks = kanvas.getContext('2d');
    if (!konteks) return;
    konteks.setTransform(1, 0, 0, 1, 0, 0);
    konteks.clearRect(0, 0, kanvas.width, kanvas.height);
  }

  function gambarKerangka(daftarLandmark) {
    const lebar = layar.clientWidth;
    const tinggi = layar.clientHeight;
    if (!lebar || !tinggi) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const targetL = Math.round(lebar * dpr);
    const targetT = Math.round(tinggi * dpr);
    if (kanvas.width !== targetL || kanvas.height !== targetT) {
      kanvas.width = targetL;
      kanvas.height = targetT;
    }
    const konteks = kanvas.getContext('2d');
    if (!konteks) return;
    konteks.setTransform(dpr, 0, 0, dpr, 0, 0);
    konteks.clearRect(0, 0, lebar, tinggi);
    if (!daftarLandmark.length || !video.videoWidth || !video.videoHeight) return;

    const skala = Math.max(lebar / video.videoWidth, tinggi / video.videoHeight);
    const lebarGambar = video.videoWidth * skala;
    const tinggiGambar = video.videoHeight * skala;
    const geserX = (lebar - lebarGambar) / 2;
    const geserY = (tinggi - tinggiGambar) / 2;
    const keLayar = (titik) => [lebar - (geserX + titik.x * lebarGambar), geserY + titik.y * tinggiGambar];

    daftarLandmark.forEach((landmark, indeksTangan) => {
      if (!Array.isArray(landmark) || landmark.length < 21) return;
      const warna = WARNA_TANGAN[indeksTangan % WARNA_TANGAN.length];
      const titik = landmark.map(keLayar);
      konteks.strokeStyle = warna;
      konteks.lineWidth = 3;
      konteks.lineCap = 'round';
      konteks.beginPath();
      for (const [a, b] of TULANG_TANGAN) {
        konteks.moveTo(titik[a][0], titik[a][1]);
        konteks.lineTo(titik[b][0], titik[b][1]);
      }
      konteks.stroke();
      for (const [x, y] of titik) {
        konteks.beginPath();
        konteks.arc(x, y, 4.2, 0, Math.PI * 2);
        konteks.fillStyle = warna;
        konteks.fill();
        konteks.lineWidth = 1.5;
        konteks.strokeStyle = 'rgba(255,255,255,.9)';
        konteks.stroke();
      }
    });
  }

  function gagalBacaan(judul, keterangan, statusTeks, jenis = 'netral') {
    riwayat = [];
    aturBacaan({ judul, keterangan, stabil: false });
    aturStatus(statusTeks, jenis);
  }

  function prosesDeteksi(daftarLandmark, handedness) {
    if (!daftarLandmark || daftarLandmark.length === 0) {
      fiturSaatIni = null;
      gagalBacaan('Tangan belum terlihat', 'Tunjukkan tanganmu ke kamera dengan pencahayaan yang cukup.', 'Tidak ada tangan terdeteksi', 'netral');
      return;
    }
    if (daftarLandmark.length !== modeTangan) {
      fiturSaatIni = null;
      gagalBacaan(
        `Mode ${modeTangan} tangan`,
        `Kamera melihat ${daftarLandmark.length} tangan. Sesuaikan gerakan atau ubah mode tangan di panel samping.`,
        `${daftarLandmark.length} tangan terdeteksi · mode ${modeTangan} tangan`,
        'perhatian',
      );
      return;
    }

    const terurut = urutkanTangan(daftarLandmark, handedness);
    const fitur = gabungFitur(terurut.map((lm) => fiturTangan(lm)));
    fiturSaatIni = fitur;
    const sampel = daftarSampel(ctx.state.templates, modeTangan);

    if (sampel.length === 0) {
      riwayat = [];
      aturBacaan({
        judul: 'Belum ada contoh',
        keterangan: `Tangan terbaca (${modeTangan}). Tekan Rekam contoh untuk menyimpan gerakan ${hurufTarget} terlebih dahulu.`,
        stabil: false,
      });
      aturStatus(`Tangan terbaca · belum ada contoh ${modeTangan} tangan`, 'siap');
      return;
    }

    const hasil = kenali(fitur, sampel, { k: 5 });
    if (!hasil.huruf) {
      riwayat = [];
      aturBacaan({ judul: 'Belum bisa mengenali', keterangan: 'Coba rekam ulang contoh dengan posisi yang lebih jelas.', stabil: false });
      aturStatus('Tangan terbaca · pengenalan kosong', 'netral');
      return;
    }

    riwayat.push({ huruf: hasil.huruf, keyakinan: hasil.keyakinan, selisih: hasil.selisih });
    if (riwayat.length > JENDELA_PREDIKSI) riwayat.shift();

    const hitung = new Map();
    for (const p of riwayat) hitung.set(p.huruf, (hitung.get(p.huruf) ?? 0) + 1);
    const [kandidat, jumlahKandidat] = [...hitung.entries()].sort((a, b) => b[1] - a[1])[0];
    const milikKandidat = riwayat.filter((p) => p.huruf === kandidat);
    const rataKeyakinan = milikKandidat.reduce((j, p) => j + p.keyakinan, 0) / milikKandidat.length;
    const rataSelisih = milikKandidat.reduce((j, p) => j + p.selisih, 0) / milikKandidat.length;
    const proporsi = jumlahKandidat / riwayat.length;
    const stabil =
      riwayat.length >= 5 && proporsi >= AMBANG_PROPORSI && rataKeyakinan >= AMBANG_KEYAKINAN && rataSelisih >= AMBANG_SELISIH;

    if (stabil) {
      aturBacaan({
        huruf: kandidat,
        keyakinan: rataKeyakinan,
        selisih: rataSelisih,
        stabil: true,
        judul: `Sepertinya huruf ${kandidat}`,
        keterangan: `Bacaan stabil (${persen(rataKeyakinan)} yakin, selisih ${persen(rataSelisih)}). Tekan Tangkap huruf atau tahan untuk melanjutkan.`,
      });
      aturStatus(`Stabil · ${kandidat} · ${persen(rataKeyakinan)}`, 'stabil');
    } else {
      aturBacaan({
        huruf: kandidat,
        keyakinan: rataKeyakinan,
        selisih: rataSelisih,
        stabil: false,
        judul: riwayat.length < 5 ? 'Terus tahan gerakan…' : 'Belum cukup stabil',
        keterangan: `Kandidat ${kandidat} (${persen(rataKeyakinan)} yakin). Tahan gerakan sebentar lagi, atau rekam contoh tambahan bila sering berubah.`,
      });
      aturStatus(`Membaca · kandidat ${kandidat}`, 'memuat');
    }
  }

  function loop() {
    if (!kameraAktif || hancur) return;
    loopId = requestAnimationFrame(loop);
    if (!handLandmarker || document.hidden || video.readyState < 2) return;
    if (video.currentTime === videoTerakhir) return;
    videoTerakhir = video.currentTime;
    let hasil;
    try {
      hasil = handLandmarker.detectForVideo(video, performance.now());
    } catch (galat) {
      console.warn('detectForVideo gagal:', galat);
      return;
    }
    const daftar = hasil?.landmarks ?? [];
    gambarKerangka(daftar);
    prosesDeteksi(daftar, hasil?.handedness ?? hasil?.handednesses ?? []);
  }

  function hentikanKamera({ placeholderPesan = null } = {}) {
    kameraAktif = false;
    layar.dataset.aktif = 'tidak';
    if (loopId !== null) {
      cancelAnimationFrame(loopId);
      loopId = null;
    }
    if (stream) {
      for (const track of stream.getTracks()) track.stop();
      stream = null;
    }
    try {
      video.pause();
    } catch {
      /* abaikan */
    }
    video.srcObject = null;
    videoTerakhir = -1;
    fiturSaatIni = null;
    prediksiStabil = null;
    riwayat = [];
    bersihkanKanvas();
    tandaBacaan = '';
    aturBacaan({ judul: 'Menunggu gerakan', keterangan: 'Nyalakan kamera, pilih huruf, lalu rekam contoh gerakanmu.', stabil: false });
    aturStatus('Kamera dimatikan', 'netral');
    if (placeholderPesan) {
      aturPlaceholder(placeholderPesan.judul, placeholderPesan.teks, placeholderPesan.jenis ?? '');
    } else {
      aturPlaceholder('Kamera belum dinyalakan', 'Tekan Nyalakan kamera di bawah. Browser akan meminta izin kamera, lalu memuat model pengenal tangan dari folder aplikasi.');
    }
    tandaKontrol = '';
    perbaruiKontrol();
  }

  async function mulaiKamera() {
    if (sedangMemuat || kameraAktif) return;
    sedangMemuat = true;
    tandaKontrol = '';
    perbaruiKontrol();
    placeholder.classList.add('tersembunyi');
    aturStatus('Meminta izin kamera…', 'memuat');
    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error('KAMERA_TIDAK_DIDUKUNG');
      }
      const aliran = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: { facingMode: 'user', width: { ideal: 960 }, height: { ideal: 720 } },
      });
      if (hancur) {
        for (const track of aliran.getTracks()) track.stop();
        return;
      }
      stream = aliran;
      video.srcObject = stream;
      await video.play();
      if (hancur) {
        hentikanKamera();
        return;
      }
      kameraAktif = true;
      layar.dataset.aktif = 'ya';
      tandaKontrol = '';
      perbaruiKontrol();
      aturStatus('Kamera aktif — memuat model…', 'memuat');
      loopId = requestAnimationFrame(loop);

      if (!handLandmarker) {
        try {
          const model = await muatModel();
          if (hancur) {
            model.close?.();
            return;
          }
          handLandmarker = model;
          aturStatus('Model siap — tunjukkan tanganmu', 'siap');
        } catch (galatModel) {
          console.error('Gagal memuat model MediaPipe:', galatModel);
          aturStatus('Model gagal dimuat', 'galat');
          ctx.toast('Model pengenal tangan gagal dimuat. Pastikan folder vendor lengkap, lalu coba lagi.', 'galat');
          tandaKontrol = '';
          perbaruiKontrol();
          return;
        }
      }
      tandaKontrol = '';
      perbaruiKontrol();
    } catch (galat) {
      console.error(galat);
      if (!hancur) {
        const pesan = pesanGalatKamera(galat);
        hentikanKamera({ placeholderPesan: { judul: 'Kamera tidak bisa dinyalakan', teks: pesan, jenis: 'galat' } });
        ctx.toast(pesan, 'galat');
      }
    } finally {
      sedangMemuat = false;
      if (!hancur) {
        tandaKontrol = '';
        perbaruiKontrol();
      }
    }
  }

  function rekamContoh() {
    if (!kameraAktif || !handLandmarker) {
      ctx.toast('Nyalakan kamera dan tunggu model siap terlebih dahulu.', 'info');
      return;
    }
    if (!fiturSaatIni || jumlahTanganFitur(fiturSaatIni) !== modeTangan) {
      ctx.toast(`Tangan belum terbaca dalam mode ${modeTangan} tangan. Posisikan tangan dengan jelas.`, 'galat');
      return;
    }
    try {
      const baru = tambahSampel(ctx.state.templates, hurufTarget, fiturSaatIni, new Date().toISOString());
      ctx.simpanTemplate(baru);
    } catch (galat) {
      console.error(galat);
      ctx.toast('Contoh gagal direkam. Coba sekali lagi.', 'galat');
      return;
    }
    riwayat = [];
    prediksiStabil = null;
    tandaBacaan = '';
    tandaKontrol = '';
    perbaruiRingkasanSampel();
    perbaruiKontrol();
    aturBacaan({ judul: 'Contoh tersimpan', keterangan: `Contoh ${hurufTarget} (${modeTangan} tangan) tersimpan. Ulangi dengan posisi sedikit berbeda.`, stabil: false });
    ctx.toast(`Contoh ${hurufTarget} (${modeTangan} tangan) direkam.`, 'sukses');
  }

  function tangkapHuruf() {
    if (!(kameraAktif && handLandmarker)) {
      ctx.toast('Nyalakan kamera terlebih dahulu.', 'info');
      return;
    }
    if (!prediksiStabil?.huruf) {
      ctx.toast('Tahan gerakan sampai bacaan stabil sebelum menangkap huruf.', 'info');
      return;
    }
    const huruf = prediksiStabil.huruf;
    kata.push(huruf);
    if (kata.length > 24) kata.shift();
    gambarKata();
    riwayat = [];
    prediksiStabil = null;
    tandaBacaan = '';
    tandaKontrol = '';
    perbaruiKontrol();
    aturBacaan({ judul: 'Huruf ditangkap', keterangan: `${huruf} masuk ke kata. Tahan gerakan berikutnya untuk menangkap huruf lagi.`, stabil: false });
    ctx.toast(`Huruf ${huruf} ditambahkan.`, 'sukses');
  }

  function hapusContohHuruf() {
    const ada = (ctx.state.templates.sampel[hurufTarget] ?? []).some((s) => jumlahTanganFitur(s.v) === modeTangan);
    if (!ada) {
      ctx.toast(`Belum ada contoh ${hurufTarget} untuk mode ${modeTangan} tangan.`, 'info');
      return;
    }
    if (!window.confirm(`Hapus semua contoh ${hurufTarget} mode ${modeTangan} tangan? Contoh mode lain dan huruf lain tidak terhapus.`)) return;
    const dasar = ctx.state.templates;
    const sampel = { ...dasar.sampel };
    const sisa = (sampel[hurufTarget] ?? []).filter((s) => jumlahTanganFitur(s.v) !== modeTangan);
    if (sisa.length > 0) sampel[hurufTarget] = sisa;
    else delete sampel[hurufTarget];
    ctx.simpanTemplate({ versi: dasar.versi ?? 1, sampel });
    riwayat = [];
    prediksiStabil = null;
    tandaBacaan = '';
    tandaKontrol = '';
    perbaruiRingkasanSampel();
    perbaruiKontrol();
    ctx.toast(`Contoh ${hurufTarget} mode ${modeTangan} tangan dihapus.`, 'info');
  }

  function ubahHuruf(nilai) {
    if (!DAFTAR_HURUF.includes(nilai)) return;
    hurufTarget = nilai;
    riwayat = [];
    prediksiStabil = null;
    tandaBacaan = '';
    tandaKontrol = '';
    perbaruiRingkasanSampel();
    perbaruiKontrol();
    if (kameraAktif && handLandmarker) {
      aturBacaan({ judul: `Huruf target: ${hurufTarget}`, keterangan: `Rekam contoh untuk ${hurufTarget}, lalu tahan gerakan sampai stabil.`, stabil: false });
    }
  }

  function ubahMode(nilai) {
    const mode = Number(nilai);
    if (mode !== 1 && mode !== 2) return;
    modeTangan = mode;
    akar.querySelectorAll('.mode-tombol').forEach((tombol) => {
      const aktif = Number(tombol.dataset.mode) === modeTangan;
      tombol.classList.toggle('aktif', aktif);
      tombol.setAttribute('aria-pressed', aktif ? 'true' : 'false');
    });
    riwayat = [];
    prediksiStabil = null;
    fiturSaatIni = null;
    tandaBacaan = '';
    tandaKontrol = '';
    perbaruiRingkasanSampel();
    perbaruiKontrol();
    aturBacaan({ judul: `Mode ${modeTangan} tangan`, keterangan: modeTangan === 1 ? 'Tunjukkan satu tangan saja di kamera.' : 'Tunjukkan kedua tangan sekaligus di kamera.', stabil: false });
  }

  function saatKlik(event) {
    const modeTombol = event.target.closest('.mode-tombol');
    if (modeTombol) {
      ubahMode(modeTombol.dataset.mode);
      return;
    }
    const aksi = event.target.closest('[data-aksi]')?.dataset.aksi;
    if (!aksi) return;
    if (aksi === 'kamera') {
      if (kameraAktif) hentikanKamera();
      else mulaiKamera();
    } else if (aksi === 'rekam') rekamContoh();
    else if (aksi === 'tangkap') tangkapHuruf();
    else if (aksi === 'hapus-kata') {
      kata = [];
      gambarKata();
    } else if (aksi === 'hapus-huruf') hapusContohHuruf();
  }

  akar.addEventListener('click', saatKlik);
  pilihHuruf.addEventListener('change', () => ubahHuruf(pilihHuruf.value));

  perbaruiRingkasanSampel();
  gambarKata();
  perbaruiKontrol();

  return () => {
    hancur = true;
    akar.removeEventListener('click', saatKlik);
    hentikanKamera();
    if (handLandmarker) {
      try {
        handLandmarker.close?.();
      } catch {
        /* abaikan */
      }
      handLandmarker = null;
    }
  };
}
