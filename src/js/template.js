/** Penyimpanan template gerakan hasil rekaman pengguna (per huruf & jumlah tangan). */

import { DIMENSI_PER_TANGAN, jumlahTanganFitur } from './fitur.js';
import { DAFTAR_HURUF } from './data/abjad.js';

export const VERSI_TEMPLATE = 1;
export const MAKS_SAMPEL_PER_HURUF = 8;

export function templateKosong() {
  return { versi: VERSI_TEMPLATE, sampel: {} };
}

function pastikanTemplate(template) {
  if (!template || typeof template !== 'object' || typeof template.sampel !== 'object' || template.sampel === null) {
    return templateKosong();
  }
  return template;
}

/** Tambah satu contoh gerakan; bila penuh, contoh terlama diganti. */
export function tambahSampel(template, huruf, fitur, waktu = new Date().toISOString()) {
  const kunci = String(huruf ?? '').toUpperCase();
  if (!DAFTAR_HURUF.includes(kunci)) throw new RangeError(`Huruf tidak dikenal: ${huruf}`);
  const tangan = jumlahTanganFitur(fitur);
  if (tangan < 1 || tangan > 2) throw new RangeError('Fitur harus mewakili 1 atau 2 tangan');
  if (!fitur.every(Number.isFinite)) throw new TypeError('Fitur harus berisi angka hingga');

  const dasar = pastikanTemplate(template);
  const berikut = {
    versi: VERSI_TEMPLATE,
    sampel: { ...dasar.sampel },
  };
  const lama = Array.isArray(berikut.sampel[kunci]) ? berikut.sampel[kunci] : [];
  const baru = [...lama, { v: [...fitur], tangan, waktu }];
  while (baru.length > MAKS_SAMPEL_PER_HURUF) baru.shift();
  berikut.sampel[kunci] = baru;
  return berikut;
}

/** Ratakan template menjadi daftar sampel untuk pengenal k-NN. */
export function daftarSampel(template, tangan = null) {
  const dasar = pastikanTemplate(template);
  const hasil = [];
  for (const [huruf, sampel] of Object.entries(dasar.sampel)) {
    if (!Array.isArray(sampel)) continue;
    for (const s of sampel) {
      if (!s || !Array.isArray(s.v)) continue;
      const t = jumlahTanganFitur(s.v);
      if (t < 1 || t > 2) continue;
      if (tangan !== null && t !== tangan) continue;
      hasil.push({ huruf, v: s.v, tangan: t });
    }
  }
  return hasil;
}

export function ringkasanTemplate(template) {
  const dasar = pastikanTemplate(template);
  const perHuruf = {};
  let total = 0;
  let hurufTerisi = 0;
  for (const huruf of DAFTAR_HURUF) {
    const daftar = Array.isArray(dasar.sampel[huruf]) ? dasar.sampel[huruf] : [];
    const satu = daftar.filter((s) => jumlahTanganFitur(s.v) === 1).length;
    const dua = daftar.filter((s) => jumlahTanganFitur(s.v) === 2).length;
    perHuruf[huruf] = { satu, dua, total: satu + dua };
    total += satu + dua;
    if (satu + dua > 0) hurufTerisi += 1;
  }
  return { perHuruf, total, hurufTerisi };
}

export function hapusHuruf(template, huruf) {
  const kunci = String(huruf ?? '').toUpperCase();
  const dasar = pastikanTemplate(template);
  const sampel = { ...dasar.sampel };
  delete sampel[kunci];
  return { versi: VERSI_TEMPLATE, sampel };
}

/** Validasi & bersihkan data template dari berkas impor. */
export function validasiTemplate(masukan) {
  if (!masukan || typeof masukan !== 'object' || typeof masukan.sampel !== 'object' || masukan.sampel === null) {
    return { ok: false, pesan: 'Data template tidak dikenali.', data: templateKosong() };
  }
  const bersih = templateKosong();
  let total = 0;
  for (const [hurufMentah, daftar] of Object.entries(masukan.sampel)) {
    const huruf = String(hurufMentah).toUpperCase();
    if (!DAFTAR_HURUF.includes(huruf) || !Array.isArray(daftar)) continue;
    const sampelBersih = [];
    for (const s of daftar) {
      if (!s || !Array.isArray(s.v)) continue;
      const v = s.v;
      if (v.length !== DIMENSI_PER_TANGAN && v.length !== DIMENSI_PER_TANGAN * 2) continue;
      if (!v.every((angka) => typeof angka === 'number' && Number.isFinite(angka))) continue;
      const tangan = jumlahTanganFitur(v);
      sampelBersih.push({
        v: v.map((angka) => Math.round(angka * 10000) / 10000),
        tangan,
        waktu: typeof s.waktu === 'string' ? s.waktu : new Date(0).toISOString(),
      });
      if (sampelBersih.length >= MAKS_SAMPEL_PER_HURUF) break;
    }
    if (sampelBersih.length > 0) {
      bersih.sampel[huruf] = sampelBersih;
      total += sampelBersih.length;
    }
  }
  if (total === 0) {
    return { ok: false, pesan: 'Tidak ada sampel template yang valid di berkas.', data: templateKosong() };
  }
  return { ok: true, pesan: `${total} sampel template dimuat.`, data: bersih };
}
