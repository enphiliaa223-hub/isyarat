/** Ekspor/impor seluruh data belajar (progres + template) sebagai satu berkas JSON. */

import { progresKosong, validasiProgres } from './srs.js';
import { templateKosong, validasiTemplate } from './template.js';

export const VERSI_CADANGAN = 1;
export const NAMA_APLIKASI = 'isyarat';

export function buatCadangan({ progres, templates, sekarang = new Date() }) {
  return {
    aplikasi: NAMA_APLIKASI,
    versi: VERSI_CADANGAN,
    dieksporPada: sekarang instanceof Date ? sekarang.toISOString() : new Date(sekarang).toISOString(),
    progres: progres ?? progresKosong(),
    templates: templates ?? templateKosong(),
  };
}

export function teksCadangan(data) {
  return JSON.stringify(data, null, 2);
}

/** Terima objek cadangan atau string JSON; kembalikan hasil tervalidasi. */
export function bacaCadangan(masukan) {
  let objek = masukan;
  if (typeof masukan === 'string') {
    try {
      objek = JSON.parse(masukan);
    } catch {
      return { ok: false, pesan: 'Berkas bukan JSON yang valid.', progres: null, templates: null };
    }
  }
  if (!objek || typeof objek !== 'object' || Array.isArray(objek)) {
    return { ok: false, pesan: 'Isi berkas tidak dikenali.', progres: null, templates: null };
  }
  if (objek.aplikasi !== NAMA_APLIKASI) {
    return { ok: false, pesan: 'Berkas ini bukan cadangan Isyarat.', progres: null, templates: null };
  }
  if (Number(objek.versi) > VERSI_CADANGAN) {
    return { ok: false, pesan: 'Cadangan dibuat versi Isyarat yang lebih baru.', progres: null, templates: null };
  }
  const progres = validasiProgres(objek.progres);
  const templates = validasiTemplate(objek.templates);
  const adaProgres = progres.ok;
  const adaTemplate = templates.ok;
  if (!adaProgres && !adaTemplate) {
    return { ok: false, pesan: 'Cadangan tidak berisi progres atau template yang valid.', progres: null, templates: null };
  }
  const bagian = [];
  if (adaProgres) bagian.push(progres.pesan);
  if (adaTemplate) bagian.push(templates.pesan);
  return {
    ok: true,
    pesan: bagian.join(' '),
    progres: adaProgres ? progres.data : null,
    templates: adaTemplate ? templates.data : null,
    adaProgres,
    adaTemplate,
  };
}
