// Newest version when there is internet, the saved one when there is none (or it is slow)
const CACHE = "adhkar", FILES = ["./", "manifest.json", "icon-192.png", "icon-512.png", "icon-full.png"];
self.addEventListener("install", e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: "reload" }))))); });
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || !url.href.startsWith(self.registration.scope)) return;
  const name = e.request.mode === "navigate" ? self.registration.scope : url.origin + url.pathname;
  const fresh = fetch(name, { cache: "no-cache" }).then(async r => { if (r.ok) await (await caches.open(CACHE)).put(name, r.clone()); return r; });
  e.waitUntil(fresh.catch(() => {}));
  e.respondWith((async () => {
    const saved = await (await caches.open(CACHE)).match(name);
    if (!saved) return fresh;
    const late = new Promise(done => setTimeout(done, 2500, saved));
    return Promise.race([fresh.then(r => r.ok ? r : saved, () => saved), late]);
  })());
});
