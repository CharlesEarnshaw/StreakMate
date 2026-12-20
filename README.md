# StreakMate — PWA deployment build

## Application entry point
Open or deploy `index.html`. Keep the `assets/` directory, `manifest.webmanifest`, and `service-worker.js` in the same project directory.

## Deploy to Netlify
1. Extract the ZIP archive.
2. Open the `StreakMate/` folder (the folder containing `index.html`).
3. Deploy that folder to a static HTTPS host such as Netlify Drop: https://app.netlify.com/drop
4. Wait for deployment, then open the generated HTTPS URL on your phone.

Do not upload only `index.html`; the manifest, service worker, and entire `assets/` directory are required.

## Install on a phone
- **iPhone:** Open the deployed URL in Safari, tap Share, choose Add to Home Screen, then tap Add.
- **Android:** Open the deployed URL in Chrome, open the browser menu, then choose Install app or Add to Home Screen.

PWA installation and service-worker caching require HTTPS or localhost. They do not work from a `file://` URL.

## Offline behavior
The service worker precaches the HTML entry point, manifest, logo, app icons, companion poses, milestone illustrations, and outfit images. The first visit must complete successfully while online so the app shell can be cached. Some external resources, such as Google Fonts, may not be available offline.

## Data and backups
The application uses the existing `streakmate.v2` local data key and its existing migration logic. Data is stored separately by each browser/device; it does not automatically synchronize between a computer and phone. Export JSON regularly from Settings before clearing browser data or uninstalling the PWA.

## Project structure
- `index.html` — application UI and client logic
- `manifest.webmanifest` — PWA name, icons, display mode, and launch URL
- `service-worker.js` — app-shell and asset caching
- `assets/Logo.png` — brand logo
- `assets/icons/` — application icons
- `assets/characters/poses/` — companion poses
- `assets/characters/milestones/` — milestone illustrations
- `assets/outfits/` — outfit artwork
- `tests/` — automated regression tests

## Tests
Run with Node.js:

```bash
node --test tests/*.test.js
```

The automated tests cover the existing mission economy, Streak Freeze, outfit system, asset integration, and Settings refinements. Actual installation and offline behavior should still be verified in Safari and Chrome after deployment.
