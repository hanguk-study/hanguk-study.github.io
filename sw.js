// Service worker: lets the installed app open and run without a network connection.
const VERSION = "c1d75b588138";
const SHELL = ["./","index.html","pronunciation.html","manifest.webmanifest","hangul.svg","favicon.svg","icons/icon-192.png","icons/icon-512.png","icons/maskable-512.png","icons/apple-touch-icon.png","audio-list.json","assets/index-B9zBHPny.js","assets/pronunciation-Bbb754F7.js","assets/pwa-BH-8pkQN.js","assets/index-Br2qrZfL.css","assets/pwa-Cv4heABw.css"];
const SHELL_CACHE = `korean-shell-${VERSION}`;
const AUDIO_CACHE = "korean-audio-v1";

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(SHELL_CACHE).then((cache) => cache.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    for (const name of await caches.keys()) {
      if (name.startsWith("korean-shell-") && name !== SHELL_CACHE) await caches.delete(name);
    }
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== location.origin) return;

  // Pronunciation audio: from the phone once saved, otherwise download and keep.
  if (url.pathname.includes("/korean-audio/")) {
    event.respondWith((async () => {
      const cache = await caches.open(AUDIO_CACHE);
      const hit = await cache.match(request, { ignoreSearch: true, ignoreVary: true });
      if (hit) return hit;
      const response = await fetch(request);
      if (response.ok) cache.put(request, response.clone());
      return response;
    })());
    return;
  }

  // Pages: try the network for the newest version, fall back to the saved copy.
  if (request.mode === "navigate") {
    event.respondWith((async () => {
      try {
        const response = await fetch(request);
        if (response.ok) (await caches.open(SHELL_CACHE)).put(request, response.clone());
        return response;
      } catch {
        return (await caches.match(request, { ignoreSearch: true, ignoreVary: true }))
          ?? (await caches.match(url.pathname.endsWith("pronunciation.html") ? "pronunciation.html" : "index.html", { ignoreVary: true }));
      }
    })());
    return;
  }

  // Scripts, styles, icons: saved copy first.
  event.respondWith(caches.match(request, { ignoreSearch: true, ignoreVary: true }).then((hit) => hit ?? fetch(request)));
});
