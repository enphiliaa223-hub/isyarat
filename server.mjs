#!/usr/bin/env node
/**
 * Server statis Isyarat — tanpa dependensi.
 *
 * Hanya menyajikan berkas aplikasi yang memang publik: index.html, src/,
 * vendor/, dan assets/. Berkas lain (tes, dokumen, .git, server ini sendiri)
 * tidak pernah dilayani.
 */

import http from 'node:http';
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const BERKAS_INI = fileURLToPath(import.meta.url);
const AKAR_BAWAAN = path.dirname(BERKAS_INI);
export const HOST_BAWAAN = '127.0.0.1';
export const PORT_BAWAAN = 4173;
export const PREFIKS_PUBLIK = Object.freeze(['/src/', '/vendor/', '/assets/']);
export const BERKAS_PUBLIK = Object.freeze(['/index.html']);

export const MIME = Object.freeze({
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.wasm': 'application/wasm',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.txt': 'text/plain; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8',
  '.task': 'application/octet-stream',
});

/**
 * Kebijakan keamanan konten (CSP). `connect-src 'self'` memblokir satu-satunya
 * upaya koneksi keluar: log penggunaan bawaan MediaPipe Tasks yang mencoba
 * POST ke https://odml.pa.googleapis.com/v1/log. Kebijakan yang sama ditanam
 * sebagai <meta> di index.html agar tetap berlaku di server statis lain.
 */
export const KEBIJAKAN_CSP = [
  "default-src 'self'",
  "script-src 'self' 'wasm-unsafe-eval'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  "connect-src 'self'",
  "media-src 'self' blob:",
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join('; ');

/** Header keamanan yang dikirim untuk semua respons. */
export const KEPALA_AMAN = Object.freeze({
  'Content-Security-Policy': KEBIJAKAN_CSP,
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'no-referrer',
  'Cross-Origin-Opener-Policy': 'same-origin',
  'Cross-Origin-Resource-Policy': 'same-origin',
  'Permissions-Policy': 'camera=(self), microphone=(), geolocation=()',
});

function kirimTeks(res, status, teks, kepalaTambahan = {}) {
  const badan = Buffer.from(teks, 'utf8');
  res.writeHead(status, {
    'Content-Type': 'text/plain; charset=utf-8',
    'Content-Length': badan.length,
    'Cache-Control': 'no-store',
    ...KEPALA_AMAN,
    ...kepalaTambahan,
  });
  res.end(badan);
}

/** Apakah pathname (sudah didekode) boleh dilayani? */
export function pathDiizinkan(pathname) {
  if (BERKAS_PUBLIK.includes(pathname)) return true;
  return PREFIKS_PUBLIK.some((prefiks) => pathname.startsWith(prefiks) && pathname.length > prefiks.length);
}

/**
 * Ubah URL request menjadi pathname aman, atau null bila tidak valid.
 * Menolak backslash, byte nol, segmen "..", dan path di luar daftar publik.
 */
export function normalisasiPath(urlMentah) {
  let pathname;
  try {
    pathname = decodeURIComponent(new URL(urlMentah, 'http://localhost').pathname);
  } catch {
    return null;
  }
  if (pathname === '/') return '/index.html';
  if (pathname.includes('\0') || pathname.includes('\\')) return null;
  const segmen = pathname.split('/');
  if (segmen.some((s) => s === '..' || s === '.')) return null;
  if (!pathDiizinkan(pathname)) return null;
  return pathname;
}

export function buatServer({ akar = AKAR_BAWAAN } = {}) {
  const akarAbsolut = path.resolve(akar);
  return http.createServer(async (req, res) => {
    try {
      if (req.method !== 'GET' && req.method !== 'HEAD') {
        kirimTeks(res, 405, 'Metode tidak didukung. Gunakan GET atau HEAD.\n', { Allow: 'GET, HEAD' });
        return;
      }
      const pathname = normalisasiPath(req.url ?? '/');
      if (!pathname) {
        kirimTeks(res, 404, 'Halaman tidak ditemukan.\n');
        return;
      }
      const berkas = path.resolve(akarAbsolut, `.${pathname}`);
      if (berkas !== akarAbsolut && !berkas.startsWith(akarAbsolut + path.sep)) {
        kirimTeks(res, 404, 'Halaman tidak ditemukan.\n');
        return;
      }
      let info;
      try {
        info = await stat(berkas);
      } catch {
        kirimTeks(res, 404, 'Halaman tidak ditemukan.\n');
        return;
      }
      if (!info.isFile()) {
        kirimTeks(res, 404, 'Halaman tidak ditemukan.\n');
        return;
      }

      const ekstensi = path.extname(berkas).toLowerCase();
      const tipe = MIME[ekstensi] ?? 'application/octet-stream';
      res.writeHead(200, {
        'Content-Type': tipe,
        'Content-Length': info.size,
        'Cache-Control': 'no-cache',
        ...KEPALA_AMAN,
      });
      if (req.method === 'HEAD') {
        res.end();
        return;
      }
      const aliran = createReadStream(berkas);
      aliran.on('error', () => {
        res.destroy();
      });
      aliran.pipe(res);
    } catch (galat) {
      console.error('Kesalahan server:', galat);
      if (!res.headersSent) kirimTeks(res, 500, 'Terjadi kesalahan pada server.\n');
      else res.destroy();
    }
  });
}

function bacaPort(nilai) {
  const port = Number(nilai ?? PORT_BAWAAN);
  if (!Number.isInteger(port) || port < 0 || port > 65535) {
    throw new RangeError(`Port tidak valid: ${nilai}`);
  }
  return port;
}

/** Jalankan server dan kembalikan { server, port, host, url }. */
export function jalankanServer({ port = process.env.PORT ?? PORT_BAWAAN, host = process.env.HOST ?? HOST_BAWAAN, akar = AKAR_BAWAAN } = {}) {
  const portDiminta = bacaPort(port);
  const server = buatServer({ akar });
  return new Promise((selesai, gagal) => {
    server.once('error', (galat) => {
      if (galat.code === 'EADDRINUSE') {
        gagal(new Error(`Port ${portDiminta} sudah dipakai. Hentikan proses lain atau jalankan dengan PORT=4174 npm start.`));
      } else {
        gagal(galat);
      }
    });
    server.listen(portDiminta, host, () => {
      const alamat = server.address();
      const portAktual = typeof alamat === 'object' && alamat ? alamat.port : portDiminta;
      const hostTampil = host === '0.0.0.0' || host === '::' ? 'localhost' : host;
      selesai({ server, port: portAktual, host, url: `http://${hostTampil}:${portAktual}` });
    });
  });
}

const dijalankanLangsung = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(BERKAS_INI);

if (dijalankanLangsung) {
  try {
    const { server, url, host } = await jalankanServer();
    console.log(`Isyarat berjalan di ${url}`);
    if (host === '127.0.0.1' || host === 'localhost') {
      console.log('Tekan Ctrl+C untuk berhenti.');
    } else {
      console.log(`Mendengarkan di host ${host}. Kamera browser membutuhkan localhost atau HTTPS.`);
    }
    const tutup = () => {
      server.close(() => process.exit(0));
      setTimeout(() => process.exit(0), 1500).unref();
    };
    process.on('SIGINT', tutup);
    process.on('SIGTERM', tutup);
  } catch (galat) {
    console.error(galat.message);
    process.exit(1);
  }
}
