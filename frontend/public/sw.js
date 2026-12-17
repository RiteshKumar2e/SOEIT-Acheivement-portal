// Minimal service worker: makes the portal installable and keeps a copy of the
// app shell so the installed app still opens without a connection.
// API calls and uploads always go to the network; nothing user-specific is cached.
const CACHE = 'soeit-shell-v1';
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
                if (res.ok) {
                    const copy = res.clone();
                    caches.open(CACHE).then((c) => c.put('/', copy));
                }
                return res;
            })
            .catch(() => caches.match('/'))
    );
});
