/** Pengenal k-NN kosinus untuk template gerakan yang direkam pengguna. */

import { cerminkanFitur, DIMENSI_PER_TANGAN, jumlahTanganFitur } from './fitur.js';

export function similaritasKosinus(a, b) {
  if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length || a.length === 0) {
    return 0;
  }
  let dot = 0;
  let na = 0;
  let nb = 0;
  for (let i = 0; i < a.length; i += 1) {
    dot += a[i] * b[i];
    na += a[i] * a[i];
    nb += b[i] * b[i];
  }
  if (na === 0 || nb === 0) return 0;
  return dot / Math.sqrt(na * nb);
}

/**
 * Kenali fitur terhadap kumpulan sampel.
 * @param {number[]} fitur
 * @param {Array<{huruf:string, v:number[], tangan?:number}>} sampel
 * @param {{ k?: number }} opsi
 * @returns {{ huruf: string|null, keyakinan: number, selisih: number, kemiripan: number, jumlahSampel: number, tangan: number }}
 */
export function kenali(fitur, sampel, { k = 5 } = {}) {
  const tangan = jumlahTanganFitur(fitur);
  const kosong = { huruf: null, keyakinan: 0, selisih: 0, kemiripan: 0, jumlahSampel: 0, tangan };
  if (tangan < 1 || tangan > 2 || !Array.isArray(sampel)) return kosong;

  const kandidat = sampel.filter(
    (s) => s && Array.isArray(s.v) && s.v.length === fitur.length && typeof s.huruf === 'string',
  );
  if (kandidat.length === 0) return kosong;

  const cermin = cerminkanFitur(fitur);
  const skor = kandidat
    .map((s) => ({
      huruf: s.huruf,
      sim: Math.max(similaritasKosinus(fitur, s.v), similaritasKosinus(cermin, s.v)),
    }))
    .sort((a, b) => b.sim - a.sim);

  const tetangga = skor.slice(0, Math.max(1, Math.min(k, skor.length)));
  const bobot = new Map();
  let totalBobot = 0;
  for (const tetanggaItem of tetangga) {
    const w = Math.max(0, tetanggaItem.sim) + 1e-6;
    bobot.set(tetanggaItem.huruf, (bobot.get(tetanggaItem.huruf) ?? 0) + w);
    totalBobot += w;
  }
  const peringkat = [...bobot.entries()].sort((a, b) => b[1] - a[1]);
  const [huruf, skorTeratas] = peringkat[0];
  const skorKedua = peringkat[1]?.[1] ?? 0;
  // Keyakinan = porsi suara tetangga × kemiripan absolut contoh terdekat.
  // Tanpa faktor kedua, satu-satunya huruf yang direkam akan selalu "100% yakin"
  // meskipun gerakannya sama sekali berbeda.
  const kemiripan = Math.max(0, skor[0].sim);

  return {
    huruf,
    keyakinan: totalBobot > 0 ? (skorTeratas / totalBobot) * kemiripan : 0,
    selisih: totalBobot > 0 ? ((skorTeratas - skorKedua) / totalBobot) * kemiripan : 0,
    kemiripan,
    jumlahSampel: kandidat.length,
    tangan,
  };
}

export const DIMENSI_DIDUKUNG = Object.freeze([DIMENSI_PER_TANGAN, DIMENSI_PER_TANGAN * 2]);
