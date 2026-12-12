const entradaArchivos = document.getElementById('fileInput');
const botonLimpiar = document.getElementById('clearButton');
const contador = document.getElementById('fileCount');
const lista = document.getElementById('fileList');
const estado = document.getElementById('status');

const limiteVistaPrevia = 512 * 1024;
const urlsImagenes = [];
let versionSeleccion = 0;

function formatearTamano(bytes) {
  if (bytes < 1024) {
    return `${bytes} B`;
  }

  return `${(bytes / 1024).toFixed(1)} KB`;
}

function esTexto(archivo) {
  return archivo.type.startsWith('text/')
    || /\.(txt|md|csv|json|xml|html?|css|js)$/i.test(archivo.name);
}

async function leerVistaPrevia(archivo, vista, version) {
  try {
    const texto = await archivo.slice(0, limiteVistaPrevia).text();
    if (version === versionSeleccion) {
      vista.textContent = texto || '(El archivo está vacío.)';
    }
  } catch {
    if (version === versionSeleccion) {
      vista.textContent = 'No se pudo leer este archivo.';
    }
  }
}

function crearTarjeta(archivo, version) {
  const tarjeta = document.createElement('li');
  tarjeta.className = 'file-card';

  const nombre = document.createElement('h3');
  nombre.className = 'file-name';
  nombre.textContent = archivo.name;

  const detalles = document.createElement('p');
  detalles.className = 'preview-note';
  const fecha = archivo.lastModified
    ? new Date(archivo.lastModified).toLocaleString('es')
    : 'No disponible';
  detalles.textContent =
    `${formatearTamano(archivo.size)} · ${archivo.type || 'Tipo desconocido'} · Modificado: ${fecha}`;

  tarjeta.append(nombre, detalles);

  if (archivo.type.startsWith('image/')) {
    const imagen = document.createElement('img');
    imagen.className = 'image-preview';
    imagen.alt = `Vista previa de ${archivo.name}`;
    const url = URL.createObjectURL(archivo);
    urlsImagenes.push(url);
    imagen.src = url;
    tarjeta.appendChild(imagen);
  } else if (esTexto(archivo)) {
    const titulo = document.createElement('p');
    titulo.className = 'preview-heading';
    titulo.textContent = archivo.size > limiteVistaPrevia
      ? 'Vista previa (primeros 512 KB)'
      : 'Vista previa';

    const vista = document.createElement('pre');
    vista.className = 'text-preview';
    vista.textContent = 'Leyendo archivo...';
    tarjeta.append(titulo, vista);
    leerVistaPrevia(archivo, vista, version);
  } else {
    const mensaje = document.createElement('p');
    mensaje.className = 'preview-note';
    mensaje.textContent = 'No hay una vista previa para este tipo de archivo.';
    tarjeta.appendChild(mensaje);
  }

  return tarjeta;
}

function mostrarArchivos() {
  versionSeleccion += 1;
  urlsImagenes.forEach((url) => URL.revokeObjectURL(url));
  urlsImagenes.length = 0;
  lista.replaceChildren();

  const archivos = Array.from(entradaArchivos.files);
  const version = versionSeleccion;
  const cantidad = archivos.length;

  contador.textContent = cantidad === 0
    ? 'Ningún archivo seleccionado'
    : `${cantidad} ${cantidad === 1 ? 'archivo' : 'archivos'} seleccionado${cantidad === 1 ? '' : 's'}`;
  botonLimpiar.disabled = cantidad === 0;

  archivos.forEach((archivo) => {
    lista.appendChild(crearTarjeta(archivo, version));
  });

  estado.textContent = cantidad === 0
    ? 'No hay archivos seleccionados.'
    : `${cantidad} ${cantidad === 1 ? 'archivo seleccionado' : 'archivos seleccionados'}.`;
}

function limpiarSeleccion() {
  entradaArchivos.value = '';
  mostrarArchivos();
  entradaArchivos.focus();
  estado.textContent = 'Selección limpiada.';
}

entradaArchivos.addEventListener('change', mostrarArchivos);
botonLimpiar.addEventListener('click', limpiarSeleccion);
