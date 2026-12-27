import test from 'node:test';
import assert from 'node:assert/strict';
import { bacaCadangan, buatCadangan, NAMA_APLIKASI, teksCadangan, VERSI_CADANGAN } from '../src/js/cadangan.js';
import { catatJawaban, progresKosong, ringkasanProgres } from '../src/js/srs.js';
import { tambahSampel, templateKosong } from '../src/js/template.js';
import { fiturTangan } from '../src/js/fitur.js';
import { buatLandmark } from './helpers.mjs';
import { AWALAN_BAWAAN, buatPenyimpanan } from '../src/js/store.js';

const T0 = 1_800_000_000_000;

function contohData() {
  let progres = progresKosong();
  progres = catatJawaban(progres, 'A', true, T0);
  progres = catatJawaban(progres, 'B', false, T0);
  let templates = templateKosong();
  templates = tambahSampel(templates, 'A', fiturTangan(buatLandmark('lurus')), '2026-01-01T00:00:00.000Z');
  return { progres, templates };
}

test('buatCadangan menghasilkan struktur yang bisa dibaca ulang', () => {
  const { progres, templates } = contohData();
  const cadangan = buatCadangan({ progres, templates, sekarang: new Date('2026-12-27T03:00:00.000Z') });
  assert.equal(cadangan.aplikasi, NAMA_APLIKASI);
  assert.equal(cadangan.versi, VERSI_CADANGAN);
  assert.equal(cadangan.dieksporPada, '2026-12-27T03:00:00.000Z');
  assert.equal(cadangan.progres, progres);
  assert.equal(cadangan.templates, templates);

  const teks = teksCadangan(cadangan);
  assert.ok(teks.includes('\n  "aplikasi": "isyarat"'));
  const hasil = bacaCadangan(teks);
  assert.equal(hasil.ok, true);
  assert.equal(hasil.adaProgres, true);
  assert.equal(hasil.adaTemplate, true);
  assert.equal(ringkasanProgres(hasil.progres, T0).belajar, 1);
  assert.equal(hasil.templates.sampel.A.length, 1);
  assert.match(hasil.pesan, /huruf dimuat/);
  assert.match(hasil.pesan, /1 sampel template/);

  const langsung = bacaCadangan(cadangan);
  assert.equal(langsung.ok, true);
  const bawaan = buatCadangan({ progres: null, templates: null, sekarang: T0 });
  assert.equal(bawaan.dieksporPada, new Date(T0).toISOString());
  assert.deepEqual(bawaan.progres, progresKosong());
  assert.deepEqual(bawaan.templates, templateKosong());
});

test('bacaCadangan menolak berkas yang salah dengan pesan jelas', () => {
  assert.equal(bacaCadangan('{bukan json').ok, false);
  assert.match(bacaCadangan('{bukan json').pesan, /JSON/);
  assert.equal(bacaCadangan(null).ok, false);
  assert.equal(bacaCadangan([]).ok, false);
  assert.equal(bacaCadangan('"teks"').ok, false);
  assert.equal(bacaCadangan({ aplikasi: 'lain', versi: 1 }).ok, false);
  const lebihBaru = bacaCadangan({ aplikasi: 'isyarat', versi: VERSI_CADANGAN + 1, progres: {}, templates: {} });
  assert.equal(lebihBaru.ok, false);
  assert.match(lebihBaru.pesan, /lebih baru/);
  const kosong = bacaCadangan({ aplikasi: 'isyarat', versi: 1, progres: { huruf: 'x' }, templates: { sampel: 5 } });
  assert.equal(kosong.ok, false);
  assert.match(kosong.pesan, /tidak berisi/);
});

