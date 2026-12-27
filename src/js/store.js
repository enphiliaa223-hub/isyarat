/**
 * Pembungkus penyimpanan lokal (localStorage) yang aman:
 * - JSON rusak / kunci hilang tidak membuat aplikasi crash;
 * - bila localStorage diblokir (mode privat, kuota penuh), otomatis jatuh ke memori.
 */

export const AWALAN_BAWAAN = 'isyarat.v1.';

function backendAman(backend) {
  if (!backend || typeof backend.getItem !== 'function' || typeof backend.setItem !== 'function') {
    return null;
  }
  try {
    const kunci = `${AWALAN_BAWAAN}__uji__`;
    backend.setItem(kunci, '1');
    const terbaca = backend.getItem(kunci) === '1';
    backend.removeItem(kunci);
    return terbaca ? backend : null;
  } catch {
    return null;
  }
}

/**
 * @param {{ backend?: Storage|null, awalan?: string }} opsi
 */
export function buatPenyimpanan({ backend = globalThis.localStorage ?? null, awalan = AWALAN_BAWAAN } = {}) {
  const asli = backendAman(backend);
  const memori = new Map();
  const kunciPenuh = (kunci) => `${awalan}${kunci}`;

  return {
    /** True bila data benar-benar tersimpan di localStorage perangkat. */
    get tersimpanPermanen() {
      return asli !== null;
    },

    baca(kunci, bawaan = null) {
      const k = kunciPenuh(kunci);
      let mentah;
      if (asli) {
        try {
          mentah = asli.getItem(k);
        } catch {
          mentah = memori.get(k);
        }
      } else {
        mentah = memori.get(k);
      }
      if (mentah === null || mentah === undefined) return bawaan;
      try {
        const hasil = JSON.parse(mentah);
        return hasil === null || hasil === undefined ? bawaan : hasil;
      } catch {
        return bawaan;
      }
    },

    tulis(kunci, nilai) {
      const k = kunciPenuh(kunci);
      let teks;
      try {
        teks = JSON.stringify(nilai);
      } catch {
        return false;
      }
      if (typeof teks !== 'string') return false;
      if (asli) {
        try {
          asli.setItem(k, teks);
          return true;
        } catch {
          // kuota penuh atau diblokir: simpan di memori agar sesi tetap jalan.
          memori.set(k, teks);
          return false;
        }
      }
      memori.set(k, teks);
      return false;
    },

    hapus(kunci) {
      const k = kunciPenuh(kunci);
      if (asli) {
        try {
          asli.removeItem(k);
        } catch {
          /* abaikan */
        }
      }
      memori.delete(k);
    },

    /** Hanya untuk pengujian: membaca langsung dari memori cadangan. */
    _bacaMemori(kunci) {
      const mentah = memori.get(kunciPenuh(kunci));
      return mentah === undefined ? undefined : JSON.parse(mentah);
    },
  };
}
