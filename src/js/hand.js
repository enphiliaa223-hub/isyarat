/**
 * Ilustrasi tangan skematis untuk 26 huruf.
 *
 * Semua huruf digambar dari satu model tangan berparameter (telapak, empat
 * jari, ibu jari) lalu dinormalisasi otomatis agar muat di kotak 240×300.
 * Gambar ini alat bantu ingat, bukan pengganti belajar dengan pengajar Tuli.
 */

const JARI = Object.freeze({
  telunjuk: { dasar: [92, 131], ujung: [89, 62], lebar: 14 },
  tengah: { dasar: [110, 127], ujung: [110, 46], lebar: 15 },
  manis: { dasar: [127, 131], ujung: [131, 58], lebar: 14 },
  kelingking: { dasar: [143, 140], ujung: [152, 86], lebar: 12 },
});

const URUTAN_JARI = ['telunjuk', 'tengah', 'manis', 'kelingking'];

const PALM = { x: 80, y: 114, w: 84, h: 112, rx: 30 };
const ARM = { x: 94, y: 208, w: 52, h: 108, rx: 16 };
const KOTAK = { kiri: 16, kanan: 224, atas: 12, bawah: 288 };

/** Jari lurus ke atas. `sebar` menggeser ujung (px), `fraksi` memendekkan jari. */
function lurus(nama, sebar = 0, fraksi = 1) {
  const j = JARI[nama];
  const ux = j.ujung[0] + sebar;
  const uy = j.ujung[1];
  const tip = [
    j.dasar[0] + (ux - j.dasar[0]) * fraksi,
    j.dasar[1] + (uy - j.dasar[1]) * fraksi,
  ];
  return garis(
    nama,
    [
      j.dasar,
      [j.dasar[0] + (tip[0] - j.dasar[0]) * 0.52, j.dasar[1] + (tip[1] - j.dasar[1]) * 0.52],
      tip,
    ],
    j.lebar,
  );
}

/** Jari menggenggam: hanya terlihat buku jarinya di tepi atas telapak. */
function tekuk(nama) {
  return { jenis: 'tekuk', namaJari: nama, lebar: JARI[nama].lebar, dasar: JARI[nama].dasar };
}

/** Jari terlipat ke depan, ujungnya turun menutupi telapak. */
function depan(nama, panjang, dx = 0) {
  const [bx, by] = JARI[nama].dasar;
  return garis(
    nama,
    [
      [bx + dx, by - 4],
      [bx + dx, by + panjang * 0.55],
      [bx + dx * 0.5, by + panjang],
    ],
    JARI[nama].lebar,
  );
}

function garis(namaJari, titik, lebar) {
  return { jenis: 'garis', namaJari, lebar, titik };
}

function kustom(nama, titik, lebar = JARI[nama].lebar) {
  return garis(nama, titik, lebar);
}

function jempol(titik, lebar = 17, diBelakang = false) {
  return { titik, lebar, diBelakang };
}

function pose({ jari, jempol: j, putar = 0, cermin = false, gerak = null }) {
  return { jari, jempol: j, putar, cermin, gerak };
}

const KEPAL = () => ({
  telunjuk: tekuk('telunjuk'),
  tengah: tekuk('tengah'),
  manis: tekuk('manis'),
  kelingking: tekuk('kelingking'),
});

const LIPAT = () => jempol([[84, 182], [104, 166], [136, 162]]);

