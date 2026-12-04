const CACHE_NAME = "cardenal-sancha-fya-offline-v3";
const LOCAL_ASSETS = [
  "./",
  "./index.html",
  "./assets/css/styles.css",
  "./assets/js/data.js",
  "./assets/js/db.js",
  "./assets/js/player.js",
  "./assets/js/app.js",
  "./assets/img/favicon.png",
  "./assets/img/favicon.ico",
  "./assets/img/logo-feyalegria.jpg",
  "./assets/img/himno-mella.png",
  "./assets/img/banner-feyalegria.svg",
  "./assets/img/actividad-informatica.svg",
  "./assets/img/actividad-civica.svg",
  "./assets/audio/himno-duarte.wav",
  "./assets/audio/himno-sanchez.wav",
  "./assets/audio/himno-mella.wav"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(LOCAL_ASSETS)).catch(() => {})
  );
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

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin === self.location.origin) {
    event.respondWith(
      caches.match(req).then((cached) => cached || fetch(req))
    );
  }
});
