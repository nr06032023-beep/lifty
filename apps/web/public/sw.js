const CACHE_NAME = "lifty-shell-v4";
const MEDIA_CACHE = "lifty-exercise-media-v1";
const APP_SHELL = [
  "/",
  "/manifest.webmanifest",
  "/icons/icon-192.png",
  "/icons/icon-512.png",
  "/icons/icon-maskable-512.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL)));
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key)))
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;

  if (request.method !== "GET") {
    return;
  }

  if (!request.url.startsWith(self.location.origin)) {
    if (request.url.includes("cdn.jsdelivr.net/gh/hasaneyldrm/exercises-dataset")) {
      event.respondWith(
        caches.open(MEDIA_CACHE).then((cache) =>
          cache.match(request).then(
            (cached) =>
              cached ??
              fetch(request).then((response) => {
                cache.put(request, response.clone());
                return response;
              })
          )
        )
      );
    }
    return;
  }

  const url = new URL(request.url);

  // Navegaciones (SPA): network-first con fallback al shell cacheado,
  // para que la app abra offline.
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put("/", copy));
          return response;
        })
        .catch(() => caches.match("/"))
    );
    return;
  }

  // Assets hasheados de Vite: cache-first (son inmutables).
  if (url.pathname.startsWith("/assets/")) {
    event.respondWith(
      caches.match(request).then(
        (cached) =>
          cached ??
          fetch(request).then((response) => {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
            return response;
          })
      )
    );
    return;
  }

  // Resto (manifest, iconos, etc.): network-first con fallback a cache.
  event.respondWith(
    fetch(request)
      .then((response) => {
        const copy = response.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
        return response;
      })
      .catch(() => caches.match(request))
  );
});