/** Definisi pose tiap huruf (acuan satu tangan). */
export const POSES = Object.freeze({
  A: pose({
    jari: KEPAL(),
    jempol: jempol([[86, 184], [80, 150], [70, 114]]),
  }),
  B: pose({
    jari: {
      telunjuk: lurus('telunjuk', 4),
      tengah: lurus('tengah', 0),
      manis: lurus('manis', -3),
      kelingking: lurus('kelingking', -6),
    },
    jempol: jempol([[84, 184], [104, 166], [137, 163]]),
  }),
  C: pose({
    jari: {
      telunjuk: kustom('telunjuk', [[92, 131], [84, 98], [94, 74], [116, 66], [132, 74]]),
      tengah: kustom('tengah', [[110, 127], [104, 88], [116, 62], [142, 64], [156, 80]]),
      manis: kustom('manis', [[127, 131], [122, 94], [134, 74], [154, 80], [162, 96]]),
      kelingking: kustom('kelingking', [[143, 140], [141, 112], [150, 100], [162, 104]]),
    },
    jempol: jempol([[86, 176], [104, 164], [128, 154], [146, 148]]),
  }),
  D: pose({
    jari: {
      telunjuk: lurus('telunjuk', 0),
      tengah: kustom('tengah', [[110, 127], [111, 141], [119, 148]]),
      manis: tekuk('manis'),
      kelingking: tekuk('kelingking'),
    },
    jempol: jempol([[86, 180], [92, 160], [110, 149], [119, 148]]),
  }),
  E: pose({
    jari: {
      telunjuk: depan('telunjuk', 18),
      tengah: depan('tengah', 25),
      manis: depan('manis', 25),
      kelingking: depan('kelingking', 17),
    },
    jempol: jempol([[84, 182], [102, 172], [136, 166]]),
  }),
  F: pose({
    jari: {
      telunjuk: kustom('telunjuk', [[92, 131], [87, 108], [76, 108]]),
      tengah: lurus('tengah', 2),
      manis: lurus('manis', 10),
      kelingking: lurus('kelingking', 18),
    },
    jempol: jempol([[86, 184], [72, 156], [70, 126], [76, 108]]),
  }),
  G: pose({
    jari: { ...KEPAL(), telunjuk: lurus('telunjuk', 0) },
    jempol: jempol([[86, 180], [68, 144], [52, 114]]),
    cermin: true,
    putar: 78,
  }),
  H: pose({
    jari: {
      ...KEPAL(),
      telunjuk: lurus('telunjuk', 4),
      tengah: lurus('tengah', -1),
    },
    jempol: LIPAT(),
    cermin: true,
    putar: 78,
  }),
  I: pose({
    jari: { ...KEPAL(), kelingking: lurus('kelingking', 0) },
    jempol: jempol([[84, 184], [102, 158], [136, 152]]),
  }),
  J: pose({
    jari: { ...KEPAL(), kelingking: lurus('kelingking', 0) },
    jempol: jempol([[84, 184], [102, 158], [136, 152]]),
    gerak: 'j',
  }),
  K: pose({
    jari: {
      ...KEPAL(),
      telunjuk: lurus('telunjuk', -20),
      tengah: lurus('tengah', 16),
    },
    jempol: jempol([[86, 180], [98, 144], [110, 108]]),
  }),
  L: pose({
    jari: { ...KEPAL(), telunjuk: lurus('telunjuk', 0) },
    jempol: jempol([[86, 178], [66, 163], [42, 152]]),
  }),
  M: pose({
    jari: {
      telunjuk: depan('telunjuk', 26),
      tengah: depan('tengah', 28),
      manis: depan('manis', 26),
      kelingking: tekuk('kelingking'),
    },
    jempol: jempol([[86, 172], [104, 160], [137, 152]], 17, true),
  }),
  N: pose({
    jari: {
      telunjuk: depan('telunjuk', 24),
      tengah: depan('tengah', 26),
      manis: tekuk('manis'),
      kelingking: tekuk('kelingking'),
    },
    jempol: jempol([[86, 174], [102, 162], [126, 154]], 17, true),
  }),
  O: pose({
    jari: {
      telunjuk: kustom('telunjuk', [[92, 131], [82, 106], [94, 86], [110, 90]]),
      tengah: kustom('tengah', [[110, 127], [106, 104], [112, 90]]),
      manis: kustom('manis', [[127, 131], [130, 106], [122, 88], [112, 90]]),
      kelingking: kustom('kelingking', [[143, 140], [146, 112], [132, 88], [114, 92]]),
    },
    jempol: jempol([[86, 180], [72, 142], [78, 106], [96, 88], [112, 90]]),
  }),
  P: pose({
    jari: {
      ...KEPAL(),
      telunjuk: lurus('telunjuk', -20),
      tengah: lurus('tengah', 16),
    },
    jempol: jempol([[86, 180], [98, 144], [110, 108]]),
    putar: 165,
  }),
  Q: pose({
    jari: { ...KEPAL(), telunjuk: lurus('telunjuk', 0) },
    jempol: jempol([[86, 180], [68, 144], [52, 114]]),
    cermin: true,
    putar: 158,
  }),
  R: pose({
    jari: {
      telunjuk: kustom('telunjuk', [[92, 131], [100, 98], [120, 56]]),
      tengah: kustom('tengah', [[110, 127], [112, 92], [96, 50]]),
      manis: tekuk('manis'),
      kelingking: tekuk('kelingking'),
    },
    jempol: jempol([[86, 182], [98, 154], [112, 132]]),
  }),
  S: pose({
    jari: KEPAL(),
    jempol: jempol([[84, 186], [102, 154], [138, 148]]),
  }),
  T: pose({
    jari: KEPAL(),
    jempol: jempol([[86, 178], [100, 146], [111, 116]]),
  }),
  U: pose({
    jari: {
      ...KEPAL(),
      telunjuk: lurus('telunjuk', 4),
      tengah: lurus('tengah', -2),
    },
    jempol: LIPAT(),
  }),
  V: pose({
    jari: {
      ...KEPAL(),
      telunjuk: lurus('telunjuk', -22),
      tengah: lurus('tengah', 22),
    },
    jempol: LIPAT(),
  }),
  W: pose({
    jari: {
      ...KEPAL(),
      telunjuk: lurus('telunjuk', -24),
      tengah: lurus('tengah', 2),
      manis: lurus('manis', 20),
    },
    jempol: jempol([[86, 182], [108, 164], [134, 146]]),
  }),
  X: pose({
    jari: {
      ...KEPAL(),
      telunjuk: kustom('telunjuk', [[92, 131], [90, 92], [99, 72], [116, 70]]),
    },
    jempol: LIPAT(),
  }),
  Y: pose({
    jari: { ...KEPAL(), kelingking: lurus('kelingking', 6) },
    jempol: jempol([[86, 178], [66, 150], [48, 124]]),
  }),
  Z: pose({
    jari: { ...KEPAL(), telunjuk: lurus('telunjuk', 0) },
    jempol: LIPAT(),
    gerak: 'z',
  }),
});