test('bacaCadangan menerima cadangan yang hanya berisi salah satu bagian', () => {
  const { progres, templates } = contohData();
  const hanyaProgres = bacaCadangan({ aplikasi: 'isyarat', versi: 1, progres, templates: null });
  assert.equal(hanyaProgres.ok, true);
  assert.equal(hanyaProgres.adaProgres, true);
  assert.equal(hanyaProgres.adaTemplate, false);
  assert.equal(hanyaProgres.templates, null);
  assert.ok(hanyaProgres.progres.huruf.A);

  const hanyaTemplate = bacaCadangan({ aplikasi: 'isyarat', versi: 1, progres: null, templates });
  assert.equal(hanyaTemplate.ok, true);
  assert.equal(hanyaTemplate.adaProgres, false);
  assert.equal(hanyaTemplate.progres, null);
  assert.equal(hanyaTemplate.adaTemplate, true);

  // Progres berisi tetapi tidak valid, template valid → progres dianggap tidak ada.
  const campur = bacaCadangan({ aplikasi: 'isyarat', progres: { huruf: 5 }, templates });
  assert.equal(campur.ok, true);
  assert.equal(campur.adaProgres, false);
  assert.equal(campur.progres, null);
  assert.equal(campur.adaTemplate, true);
});

function backendPalsu({ gagalSet = false, gagalGet = false } = {}) {
  const peta = new Map();
  return {
    peta,
    getItem(k) {
      if (gagalGet) throw new Error('diblokir');
      return peta.has(k) ? peta.get(k) : null;
    },
    setItem(k, v) {
      if (gagalSet) throw new Error('kuota');
      peta.set(k, String(v));
    },
    removeItem(k) {
      peta.delete(k);
    },
  };
}

test('penyimpanan memakai awalan, membaca/menulis JSON, dan menangani JSON rusak', () => {
  const backend = backendPalsu();
  const store = buatPenyimpanan({ backend });
  assert.equal(store.tersimpanPermanen, true);
  assert.equal(store.baca('hilang', 'bawaan'), 'bawaan');
  assert.equal(store.tulis('progres', { a: 1, b: [2, 3] }), true);
  assert.equal(backend.peta.get(`${AWALAN_BAWAAN}progres`), '{"a":1,"b":[2,3]}');
  assert.deepEqual(store.baca('progres'), { a: 1, b: [2, 3] });
  backend.peta.set(`${AWALAN_BAWAAN}rusak`, '{tidak valid');
  assert.equal(store.baca('rusak', 'aman'), 'aman');
  backend.peta.set(`${AWALAN_BAWAAN}null`, 'null');
  assert.equal(store.baca('null', 'aman'), 'aman');
  store.hapus('progres');
  assert.equal(store.baca('progres'), null);
  assert.equal(backend.peta.has(`${AWALAN_BAWAAN}progres`), false);
  assert.equal(store.tulis('aneh', undefined), false);
});

test('penyimpanan jatuh ke memori saat localStorage diblokir atau penuh', () => {
  const diblokir = buatPenyimpanan({ backend: null });
  assert.equal(diblokir.tersimpanPermanen, false);
  assert.equal(diblokir.tulis('x', { nilai: 1 }), false);
  assert.deepEqual(diblokir.baca('x'), { nilai: 1 });
  assert.deepEqual(diblokir._bacaMemori('x'), { nilai: 1 });
  diblokir.hapus('x');
  assert.equal(diblokir.baca('x', 'kosong'), 'kosong');

  const penuh = buatPenyimpanan({ backend: backendPalsu({ gagalSet: true }) });
  assert.equal(penuh.tersimpanPermanen, false);
  assert.equal(penuh.tulis('y', [1, 2, 3]), false);
  assert.deepEqual(penuh.baca('y'), [1, 2, 3], 'nilai tetap terbaca dari memori cadangan');
  assert.equal(penuh.tulis('y', [4]), false);
  assert.deepEqual(penuh.baca('y'), [4]);
  penuh.hapus('y');
  assert.equal(penuh.baca('y', 'hilang'), 'hilang');

  const gagalBaca = buatPenyimpanan({ backend: backendPalsu({ gagalGet: true }) });
  assert.equal(gagalBaca.tersimpanPermanen, false);
  assert.equal(gagalBaca.baca('z', 'bawaan'), 'bawaan');
});

test('backend tanpa getItem/setItem ditolak sebagai penyimpanan tidak permanen', () => {
  const store = buatPenyimpanan({ backend: {} });
  assert.equal(store.tersimpanPermanen, false);
  assert.equal(store.tulis('a', 1), false);
  assert.equal(store.baca('a'), 1);
});
