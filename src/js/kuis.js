/** Penyusun soal kuis BISINDO dan sesi 10 soal. */

import { DAFTAR_HURUF, PETA_ABJAD } from './data/abjad.js';
import { acak } from './utilitas.js';
import { urutkanPrioritas } from './srs.js';

export const TIPE_SOAL = Object.freeze(['gambar-ke-huruf', 'huruf-ke-gambar']);
export const JUMLAH_SOAL_BAWAAN = 10;

/** Buat satu soal: 4 pilihan huruf unik, satu di antaranya jawaban benar. */
export function buatSoal(huruf, rng = Math.random, tipe = null) {
  const kunci = String(huruf ?? '').toUpperCase();
  if (!DAFTAR_HURUF.includes(kunci)) throw new RangeError(`Huruf tidak dikenal: ${huruf}`);
  const pengecoh = acak(DAFTAR_HURUF.filter((h) => h !== kunci), rng).slice(0, 3);
  const pilihan = acak([kunci, ...pengecoh], rng);
  const tipeSoal = tipe ?? TIPE_SOAL[Math.floor(rng() * TIPE_SOAL.length)];
  return {
    tipe: TIPE_SOAL.includes(tipeSoal) ? tipeSoal : TIPE_SOAL[0],
    huruf: kunci,
    pilihan,
    kunci,
    contoh: PETA_ABJAD[kunci].contoh,
  };
}

/**
 * Susun sesi kuis. Huruf diambil dari prioritas SRS tanpa pengulangan;
 * bila jumlah soal melebihi 26, sisa soal memakai huruf acak.
 */
export function susunSesi(progres, sekarang = Date.now(), rng = Math.random, jumlah = JUMLAH_SOAL_BAWAAN) {
  const prioritas = urutkanPrioritas(progres, sekarang);
  const dipilih = prioritas.slice(0, jumlah);
  while (dipilih.length < jumlah) {
    dipilih.push(DAFTAR_HURUF[Math.floor(rng() * DAFTAR_HURUF.length)]);
  }
  return dipilih.map((huruf) => buatSoal(huruf, rng));
}

export function nilaiJawaban(soal, jawaban) {
  return String(jawaban ?? '').toUpperCase() === soal.kunci;
}

/** Ringkasan hasil sesi kuis. */
export function ringkasHasil(soal, jawabanPengguna) {
  let benar = 0;
  const rincian = soal.map((s, i) => {
    const tepat = nilaiJawaban(s, jawabanPengguna[i]);
    if (tepat) benar += 1;
    return { huruf: s.huruf, tipe: s.tipe, jawaban: jawabanPengguna[i] ?? null, tepat };
  });
  return {
    benar,
    total: soal.length,
    persen: soal.length === 0 ? 0 : Math.round((benar / soal.length) * 100),
    rincian,
  };
}
