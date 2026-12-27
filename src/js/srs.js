/**
 * Pengulangan berjarak sederhana (Leitner/SM-2 ringan) untuk 26 huruf.
 * Kotak 0 = baru, kotak 1–8 = makin jarang muncul, kotak ≥ 5 = dikuasai.
 */

import { DAFTAR_HURUF } from './data/abjad.js';

export const VERSI_PROGRES = 1;
export const KOTAK_MAKS = 8;
export const KOTAK_DIKUASAI = 5;

const MENIT = 60 * 1000;
const JAM = 60 * MENIT;
const HARI = 24 * JAM;

/** Jeda hingga sebuah huruf muncul lagi setelah jawaban benar di kotak tertentu. */
export const INTERVAL_KOTAK = Object.freeze([
  0,
  10 * MENIT,
  1 * JAM,
  8 * JAM,
  1 * HARI,
  3 * HARI,
  7 * HARI,
  14 * HARI,
  30 * HARI,
]);

export function progresKosong() {
  return { versi: VERSI_PROGRES, huruf: {} };
}

export function entriKosong() {
  return { kotak: 0, benar: 0, salah: 0, terakhir: null, jatuhTempo: null };
}

function pastikan(progres) {
  if (!progres || typeof progres !== 'object' || typeof progres.huruf !== 'object' || progres.huruf === null) {
    return progresKosong();
  }
  return progres;
}

/** Ambil entri huruf (selalu objek baru agar aman dimodifikasi pemanggil). */
export function ambilEntri(progres, huruf) {
  const entri = pastikan(progres).huruf[huruf];
  return entri ? { ...entri } : entriKosong();
}

/**
 * Catat satu jawaban kuis.
 * Benar: naik satu kotak, jatuh tempo sesuai interval.
 * Salah: kembali ke kotak 0 dan langsung jatuh tempo lagi.
 */
export function catatJawaban(progres, huruf, benar, sekarang = Date.now()) {
  const kunci = String(huruf ?? '').toUpperCase();
  if (!DAFTAR_HURUF.includes(kunci)) throw new RangeError(`Huruf tidak dikenal: ${huruf}`);
  const dasar = pastikan(progres);
  const lama = ambilEntri(dasar, kunci);
  const kotak = benar ? Math.min(KOTAK_MAKS, lama.kotak + 1) : 0;
  const jatuhTempo = benar ? sekarang + INTERVAL_KOTAK[kotak] : sekarang;
  const baru = {
    kotak,
    benar: lama.benar + (benar ? 1 : 0),
    salah: lama.salah + (benar ? 0 : 1),
    terakhir: sekarang,
    jatuhTempo,
  };
  return { versi: VERSI_PROGRES, huruf: { ...dasar.huruf, [kunci]: baru } };
}

/** 'baru' | 'jatuh-tempo' | 'belajar' | 'dikuasai' */
export function statusHuruf(progres, huruf, sekarang = Date.now()) {
  const entri = ambilEntri(progres, huruf);
  if (entri.terakhir === null) return 'baru';
  if (entri.kotak >= KOTAK_DIKUASAI) return 'dikuasai';
  if (entri.jatuhTempo !== null && entri.jatuhTempo <= sekarang) return 'jatuh-tempo';
  return 'belajar';
}

export function jatuhTempo(progres, huruf, sekarang = Date.now()) {
  const entri = ambilEntri(progres, huruf);
  return entri.terakhir !== null && entri.jatuhTempo !== null && entri.jatuhTempo <= sekarang;
}

export function ringkasanProgres(progres, sekarang = Date.now()) {
  const hitung = { baru: 0, 'jatuh-tempo': 0, belajar: 0, dikuasai: 0 };
  for (const huruf of DAFTAR_HURUF) hitung[statusHuruf(progres, huruf, sekarang)] += 1;
  return {
    ...hitung,
    total: DAFTAR_HURUF.length,
    akurasi: akurasiTotal(progres),
  };
}

export function akurasiTotal(progres) {
  const dasar = pastikan(progres);
  let benar = 0;
  let total = 0;
  for (const entri of Object.values(dasar.huruf)) {
    benar += entri.benar ?? 0;
    total += (entri.benar ?? 0) + (entri.salah ?? 0);
  }
  return total === 0 ? null : benar / total;
}

/**
 * Urutkan huruf untuk sesi kuis: yang jatuh tempo lebih dulu (paling lama
 * tertunda), lalu huruf baru, lalu huruf yang belum jatuh tempo (segera).
 */
export function urutkanPrioritas(progres, sekarang = Date.now()) {
  const dasar = pastikan(progres);
  return [...DAFTAR_HURUF].sort((a, b) => {
    const ea = ambilEntri(dasar, a);
    const eb = ambilEntri(dasar, b);
    const kelas = (e) => {
      if (e.terakhir === null) return 1;
      if ((e.jatuhTempo ?? 0) <= sekarang) return 0;
      return 2;
    };
    const ka = kelas(ea);
    const kb = kelas(eb);
    if (ka !== kb) return ka - kb;
    if (ka === 0) return (ea.jatuhTempo ?? 0) - (eb.jatuhTempo ?? 0) || a.localeCompare(b);
    if (ka === 2) return (ea.jatuhTempo ?? 0) - (eb.jatuhTempo ?? 0) || a.localeCompare(b);
    return a.localeCompare(b);
  });
}

/** Validasi data progres dari berkas impor. */
export function validasiProgres(masukan) {
  if (!masukan || typeof masukan !== 'object' || typeof masukan.huruf !== 'object' || masukan.huruf === null) {
    return { ok: false, pesan: 'Data progres tidak dikenali.', data: progresKosong() };
  }
  const bersih = progresKosong();
  for (const [hurufMentah, entri] of Object.entries(masukan.huruf)) {
    const huruf = String(hurufMentah).toUpperCase();
    if (!DAFTAR_HURUF.includes(huruf) || !entri || typeof entri !== 'object') continue;
    const kotak = Math.min(KOTAK_MAKS, Math.max(0, Math.floor(Number(entri.kotak) || 0)));
    const benar = Math.max(0, Math.floor(Number(entri.benar) || 0));
    const salah = Math.max(0, Math.floor(Number(entri.salah) || 0));
    const terakhir = Number.isFinite(entri.terakhir) ? entri.terakhir : null;
    const jatuh = Number.isFinite(entri.jatuhTempo) ? entri.jatuhTempo : null;
    bersih.huruf[huruf] = { kotak, benar, salah, terakhir, jatuhTempo: jatuh };
  }
  return { ok: true, pesan: `${Object.keys(bersih.huruf).length} huruf dimuat.`, data: bersih };
}
