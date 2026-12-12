const claveNombre = 'nombre';
const campoNombre = document.getElementById('nombre');
const botonGuardar = document.getElementById('btnGuardar');
const botonBorrar = document.getElementById('btnBORRAR');
const vistaLocal = document.getElementById('local-storage');
const vistaSesion = document.getElementById('session-storage');
const resultado = document.getElementById('resultado');

const almacenamientos = [
  {
    nombre: 'Local Storage',
    obtener: () => window.localStorage,
    vista: vistaLocal
  },
  {
    nombre: 'Session Storage',
    obtener: () => window.sessionStorage,
    vista: vistaSesion
  }
];

function describirError(error) {
  if (error.name === 'QuotaExceededError') {
    return 'el almacenamiento está lleno';
  }

  if (error.name === 'SecurityError') {
    return 'el navegador bloqueó el acceso al almacenamiento';
  }

  return 'ocurrió un error de almacenamiento';
}

function actualizarVistas() {
  const errores = [];

  almacenamientos.forEach((almacenamiento) => {
    try {
      almacenamiento.vista.textContent =
        almacenamiento.obtener().getItem(claveNombre) || 'Sin datos guardados';
    } catch (error) {
      almacenamiento.vista.textContent = 'No disponible';
      console.error(`Error al leer ${almacenamiento.nombre}:`, error);
      errores.push(`${almacenamiento.nombre}: ${describirError(error)}`);
    }
  });

  if (errores.length > 0) {
    resultado.textContent = `No se pudo leer ${errores.join('; ')}.`;
  }

  return errores;
}

function guardarNombre() {
  const nombre = campoNombre.value.trim();

  if (!nombre) {
    resultado.textContent = 'Escribe un nombre antes de guardar.';
    campoNombre.focus();
    return;
  }

  const errores = [];

  almacenamientos.forEach((almacenamiento) => {
    try {
      almacenamiento.obtener().setItem(claveNombre, nombre);
    } catch (error) {
      console.error(`Error al guardar en ${almacenamiento.nombre}:`, error);
      errores.push(`${almacenamiento.nombre}: ${describirError(error)}`);
    }
  });

  const erroresLectura = actualizarVistas();

  if (errores.length > 0) {
    resultado.textContent = `El nombre no se pudo guardar en ${errores.join('; ')}.`;
  } else if (erroresLectura.length > 0) {
    resultado.textContent = `Nombre guardado, pero no se pudo confirmar su lectura en ${erroresLectura.join('; ')}.`;
  } else {
    resultado.textContent = 'Nombre guardado en Local Storage y Session Storage.';
  }
}

function borrarNombre() {
  const errores = [];

  almacenamientos.forEach((almacenamiento) => {
    try {
      almacenamiento.obtener().removeItem(claveNombre);
    } catch (error) {
      console.error(`Error al borrar de ${almacenamiento.nombre}:`, error);
      errores.push(`${almacenamiento.nombre}: ${describirError(error)}`);
    }
  });

  campoNombre.value = '';
  const erroresLectura = actualizarVistas();

  if (errores.length > 0) {
    resultado.textContent = `No se pudo borrar de ${errores.join('; ')}.`;
  } else if (erroresLectura.length > 0) {
    resultado.textContent = `Se borró el nombre, pero no se pudieron confirmar los cambios en ${erroresLectura.join('; ')}.`;
  } else {
    resultado.textContent = 'Nombre borrado de ambos almacenamientos.';
  }
}

botonGuardar.addEventListener('click', guardarNombre);
botonBorrar.addEventListener('click', borrarNombre);

campoNombre.addEventListener('keydown', (event) => {
  if (event.key === 'Enter') {
    guardarNombre();
  }
});

window.addEventListener('storage', (event) => {
  let esAlmacenamientoLocal = false;

  try {
    esAlmacenamientoLocal = event.storageArea === window.localStorage;
  } catch (error) {
    console.error('Error al comprobar Local Storage:', error);
    resultado.textContent = `No se pudo comprobar Local Storage: ${describirError(error)}.`;
    return;
  }

  if (esAlmacenamientoLocal && (event.key === claveNombre || event.key === null)) {
    const errores = actualizarVistas();
    resultado.textContent = errores.length > 0
      ? `Cambio recibido, pero no se pudo actualizar la vista de ${errores.join('; ')}.`
      : 'El valor de Local Storage se actualizó en otra pestaña.';
  }
});

actualizarVistas();
