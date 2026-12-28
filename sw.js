// KERO platform service worker: caches the app shell so the platform opens fast and works offline.
// Bump VERSION whenever you publish a new index.html so installed apps pick it up.
const VERSION = "kero-v5";
const SHELL = ["index.html", "manifest.json", "icon-192.png", "icon-512.png", "firebase-config.js", "ai-config.js", "greet.js", "tree.webp"];
const BASE = new URL("./", self.location).pathname;           // e.g. /kerolosbishay10/
const SHELL_PATHS = [BASE, ...SHELL.map((p) => BASE + p)];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(["./", ...SHELL])).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});
self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;                 // Firebase, fonts, etc: always network
  if (url.pathname.endsWith(".pdf") || req.headers.has("range")) return; // big files: network only
  const isNav = req.mode === "navigate";
  if (isNav || SHELL_PATHS.includes(url.pathname)) {
    // network first, fall back to the cached copy when offline
    e.respondWith(
      fetch(req)
        .then((res) => { if (res.ok) { const copy = res.clone(); caches.open(VERSION).then((c) => c.put(req, copy)); } return res; })
        .catch(() => caches.match(req).then((r) => r || (isNav ? caches.match("index.html") : Response.error())))
    );
  }
});
