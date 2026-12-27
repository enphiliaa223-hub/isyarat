#!/usr/bin/env node
/** Pemeriksaan cepat sebelum commit/rilis: berkas wajib, ukuran, dan tidak ada placeholder. */

import { stat, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const akar = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const WAJIB = [
  'index.html',
  'server.mjs',
  'package.json',
  'src/js/app.js',
  'src/js/data/abjad.js',
  'src/js/hand.js',
  'src/js/fitur.js',
  'src/js/knn.js',
  'src/js/template.js',
  'src/js/srs.js',
  'src/js/kuis.js',
  'src/js/eja.js',
  'src/js/cadangan.js',
  'src/js/store.js',
  'src/styles/app.css',
  'src/img/favicon.svg',
  'src/fonts/plus-jakarta-sans-latin.woff2',
  'src/fonts/fraunces-latin.woff2',
  'src/fonts/fraunces-italic-latin.woff2',
  'src/fonts/OFL-PlusJakartaSans.txt',
  'src/fonts/OFL-Fraunces.txt',
  'vendor/mediapipe/vision_bundle.mjs',
  'vendor/mediapipe/wasm/vision_wasm_internal.js',
  'vendor/mediapipe/wasm/vision_wasm_internal.wasm',
  'vendor/mediapipe/hand_landmarker.task',
  'vendor/mediapipe/LICENSE',
  'vendor/mediapipe/NOTICE',
  'README.md',
  'LICENSE',
  'THIRD-PARTY-NOTICES.md',
];

const UKURAN_MINIMUM = {
  'src/fonts/plus-jakarta-sans-latin.woff2': 20_000,
  'src/fonts/fraunces-latin.woff2': 40_000,
  'src/fonts/fraunces-italic-latin.woff2': 50_000,
  'vendor/mediapipe/vision_bundle.mjs': 150_000,
  'vendor/mediapipe/wasm/vision_wasm_internal.js': 300_000,
  'vendor/mediapipe/wasm/vision_wasm_internal.wasm': 10_000_000,
  'vendor/mediapipe/hand_landmarker.task': 7_000_000,
};

const masalah = [];
for (const rel of WAJIB) {
  try {
    const info = await stat(path.join(akar, rel));
    if (!info.isFile()) masalah.push(`${rel}: bukan berkas`);
    else if (info.size === 0) masalah.push(`${rel}: kosong`);
    else if (UKURAN_MINIMUM[rel] && info.size < UKURAN_MINIMUM[rel]) {
      masalah.push(`${rel}: terlalu kecil (${info.size} B, minimal ${UKURAN_MINIMUM[rel]} B)`);
    }
  } catch {
    masalah.push(`${rel}: tidak ditemukan`);
  }
}

const packageJson = JSON.parse(await readFile(path.join(akar, 'package.json'), 'utf8'));
const petaVersi = [
  ['package.json', packageJson.version],
  ['src/js/app.js', (await readFile(path.join(akar, 'src/js/app.js'), 'utf8')).match(/export const VERSI = '([^']+)'/)?.[1]],
  ['index.html', (await readFile(path.join(akar, 'index.html'), 'utf8')).match(/Isyarat<\/strong> · Studio belajar BISINDO luring · v([\d.]+)/)?.[1]],
  ['CHANGELOG.md', (await readFile(path.join(akar, 'CHANGELOG.md'), 'utf8')).match(/^## \[([\d.]+)\]/m)?.[1]],
];
for (const [nama, versi] of petaVersi) {
  if (versi !== packageJson.version) masalah.push(`Versi tidak sinkron: ${nama} = ${versi ?? 'tidak ditemukan'}, package.json = ${packageJson.version}`);
}

const terlarang = [
  /TODO\s*:/,
  /FIXME/,
  /GANTI_/,
  /PLACEHOLDER_/,
];
for (const rel of ['index.html', 'server.mjs', 'README.md', 'CHANGELOG.md', 'src/js/app.js']) {
  try {
    const teks = await readFile(path.join(akar, rel), 'utf8');
    for (const pola of terlarang) {
      if (pola.test(teks)) masalah.push(`${rel}: cocok dengan pola terlarang ${pola}`);
    }
  } catch {
    /* sudah dilaporkan di atas */
  }
}

if (masalah.length > 0) {
  console.error('Pemeriksaan gagal:');
  for (const m of masalah) console.error(` - ${m}`);
  process.exit(1);
}
console.log(`Pemeriksaan lolos: ${WAJIB.length} berkas wajib ada, versi ${packageJson.version} sinkron.`);
