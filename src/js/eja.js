/** Logika mode Eja: mengubah teks bebas menjadi deretan huruf A–Z. */

export const MAKS_HURUF_EJA = 40;

/**
 * Huruf besar A–Z saja. Huruf beraksen dinormalkan (É → E), karakter lain
 * menjadi spasi, dan spasi beruntun dirapatkan.
 */
export function normalisasiKata(teks) {
  return String(teks ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase()
    .replace(/[^A-Z]+/g, ' ')
    .trim();
}

/**
 * Pecah teks menjadi token ejaan: `{ tipe: 'huruf', huruf }` dan `{ tipe: 'spasi' }`.
 * @returns {{ token: Array<{tipe:'huruf', huruf:string}|{tipe:'spasi'}>, jumlahHuruf: number, terpotong: boolean, teks: string }}
 */
export function tokenEjaan(teks, maksHuruf = MAKS_HURUF_EJA) {
  const bersih = normalisasiKata(teks);
  const token = [];
  let jumlahHuruf = 0;
  let terpotong = false;
  let butuhSpasi = false;

  for (const karakter of bersih) {
    if (karakter === ' ') {
      if (jumlahHuruf > 0) butuhSpasi = true;
      continue;
    }
    if (jumlahHuruf >= maksHuruf) {
      terpotong = true;
      break;
    }
    if (butuhSpasi) {
      token.push({ tipe: 'spasi' });
      butuhSpasi = false;
    }
    token.push({ tipe: 'huruf', huruf: karakter });
    jumlahHuruf += 1;
  }

  return {
    token,
    jumlahHuruf,
    terpotong,
    teks: token.map((t) => (t.tipe === 'huruf' ? t.huruf : ' ')).join('').replace(/\s+/g, ' ').trim(),
  };
}
