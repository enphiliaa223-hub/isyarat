# Isyarat

**Isyarat** — an offline BISINDO learning/practice web app, a static web app that runs in the browser without dependencies or build steps.

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![GitHub repo](https://img.shields.io/badge/GitHub-Repository-blue)](https://github.com/enphiliaa223-hub/isyarat)
[![PRIVATE](https://img.shields.io/badge/Repository-Private-lightgrey.svg)]()

## Description

A static web application for learning BISINDO (Indonesian Sign Language):

- **Learn 26 BISINDO letters** — A–Z cards with custom SVG hand diagrams, pattern names, example words, descriptions, and remembering tips.
- **Typing mode (Eja)** — type a word or short phrase (max 40 letters) and see the sign card for each letter.
- **Spaced-repetition quiz (Kuis)** — 10 mixed-type questions (image-to-letter and letter-to-image), 4 multiple-choice options, instant feedback, and results summary with SRS box tracking (0–8 boxes, intervals 10 min – 30 days; boxes ≥5 = mastered).
- **Camera studio (Studio Kamera)** — record hand-movement templates with MediaPipe Hand Landmarker locally (1 or 2 hand modes, up to 8 samples per letter per mode); cosine k-NN (k=5) with mirror augmentation; 7-frame stability window; capture letters to form words.
- **Progress & data** — mastery summary, 26-letter map, template summary, JSON backup export, import with validation and confirmation, and separate reset.

All data is stored in the browser's `localStorage` only on the user's device; there is no server, no account, no analytics.

## Technical Features

- **Zero dependencies**: all ES module code runs directly in the browser and Node 20+.
- **No build step**: `npm start` runs the static `server.mjs` without any bundling step.
- **CSP & security**: `Content-Security-Policy` with `connect-src 'self'` blocks MediaPipe's default logging to `odml.pa.googleapis.com`; additional security headers (nosniff, DENY, no-referrer, COOP, CORP, Permissions-Policy camera=self).
- **All assets bundled locally**: Plus Jakarta Sans & Fraunces fonts (WOFF2), MediaPipe Tasks Vision 1.5.0 + `hand_landmarker.task`, no CDN or internet requests at runtime.
- **Static server serves only public files**: `http://127.0.0.1:4173`, rejects traversal paths, non-GET/HEAD methods, and non-public files.

## Running Locally

```bash
# 1. Clone or extract this repository
# 2. Install Node.js >= 20
# 3. Run:
npm start

# The app will be available at http://127.0.0.1:4173
```

Or for development:

```bash
npm run dev      # server with auto-reload (node --watch)
npm test         # run 55 node --test suites
npm run check    # verify required files, sizes, and version sync
npm run coverage # test coverage (Node 24)
```

## License

Isyarat code is released under the **MIT License**. See `LICENSE` for details.

Third-party files (MediaPipe Tasks Vision, Plus Jakarta Sans, Fraunces fonts) have their own licenses — see `THIRD-PARTY-NOTICES.md`.

## Contributing

Thank you for wanting to help! See `CONTRIBUTING.md` for contribution guidelines, code style, and the checklist before opening a pull request.

- [ ] `npm run check` passes.
- [ ] `npm test` passes on Node 20, 22, or 24.
- [ ] No tokens, passwords, personal data, or backup files in the diff.
- [ ] `CHANGELOG.md` updated for visible user changes.

---

Created by **Muhammad Reinaldi** — 27 December 2026.