const BASE = new URL('./', self.location.href);
const CACHE = 'prize2pride-v1-20261229';
const PUBLIC_FILES = ['/', '/manifest.webmanifest', '/icon.png'];
const localPath = path => new URL(path.replace(/^\//, ''), BASE).href;
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(PUBLIC_FILES.map(localPath))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('prize2pride-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin || /\/api(?:\/|$)|\/founder(?:\.|\/|$)/.test(url.pathname)) return;
  event.respondWith(fetch(request).then(response => {
    if (response.ok) { const copy = response.clone(); caches.open(CACHE).then(cache => cache.put(request, copy)); }
    return response;
  }).catch(async () => {
    const cached = await caches.match(request);
    if (cached) return cached;
    if (request.mode === 'navigate') return (await caches.match(BASE.href)) || Response.error();
    return Response.error();
  }));
});
