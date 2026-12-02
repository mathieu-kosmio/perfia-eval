// Service Worker basique pour PerfIA : cache les assets statiques pour un chargement rapide hors ligne.
const CACHE = "perfia-v1";
const ASSETS = [
  "/",
  "/css/perfia.css",
  "/js/ui.js",
  "/js/scoring.js",
  "/js/app.js",
  "/vendor/qrcode.js",
  "/favicon.svg",
  "/assets/logos/perfia-sombre.svg",
  "/assets/logos/perfia-blanc.svg",
  "/assets/logos/logo-kosmio.svg",
  "/assets/logos/xylofutur.png",
  "/content/referentiel.json",
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  // Cache-first pour les assets statiques, network-first pour l'API.
  if (url.pathname.startsWith("/api/")) return;
  e.respondWith(
    caches.match(e.request).then((hit) => hit || fetch(e.request).then((res) => {
      if (res.ok && e.request.method === "GET") {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(e.request, copy));
      }
      return res;
    }).catch(() => caches.match("/")))
  );
});
