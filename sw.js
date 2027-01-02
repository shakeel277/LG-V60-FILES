'use strict';
// Cache only the offline notice and its immutable install icons, never
// a ROM listing, APK, admin/login page, API response, token or review.
const CACHE_PREFIX = 'lgv60-files-offline-';
const CACHE = CACHE_PREFIX + 'v1';
const scope = new URL(self.registration.scope);
const absolute = name => new URL(name, scope).href;
const OFFLINE = absolute('offline.html');
const ICONS = [absolute('assets/pwa/icon-192.png'), absolute('assets/pwa/icon-512.png')];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll([OFFLINE, ...ICONS])).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith(CACHE_PREFIX) && key !== CACHE).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const request = event.request, url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== scope.origin || !url.pathname.startsWith(scope.pathname)) return;
  // Exact static icons only, never arbitrary requests or query-bearing URLs.
  if (ICONS.includes(url.href)) {
    event.respondWith(caches.open(CACHE).then(cache => cache.match(url.href)).then(hit => hit || fetch(request)));
    return;
  }
  const relative = url.pathname.slice(scope.pathname.length);
  const publicPage = relative === '' || relative === 'index.html' || relative === 'rom/' ||
    /^rom\/[a-z0-9-]+\.html$/.test(relative) || relative === 'privacy.html' || relative === 'offline.html';
  if (request.mode !== 'navigate' || !publicPage || url.search) return;
  // Prefer network even if browser cache has an older page. Online 404s and
  // other HTTP errors remain genuine errors; only network failure shows notice.
  event.respondWith(fetch(request, { cache: 'no-cache' }).catch(() =>
    caches.open(CACHE).then(cache => cache.match(OFFLINE)).then(hit => hit || new Response('Offline. Reconnect to view current LG V60 Files.', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } }))
  ));
});
