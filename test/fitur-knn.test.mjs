import test from 'node:test';
import assert from 'node:assert/strict';
import {
  cerminkanFitur,
  DIMENSI_PER_TANGAN,
  fiturTangan,
  gabungFitur,
  jumlahTanganFitur,
  LANDMARK_PER_TANGAN,
  urutkanTangan,
} from '../src/js/fitur.js';
import { kenali, similaritasKosinus } from '../src/js/knn.js';
import { buatDuaTangan, buatLandmark, handedness } from './helpers.mjs';

test('fiturTangan menghasilkan 63 angka berhingga', () => {
  const f = fiturTangan(buatLandmark('lurus'));
  assert.equal(f.length, DIMENSI_PER_TANGAN);
  assert.ok(f.every(Number.isFinite));
  assert.deepEqual(f.slice(0, 3), [0, 0, 0], 'pergelangan menjadi titik asal');
  assert.throws(() => fiturTangan(buatLandmark('lurus').slice(0, 20)), RangeError);
  assert.throws(() => fiturTangan([{ x: 1 }, ...buatLandmark('lurus').slice(1)]), TypeError);
});

test('fitur tidak berubah terhadap geser, skala, dan rotasi kecil', () => {
  const dasar = fiturTangan(buatLandmark('lurus'));
  const geser = fiturTangan(buatLandmark('lurus', { offsetX: 0.12, offsetY: -0.08 }));
  const skala = fiturTangan(buatLandmark('lurus', { skala: 0.55 }));
  assert.ok(similaritasKosinus(dasar, geser) > 0.99999);
  assert.ok(similaritasKosinus(dasar, skala) > 0.99999);
  for (let i = 0; i < dasar.length; i += 1) {
    assert.ok(Math.abs(dasar[i] - geser[i]) < 1e-3, `komponen ${i}`);
    assert.ok(Math.abs(dasar[i] - skala[i]) < 2e-3, `komponen skala ${i}`);
  }
});

test('fitur menolak landmark dengan koordinat bukan angka', () => {
  const rusak = buatLandmark('lurus');
  rusak[3] = { ...rusak[3], x: Number.NaN };
  assert.throws(() => fiturTangan(rusak), TypeError);
  assert.throws(() => fiturTangan(null), RangeError);
});

test('gabungFitur, cermin, dan jumlahTangan bekerja untuk satu dan dua tangan', () => {
  const kiri = fiturTangan(buatLandmark('lurus', { offsetX: -0.2 }));
  const kanan = fiturTangan(buatLandmark('kepal', { offsetX: 0.2 }));
  const dua = gabungFitur([kiri, kanan]);
  assert.equal(dua.length, 126);
  assert.equal(jumlahTanganFitur(dua), 2);
  assert.equal(jumlahTanganFitur(kiri), 1);
  assert.equal(jumlahTanganFitur([1, 2, 3]), 0);
  const cermin = cerminkanFitur(kiri);
  assert.equal(cermin[0], -kiri[0]);
  assert.equal(cermin[1], kiri[1]);
  assert.equal(cermin[2], kiri[2]);
  assert.throws(() => gabungFitur([]), RangeError);
  assert.throws(() => gabungFitur([kiri, kanan, kiri]), RangeError);
  assert.throws(() => gabungFitur([[1, 2]]), RangeError);
});

test('urutkanTangan memakai handedness lalu posisi x', () => {
  const kiri = buatLandmark('lurus', { offsetX: -0.2 });
  const kanan = buatLandmark('kepal', { offsetX: 0.2 });
  // Sengaja dibalik: tangan kanan dilaporkan lebih dulu.
  const urut = urutkanTangan([kanan, kiri], handedness('Right', 'Left'));
  assert.deepEqual(urut[0], kiri);
  assert.deepEqual(urut[1], kanan);
  // Tanpa handedness: kiri ke kanan berdasarkan rata-rata x.
  const tanpaLabel = urutkanTangan([kanan, kiri], []);
  assert.deepEqual(tanpaLabel[0], kiri);
  assert.deepEqual(tanpaLabel[1], kanan);
  // Label tidak dikenal juga jatuh ke posisi x.
  const labelAneh = urutkanTangan([kanan, kiri], [[{ categoryName: 'X' }], [{ categoryName: 'Y' }]]);
  assert.deepEqual(labelAneh[0], kiri);
});

test('similaritasKosinus: identik = 1, ortogonal = 0, panjang beda = 0', () => {
  assert.ok(Math.abs(similaritasKosinus([1, 2, 3], [1, 2, 3]) - 1) < 1e-12);
  assert.equal(similaritasKosinus([1, 0], [0, 1]), 0);
  assert.equal(similaritasKosinus([1, 0], [1, 0, 0]), 0);
  assert.equal(similaritasKosinus([], []), 0);
  assert.equal(similaritasKosinus([0, 0], [1, 1]), 0);
  assert.ok(similaritasKosinus([1, 2, 3], [-1, -2, -3]) === -1);
});

