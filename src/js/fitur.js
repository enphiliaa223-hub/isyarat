/**
 * Ekstraksi fitur dari 21 landmark tangan MediaPipe.
 *
 * Fitur = koordinat tiap landmark relatif terhadap pergelangan tangan,
 * dibagi jarak terjauh dari pergelangan. Hasilnya 63 angka per tangan
 * (x, y, z) yang tidak bergantung ukuran tangan atau posisinya di kamera.
 */

export const LANDMARK_PER_TANGAN = 21;
export const DIMENSI_PER_TANGAN = LANDMARK_PER_TANGAN * 3;

function pastikanLandmark(landmark) {
  if (!Array.isArray(landmark) || landmark.length !== LANDMARK_PER_TANGAN) {
    throw new RangeError(`Butuh ${LANDMARK_PER_TANGAN} landmark, diterima ${landmark?.length ?? 0}`);
  }
}

function bulat4(nilai) {
  return Math.round(nilai * 10000) / 10000;
}

/** Ubah 21 landmark satu tangan menjadi vektor 63 angka. */
export function fiturTangan(landmark) {
  pastikanLandmark(landmark);
  const pergelangan = landmark[0];
  if (!pergelangan || !Number.isFinite(pergelangan.x) || !Number.isFinite(pergelangan.y)) {
    throw new TypeError('Landmark harus memiliki x dan y berupa angka');
  }
  const wx = pergelangan.x;
  const wy = pergelangan.y;
  const wz = pergelangan.z ?? 0;
  for (const titik of landmark) {
    if (!titik || !Number.isFinite(titik.x) || !Number.isFinite(titik.y)) {
      throw new TypeError('Landmark harus memiliki x dan y berupa angka');
    }
  }
  let skala = 0;
  for (const titik of landmark) {
    skala = Math.max(skala, Math.hypot(titik.x - wx, titik.y - wy));
  }
  skala = Math.max(skala, 1e-6);
  const fitur = new Array(DIMENSI_PER_TANGAN);
  for (let i = 0; i < LANDMARK_PER_TANGAN; i += 1) {
    const titik = landmark[i];
    fitur[i * 3] = bulat4((titik.x - wx) / skala);
    fitur[i * 3 + 1] = bulat4((titik.y - wy) / skala);
    fitur[i * 3 + 2] = bulat4(((titik.z ?? 0) - wz) / skala);
  }
  return fitur;
}

/**
 * Urutkan landmark berdasarkan handedness (Left lebih dulu, lalu Right) agar
 * urutan dua tangan konsisten. Bila handedness tidak tersedia, pakai posisi x
 * rata-rata (kiri ke kanan).
 */
export function urutkanTangan(daftarLandmark, daftarHandedness = []) {
  const butir = daftarLandmark.map((landmark, i) => {
    const kategori = daftarHandedness[i]?.[0];
    const label = kategori?.categoryName ?? kategori?.displayName ?? '';
    const prioritas = label === 'Left' ? 0 : label === 'Right' ? 2 : 1;
    const rataX = landmark.reduce((jumlah, titik) => jumlah + titik.x, 0) / landmark.length;
    return { landmark, prioritas, rataX, indeks: i };
  });
  butir.sort((a, b) => a.prioritas - b.prioritas || a.rataX - b.rataX || a.indeks - b.indeks);
  return butir.map((item) => item.landmark);
}

/** Gabungkan fitur beberapa tangan (1–2) menjadi satu vektor. */
export function gabungFitur(daftarFitur) {
  if (!Array.isArray(daftarFitur) || daftarFitur.length < 1 || daftarFitur.length > 2) {
    throw new RangeError('Hanya mendukung 1 atau 2 tangan');
  }
  const hasil = [];
  for (const fitur of daftarFitur) {
    if (!Array.isArray(fitur) || fitur.length !== DIMENSI_PER_TANGAN) {
      throw new RangeError('Fitur tiap tangan harus 63 angka');
    }
    hasil.push(...fitur);
  }
  return hasil;
}

/** Cerminkan fitur kiri–kanan (x dinegasikan) untuk mencocokkan tangan lawan. */
export function cerminkanFitur(fitur) {
  const hasil = new Array(fitur.length);
  for (let i = 0; i < fitur.length; i += 1) {
    hasil[i] = i % 3 === 0 ? -fitur[i] : fitur[i];
  }
  return hasil;
}

/** Jumlah tangan yang diwakili sebuah vektor fitur. */
export function jumlahTanganFitur(fitur) {
  if (!Array.isArray(fitur) || fitur.length % DIMENSI_PER_TANGAN !== 0) return 0;
  return fitur.length / DIMENSI_PER_TANGAN;
}
