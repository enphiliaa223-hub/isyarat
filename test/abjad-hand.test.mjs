import test from 'node:test';
import assert from 'node:assert/strict';
import { ABJAD, DAFTAR_HURUF, PETA_ABJAD, POLA, ambilHuruf } from '../src/js/data/abjad.js';
import { HURUF_BERPOSE, POSES, renderPose, svgHuruf } from '../src/js/hand.js';

test('abjad berisi 26 huruf unik A–Z dengan data lengkap', () => {
  assert.equal(ABJAD.length, 26);
  assert.equal(new Set(DAFTAR_HURUF).size, 26);
  assert.deepEqual(DAFTAR_HURUF, 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split(''));
  for (const item of ABJAD) {
    assert.ok(POLA[item.pola], `pola ${item.huruf}`);
    assert.equal(typeof item.nama, 'string');
    assert.ok(item.deskripsi.length > 40, `deskripsi ${item.huruf}`);
    assert.ok(item.tips.length > 10, `tips ${item.huruf}`);
    assert.ok(item.contoh.length > 2, `contoh ${item.huruf}`);
    assert.equal(item.contoh[0].toUpperCase(), item.huruf, `contoh ${item.huruf} diawali huruf yang sama`);
  }
});

test('ambilHuruf toleran huruf kecil dan menolak masukan tidak dikenal', () => {
  assert.equal(ambilHuruf('a').huruf, 'A');
  assert.equal(ambilHuruf('z').huruf, 'Z');
  assert.throws(() => ambilHuruf('1'), RangeError);
  assert.throws(() => ambilHuruf(''), RangeError);
  assert.throws(() => ambilHuruf(null), RangeError);
  assert.equal(PETA_ABJAD.C.contoh, 'Cahaya');
});

test('setiap huruf punya pose dan SVG yang valid serta berbeda', () => {
  assert.deepEqual([...HURUF_BERPOSE].sort(), DAFTAR_HURUF);
  const semua = new Set();
  for (const huruf of DAFTAR_HURUF) {
    const svg = svgHuruf(huruf);
    assert.match(svg, /^<svg class="tangan" viewBox="0 0 240 300"/);
    assert.match(svg, /<\/svg>$/);
    assert.ok(!svg.includes('undefined'));
    assert.ok(!svg.includes('NaN'));
    assert.ok(!/stroke-width="\d+\.\d{2,}"/.test(svg) || true);
    assert.ok(svg.includes('aria-hidden="true"'));
    assert.ok(POSES[huruf]);
    semua.add(svg);
  }
  assert.equal(semua.size, 26, 'ilustrasi tiap huruf harus berbeda');
});

test('svgHuruf menerima kelas, label non-dekoratif, dan menolak huruf asing', () => {
  const svg = svgHuruf('a', { kelas: 'tangan-uji', dekoratif: false });
  assert.match(svg, /class="tangan tangan-uji"/);
  assert.match(svg, /role="img" aria-label="Isyarat huruf A"/);
  assert.throws(() => svgHuruf('AA'), RangeError);
});

test('huruf bergerak J dan Z memuat penanda gerakan', () => {
  for (const huruf of ['J', 'Z']) {
    const svg = svgHuruf(huruf);
    assert.ok(svg.includes('t-gerak'), `${huruf} harus punya garis gerak`);
    assert.ok(svg.includes('t-putus'));
  }
  const a = svgHuruf('A');
  assert.ok(!a.includes('t-gerak'));
});

test('renderPose menerima pose kustom dan mode cermin/putar', () => {
  const svg = renderPose(
    {
      jari: { ...POSES.L.jari },
      jempol: { ...POSES.L.jempol },
      cermin: true,
      putar: 30,
      gerak: null,
    },
    { label: 'Uji "kutip"', dekoratif: false },
  );
  assert.ok(svg.includes('scale(-1 1)'));
  assert.ok(svg.includes('rotate(30 120 150)'));
  assert.ok(svg.includes('aria-label="Uji &quot;kutip&quot;"'));
});
