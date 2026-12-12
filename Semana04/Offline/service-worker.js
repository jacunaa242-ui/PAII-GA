const CACHE_NAME = 'offline-demo-v1';
const FILES_TO_CACHE = ['./', './index.html', './styles.css', './offline.js'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(FILES_TO_CACHE))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((cacheNames) => Promise.all(
        cacheNames
          .filter((name) => name.startsWith('offline-demo-') && name !== CACHE_NAME)
          .map((name) => caches.delete(name))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const solicitud = event.request;
  const url = new URL(solicitud.url);

  if (solicitud.method !== 'GET' || url.origin !== self.location.origin) {
    return;
  }

  event.respondWith(
    caches.open(CACHE_NAME).then(async (cache) => {
      const respuestaGuardada = await cache.match(solicitud);
      if (respuestaGuardada) {
        return respuestaGuardada;
      }

      let respuesta;
      try {
        respuesta = await fetch(solicitud);
      } catch {
        if (solicitud.mode === 'navigate') {
          const paginaGuardada = await cache.match('./index.html');
          if (paginaGuardada) {
            return paginaGuardada;
          }
        }

        return new Response('Este recurso no está disponible sin conexión.', {
          status: 503,
          statusText: 'Sin conexión'
        });
      }

      if (respuesta.ok && respuesta.type === 'basic') {
        await cache.put(solicitud, respuesta.clone());
      }
      return respuesta;
    })
  );
});
