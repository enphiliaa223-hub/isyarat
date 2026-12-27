/**
 * Data abjad BISINDO untuk Isyarat.
 *
 * Acuan bentuk: ejaan jari satu tangan (ragam yang banyak dipakai di berbagai
 * daerah). BISINDO sangat beragam antardaerah dan komunitas; di Jakarta dan
 * beberapa kota lain banyak huruf dibentuk dengan dua tangan. Karena itu
 * deskripsi di sini adalah panduan ingat, bukan satu-satunya bentuk yang sah.
 * Di Studio Kamera, pengguna bisa merekam sendiri acuan satu atau dua tangan.
 */

export const POLA = Object.freeze({
  kepalan: { label: 'Kepalan', keterangan: 'Jari-jari menggenggam, bentuk ditentukan ibu jari dan jari yang berdiri.' },
  terbuka: { label: 'Terbuka', keterangan: 'Jari-jari lurus ke atas, rapat atau renggang.' },
  lengkung: { label: 'Lengkung', keterangan: 'Jari dan ibu jari melengkung atau bertemu membentuk lingkaran.' },
  menunjuk: { label: 'Menunjuk', keterangan: 'Satu atau dua jari mengarah ke samping, bawah, atau menggambar di udara.' },
});

export const ABJAD = Object.freeze([
  {
    huruf: 'A',
    nama: 'a',
    pola: 'kepalan',
    contoh: 'Api',
    deskripsi: 'Kepalkan tangan, lalu tegakkan ibu jari di sisi telunjuk. Ibu jari menempel rapat di samping, bukan menunjuk ke depan.',
    tips: 'Ibu jari berdiri seperti jempol "mantap" di samping kepalan.',
  },
  {
    huruf: 'B',
    nama: 'be',
    pola: 'terbuka',
    contoh: 'Bola',
    deskripsi: 'Telapak terbuka menghadap ke depan, empat jari rapat lurus ke atas. Lipat ibu jari melintang ke depan telapak.',
    tips: 'Empat jari rapat seperti pagar, ibu jari jadi palang di depan.',
  },
  {
    huruf: 'C',
    nama: 'ce',
    pola: 'lengkung',
    contoh: 'Cahaya',
    deskripsi: 'Bentuk tangan melengkung menyerupai huruf C. Jari-jari melengkung di atas dan ibu jari di bawah, dengan celah menghadap ke samping.',
    tips: 'Bayangkan sedang menggenggam bola besar dari samping.',
  },
  {
    huruf: 'D',
    nama: 'de',
    pola: 'lengkung',
    contoh: 'Danau',
    deskripsi: 'Angkat jari telunjuk lurus ke atas. Jari tengah melengkung ke bawah menyentuh ibu jari sehingga keduanya membentuk lingkaran kecil.',
    tips: 'Telunjuk jadi tiang, ibu jari dan jari tengah membentuk "O" kecil.',
  },
  {
    huruf: 'E',
    nama: 'e',
    pola: 'kepalan',
    contoh: 'Embun',
    deskripsi: 'Tekuk keempat jari ke depan sehingga ujungnya berkumpul di atas ibu jari. Ibu jari melintang di bawah kumpulan ujung jari.',
    tips: 'Mirip kepalan, tetapi ujung jari menggantung menyentuh ibu jari.',
  },
  {
    huruf: 'F',
    nama: 'ef',
    pola: 'lengkung',
    contoh: 'Fajar',
    deskripsi: 'Sentuhkan ujung ibu jari dan ujung telunjuk membentuk lingkaran. Tiga jari lainnya lurus dan sedikit terbuka ke atas.',
    tips: 'Isyarat "oke" dengan tiga jari berdiri.',
  },
  {
    huruf: 'G',
    nama: 'ge',
    pola: 'menunjuk',
    contoh: 'Gunung',
    deskripsi: 'Arahkan tangan ke samping: telunjuk lurus dan ibu jari sejajar di bawahnya, keduanya menunjuk ke samping. Jari lain menggenggam.',
    tips: 'Dua jari sejajar seperti sedang menunjuk ke arah yang sama.',
  },
  {
    huruf: 'H',
    nama: 'ha',
    pola: 'menunjuk',
    contoh: 'Hujan',
    deskripsi: 'Telunjuk dan jari tengah lurus rapat berdampingan, mengarah ke samping. Ibu jari dan jari lainnya menggenggam.',
    tips: 'Dua jari berdampingan seperti satu garis mendatar.',
  },
  {
    huruf: 'I',
    nama: 'i',
    pola: 'kepalan',
    contoh: 'Ikan',
    deskripsi: 'Kepalkan tangan dengan kelingking berdiri lurus ke atas. Ibu jari melintang di depan jari-jari yang menggenggam.',
    tips: 'Kelingking menyapa, jari lain menggenggam.',
  },
  {
    huruf: 'J',
    nama: 'je',
    pola: 'kepalan',
    contoh: 'Jembatan',
    deskripsi: 'Mulai dari bentuk I (kelingking berdiri), lalu gerakkan ujung kelingking membentuk huruf J di udara: ke bawah lalu melengkung ke atas.',
    tips: 'I yang menari membentuk J.',
  },
  {
    huruf: 'K',
    nama: 'ka',
    pola: 'terbuka',
    contoh: 'Kopi',
    deskripsi: 'Telunjuk dan jari tengah lurus ke atas dengan celah berbentuk V. Ibu jari tegak di antara keduanya. Jari manis dan kelingking menggenggam.',
    tips: 'V yang diselipkan ibu jari di tengahnya.',
  },
  {
    huruf: 'L',
    nama: 'el',
    pola: 'terbuka',
    contoh: 'Langit',
    deskripsi: 'Telunjuk lurus ke atas dan ibu jari lurus ke samping, membentuk huruf L. Jari lain menggenggam.',
    tips: 'Bentuk L langsung terbaca dari dua jari.',
  },
  {
    huruf: 'M',
    nama: 'em',
    pola: 'kepalan',
    contoh: 'Matahari',
    deskripsi: 'Kepalkan tangan, lalu selipkan ibu jari ke bawah tiga jari pertama: telunjuk, tengah, dan manis. Kelingking menggenggam di sisi luar.',
    tips: 'Ibu jari bersembunyi di bawah tiga jari.',
  },
  {
    huruf: 'N',
    nama: 'en',
    pola: 'kepalan',
    contoh: 'Nasi',
    deskripsi: 'Kepalkan tangan, lalu selipkan ibu jari ke bawah dua jari pertama: telunjuk dan tengah. Jari manis dan kelingking menggenggam.',
    tips: 'Seperti M, tetapi ibu jari hanya di bawah dua jari.',
  },
  {
    huruf: 'O',
    nama: 'o',
    pola: 'lengkung',
    contoh: 'Ombak',
    deskripsi: 'Sentuhkan ujung semua jari ke ujung ibu jari sehingga membentuk lingkaran atau huruf O.',
    tips: 'Seperti isyarat "oke" versi semua jari.',
  },
  {
    huruf: 'P',
    nama: 'pe',
    pola: 'menunjuk',
    contoh: 'Pelangi',
    deskripsi: 'Bentuk tangan seperti huruf K, lalu arahkan jari ke bawah atau ke depan-bawah. Ibu jari menempel pada jari tengah.',
    tips: 'K yang menunduk ke bawah.',
  },
  {
    huruf: 'Q',
    nama: 'ki',
    pola: 'menunjuk',
    contoh: 'Quran',
    deskripsi: 'Telunjuk dan ibu jari lurus sejajar mengarah ke bawah, seperti huruf G yang diputar menghadap lantai. Jari lain menggenggam.',
    tips: 'G yang menunjuk ke bawah.',
  },
  {
    huruf: 'R',
    nama: 'er',
    pola: 'terbuka',
    contoh: 'Rumah',
    deskripsi: 'Telunjuk dan jari tengah lurus ke atas, lalu silangkan keduanya. Jari lain menggenggam dan ibu jari menahan jari tengah.',
    tips: 'Dua jari menyilang seperti tanda "semoga beruntung".',
  },
  {
    huruf: 'S',
    nama: 'es',
    pola: 'kepalan',
    contoh: 'Sungai',
    deskripsi: 'Kepalkan tangan dengan ibu jari melintang di depan keempat jari. Ibu jari menempel di permukaan jari, tidak diselipkan.',
    tips: 'Kepalan rapat dengan ibu jari sebagai sabuk.',
  },
  {
    huruf: 'T',
    nama: 'te',
    pola: 'kepalan',
    contoh: 'Tanah',
    deskripsi: 'Kepalkan tangan, lalu selipkan ibu jari ke atas di antara telunjuk dan jari tengah. Ujung ibu jari terlihat di sela kedua jari.',
    tips: 'Ibu jari mengintip di antara dua jari.',
  },
  {
    huruf: 'U',
    nama: 'u',
    pola: 'terbuka',
    contoh: 'Udara',
    deskripsi: 'Telunjuk dan jari tengah lurus ke atas, rapat berdampingan tanpa celah. Jari lain menggenggam, ibu jari menahan jari manis.',
    tips: 'Dua jari rapat seperti huruf U.',
  },
  {
    huruf: 'V',
    nama: 've',
    pola: 'terbuka',
    contoh: 'Vulkan',
    deskripsi: 'Telunjuk dan jari tengah lurus ke atas dan renggang membentuk huruf V. Jari lain menggenggam, ibu jari menahan jari manis.',
    tips: 'Isyarat damai atau "victory".',
  },
  {
    huruf: 'W',
    nama: 'we',
    pola: 'terbuka',
    contoh: 'Waktu',
    deskripsi: 'Telunjuk, jari tengah, dan jari manis lurus ke atas dan sedikit melebar membentuk huruf W. Kelingking menggenggam, ibu jari menempel di kelingking.',
    tips: 'Tiga jari berdiri membentuk W.',
  },
  {
    huruf: 'X',
    nama: 'eks',
    pola: 'kepalan',
    contoh: 'Xilofon',
    deskripsi: 'Angkat jari telunjuk lalu kaitkan atau tekuk ujungnya. Jari lain menggenggam, ibu jari menahan jari tengah.',
    tips: 'Telunjuk seperti kail atau cakar kecil.',
  },
  {
    huruf: 'Y',
    nama: 'ye',
    pola: 'kepalan',
    contoh: 'Yakin',
    deskripsi: 'Angkat ibu jari ke samping dan kelingking ke atas, jari lain menggenggam. Tangan membentuk huruf Y seperti isyarat "shaka".',
    tips: 'Ibu jari dan kelingking berdiri, seperti isyarat menelepon.',
  },
  {
    huruf: 'Z',
    nama: 'zet',
    pola: 'menunjuk',
    contoh: 'Zebra',
    deskripsi: 'Angkat jari telunjuk, lalu gerakkan ujungnya membentuk huruf Z di udara: ke samping, serong, lalu ke samping lagi. Jari lain menggenggam.',
    tips: 'Telunjuk menulis huruf Z di udara.',
  },
]);

/** Peta huruf -> objek abjad, untuk pencarian cepat. */
export const PETA_ABJAD = Object.freeze(
  Object.fromEntries(ABJAD.map((item) => [item.huruf, item])),
);

export const DAFTAR_HURUF = Object.freeze(ABJAD.map((item) => item.huruf));

/** Ambil satu entri abjad; lempar error jika huruf tidak dikenal. */
export function ambilHuruf(huruf) {
  const kunci = String(huruf ?? '').toUpperCase();
  const item = PETA_ABJAD[kunci];
  if (!item) {
    throw new RangeError(`Huruf tidak dikenal: ${JSON.stringify(huruf)}`);
  }
  return item;
}