test('kenali menemukan huruf yang tepat dari template bersih dan berisik', () => {
  const sampel = [];
  const pola = { A: 'lurus', B: 'kepal', C: 'lingkaran', D: 'dua' };
  for (const [huruf, nama] of Object.entries(pola)) {
    for (let i = 0; i < 4; i += 1) {
      sampel.push({ huruf, v: fiturTangan(buatLandmark(nama, { offsetX: 0.03 * i, skala: 0.9 + 0.05 * i, goyang: i + 1 })), tangan: 1 });
    }
  }
  for (const [huruf, nama] of Object.entries(pola)) {
    const hasil = kenali(fiturTangan(buatLandmark(nama, { offsetX: 0.01, goyang: 7 })), sampel);
    assert.equal(hasil.huruf, huruf);
    assert.equal(hasil.tangan, 1);
    assert.equal(hasil.jumlahSampel, 16);
    assert.ok(hasil.keyakinan > 0.75, `keyakinan ${huruf}: ${hasil.keyakinan}`);
    assert.ok(hasil.selisih > 0.4, `selisih ${huruf}: ${hasil.selisih}`);
    assert.ok(hasil.kemiripan > 0.95, `kemiripan ${huruf}: ${hasil.kemiripan}`);
  }
});

test('kenali tahan terhadap tangan kiri/cermin', () => {
  const sampel = [{ huruf: 'L', v: fiturTangan(buatLandmark('lurus')), tangan: 1 }];
  const cermin = buatLandmark('lurus', { offsetX: 0.05 }).map((t) => ({ ...t, x: 1 - t.x }));
  const hasil = kenali(fiturTangan(cermin), sampel);
  assert.equal(hasil.huruf, 'L');
  assert.ok(hasil.keyakinan > 0.999);
});

test('kenali mengabaikan sampel dengan dimensi berbeda dan menangani masukan kosong', () => {
  const satu = fiturTangan(buatLandmark('lurus'));
  const dua = gabungFitur([fiturTangan(buatLandmark('lurus', { offsetX: -0.2 })), fiturTangan(buatLandmark('kepal', { offsetX: 0.2 }))]);
  assert.equal(kenali(dua, [{ huruf: 'A', v: satu }]).huruf, null);
  assert.equal(kenali(satu, []).huruf, null);
  assert.equal(kenali([1, 2, 3], [{ huruf: 'A', v: [1, 2, 3] }]).huruf, null);
  assert.equal(kenali(satu, null).huruf, null);
  const duaLain = gabungFitur([fiturTangan(buatLandmark('lingkaran', { offsetX: -0.2 })), fiturTangan(buatLandmark('dua', { offsetX: 0.2 }))]);
  const sampel = [
    { huruf: 'A', v: satu },
    { huruf: 'A', v: fiturTangan(buatLandmark('lurus', { goyang: 2, skala: 0.8 })) },
    { huruf: 'B', v: duaLain },
  ];
  const hasil = kenali(dua, sampel);
  assert.equal(hasil.jumlahSampel, 1, 'hanya sampel dua tangan yang dibandingkan');
  assert.equal(hasil.tangan, 2);
  assert.notEqual(hasil.huruf, 'A');
  assert.ok(hasil.keyakinan < 0.95, `bentuk berbeda tidak boleh sangat yakin: ${hasil.keyakinan}`);
  assert.ok(hasil.keyakinan <= hasil.kemiripan + 1e-12, 'keyakinan dibatasi kemiripan absolut');
  const hasilDua = kenali(dua, [{ huruf: 'Z', v: dua }]);
  assert.equal(hasilDua.huruf, 'Z');
  assert.equal(hasilDua.tangan, 2);
});

test('kenali dua tangan membedakan susunan kiri-kanan', () => {
  const fitur = (kiri, kanan) => gabungFitur([fiturTangan(buatLandmark(kiri)), fiturTangan(buatLandmark(kanan))]);
  const sampel = [
    { huruf: 'M', v: fitur('lurus', 'kepal') },
    { huruf: 'N', v: fitur('kepal', 'lurus') },
    { huruf: 'O', v: fitur('lingkaran', 'dua') },
  ];
  assert.equal(kenali(fitur('lurus', 'kepal'), sampel).huruf, 'M');
  assert.equal(kenali(fitur('kepal', 'lurus'), sampel).huruf, 'N');
  assert.equal(kenali(fitur('lingkaran', 'dua'), sampel).huruf, 'O');
});
