import test from 'node:test';
import assert from 'node:assert/strict';
import { buatSoal, JUMLAH_SOAL_BAWAAN, nilaiJawaban, ringkasHasil, susunSesi, TIPE_SOAL } from '../src/js/kuis.js';
import { catatJawaban, progresKosong } from '../src/js/srs.js';
import { DAFTAR_HURUF, PETA_ABJAD } from '../src/js/data/abjad.js';
import { rngBersemai } from '../src/js/utilitas.js';
import { MAKS_HURUF_EJA, normalisasiKata, tokenEjaan } from '../src/js/eja.js';

const T0 = 1_800_000_000_000;

test('buatSoal menghasilkan 4 pilihan unik yang memuat jawaban', () => {
  const rng = rngBersemai(42);
  for (let i = 0; i < 40; i += 1) {
    const huruf = DAFTAR_HURUF[i % 26];
    const soal = buatSoal(huruf, rng);
    assert.equal(soal.huruf, huruf);
    assert.equal(soal.kunci, huruf);
    assert.equal(soal.pilihan.length, 4);
    assert.equal(new Set(soal.pilihan).size, 4);
    assert.ok(soal.pilihan.includes(huruf));
    assert.ok(TIPE_SOAL.includes(soal.tipe));
    assert.equal(soal.contoh, PETA_ABJAD[huruf].contoh);
    for (const p of soal.pilihan) assert.ok(DAFTAR_HURUF.includes(p));
  }
  assert.equal(buatSoal('a', rng, 'huruf-ke-gambar').tipe, 'huruf-ke-gambar');
  assert.equal(buatSoal('a', rng, 'gambar-ke-huruf').tipe, 'gambar-ke-huruf');
  assert.equal(buatSoal('a', rng, 'ngawur').tipe, TIPE_SOAL[0]);
  assert.throws(() => buatSoal('1', rng), RangeError);
});

test('susunSesi 10 soal tanpa pengulangan dan mengutamakan yang jatuh tempo', () => {
  let p = progresKosong();
  p = catatJawaban(p, 'Q', false, T0);
  p = catatJawaban(p, 'Z', false, T0 + 1);
  p = catatJawaban(p, 'K', false, T0 + 2);
  const sesi = susunSesi(p, T0 + 1000, rngBersemai(7), JUMLAH_SOAL_BAWAAN);
  assert.equal(sesi.length, JUMLAH_SOAL_BAWAAN);
  assert.equal(new Set(sesi.map((s) => s.huruf)).size, 10);
  assert.deepEqual(sesi.slice(0, 3).map((s) => s.huruf), ['Q', 'Z', 'K']);
  assert.deepEqual(sesi.slice(3).map((s) => s.huruf), ['A', 'B', 'C', 'D', 'E', 'F', 'G']);
  for (const s of sesi) assert.equal(s.pilihan.length, 4);
});

test('susunSesi menangani jumlah soal lebih dari 26 dan jumlah nol', () => {
  const sesi = susunSesi(progresKosong(), T0, rngBersemai(3), 30);
  assert.equal(sesi.length, 30);
  assert.equal(new Set(sesi.slice(0, 26).map((s) => s.huruf)).size, 26);
  const kosong = susunSesi(progresKosong(), T0, rngBersemai(3), 0);
  assert.deepEqual(kosong, []);
  const satu = susunSesi(progresKosong(), T0, rngBersemai(3), 1);
  assert.equal(satu.length, 1);
  assert.equal(satu[0].huruf, 'A');
});

