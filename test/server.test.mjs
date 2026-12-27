import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { readFile } from 'node:fs/promises';
import { jalankanServer, KEBIJAKAN_CSP, KEPALA_AMAN, normalisasiPath, pathDiizinkan, PREFIKS_PUBLIK, BERKAS_PUBLIK } from '../server.mjs';

const AKAR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
let server;
let port;
let url;

test.before(async () => {
  const hasil = await jalankanServer({ port: 0, host: '127.0.0.1', akar: AKAR });
  server = hasil.server;
  port = hasil.port;
  url = hasil.url;
});

test.after(async () => {
  await new Promise((selesai) => server.close(selesai));
});

function mintaMentah(pathname, metode = 'GET') {
  return new Promise((selesai, gagal) => {
    const req = http.request({ host: '127.0.0.1', port, path: pathname, method: metode }, (res) => {
      const potongan = [];
      res.on('data', (c) => potongan.push(c));
      res.on('end', () => selesai({ status: res.statusCode, headers: res.headers, badan: Buffer.concat(potongan) }));
    });
    req.on('error', gagal);
    req.end();
  });
}

test('normalisasiPath hanya meloloskan berkas publik yang aman', () => {
  assert.equal(pathDiizinkan('/index.html'), true);
  assert.equal(pathDiizinkan('/src/js/app.js'), true);
  assert.equal(pathDiizinkan('/src/'), false);
  assert.equal(pathDiizinkan('/vendor/mediapipe/vision_bundle.mjs'), true);
  assert.equal(pathDiizinkan('/assets/banner.svg'), true);
  for (const p of BERKAS_PUBLIK) assert.equal(pathDiizinkan(p), true);
  for (const p of PREFIKS_PUBLIK) assert.equal(pathDiizinkan(`${p}x`), true);

  assert.equal(normalisasiPath('/'), '/index.html');
  assert.equal(normalisasiPath('/index.html?x=1'), '/index.html');
  assert.equal(normalisasiPath('/src/js/app.js?v=2#bagian'), '/src/js/app.js');
  assert.equal(normalisasiPath('/src/js/a%20b.js'), '/src/js/a b.js');
  for (const buruk of [
    '/server.mjs',
    '/package.json',
    '/README.md',
    '/tests/server.test.mjs',
    '/test/server.test.mjs',
    '/.git/config',
    '/.github/workflows/ci.yml',
    '/src/',
    '/src/../server.mjs',
    '/src/%2e%2e/server.mjs',
    '/src/js/..%2f..%2fserver.mjs',
    '/src/..%5cserver.mjs',
    '/src/js/%00.js',
    '/assets/../package.json',
    '//src/js/app.js',
    '/src/js/app.js%00.png',
    '/vendor/../server.mjs',
  ]) {
    assert.equal(normalisasiPath(buruk), null, `seharusnya ditolak: ${buruk}`);
  }
  assert.equal(normalisasiPath('/%'), null);
  assert.equal(normalisasiPath('/%E0%A4%A'), null);
});

test('GET / menyajikan index.html dengan header keamanan', async () => {
  const res = await fetch(`${url}/`);
  assert.equal(res.status, 200);
  assert.match(res.headers.get('content-type'), /^text\/html; charset=utf-8/);
  assert.equal(res.headers.get('x-content-type-options'), 'nosniff');
  assert.equal(res.headers.get('referrer-policy'), 'no-referrer');
  assert.equal(res.headers.get('cache-control'), 'no-cache');
  const teks = await res.text();
  assert.ok(teks.includes('<title>Isyarat'));
  assert.ok(teks.includes('/src/js/app.js'));
  assert.equal(Number(res.headers.get('content-length')), Buffer.byteLength(teks));
});

test('semua respons membawa header keamanan, termasuk CSP yang memblokir log MediaPipe', async () => {
  assert.match(KEBIJAKAN_CSP, /connect-src 'self'/);
  assert.match(KEBIJAKAN_CSP, /script-src 'self' 'wasm-unsafe-eval'/);
  assert.match(KEBIJAKAN_CSP, /frame-ancestors 'none'/);
  assert.equal(KEPALA_AMAN['Content-Security-Policy'], KEBIJAKAN_CSP);
  // 'unsafe-inline' hanya untuk style (atribut style progres), tidak untuk script.
  assert.ok(!/script-src[^;]*unsafe-inline/.test(KEBIJAKAN_CSP));

  for (const jalur of ['/', '/src/js/app.js', '/vendor/mediapipe/vision_bundle.mjs', '/tidak-ada']) {
    const res = await mintaMentah(jalur);
    assert.equal(res.headers['content-security-policy'], KEBIJAKAN_CSP, jalur);
    assert.equal(res.headers['x-content-type-options'], 'nosniff', jalur);
    assert.equal(res.headers['x-frame-options'], 'DENY', jalur);
    assert.equal(res.headers['referrer-policy'], 'no-referrer', jalur);
    assert.equal(res.headers['cross-origin-opener-policy'], 'same-origin', jalur);
    assert.equal(res.headers['cross-origin-resource-policy'], 'same-origin', jalur);
    assert.match(res.headers['permissions-policy'], /camera=\(self\)/, jalur);
    assert.match(res.headers['permissions-policy'], /microphone=\(\)/, jalur);
  }
  const post = await mintaMentah('/', 'POST');
  assert.equal(post.headers['content-security-policy'], KEBIJAKAN_CSP, 'respons 405 juga membawa CSP');
});