/** Garis gerakan untuk J dan Z (koordinat lokal, ikut transformasi tangan). */
const GERAK = {
  j: {
    putus: [[165, 96], [174, 118], [180, 144], [181, 168], [174, 190], [160, 206], [142, 214], [126, 208]],
    panah: [[126, 208], [138, 200]],
    panah2: [[126, 208], [137, 214]],
  },
  z: {
    putus: [[164, 62], [214, 62], [158, 124], [210, 124]],
    panah: [[210, 124], [197, 116]],
    panah2: [[210, 124], [197, 132]],
  },
};

function bulat(n) {
  return Math.round(n * 10) / 10;
}

function poin(titik) {
  return titik.map(([x, y]) => `${bulat(x)},${bulat(y)}`).join(' ');
}

function ubahTitik([x, y], { cermin, putar }) {
  let px = cermin ? 240 - x : x;
  let py = y;
  if (putar) {
    const rad = (putar * Math.PI) / 180;
    const dx = px - 120;
    const dy = py - 150;
    px = 120 + dx * Math.cos(rad) - dy * Math.sin(rad);
    py = 150 + dx * Math.sin(rad) + dy * Math.cos(rad);
  }
  return [px, py];
}

function titikGaris(jari) {
  if (jari.jenis === 'garis') return jari.titik;
  return [];
}

function semuaTitik(poseDef) {
  const daftar = [];
  const adaGarisJari = URUTAN_JARI.some((nama) => poseDef.jari[nama].jenis === 'garis');
  for (const nama of URUTAN_JARI) daftar.push(...titikGaris(poseDef.jari[nama]));
  if (adaGarisJari) daftar.push(...poseDef.jempol.titik);
  daftar.push(
    [PALM.x, PALM.y],
    [PALM.x + PALM.w, PALM.y],
    [PALM.x + PALM.w, PALM.y + PALM.h],
    [PALM.x, PALM.y + PALM.h],
    [ARM.x, ARM.y],
    [ARM.x + ARM.w, ARM.y],
    [ARM.x, ARM.y + ARM.h],
    [ARM.x + ARM.w, ARM.y + ARM.h],
  );
  const gerak = poseDef.gerak ? GERAK[poseDef.gerak] : null;
  if (gerak) {
    daftar.push(...gerak.putus, ...gerak.panah, ...gerak.panah2);
    const xs = gerak.putus.map(([x]) => x);
    const ys = gerak.putus.map(([, y]) => y);
    daftar.push([Math.min(...xs), Math.min(...ys)], [Math.max(...xs), Math.max(...ys)]);
  }
  return daftar;
}

function hitungTransformasi(poseDef) {
  const ubah = { cermin: poseDef.cermin, putar: poseDef.putar };
  const titik = semuaTitik(poseDef).map((t) => ubahTitik(t, ubah));
  const xs = titik.map(([x]) => x);
  const ys = titik.map(([, y]) => y);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);
  const lebar = Math.max(1, maxX - minX);
  const tinggi = Math.max(1, maxY - minY);
  const skala = Math.min(
    1.02,
    (KOTAK.kanan - KOTAK.kiri) / lebar,
    (KOTAK.bawah - KOTAK.atas) / tinggi,
  );
  const tx = 120 - skala * (minX + maxX) / 2;
  const ty = 150 - skala * (minY + maxY) / 2;
  const bagian = [`translate(${bulat(tx)} ${bulat(ty)})`, `scale(${Math.round(skala * 1000) / 1000})`];
  if (poseDef.putar) bagian.push(`rotate(${poseDef.putar} 120 150)`);
  if (poseDef.cermin) bagian.push('translate(240 0)', 'scale(-1 1)');
  return bagian.join(' ');
}

