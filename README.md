# Hybrid Music (Compact Upload Edition)

This is a compact upload edition of the existing Vanilla JavaScript + Vite project.

## Files
- `src/app.js` — combined application modules (providers, player, storage, pages and UI).
- `src/styles.css` — application styles.
- `index.html` — app shell.
- `public/` — PWA manifest, icon and service worker.
- `package.json`, `vite.config.js` — build configuration.

## Run locally
1. Install Node.js.
2. Run `npm install`.
3. Copy `.env.example` to `.env` and add configuration only when needed.
4. Run `npm run dev`.

## Build
Run `npm run build`.

## Important
- Vanilla JavaScript is used; React is not included.
- YouTube integration uses the official YouTube IFrame Player and remains subject to its playback restrictions.
- Audius integration is online streaming only as implemented.
- This compact edition combines the existing JavaScript modules into one source file to simplify mobile GitHub uploads.
- The original 40-file archive should be kept as a backup. Automated test files are not included in this compact upload edition; do not treat the project as fully tested.
- No offline music download feature is implemented by this archive.
