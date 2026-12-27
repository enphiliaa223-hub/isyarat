/** Pembantu antarmuka: escape HTML, ikon SVG, dan format waktu. */

export function esc(nilai) {
  return String(nilai ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const JALUR_IKON = {
  beranda: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h5v-6h4v6h5V9.5"/>',
  belajar: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 1 6.5 18H20v3H6.5A2.5 2.5 0 0 1 4 20.5z"/><path d="M8 7h7M8 11h5"/>',
  eja: '<path d="M4 7V5h16v2"/><path d="M12 5v14"/><path d="M9 19h6"/>',
  kuis: '<circle cx="12" cy="12" r="9"/><path d="M9.2 9a2.9 2.9 0 0 1 5.6 1c0 1.9-2.8 2.3-2.8 4"/><circle cx="12" cy="17.2" r=".6" fill="currentColor"/>',
  kamera: '<path d="M4 7.5h3l1.5-2h7L17 7.5h3a1.5 1.5 0 0 1 1.5 1.5v9A1.5 1.5 0 0 1 20 19.5H4A1.5 1.5 0 0 1 2.5 18V9A1.5 1.5 0 0 1 4 7.5z"/><circle cx="12" cy="13.2" r="3.4"/>',
  progres: '<path d="M4 20V10"/><path d="M10 20V4"/><path d="M16 20v-7"/><path d="M22 20H2"/>',
  tentang: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5.5"/><circle cx="12" cy="7.6" r=".7" fill="currentColor"/>',
  panah: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  kiri: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
  kanan: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  centang: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  silang: '<path d="M6 6l12 12M18 6 6 18"/>',
  ulang: '<path d="M4 4v6h6"/><path d="M4.5 15a8 8 0 1 0 1.8-8.3L4 10"/>',
  rekam: '<circle cx="12" cy="12" r="5" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="9"/>',
  unduh: '<path d="M12 3v12M7 10l5 5 5-5"/><path d="M4 20h16"/>',
  unggah: '<path d="M12 16V4M7 9l5-5 5 5"/><path d="M4 20h16"/>',
  luar: '<path d="M14 4h6v6"/><path d="M20 4 11 13"/><path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5.5"/><circle cx="12" cy="7.6" r=".7" fill="currentColor"/>',
  perhatian: '<path d="M12 3 2.5 20h19z"/><path d="M12 9.5v5"/><circle cx="12" cy="17.2" r=".6" fill="currentColor"/>',
  tangan: '<path d="M8 12V5.5a1.5 1.5 0 0 1 3 0V11"/><path d="M11 10.5V4a1.5 1.5 0 0 1 3 0v6.5"/><path d="M14 10.5V5.5a1.5 1.5 0 0 1 3 0V12"/><path d="M17 11.5v-1a1.5 1.5 0 0 1 3 0V15a6 6 0 0 1-6 6h-1.5a6 6 0 0 1-5-2.6L4.2 14a1.6 1.6 0 0 1 2.5-2L8 13.5"/>',
};

export function ikon(nama, kelas = 'ikon') {
  const isi = JALUR_IKON[nama] ?? '';
  return `<svg class="${kelas}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${isi}</svg>`;
}

export function logoSvg(kelas = 'logo') {
  return `<svg class="${kelas}" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
    <rect width="48" height="48" rx="14" fill="#262363"/>
    <path d="M16 31V15" stroke="#f6bd93" stroke-width="5" stroke-linecap="round"/>
    <path d="M24 31V11" stroke="#f6bd93" stroke-width="5" stroke-linecap="round"/>
    <path d="M32 31V17" stroke="#f6bd93" stroke-width="5" stroke-linecap="round"/>
    <circle cx="35" cy="11" r="3.2" fill="#ff6b4a"/>
  </svg>`;
}

export function formatTanggal(waktu) {
  if (!waktu) return '—';
  try {
    return new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }).format(new Date(waktu));
  } catch {
    return '—';
  }
}

export function formatRelatif(waktu, sekarang = Date.now()) {
  if (!waktu) return 'belum pernah';
  const selisih = waktu - sekarang;
  const mutlak = Math.abs(selisih);
  const menit = Math.round(mutlak / 60000);
  if (menit < 1) return selisih <= 0 ? 'sekarang' : 'kurang dari 1 menit lagi';
  if (menit < 60) return selisih <= 0 ? `${menit} menit lalu` : `${menit} menit lagi`;
  const jam = Math.round(menit / 60);
  if (jam < 24) return selisih <= 0 ? `${jam} jam lalu` : `${jam} jam lagi`;
  const hari = Math.round(jam / 24);
  return selisih <= 0 ? `${hari} hari lalu` : `${hari} hari lagi`;
}

export function persen(nilai) {
  return `${Math.round(Math.max(0, Math.min(1, nilai)) * 100)}%`;
}

/** Tampilkan pesan singkat di pojok bawah. */
export function tampilkanToast(pesan, jenis = 'info') {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = pesan;
  el.dataset.jenis = jenis;
  el.classList.add('tampak');
  clearTimeout(tampilkanToast._timer);
  tampilkanToast._timer = setTimeout(() => el.classList.remove('tampak'), 3600);
}
