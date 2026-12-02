const CACHE_NAME = "scoolgui-v4";
const APP_SHELL = [
  "/",
  "/scoolgui",
  "/favicon.png",
  "/logo.png",
  "/logo.svg",
  "/manifest.webmanifest",
  "/icon-192.png",
  "/icon-256.png",
  "/icon-384.png",
  "/icon-512.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL)).catch(() => undefined)
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;

  const requestUrl = new URL(event.request.url);

  if (requestUrl.origin !== self.location.origin) return;

  // Never cache build assets/API/data routes: always hit the network so a new
  // build's chunks can't get served stale and break webpack module resolution.
  if (
    requestUrl.pathname.startsWith("/_next/") ||
    requestUrl.pathname.startsWith("/api/") ||
    requestUrl.pathname.includes("__nextjs")
  ) {
    event.respondWith(fetch(event.request));
    return;
  }

  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      if (cachedResponse) return cachedResponse;

      return fetch(event.request)
        .then((networkResponse) => {
          if (!networkResponse || networkResponse.status !== 200 || event.request.headers.get("range")) {
            return networkResponse;
          }

          const responseClone = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, responseClone));
          return networkResponse;
        })
        .catch(() => {
          if (event.request.mode === "navigate") {
            const fallbackUrl = requestUrl.pathname.startsWith("/scoolgui") ? "/scoolgui" : "/";
            return caches.match(fallbackUrl).then((cached) => cached || caches.match("/scoolgui") || caches.match("/"));
          }
          return caches.match("/favicon.png");
        });

        self.addEventListener("notificationclick", (event) => {
          event.notification.close();
          const targetUrl = new URL(event.notification.data?.url || "/", self.location.origin).href;
          event.waitUntil(
            self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((clients) => {
              const existingClient = clients.find((client) => client.url === targetUrl);
              if (existingClient) return existingClient.focus();
              return self.clients.openWindow(targetUrl);
            })
          );
        });
    })
  );
});
