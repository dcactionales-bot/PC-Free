// Bump the version whenever any file below changes, or players keep the old one.
const CACHE = 'chess-v1';
const ASSETS = ['./', './index.html', './puzzles.js', './stockfish-src.js', './manifest.json'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  // Other sites on the same github.io origin share this storage, so only remove our own caches.
  e.waitUntil(caches.keys().then(ks => Promise.all(
    ks.filter(k => k.startsWith('chess-') && k !== CACHE).map(k => caches.delete(k))
  )));
  self.clients.claim();
});

self.addEventListener('fetch', e => {
  e.respondWith(caches.match(e.request, {ignoreSearch:true}).then(r => r || fetch(e.request)));
});
