// sw.js - Shadowslavedle Service Worker
const CACHE_NAME = 'shadowslavedle-v23';
const STATIC_ASSETS = [
    '/',
    '/style.css?v=16',
    '/widgets.css?v=1',
    '/js/consent-default.js?v=1',
    '/js/streak.js?v=2',
    '/js/share-card.js?v=1',
    '/img/fondo.webp',
    '/img/icon-192.png',
    '/img/icon-512.png',
    '/img/icono.png?v=2',
    '/manifest.json',
    '/faq',
    '/trueNames',
    '/es/faq',
    '/es/trueNames'
];

// Instalación del Service Worker y guardado en caché de recursos estáticos básicos
self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME).then((cache) => {
            // cache.add individual: si un recurso falla, el resto sí se guarda
            return Promise.allSettled(
                STATIC_ASSETS.map((url) =>
                    cache.add(url).catch((err) => console.warn('Cache skip:', url, err))
                )
            );
        })
    );
    self.skipWaiting();
});

// Activación y limpieza de cachés antiguas
self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys().then((keys) => {
            return Promise.all(
                keys.map((key) => {
                    if (key !== CACHE_NAME) {
                        return caches.delete(key);
                    }
                })
            );
        })
    );
    self.clients.claim();
});

// Estrategia de respuesta:
// - Peticiones de API / PHP: Network first (nunca cachear peticiones dinámicas del juego)
// - Recursos estáticos: Stale-while-revalidate / Cache first
self.addEventListener('fetch', (event) => {
    const url = new URL(event.request.url);

    // No interceptar peticiones POST ni peticiones al backend PHP
    if (event.request.method !== 'GET' || url.pathname.endsWith('.php')) {
        return;
    }

    event.respondWith(
        caches.match(event.request).then((cachedResponse) => {
            const fetchPromise = fetch(event.request).then((networkResponse) => {
                if (networkResponse && networkResponse.status === 200 && networkResponse.type === 'basic') {
                    const responseToCache = networkResponse.clone();
                    caches.open(CACHE_NAME).then((cache) => {
                        cache.put(event.request, responseToCache);
                    });
                }
                return networkResponse;
            }).catch(() => cachedResponse);

            return cachedResponse || fetchPromise;
        })
    );
});