test('index.html menanam CSP yang sama agar berlaku di server statis lain', async () => {
  const html = await readFile(path.join(AKAR, 'index.html'), 'utf8');
  const cocok = html.match(/http-equiv="Content-Security-Policy"\s+content="([^"]+)"/);
  assert.ok(cocok, 'meta CSP harus ada di index.html');
  const meta = cocok[1];
  // Kebijakan dari <meta> identik dengan header, kecuali frame-ancestors yang
  // memang diabaikan browser di dalam <meta>.
  assert.equal(meta, KEBIJAKAN_CSP.replace(/; frame-ancestors 'none'/, ''));
  assert.match(meta, /connect-src 'self'/);
  assert.ok(html.indexOf('Content-Security-Policy') < html.indexOf('/src/styles/app.css'), 'meta CSP harus muncul sebelum berkas pertama dimuat');
});

test('HEAD / mengembalikan header tanpa badan', async () => {
  const res = await mintaMentah('/', 'HEAD');
  assert.equal(res.status, 200);
  assert.match(res.headers['content-type'], /^text\/html/);
  assert.ok(Number(res.headers['content-length']) > 1000);
  assert.equal(res.badan.length, 0);
});

test('aset utama disajikan dengan MIME yang benar', async () => {
  const kasus = [
    ['/src/styles/app.css', /^text\/css/],
    ['/src/js/app.js', /^text\/javascript/],
    ['/vendor/mediapipe/vision_bundle.mjs', /^text\/javascript/],
    ['/vendor/mediapipe/wasm/vision_wasm_internal.js', /^text\/javascript/],
    ['/vendor/mediapipe/wasm/vision_wasm_internal.wasm', /^application\/wasm/],
    ['/vendor/mediapipe/hand_landmarker.task', /^application\/octet-stream/],
    ['/src/fonts/plus-jakarta-sans-latin.woff2', /^font\/woff2/],
    ['/src/img/favicon.svg', /^image\/svg\+xml/],
    ['/assets/banner.svg', /^image\/svg\+xml/],
  ];
  for (const [jalur, pola] of kasus) {
    const res = await mintaMentah(jalur);
    assert.equal(res.status, 200, jalur);
    assert.match(res.headers['content-type'], pola, jalur);
    assert.ok(res.badan.length > 0, jalur);
  }
});

test('berkas non-publik, traversal, dan berkas hilang menghasilkan 404', async () => {
  const jalurTerlarang = [
    '/server.mjs',
    '/package.json',
    '/README.md',
    '/test/server.test.mjs',
    '/.git/config',
    '/.github/workflows/ci.yml',
    '/src/../server.mjs',
    '/src/%2e%2e/server.mjs',
    '/src/js/..%2f..%2fserver.mjs',
    '/src/..%5cserver.mjs',
    '/assets/../package.json',
    '/assets/tidak-ada.svg',
    '/src/js/tidak-ada.js',
    '/src/',
    '/src/js',
  ];
  for (const jalur of jalurTerlarang) {
    const res = await mintaMentah(jalur);
    assert.equal(res.status, 404, jalur);
    assert.equal(res.headers['x-content-type-options'], 'nosniff');
    assert.ok(res.badan.toString('utf8').includes('tidak ditemukan'));
  }
});

test('metode selain GET/HEAD ditolak dengan 405 dan header Allow', async () => {
  for (const metode of ['POST', 'PUT', 'DELETE', 'PATCH']) {
    const res = await mintaMentah('/', metode);
    assert.equal(res.status, 405, metode);
    assert.equal(res.headers.allow, 'GET, HEAD');
  }
});

test('jalankanServer menolak port tidak valid dan pesan port terpakai jelas', async () => {
  assert.throws(() => jalankanServer({ port: 'abc' }), RangeError);
  assert.throws(() => jalankanServer({ port: 70000 }), RangeError);
  await assert.rejects(() => jalankanServer({ port, host: '127.0.0.1', akar: AKAR }), /sudah dipakai/);
});
