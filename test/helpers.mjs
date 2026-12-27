/** Pembuat landmark tangan sintetis untuk pengujian (bukan data BISINDO asli). */

function jari(basisX, ujungX, ujungY, awalY = 0.62) {
  const titik = [];
  for (let i = 0; i < 4; i += 1) {
    const t = i / 3;
    titik.push([basisX + (ujungX - basisX) * t, awalY + (ujungY - awalY) * t, 0.01 * i]);
  }
  return titik;
}

const POLA = {
  lurus: {
    pergelangan: [0.5, 0.86, 0],
    jempol: [[0.43, 0.74, 0], [0.37, 0.66, 0], [0.32, 0.58, 0], [0.28, 0.5, 0]],
    jari: [
      jari(0.43, 0.39, 0.26),
      jari(0.5, 0.5, 0.22),
      jari(0.57, 0.6, 0.25),
      jari(0.64, 0.7, 0.32),
    ],
  },
  kepal: {
    pergelangan: [0.5, 0.86, 0],
    jempol: [[0.43, 0.74, 0], [0.47, 0.66, 0], [0.52, 0.63, 0], [0.58, 0.64, 0]],
    jari: [
      jari(0.43, 0.44, 0.67),
      jari(0.5, 0.5, 0.68),
      jari(0.57, 0.56, 0.68),
      jari(0.64, 0.63, 0.68),
    ],
  },
  lingkaran: {
    pergelangan: [0.5, 0.86, 0],
    jempol: [[0.43, 0.74, 0], [0.39, 0.64, 0], [0.37, 0.55, 0], [0.4, 0.49, 0]],
    jari: [
      jari(0.43, 0.4, 0.49),
      jari(0.5, 0.52, 0.24),
      jari(0.57, 0.62, 0.27),
      jari(0.64, 0.72, 0.34),
    ],
  },
  dua: {
    pergelangan: [0.5, 0.86, 0],
    jempol: [[0.43, 0.78, 0], [0.39, 0.7, 0], [0.35, 0.64, 0], [0.3, 0.58, 0]],
    jari: [
      jari(0.43, 0.39, 0.26),
      jari(0.5, 0.5, 0.22),
      jari(0.57, 0.56, 0.68),
      jari(0.64, 0.63, 0.68),
    ],
  },
};

/** Bangun 21 landmark dari pola tertentu, dengan offset/skala/rotasi opsional. */
export function buatLandmark(pola = 'lurus', { offsetX = 0, offsetY = 0, skala = 1, putar = 0, goyang = 0 } = {}) {
  const sumber = POLA[pola];
  if (!sumber) throw new RangeError(`Pola tidak dikenal: ${pola}`);
  const mentah = [sumber.pergelangan, ...sumber.jempol, ...sumber.jari.flat()];
  const rad = (putar * Math.PI) / 180;
  return mentah.map(([x, y, z], i) => {
    let dx = (x - 0.5) * skala;
    let dy = (y - 0.75) * skala;
    if (putar) {
      const nx = dx * Math.cos(rad) - dy * Math.sin(rad);
      const ny = dx * Math.sin(rad) + dy * Math.cos(rad);
      dx = nx;
      dy = ny;
    }
    const wobble = goyang ? Math.sin(i * 1.3 + goyang) * 0.004 : 0;
    return { x: 0.5 + offsetX + dx + wobble, y: 0.72 + offsetY + dy, z: z * skala + wobble };
  });
}

/** Dua tangan berdampingan: kiri pola pertama, kanan pola kedua (koordinat gambar). */
export function buatDuaTangan(polaKiri = 'lurus', polaKanan = 'kepal', opsi = {}) {
  return [
    ...buatLandmark(polaKiri, { offsetX: -0.2, skala: 0.7, ...opsi }),
    ...buatLandmark(polaKanan, { offsetX: 0.2, skala: 0.7, ...opsi }),
  ];
}

export function handedness(kiri = 'Left', kanan = 'Right') {
  return [[{ categoryName: kiri, score: 0.99 }], [{ categoryName: kanan, score: 0.98 }]];
}
