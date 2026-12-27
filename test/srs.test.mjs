import test from 'node:test';
import assert from 'node:assert/strict';
import {
  akurasiTotal,
  ambilEntri,
  catatJawaban,
  entriKosong,
  INTERVAL_KOTAK,
  KOTAK_DIKUASAI,
  KOTAK_MAKS,
  progresKosong,
  ringkasanProgres,
  statusHuruf,
  urutkanPrioritas,
  validasiProgres,
  VERSI_PROGRES,
} from '../src/js/srs.js';

const MENIT = 60_000;
const JAM = 60 * MENIT;
const HARI = 24 * JAM;
const T0 = 1_800_000_000_000;

test('progresKosong dan ambilEntri memberi keadaan awal', () => {
  const p = progresKosong();
  assert.equal(p.versi, VERSI_PROGRES);
  assert.deepEqual(p.huruf, {});
  const entri = ambilEntri(p, 'A');
  assert.deepEqual(entri, { kotak: 0, benar: 0, salah: 0, terakhir: null, jatuhTempo: null });
  assert.notEqual(entri, ambilEntri(p, 'A'), 'setiap panggilan mengembalikan objek baru');
  assert.equal(statusHuruf(p, 'A', T0), 'baru');
  assert.deepEqual(ringkasanProgres(p, T0), {
    baru: 26,
    'jatuh-tempo': 0,
    belajar: 0,
    dikuasai: 0,
    total: 26,
    akurasi: null,
  });
});

test('jawaban benar menaikkan kotak dan menjadwalkan ulang sesuai interval', () => {
  assert.deepEqual(INTERVAL_KOTAK, [0, 10 * MENIT, JAM, 8 * JAM, HARI, 3 * HARI, 7 * HARI, 14 * HARI, 30 * HARI]);
  let p = progresKosong();
  let waktu = T0;
  for (let kotak = 1; kotak <= KOTAK_MAKS + 2; kotak += 1) {
    p = catatJawaban(p, 'a', true, waktu);
    const harap = Math.min(KOTAK_MAKS, kotak);
    const e = ambilEntri(p, 'A');
    assert.equal(e.kotak, Math.min(KOTAK_MAKS, kotak));
    assert.equal(e.benar, kotak);
    assert.equal(e.salah, 0);
    assert.equal(e.terakhir, waktu);
    assert.equal(e.jatuhTempo, waktu + INTERVAL_KOTAK[harap]);
    assert.equal(statusHuruf(p, 'A', waktu), harap >= KOTAK_DIKUASAI ? 'dikuasai' : 'belajar');
    waktu += 1000;
  }
  assert.equal(ambilEntri(p, 'A').kotak, KOTAK_MAKS);
});

test('status jatuh tempo muncul tepat saat jadwal terlewati', () => {
  let p = catatJawaban(progresKosong(), 'B', true, T0);
  assert.equal(statusHuruf(p, 'B', T0 + 10 * MENIT - 1), 'belajar');
  assert.equal(statusHuruf(p, 'B', T0 + 10 * MENIT), 'jatuh-tempo');
  p = catatJawaban(p, 'B', true, T0 + 10 * MENIT);
  assert.equal(ambilEntri(p, 'B').kotak, 2);
  assert.equal(statusHuruf(p, 'B', T0 + 10 * MENIT + JAM - 1), 'belajar');
  assert.equal(statusHuruf(p, 'B', T0 + 10 * MENIT + JAM), 'jatuh-tempo');
});

test('jawaban salah mengembalikan ke kotak 0 dan langsung jatuh tempo', () => {
  let p = progresKosong();
  for (let i = 0; i < 4; i += 1) p = catatJawaban(p, 'C', true, T0 + i);
  assert.equal(ambilEntri(p, 'C').kotak, 4);
  p = catatJawaban(p, 'C', false, T0 + 10);
  const e = ambilEntri(p, 'C');
  assert.equal(e.kotak, 0);
  assert.equal(e.benar, 4);
  assert.equal(e.salah, 1);
  assert.equal(e.terakhir, T0 + 10);
  assert.equal(e.jatuhTempo, T0 + 10);
  assert.equal(statusHuruf(p, 'C', T0 + 10), 'jatuh-tempo');
  // Belum pernah benar dan langsung salah tetap di kotak 0.
  const q = catatJawaban(progresKosong(), 'D', false, T0);
  assert.deepEqual(ambilEntri(q, 'D'), { kotak: 0, benar: 0, salah: 1, terakhir: T0, jatuhTempo: T0 });
});

