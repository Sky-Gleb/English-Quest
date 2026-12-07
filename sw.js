/* English Quest 8.1 — service worker (offline support).
 * All paths are relative to the repository, so GitHub Pages project URLs work.
 * Only public app files are cached. Student reports stay in localStorage.
 */
'use strict';
const BASE = new URL('./', self.location.href);
const PREFIX = 'english-quest:' + BASE.pathname + ':';
const CACHE = PREFIX + 'v8.1'; // Increase when changing the offline engine.
const CORE = [
    'index.html',
    'art-broom.png',
    'art-hair.png',
    'art-hanger.png',
    'art-hat.png',
    'art-leaf-corner.png',
    'art-portal.png',
    'art-robe.png',
    'art-shop.png',
    'art-title.png',
    'workshop-sprites.js',

    'fantasy.css',
    'worlds.css',
    'worlds.js',
    'art-book.png',
    'art-castle.png',
    'art-cat.png',
    'art-nav-home.png',
    'art-nav-worlds.png',
    'art-nav-training.png',
    'art-nav-parent.png',
    'art-dragon.png',
    'art-crystal.png',
    'art-forest.png',
    'art-forge.png',
    'art-gem.png',
    'art-headphones.png',
    'art-kingdom.png',
    'art-mage.png',
    'art-map.png',
    'art-mic.png',
    'art-report.png',
    'art-valley.png',
    'app.js',
    'manifest.webmanifest',
    'offline.html',
    'icon-192.png',
    'icon-512.png',
    'icon-maskable.png',
    'apple-touch-icon.png',
    'parent.html',
    'settings.html',
    'navigation.css',
    'dashboard.css',
    'learning-overview.js',
    'dashboard.js',
    'dashboard-ui.js',
    'reminders.js',
    'settings.js',
    'parent.css',
    'parent.js',
    'tracking.js',
    'skills.js',
    'quest-game.js',
    'quest-game.css',
    'vocabulary.js',
    'grammar-bank.js',
    'grammar.js',
    'revision.js',
    'sync.js',
    'sync-ui.js',
    'audio-training.html',
    'audio-training.css',
    'audio-training.js',
    'audio-memory.js',
    'audio-parent.js',
    'speech-tools.html',
    'speech-tools.js',
    'phoneme-coach.js',
    'voice.js',
    'voice-settings.js',
    'coach.css',
    'workshop.html',
    'workshop-catalog.js',
    'workshop.js',
    'workshop-art.js',
    'workshop-ui.js',
    'workshop-companion.js',
    'workshop-settings.js',
    'workshop.css'
];
const absolute = file => new URL(file, BASE).href;
// Normalize query strings used for version checks, but never handle other sites.
// Beginner note: Only handle known app files inside this website’s scope.
function fileFor(url) {
    if (url.origin !== BASE.origin || !url.pathname.startsWith(BASE.pathname))
        return null;
    const path = url.pathname.slice(BASE.pathname.length) || 'index.html';
    return CORE.includes(path) || path === 'lessons.json' || /^lesson-\d+\.html$/.test(path) ? path : null;
}
function validateCatalogue(data) {
    if (data?.schema !== 1 || !Array.isArray(data.lessons) || !data.lessons.length || data.lessons.length > 200)
        throw Error('Invalid catalogue');
    const ids = new Set();
    for (const l of data.lessons) {
        if (!l || !/^lesson-\d+$/.test(l.id) || l.file !== l.id + '.html' || ids.has(l.id) || typeof l.title !== 'string' || !l.title.trim() || typeof l.description !== 'string' || typeof l.icon !== 'string' || !Number.isInteger(l.revision) || l.revision < 1 || !Number.isInteger(l.minutes) || l.minutes < 1)
            throw Error('Invalid lesson');
        ids.add(l.id);
    }
    return data.lessons;
}
// Fresh network copies are used whenever possible, rather than pinning an old version.
async function fresh(url, milliseconds = 8000) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), milliseconds);
    try {
        return await fetch(url, { cache: 'no-store', signal: controller.signal });
    }
    finally {
        clearTimeout(timeout);
    }
}
async function checked(file) {
    const response = await fresh(absolute(file));
    if (!response.ok || response.redirected)
        throw Error('Cannot download ' + file);
    if (file === 'lessons.json')
        validateCatalogue(await response.clone().json());
    return response;
}
// Download all current lesson files before committing the new offline catalogue.
// A failed download leaves the existing catalogue and stored results alone.
// Beginner note: Download and validate the course before replacing the cached catalogue.
async function downloadAll() {
    const catalogueResponse = await checked('lessons.json');
    const lessons = validateCatalogue(await catalogueResponse.clone().json());
    const files = [...CORE, ...lessons.map(l => l.file)];
    const results = await Promise.all(files.map(async (file) => [file, await checked(file)]));
    const cache = await caches.open(CACHE);
    for (const [file, response] of results)
        await cache.put(absolute(file), response);
    await cache.put(absolute('lessons.json'), catalogueResponse);
    return lessons.length;
}
// Initial installation caches the complete published course. Updates activate
// when the old app is closed, not in the middle of a child's exercise.
self.addEventListener('install', event => event.waitUntil(downloadAll()));
self.addEventListener('activate', event => event.waitUntil((async () => {
    for (const key of await caches.keys()) {
        if (key.startsWith(PREFIX) && key !== CACHE)
            await caches.delete(key);
    }
    await self.clients.claim();
})()));
// Add a header so the home screen can distinguish an offline catalogue from a live one.
function offlineResponse(response) {
    const headers = new Headers(response.headers);
    headers.set('X-Quest-Offline', '1');
    return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
}
// Beginner note: Prefer the current website file; use a cached copy if the network is unavailable.
async function networkFirst(request, file) {
    const cache = await caches.open(CACHE);
    try {
        const response = await fresh(request);
        if (response.ok && !response.redirected) {
            if (file === 'lessons.json')
                validateCatalogue(await response.clone().json());
            // Storage quota errors must never prevent an online lesson from opening.
            try {
                await cache.put(absolute(file), response.clone());
            }
            catch (_) { }
            return response;
        }
        if (response.status < 500)
            return response;
    }
    catch (_) { /* Network unavailable: try the stored copy. */ }
    const stored = await cache.match(absolute(file));
    if (stored)
        return offlineResponse(stored);
    if (request.mode === 'navigate') {
        const fallback = await cache.match(absolute('offline.html'));
        if (fallback)
            return fallback;
    }
    return new Response('Offline', { status: 503, headers: { 'Content-Type': 'text/plain' } });
}
self.addEventListener('fetch', event => {
    if (event.request.method !== 'GET' || event.request.headers.has('range'))
        return;
    const file = fileFor(new URL(event.request.url));
    if (file)
        event.respondWith(networkFirst(event.request, file));
});
// The settings panel can refresh every lesson for offline play on demand.
self.addEventListener('message', event => {
    if (event.data?.type !== 'DOWNLOAD_ALL' || !event.ports[0])
        return;
    const port = event.ports[0];
    event.waitUntil(downloadAll().then(count => port.postMessage({ ok: true, count }))
        .catch(() => port.postMessage({ ok: false })));
});
