/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
/* Tokyo Pulse — Service Worker     */
/* Offline-first for travelers      */
/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

// Bump this version any time you update index.html, style.css, app.js or data.js
// so the new files get cached and old ones are cleaned up.
const CACHE_VERSION = 'tokyo-pulse-v28';

// Cover thumbnails for the official-guide screen (the guides themselves are
// on gotokyo.org). Best-effort, so a missing image never breaks install.
const GUIDE_COVERS = ['en','es','fr','it','de'].map((c) => `./guides/cover-${c}.jpg`);

// Core app-shell files needed to run fully offline.
const CORE_ASSETS = [
  './',
  './index.html',
  './style.css',
  './app.js',
  './data.js',
  './i18n-content.js',
  './i18n-data.js',
  './intro.js',
  './photos.js',
  './manifest.json',
  './icon-192.png',
  './icon-512.png',
  './icon-maskable.png',
  './apple-touch-icon.png'
];

// Font + icon stylesheets. The actual font/icon files these reference are
// fetched on first online load and cached at runtime (see FONT_HOSTS below),
// so the app keeps its typography even offline.
const STYLE_ASSETS = [
  'https://fonts.googleapis.com/css2?family=Bebas+Neue&family=DM+Sans:wght@400;500;600;700&display=swap',
  'https://cdn.jsdelivr.net/npm/@tabler/icons-webfont@2.40.0/tabler-icons.min.css'
];

// Hosts whose assets are effectively immutable (fonts, icon webfont, CDN libs).
// These are safe to serve cache-first and keep offline.
const STATIC_HOSTS = [
  'fonts.googleapis.com',
  'fonts.gstatic.com',
  'cdn.jsdelivr.net'
];

// Live-data APIs that may be kept as an offline fallback. Anything else
// cross-origin (e.g. the AI Worker) passes straight through, never cached,
// so the cache can't fill up with one copy per URL of every third party.
const API_HOSTS = [
  'api.open-meteo.com',
  'open.er-api.com',
  'api.frankfurter.app'
];

// ─── INSTALL: pre-cache the app shell + stylesheets ───
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_VERSION).then(async (cache) => {
      // Core files: must succeed
      // cache:'reload' skips the browser's HTTP cache, so a new version can
      // never be installed with stale copies of the old files inside it.
      await cache.addAll(CORE_ASSETS.map((u) => new Request(u, { cache: 'reload' })));

      // Guide covers: best-effort, and only if they really are images
      await Promise.all(
        GUIDE_COVERS.map((url) =>
          fetch(url)
            .then((res) => { if (isCacheable(new Request(url), res)) return cache.put(url, res); })
            .catch(() => { /* skip */ })
        )
      );

      // Stylesheets: best-effort, don't fail install if offline at install time
      await Promise.all(
        STYLE_ASSETS.map((url) =>
          fetch(url, { mode: 'cors' })
            .then((res) => { if (res && res.ok) return cache.put(url, res); })
            .catch(() => { /* offline or blocked — skip silently */ })
        )
      );
    })
  );
  // Take over straight away. Waiting for an "Update" tap meant a new deploy
  // could sit unseen for days (an installed PWA is rarely fully closed).
  self.skipWaiting();
});

// The app posts {type:'SKIP_WAITING'} when the user accepts the update.
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') self.skipWaiting();
});

// ─── ACTIVATE: clean up old cache versions ───
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_VERSION)
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

// ─── FETCH: route by type ───
//   • App shell + fonts/icons → cache-first (stale-while-revalidate). Fast & offline-ready.
//   • Everything else (weather, FX rates, geocoding APIs) → network-first.
//     This guarantees fresh data online, and only falls back to the cached
//     copy when the user is actually offline. (The old worker served these
//     cache-first, which is why weather and exchange rates could show stale.)
self.addEventListener('fetch', (event) => {
  const { request } = event;

  // Only handle GET requests
  if (request.method !== 'GET') return;

  let url;
  try { url = new URL(request.url); } catch (e) { return; }

  const isSameOrigin = url.origin === self.location.origin;
  const isStaticHost = STATIC_HOSTS.includes(url.hostname);

  if (isStaticHost) {
    event.respondWith(staleWhileRevalidate(request));          // fonts/icons never change
  } else if (isSameOrigin) {
    event.respondWith(networkFirst(request, 4000));            // fresh app when online, cache when not
  } else if (API_HOSTS.includes(url.hostname)) {
    event.respondWith(networkFirst(request, 8000));
  }
  // everything else: let the browser handle it normally
});

// Cloudflare Pages answers a MISSING file with index.html and status 200
// (single-page-app fallback). Without this check, a missing image gets
// cached as a web page and keeps showing as broken even after the real
// file is uploaded. So: a request for a file with an extension (.jpg,
// .png, .js…) that comes back as HTML is treated as "not found".
function isCacheable(request, response) {
  if (!response || !response.ok) return false;
  let path = '';
  try { path = new URL(request.url).pathname; } catch (e) { return false; }
  const ext = (path.match(/\.([a-z0-9]+)$/i) || [])[1];
  if (!ext || /^html?$/i.test(ext)) return true;
  const type = (response.headers.get('content-type') || '').toLowerCase();
  return !type.includes('text/html');
}

// Serve from cache immediately, refresh the cache in the background for next time.
async function staleWhileRevalidate(request) {
  const cache = await caches.open(CACHE_VERSION);
  const cached = await cache.match(request);

  const networkFetch = fetch(request)
    .then((response) => {
      if (isCacheable(request, response)) {
        cache.put(request, response.clone());
      } else if (response && response.ok) {
        cache.delete(request); // drop a bad copy cached by an older version
      }
      return response;
    })
    .catch(() => null);

  // Never serve a cached HTML page in place of an image/script
  if (cached && isCacheable(request, cached)) return cached;
  return networkFetch.then((res) => res || cached);
}

// A page answered after a redirect (Cloudflare turns /index.html into /) can't
// be handed to a navigation as-is, or the browser shows an error. Re-wrap it.
function unredirect(res) {
  if (!res || !res.redirected) return res;
  return res.blob().then((body) => new Response(body, { status: res.status, statusText: res.statusText, headers: res.headers }));
}

// Network first, but never wait forever: after `ms` (a dead or crawling
// connection) answer from the cache if we have a copy. The network request
// keeps going in the background and refreshes the cache when it lands.
async function networkFirst(request, ms) {
  const cache = await caches.open(CACHE_VERSION);
  // Same-origin files are revalidated with the server every time (a cheap 304
  // when nothing changed), so the HTTP cache can't hand back an old app.js.
  const sameOrigin = new URL(request.url).origin === self.location.origin;
  const net = (sameOrigin ? fetch(request.url, { cache: 'no-cache', credentials: 'same-origin' }).then(unredirect) : fetch(request)).then((response) => {
    if (isCacheable(request, response)) cache.put(request, response.clone());
    return response;
  });
  const timeout = new Promise((resolve) => setTimeout(() => resolve(null), ms || 6000));
  try {
    const first = await Promise.race([net, timeout]);
    if (first) return first;
    const cached = await cache.match(request, { ignoreSearch: request.mode === 'navigate' });
    return cached || net;                     // nothing cached: keep waiting for the network
  } catch (err) {
    const cached = await cache.match(request, { ignoreSearch: request.mode === 'navigate' });
    if (cached) return cached;
    throw err; // let the app's own try/catch handle the failure
  }
}
