const CACHE_VERSION = "ngd-info-pwa-v89";
const APP_SHELL = [
  "./",
  "./index.html",
  "./renewal.html",
  "./clips.html",
  "./styles.css?v=206",
  "./renewal.css",
  "./script.js?v=179",
  "./pwa.js?v=11",
  "./manifest.webmanifest",
  "./data/nightingale-info.json",
  "./data/nightingale-youtube-clips.json",
  "./assets/app-icon-v3.jpg",
  "./assets/ngd-seamless-background.jpg",
  "./assets/bg-footer.jpg",
  "./assets/hero-bg-v5.jpg",
  "./assets/hero-left-v9.png",
  "./assets/hero-right-v9.png",
  "./assets/hero-logo-frames/comic-pop-10.png",
  "./assets/heading-news-preview.png",
  "./assets/heading-profile-v20.png",
  "./assets/heading-regular-v39.png",
  "./assets/heading-schedule-v86.png",
  "./assets/heading-clips-preview.png",
  "./assets/section-bg-news-v30.jpg",
  "./assets/section-bg-profile-v30.jpg",
  "./assets/section-cycle-1-v49.jpg",
  "./assets/section-cycle-2-v49.jpg",
  "./assets/section-cycle-3-v49.jpg",
  "./assets/loader-frames/loader-frame-v112-1.png",
  "./assets/loader-frames/loader-frame-v112-2.png",
  "./assets/loader-frames/loader-frame-v112-3.png",
  "./assets/loader-frames/loader-frame-v112-4.png",
  "./assets/loader-frames/loader-frame-v112-5.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE_VERSION).then((cache) => cache.addAll(APP_SHELL)));
  event.waitUntil(self.skipWaiting());
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys
      .filter((key) => key.startsWith("ngd-info-pwa-") && key !== CACHE_VERSION)
      .map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

async function networkFirst(request) {
  const cache = await caches.open(CACHE_VERSION);
  try {
    const response = await fetch(request);
    if (response.ok) await cache.put(request, response.clone());
    return response;
  } catch (error) {
    return (await cache.match(request)) || Promise.reject(error);
  }
}

async function cacheFirst(request) {
  const cached = await caches.match(request);
  if (cached) return cached;
  const response = await fetch(request);
  if (response.ok) {
    const cache = await caches.open(CACHE_VERSION);
    await cache.put(request, response.clone());
  }
  return response;
}

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === "navigate") {
    event.respondWith(networkFirst(request).catch(() => caches.match("./renewal.html")));
    return;
  }

  if (url.pathname.endsWith(".json") || url.pathname.endsWith(".js") || url.pathname.endsWith(".css")) {
    event.respondWith(networkFirst(request));
    return;
  }

  event.respondWith(cacheFirst(request));
});
