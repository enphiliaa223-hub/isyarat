/** Utilitas kecil tanpa dependensi. */

/** Fisher–Yates; mengembalikan array baru tanpa mengubah masukan. */
export function acak(array, rng = Math.random) {
  const hasil = [...array];
  for (let i = hasil.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [hasil[i], hasil[j]] = [hasil[j], hasil[i]];
  }
  return hasil;
}

/** Generator acak deterministik (mulberry32) untuk pengujian. */
export function rngBersemai(benih = 1) {
  let a = benih >>> 0;
  return function rng() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function jepit(nilai, minimum, maksimum) {
  return Math.min(maksimum, Math.max(minimum, nilai));
}

export function bulatkan(nilai, digit = 2) {
  const faktor = 10 ** digit;
  return Math.round(nilai * faktor) / faktor;
}
