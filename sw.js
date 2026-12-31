// Offline support: try the network first so updates arrive, fall back to the cache when offline.
// Versions 1 and 2 have their own caches on this site; only ever touch the ones starting with PREFIX.
const PREFIX = "kstudy3-", CACHE = PREFIX + "v1";
// The mascot pack file is optional, so it is cached separately and may be missing.
const FILES = ["./", "index.html", "style.css", "app.js", "data.js", "numbers.js", "manifest.webmanifest", "icon-192.png", "icon-512.png", "icon-maskable-512.png", "stickers.js", "sound.js", "fx.js", "fonts/blackhan.woff2", "fonts/galmuri.woff2", "fonts/sans.woff2"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES).then(() => c.add("fictional-mascots.json").catch(() => {})))); self.skipWaiting(); });
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith(PREFIX) && k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(
    fetch(e.request).then(r => { if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
      else if (r.status === 404) caches.open(CACHE).then(c => c.delete(e.request)); // a file removed from the site must not come back offline
      return r; })
      .catch(() => caches.open(CACHE).then(c => c.match(e.request, { ignoreSearch: true }).then(hit => hit || c.match("index.html"))))
  );
});
