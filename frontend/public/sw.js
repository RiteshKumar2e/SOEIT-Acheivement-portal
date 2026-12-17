// Minimal service worker: makes the portal installable and keeps a copy of the
// app shell so the installed app still opens without a connection.
// API calls and uploads always go to the network; nothing user-specific is cached.
const CACHE = 'soeit-shell-v2';
const SHELL = ['/', '/manifest.webmanifest', '/icon-192.png', '/icon-512.png'];

self.addEventListener('install', (event) => {
    event.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys()
            .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
            .then(() => self.clients.claim())
    );
});

self.addEventListener('fetch', (event) => {
    const { request } = event;
    if (request.method !== 'GET' || request.mode !== 'navigate') return;
    // Page loads: always try the network first so a new deploy shows up at once.
    event.respondWith(
        fetch(request)
            .then((res) => {
                // Only the home page refreshes the offline copy. Other pages (login, dashboard,
                // 404) have their own title and robots tags, so they must not replace it.
                if (res.ok && new URL(request.url).pathname === '/') {
                    const copy = res.clone();
                    caches.open(CACHE).then((c) => c.put('/', copy));
                }
                return res;
            })
            .catch(() => caches.match('/'))
    );
});
