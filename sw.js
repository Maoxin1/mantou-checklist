const CACHE_NAME = "personal-investment-checklist-v39";
const APP_SHELL = [
  "./",
  "./?desktop=1",
  "./index.html",
  "./editor",
  "./styles.css?v=23",
  "./editor.css?v=19",
  "./app.js?v=35",
  "./editor.js?v=20",
  "./config.json",
  "./state.js",
  "./identity.js",
  "./identity/mantou-wordmark-ink.svg",
  "./identity/mantou-p1-walk.svg",
  "./backup.js",
  "./manifest.webmanifest",
  "./editor.webmanifest",
  "./icons/icon-192.png?v=2",
  "./icons/icon-512.png?v=2",
  "./icons/icon-192.svg?v=2",
  "./icons/icon-512.svg?v=2"
];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL)));
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;

  const requestUrl = new URL(event.request.url);
  if (requestUrl.origin !== self.location.origin) return;

  event.respondWith(networkFirst(event.request));
});

async function networkFirst(request) {
  try {
    const response = await fetch(request, { cache: "no-store" });
    if (response.ok) {
      const cache = await caches.open(CACHE_NAME);
      await cache.put(request, response.clone());
    }
    return response;
  } catch {
    const cached = await caches.match(request, { ignoreSearch: request.mode === "navigate" });
    if (cached) return cached;
    if (request.mode === "navigate") {
      const pathname = new URL(request.url).pathname;
      const isEditor = /\/editor(?:\.html)?\/?$/.test(pathname);
      return isEditor ? caches.match("./editor") : caches.match("./index.html");
    }
    throw new Error(`Offline resource unavailable: ${request.url}`);
  }
}

