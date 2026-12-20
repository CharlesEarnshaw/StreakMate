# PWA deployment update

- Renamed the application entry point from `index_updated.html` to `index.html`.
- Updated the manifest launch URL and service-worker app-shell/fallback URLs.
- Added iOS web-app metadata and an Apple touch icon reference.
- Updated the Settings PWA information message to reflect the included manifest and service worker.
- Bumped the service-worker cache name to `streakmate-shell-v4.7` so deployed clients refresh the app shell.
- Updated README deployment and installation instructions.
- Updated automated tests to use the new entry point and cache version.

The existing application data schema and LocalStorage key were not changed. Data remains device/browser-local and does not synchronize automatically.
