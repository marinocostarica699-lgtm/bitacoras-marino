// Service Worker — guarda la app en la tableta para que abra sin internet
const CACHE = 'bitacoras-marino-v1';
const ARCHIVOS = [
  './',
  './index.html',
  './manifest.json'
];

// Al instalar: guardar los archivos de la app
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARCHIVOS)));
  self.skipWaiting();
});

// Al activar: limpiar versiones viejas
self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(
      keys.filter(k => k !== CACHE).map(k => caches.delete(k))
    ))
  );
  self.clients.claim();
});

// Al pedir un archivo: si es la app, servir desde caché (funciona sin internet).
// Las llamadas al Apps Script (/exec) NO se cachean: van siempre a la red.
self.addEventListener('fetch', e => {
  const url = e.request.url;
  // No interceptar las llamadas a Google Apps Script
  if (url.includes('script.google.com')) return;
  // Para los archivos de la app: caché primero, red como respaldo
  e.respondWith(
    caches.match(e.request).then(resp => resp || fetch(e.request))
  );
});
