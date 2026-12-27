import test from 'node:test';
import assert from 'node:assert/strict';
import {
  daftarSampel,
  hapusHuruf,
  MAKS_SAMPEL_PER_HURUF,
  ringkasanTemplate,
  tambahSampel,
  templateKosong,
  validasiTemplate,
  VERSI_TEMPLATE,
} from '../src/js/template.js';
import { fiturTangan, gabungFitur } from '../src/js/fitur.js';
import { buatDuaTangan, buatLandmark } from './helpers.mjs';

const fiturSatu = (goyang = 0) => fiturTangan(buatLandmark('lurus', { goyang }));
const fiturDua = gabungFitur([
  fiturTangan(buatLandmark('lurus', { offsetX: -0.2 })),
  fiturTangan(buatLandmark('kepal', { offsetX: 0.2 })),
]);

test('templateKosong memiliki bentuk yang benar', () => {
  const t = templateKosong();
  assert.equal(t.versi, VERSI_TEMPLATE);
  assert.deepEqual(t.sampel, {});
  assert.equal(daftarSampel(t).length, 0);
  assert.deepEqual(ringkasanTemplate(t), {
    perHuruf: Object.fromEntries('ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map((h) => [h, { satu: 0, dua: 0, total: 0 }])),
    total: 0,
    hurufTerisi: 0,
  });
});

test('tambahSampel tidak mengubah objek lama dan menolak masukan salah', () => {
  const awal = templateKosong();
  const hasil = tambahSampel(awal, 'a', fiturSatu(), '2026-01-01T00:00:00.000Z');
  assert.deepEqual(awal.sampel, {});
  assert.equal(hasil.sampel.A.length, 1);
  assert.equal(hasil.sampel.A[0].tangan, 1);
  assert.equal(hasil.sampel.A[0].waktu, '2026-01-01T00:00:00.000Z');
  assert.notEqual(hasil.sampel.A[0].v, fiturSatu());
  assert.deepEqual(hasil.sampel.A[0].v, fiturSatu());
  assert.throws(() => tambahSampel(awal, '1', fiturSatu()), RangeError);
  assert.throws(() => tambahSampel(awal, 'A', [1, 2, 3]), RangeError);
  assert.throws(() => tambahSampel(awal, 'A', [...fiturSatu().slice(0, 62), Number.NaN]), TypeError);
});

test('tambahSampel membatasi 8 contoh per huruf dan mengganti yang terlama', () => {
  let t = templateKosong();
  for (let i = 0; i < MAKS_SAMPEL_PER_HURUF + 3; i += 1) {
    const f = fiturSatu(i + 1);
    f[0] = i;
    t = tambahSampel(t, 'B', f, `2026-01-01T00:00:0${i}.000Z`);
    assert.ok(t.sampel.B.length <= MAKS_SAMPEL_PER_HURUF);
  }
  assert.equal(t.sampel.B.length, 8);
  assert.deepEqual(t.sampel.B.map((s) => s.v[0]), [3, 4, 5, 6, 7, 8, 9, 10]);
  assert.equal(t.sampel.B[0].waktu, '2026-01-01T00:00:03.000Z');
});

test('daftarSampel memisahkan mode satu dan dua tangan serta meratakan semua huruf', () => {
  let t = templateKosong();
  t = tambahSampel(t, 'A', fiturSatu(1));
  t = tambahSampel(t, 'A', fiturSatu(2));
  t = tambahSampel(t, 'B', fiturDua);
  const semua = daftarSampel(t);
  assert.equal(semua.length, 3);
  assert.deepEqual(semua.map((s) => s.huruf), ['A', 'A', 'B']);
  assert.equal(daftarSampel(t, 1).length, 2);
  assert.equal(daftarSampel(t, 2).length, 1);
  assert.equal(daftarSampel(t, 2)[0].v.length, 126);
  assert.equal(daftarSampel(t, 1)[0].v.length, 63);
  const dua = buatDuaTangan('lurus', 'kepal');
  const fDua = gabungFitur([fiturTangan(dua.slice(0, 21)), fiturTangan(dua.slice(21))]);
  t = tambahSampel(t, 'C', fDua);
  assert.equal(daftarSampel(t, 2).length, 2);
  assert.equal(daftarSampel(t, 2).find((s) => s.huruf === 'C').v.length, 126);
});

test('ringkasanTemplate menghitung per huruf dan per mode', () => {
  let t = templateKosong();
  t = tambahSampel(t, 'A', fiturSatu(1));
  t = tambahSampel(t, 'A', fiturSatu(2));
  t = tambahSampel(t, 'A', fiturDua);
  t = tambahSampel(t, 'Z', fiturSatu(3));
  const r = ringkasanTemplate(t);
  assert.equal(r.total, 4);
  assert.equal(r.hurufTerisi, 2);
  assert.deepEqual(r.perHuruf.A, { satu: 2, dua: 1, total: 3 });
  assert.deepEqual(r.perHuruf.Z, { satu: 1, dua: 0, total: 1 });
  assert.deepEqual(r.perHuruf.M, { satu: 0, dua: 0, total: 0 });
});

test('hapusHuruf menghapus satu huruf tanpa menyentuh yang lain', () => {
  let t = templateKosong();
  t = tambahSampel(t, 'A', fiturSatu(1));
  t = tambahSampel(t, 'B', fiturSatu(2));
  const hasil = hapusHuruf(t, 'a');
  assert.equal(hasil.sampel.A, undefined);
  assert.equal(hasil.sampel.B.length, 1);
  assert.equal(t.sampel.A.length, 1, 'objek asal tidak berubah');
  assert.equal(hapusHuruf(t, 'Q').sampel.Q, undefined);
});

test('validasiTemplate membersihkan data impor dan menolak yang tidak valid', () => {
  const valid = tambahSampel(tambahSampel(templateKosong(), 'A', fiturSatu(1)), 'B', fiturSatu(2));
  const json = JSON.parse(JSON.stringify(valid));
  const hasil = validasiTemplate(json);
  assert.equal(hasil.ok, true);
  assert.equal(ringkasanTemplate(hasil.data).total, 2);
  assert.match(hasil.pesan, /2 sampel/);

  const kotor = {
    versi: 99,
    sampel: {
      a: [
        { v: fiturSatu(1), waktu: '2026-01-01T00:00:00.000Z' },
        { v: [1, 2, 3] },
        { v: [...fiturSatu(2).slice(0, 62), 'x'] },
        null,
        ...Array.from({ length: 12 }, () => ({ v: fiturSatu(5) })),
      ],
      '1': [{ v: fiturSatu(1) }],
      C: 'bukan array',
      D: [{ v: fiturDua }],
    },
  };
  const bersih = validasiTemplate(kotor);
  assert.equal(bersih.ok, true);
  assert.equal(bersih.data.sampel.A.length, 8);
  assert.equal(bersih.data.sampel['1'], undefined);
  assert.equal(bersih.data.sampel.C, undefined);
  assert.equal(bersih.data.sampel.D.length, 1);
  assert.equal(bersih.data.sampel.D[0].tangan, 2);

  assert.equal(validasiTemplate(null).ok, false);
  assert.equal(validasiTemplate({}).ok, false);
  assert.equal(validasiTemplate({ sampel: {} }).ok, false);
  assert.equal(validasiTemplate({ sampel: { A: [{ v: [1, 2] }] } }).ok, false);
});
