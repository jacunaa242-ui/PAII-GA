const indicador = document.getElementById('connectionIndicator');
const estadoConexion = document.getElementById('connectionState');
const mensajeConexion = document.getElementById('connectionMessage');
const estadoCache = document.getElementById('cacheStatus');

function actualizarConexion() {
  const conectado = navigator.onLine;

  indicador.classList.toggle('is-online', conectado);
  indicador.classList.toggle('is-offline', !conectado);
  estadoConexion.textContent = conectado ? 'En línea' : 'Sin conexión';
  mensajeConexion.textContent = conectado
    ? 'El navegador indica que hay conexión de red.'
    : 'No hay conexión de red. La página puede seguir disponible desde la caché.';
}

actualizarConexion();
window.addEventListener('online', actualizarConexion);
window.addEventListener('offline', actualizarConexion);

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('./service-worker.js')
    .then(() => navigator.serviceWorker.ready)
    .then(() => {
      estadoCache.textContent = 'Modo sin conexión activo. Esta página y sus estilos están guardados en el navegador.';
    })
    .catch((error) => {
      console.error('No se pudo activar el modo sin conexión:', error);
      estadoCache.textContent = 'No se pudo activar el modo sin conexión. Abre la página con HTTPS o desde localhost.';
    });
} else {
  estadoCache.textContent = 'Este navegador no es compatible con Service Workers.';
}