test('catatJawaban tidak mengubah objek lama dan menolak huruf asing', () => {
  const awal = progresKosong();
  const baru = catatJawaban(awal, 'E', true, T0);
  assert.deepEqual(awal.huruf, {});
  assert.ok(baru.huruf.E);
  assert.throws(() => catatJawaban(awal, '?', true), RangeError);
  assert.throws(() => catatJawaban(awal, null, true), RangeError);
});

test('urutkanPrioritas: jatuh tempo tertua, lalu huruf baru, lalu yang belum jatuh tempo', () => {
  let p = progresKosong();
  // X salah di T0 → jatuh tempo T0 (paling lama tertunda).
  p = catatJawaban(p, 'X', false, T0);
  // Y benar di T0+5m → jatuh tempo T0+15m.
  p = catatJawaban(p, 'Y', true, T0 + 5 * MENIT);
  // Z benar di T0+8m → jatuh tempo T0+18m.
  p = catatJawaban(p, 'Z', true, T0 + 8 * MENIT);
  // W benar di T0 → dikuasai? tidak, baru kotak 1, jatuh tempo T0+10m.
  p = catatJawaban(p, 'W', true, T0);
  // M lulus 5 kali → dikuasai, jatuh tempo jauh.
  for (let i = 0; i < 5; i += 1) p = catatJawaban(p, 'M', true, T0 + i);

  const urutan = urutkanPrioritas(p, T0 + 20 * MENIT);
  assert.deepEqual(urutan.slice(0, 4), ['X', 'W', 'Y', 'Z'], 'jatuh tempo diurutkan dari yang paling lama');
  assert.deepEqual(urutan.slice(4, 8), ['A', 'B', 'C', 'D'], 'huruf baru menyusul secara alfabetis');
  assert.equal(urutan[urutan.length - 1], 'M', 'huruf yang baru dijadwalkan paling akhir');
  // Semua 26 huruf tetap ada, tanpa duplikat.
  assert.equal(urutan.length, 26);
  assert.equal(new Set(urutan).size, 26);

  const urutan2 = urutkanPrioritas(p, T0);
  assert.equal(urutan2[0], 'X');
  assert.equal(typeof urutan2[0], 'string');
});

test('akurasiTotal dan ringkasanProgres menghitung dengan benar', () => {
  let p = progresKosong();
  p = catatJawaban(p, 'A', true, T0);
  p = catatJawaban(p, 'A', true, T0 + 1);
  p = catatJawaban(p, 'B', false, T0 + 2);
  p = catatJawaban(p, 'C', true, T0 + 3);
  for (let i = 0; i < 4; i += 1) p = catatJawaban(p, 'C', true, T0 + 10 + i);
  assert.equal(akurasiTotal(p), 7 / 8);
  const r = ringkasanProgres(p, T0 + 100);
  assert.equal(r.dikuasai, 1, 'C di kotak 5');
  assert.equal(r.baru, 23);
  assert.equal(r['jatuh-tempo'], 1, 'B langsung jatuh tempo');
  assert.equal(r.belajar, 1, 'A menunggu 10 menit');
  assert.equal(r.total, 26);
});

test('validasiProgres membersihkan berkas impor', () => {
  const hasil = validasiProgres({
    versi: 99,
    huruf: {
      a: { kotak: 3, benar: 5, salah: 1, terakhir: T0, jatuhTempo: T0 + 1 },
      B: { kotak: 999, benar: -4, salah: '2', terakhir: 'x', jatuhTempo: Infinity },
      '?': { kotak: 2 },
      C: null,
    },
  });
  assert.equal(hasil.ok, true);
  assert.deepEqual(hasil.data.huruf.A, { kotak: 3, benar: 5, salah: 1, terakhir: T0, jatuhTempo: T0 + 1 });
  assert.deepEqual(hasil.data.huruf.B, { kotak: KOTAK_MAKS, benar: 0, salah: 2, terakhir: null, jatuhTempo: null });
  assert.equal(hasil.data.huruf['?'], undefined);
  assert.equal(hasil.data.huruf.C, undefined);
  assert.equal(validasiProgres(null).ok, false);
  assert.equal(validasiProgres({}).ok, false);
  assert.equal(validasiProgres({ huruf: {} }).ok, true);
  assert.deepEqual(entriKosong(), { kotak: 0, benar: 0, salah: 0, terakhir: null, jatuhTempo: null });
});
