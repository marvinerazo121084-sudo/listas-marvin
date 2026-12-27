const CACHE = "listas-offline-gh41";
const ASSETS = ["./", "./index.html", "./manifest.webmanifest", "./logo.png"];
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
// Network-first: when the phone is online, always fetch the newest version
// (a new list must appear without reinstalling); fall back to the cache
// only when offline, so the app still works in the datacenter.
self.addEventListener("fetch", (e) => {
  e.respondWith(fetch(e.request).then((res) => {
    if (res && res.ok) {
      const copy = res.clone();
      caches.open(CACHE).then((c) => c.put(e.request, copy)).catch(function(){});
    }
    
    return res;
  }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
