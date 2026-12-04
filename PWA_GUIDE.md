# English Quest 5.0 — Installable web app (PWA)

## Deploy
Extract this ZIP. Upload all 40 files at the root of your existing GitHub Pages repository (not the containing folder or ZIP).
Commit the changes to the main branch. Keep the existing GitHub Pages source. No app store, new URL or server is needed.
The package includes the original 20 lessons, complete catalogue, dashboard and tracking code.

## Install on a phone
Open the existing GitHub Pages URL in the phone's browser while online.
Android Chrome: menu → Install app / Add to Home screen; alternatively open App settings and use the install button when available.
iPhone Safari: Share → Add to Home Screen; enable Open as Web App if offered.
Launch the icon. Standalone display removes most browser controls but is not a locked kiosk.
In the app, open Sovelluksen asetukset / App settings, tap Tallenna seikkailut offlineen and wait for confirmation.
To test, switch to airplane mode, reopen the app, launch a lesson, and check the dashboard.

## Privacy and data
Tracking is unchanged and remains local to the browser or installed web app. No server stores learning reports.
Some browsers, particularly iOS, may isolate installed web app storage from normal browser storage.
Export old reports before installing. The app does not import historical reports into its tracker.
Use the dashboard inside the same installed app as gameplay. Clearing browser/app data may remove reports and downloaded lessons.
The dashboard is not password-protected.

## Code map
- index.html: lesson selection, catalogue update checks and the app settings panel.
- manifest.webmanifest: app name, icon, start URL, scope, standalone display, colours.
- app.js: registers the service worker, installation prompt, offline download button and user feedback.
- sw.js: network-first caching, initial download of the complete catalogue and lessons, offline fallback, message handling.
- offline.html: friendly fallback for lessons not downloaded.
- icon-*.png and apple-touch-icon.png: original pixel-art icons.
- lessons.json: lesson catalogue (update this when publishing new lessons).
- lesson-01.html through lesson-20.html, quest-game.js/css, tracking.js, skills.js, parent.html/css/js: unchanged learning and reporting code.

## Updating the app
Publish the new lesson HTML and updated lessons.json. Use existing revision fields to identify revised lessons.
The home screen checks for a fresh catalogue while online. Visited files are refreshed in the offline cache.
To make all new lessons available offline, press the download button again while online.
For changes to the offline engine, increment CACHE version in sw.js. If adding a shared app asset, include it in CORE and fileFor's allowed paths as appropriate.
After a worker update, close all open copies of the app and reopen to allow activation. It does not force a reload during an exercise.
The engine caches only same-repository public files, not private reports. Browser storage limits and eviction can affect offline availability.

## Tests and limitations
All 20 existing lesson files and tracking scripts were preserved. Node simulation passed initial cache population, offline routing to all 20 lessons, dashboard and catalogue, missing-lesson fallback, and discovery/download of a simulated 21st lesson. JavaScript syntax checked. Actual service worker/browser installation and device-level offline operation are not verified: the local test server was blocked by the test environment. Test on the deployed HTTPS site before relying on offline access.
