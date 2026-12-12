const botonUbicacion = document.getElementById('btnObtenerUbicacion');
const textoUbicacion = document.getElementById('ubicacion');

botonUbicacion.addEventListener('click', () => {
  if (!navigator.geolocation) {
    textoUbicacion.textContent = window.isSecureContext
      ? 'Este navegador no permite acceder a la geolocalización.'
      : 'La geolocalización requiere una conexión segura (HTTPS o localhost).';
    return;
  }

  botonUbicacion.disabled = true;
  textoUbicacion.textContent = 'Solicitando permiso y obteniendo tu ubicación...';

  navigator.geolocation.getCurrentPosition(
    (posicion) => {
      const { latitude, longitude, accuracy } = posicion.coords;
      textoUbicacion.textContent =
        `Latitud: ${latitude.toFixed(6)}° · ` +
        `Longitud: ${longitude.toFixed(6)}° · ` +
        `Precisión aproximada: ${Math.round(accuracy)} m`;
      botonUbicacion.disabled = false;
    },
    (error) => {
      const mensajesError = {
        1: 'No se concedió permiso para acceder a la ubicación.',
        2: 'No fue posible determinar la ubicación. Inténtalo de nuevo.',
        3: 'Se agotó el tiempo de espera al intentar obtener la ubicación.'
      };

      textoUbicacion.textContent =
        mensajesError[error.code] || 'Ocurrió un error al obtener la ubicación.';
      botonUbicacion.disabled = false;
    },
    {
      enableHighAccuracy: false,
      timeout: 15000,
      maximumAge: 0
    }
  );
});