test('nilaiJawaban dan ringkasHasil', () => {
  assert.equal(nilaiJawaban({ kunci: 'B' }, 'b'), true);
  assert.equal(nilaiJawaban({ kunci: 'B' }, 'B'), true);
  assert.equal(nilaiJawaban({ kunci: 'B' }, 'C'), false);
  assert.equal(nilaiJawaban({ kunci: 'B' }, null), false);
  const soal = [
    { huruf: 'A', tipe: 'gambar-ke-huruf', kunci: 'A' },
    { huruf: 'B', tipe: 'huruf-ke-gambar', kunci: 'B' },
    { huruf: 'C', tipe: 'gambar-ke-huruf', kunci: 'C' },
  ];
  const hasil = ringkasHasil(soal, ['A', 'D', undefined]);
  assert.equal(hasil.benar, 1);
  assert.equal(hasil.total, 3);
  assert.equal(hasil.persen, 33);
  assert.deepEqual(hasil.rincian, [
    { huruf: 'A', tipe: 'gambar-ke-huruf', jawaban: 'A', tepat: true },
    { huruf: 'B', tipe: 'huruf-ke-gambar', jawaban: 'D', tepat: false },
    { huruf: 'C', tipe: 'gambar-ke-huruf', jawaban: null, tepat: false },
  ]);
  assert.deepEqual(ringkasHasil([], []), { benar: 0, total: 0, persen: 0, rincian: [] });
});

test('normalisasiKata: huruf besar, aksen dinormalkan, tanda baca jadi spasi', () => {
  assert.equal(normalisasiKata('  Halo,   Dunia! '), 'HALO DUNIA');
  assert.equal(normalisasiKata('Café crème'), 'CAFE CREME');
  assert.equal(normalisasiKata('aku—kamu'), 'AKU KAMU');
  assert.equal(normalisasiKata(''), '');
  assert.equal(normalisasiKata(null), '');
  assert.equal(normalisasiKata('123 !?'), '');
  assert.equal(normalisasiKata('ß'), 'SS');
});

test('tokenEjaan menjaga spasi tunggal dan memberi token huruf/spasi', () => {
  const hasil = tokenEjaan('  Halo   dunia  ');
  assert.equal(hasil.teks, 'HALO DUNIA');
  assert.equal(hasil.jumlahHuruf, 9);
  assert.equal(hasil.terpotong, false);
  assert.deepEqual(hasil.token, [
    { tipe: 'huruf', huruf: 'H' },
    { tipe: 'huruf', huruf: 'A' },
    { tipe: 'huruf', huruf: 'L' },
    { tipe: 'huruf', huruf: 'O' },
    { tipe: 'spasi' },
    { tipe: 'huruf', huruf: 'D' },
    { tipe: 'huruf', huruf: 'U' },
    { tipe: 'huruf', huruf: 'N' },
    { tipe: 'huruf', huruf: 'I' },
    { tipe: 'huruf', huruf: 'A' },
  ]);
});

test('tokenEjaan memotong pada batas maksimum huruf tanpa spasi menggantung', () => {
  const teks = 'AAAAA BBBBB CCCCC DDDDD EEEEE FFFFF GGGGG HHHHH IIIII';
  const hasil = tokenEjaan(teks, 10);
  assert.equal(hasil.jumlahHuruf, 10);
  assert.equal(hasil.terpotong, true);
  assert.equal(hasil.teks, 'AAAAA BBBBB');
  assert.equal(hasil.token.filter((t) => t.tipe === 'huruf').length, 10);
  assert.equal(hasil.token[hasil.token.length - 1].tipe, 'huruf');
  const pas = tokenEjaan('AAAAA BBBBB', 10);
  assert.equal(pas.terpotong, false);
  assert.equal(pas.jumlahHuruf, 10);
  const bawaan = tokenEjaan('A'.repeat(60));
  assert.equal(bawaan.jumlahHuruf, MAKS_HURUF_EJA);
  assert.equal(bawaan.terpotong, true);
  assert.equal(MAKS_HURUF_EJA, 40);
});

test('tokenEjaan menangani masukan kosong dan hanya tanda baca', () => {
  for (const masukan of ['', '   ', '!!!', null]) {
    const hasil = tokenEjaan(masukan);
    assert.deepEqual(hasil.token, []);
    assert.equal(hasil.jumlahHuruf, 0);
    assert.equal(hasil.teks, '');
    assert.equal(hasil.terpotong, false);
  }
});
