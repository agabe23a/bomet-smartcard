const CACHE_NAME = "smartcard-v9";
const ASSETS = [
  "./",
  "./landing.html",
  "./index.html",
  "./studio.html",
  "./admin.html",
  "./wifi.html",
  "./circles.html",
  "./css/app.css",
  "./js/store.js",
  "./js/card.js",
  "./js/studio.js",
  "./js/admin.js",
  "./js/wifi.js",
  "./js/circles.js",
  "./favicon.svg",
  "./profile.jpg",
  "./agabe-contact.vcf",
  "./manifest.webmanifest"
];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)));
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

// Network-first so live deployments update immediately, falling back to cache when offline
self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  event.respondWith(
    fetch(event.request)
      .then((res) => {
        if (res && res.status === 200 && res.type === "basic") {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
        }
        return res;
      })
      .catch(() => caches.match(event.request))
  );
});
