/* ПЕРИМЕТР · service worker
   Офлайн-кэш игры. При обновлении файлов поднимите версию PERIMETER_CACHE. */
const PERIMETER_CACHE = "perimeter-v11";
const ASSETS = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./icon-192.png",
  "./icon-512.png",
];

self.addEventListener("install", (e) => {
  e.waitUntil(
    caches.open(PERIMETER_CACHE)
      .then((c) => c.addAll(ASSETS))
      .then(() => self.skipWaiting())
      .catch(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== PERIMETER_CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  if (req.mode === "navigate") {
    e.respondWith(
      caches.match("./index.html").then((hit) =>
        hit ||
        fetch(req).then((resp) => {
          const copy = resp.clone();
          caches.open(PERIMETER_CACHE).then((c) => c.put("./index.html", copy));
          return resp;
        }).catch(() => caches.match("./index.html"))
      )
    );
    return;
  }

  e.respondWith(
    caches.match(req).then((hit) =>
      hit ||
      fetch(req).then((resp) => {
        const copy = resp.clone();
        caches.open(PERIMETER_CACHE).then((c) => c.put(req, copy));
        return resp;
      }).catch(() => hit)
    )
  );
});
