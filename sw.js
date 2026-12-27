// NORSK service worker: the site keeps working offline, and always asks the network first
// so a new version appears right after you publish it.
const CACHE = "norsk-v1";
const ASSETS = [
  "./", "index.html", "style.css", "froya.css", "flyt.css", "manifest.webmanifest",
  "lib.js", "vocab.js", "engine.js", "reference.js",
  "lesson0.js", "lesson1.js", "lesson2.js", "lesson3.js", "lesson4.js", "lesson5.js", "lesson6.js", "lesson7.js", "lesson8.js",
  "extras.js", "app.js", "pages.js", "froya.js", "flytcards.js", "flyt.js",
  "fonts/literata-latin-wght-normal.woff2", "fonts/literata-latin-wght-italic.woff2", "fonts/schibsted-grotesk-latin-wght-normal.woff2",
  "cat-idle.png", "cat-happy.png", "cat-oops.png", "cat-proud.png", "cat-disappointed.png",
  "troll-idle.png", "troll-smug.png", "troll-shock.png",
  "favicon-32.png", "apple-touch-icon.png", "icon-192.png", "icon-512.png", "icon-maskable-512.png"
];

self.addEventListener("install", e => {
  e.waitUntil(
    caches.open(CACHE)
      .then(c => Promise.all(ASSETS.map(a => c.add(new Request(a, { cache: "reload" })).catch(() => { }))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  e.respondWith(
    fetch(req, { cache: "no-cache" })
      .then(res => {
        if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)).catch(() => { }); }
        return res;
      })
      .catch(() => caches.match(req).then(hit => hit || (req.mode === "navigate" ? caches.match("index.html") : null) || Response.error()))
  );
});