function garisSvg(jari) {
  return (
    `<polyline class="t-outline" points="${poin(jari.titik)}" stroke-width="${bulat(jari.lebar + 5)}"/>` +
    `<polyline class="t-kulit" points="${poin(jari.titik)}" stroke-width="${jari.lebar}"/>`
  );
}

function krep(jari) {
  const [x, y] = jari.dasar;
  const setengah = jari.lebar / 2;
  return `<path class="t-garis" d="M ${bulat(x - setengah)} ${bulat(y - 2)} Q ${x} ${bulat(y - 11)} ${bulat(x + setengah)} ${bulat(y - 2)}"/>`;
}

function gerakSvg(gerak) {
  const g = GERAK[gerak];
  if (!g) return '';
  return (
    `<g class="t-gerak-grup">` +
    `<polyline class="t-gerak t-putus" points="${poin(g.putus)}"/>` +
    `<polyline class="t-gerak" points="${poin(g.panah)}"/>` +
    `<polyline class="t-gerak" points="${poin(g.panah2)}"/>` +
    `</g>`
  );
}

/** Render satu pose menjadi string SVG. */
export function renderPose(poseDef, opsi = {}) {
  const { kelas = '', label = 'Ilustrasi isyarat tangan', dekoratif = true } = opsi;
  const transform = hitungTransformasi(poseDef);
  const jempolBelakang = poseDef.jempol.diBelakang
    ? `<polyline class="t-outline" points="${poin(poseDef.jempol.titik)}" stroke-width="${bulat(poseDef.jempol.lebar + 5)}"/>` +
      `<polyline class="t-kulit" points="${poin(poseDef.jempol.titik)}" stroke-width="${poseDef.jempol.lebar}"/>`
    : '';
  const jari = URUTAN_JARI.map((nama) => {
    const j = poseDef.jari[nama];
    return j.jenis === 'garis' ? garisSvg(j) : '';
  }).join('');
  const krepJari = URUTAN_JARI.map((nama) => {
    const j = poseDef.jari[nama];
    return j.jenis === 'tekuk' ? krep(j) : '';
  }).join('');
  const jempolDepan = !poseDef.jempol.diBelakang
    ? `<polyline class="t-outline" points="${poin(poseDef.jempol.titik)}" stroke-width="${bulat(poseDef.jempol.lebar + 5)}"/>` +
      `<polyline class="t-kulit" points="${poin(poseDef.jempol.titik)}" stroke-width="${poseDef.jempol.lebar}"/>`
    : '';
  const isi = `
    <rect class="t-lengan" x="${ARM.x}" y="${ARM.y}" width="${ARM.w}" height="${ARM.h}" rx="${ARM.rx}"/>
    <rect class="t-palm" x="${PALM.x}" y="${PALM.y}" width="${PALM.w}" height="${PALM.h}" rx="${PALM.rx}"/>
    ${jempolBelakang}
    ${jari}
    ${krepJari}
    ${jempolDepan}
    ${gerakSvg(poseDef.gerak)}`;

  const kelasPenuh = ['tangan', kelas].filter(Boolean).join(' ');
  const aria = dekoratif
    ? 'aria-hidden="true" focusable="false"'
    : `role="img" aria-label="${label.replace(/"/g, '&quot;')}"`;

  return (
    `<svg class="${kelasPenuh}" viewBox="0 0 240 300" xmlns="http://www.w3.org/2000/svg" ${aria}>` +
    `<g transform="${transform}">${isi}</g></svg>`
  );
}

/** SVG ilustrasi untuk satu huruf A–Z. */
export function svgHuruf(huruf, opsi = {}) {
  const kunci = String(huruf ?? '').toUpperCase();
  const poseDef = POSES[kunci];
  if (!poseDef) {
    throw new RangeError(`Huruf tidak dikenal: ${JSON.stringify(huruf)}`);
  }
  return renderPose(poseDef, { label: `Isyarat huruf ${kunci}`, ...opsi });
}

export const HURUF_BERPOSE = Object.freeze(Object.keys(POSES));
