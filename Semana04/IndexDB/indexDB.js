const nombreBaseDatos = 'CatalogoProductos';
const versionBaseDatos = 1;
const nombreAlmacen = 'productos';

const formulario = document.getElementById('formProducto');
const campoNombre = document.getElementById('producto_nombre');
const campoPrecio = document.getElementById('producto_precio');
const botonGuardar = document.getElementById('btnGuardar');
const botonBorrar = document.getElementById('btnBORRAR');
const listaProductos = document.getElementById('listaProductos');
const estadoVacio = document.getElementById('estadoVacio');
const contadorProductos = document.getElementById('contadorProductos');
const resultado = document.getElementById('resultado');

let baseDatos = null;

function mostrarEstado(mensaje, tipo) {
  resultado.textContent = mensaje;
  resultado.dataset.type = tipo || 'info';
}

function describirError(error) {
  return error && error.message
    ? error.message
    : 'Error desconocido de IndexedDB.';
}

function habilitarControles(habilitados) {
  botonGuardar.disabled = !habilitados;
  botonBorrar.disabled = !habilitados;
}

function crearElementoProducto(producto) {
  const elemento = document.createElement('li');
  elemento.className = 'product';

  const detalles = document.createElement('div');
  const nombre = document.createElement('p');
  nombre.className = 'product-name';
  nombre.textContent = producto.nombre;

  const precio = document.createElement('p');
  precio.className = 'product-price';
  precio.textContent = `Precio: ${Number(producto.precio).toFixed(2)}`;

  const botonEliminar = document.createElement('button');
  botonEliminar.className = 'delete-product';
  botonEliminar.type = 'button';
  botonEliminar.textContent = 'Eliminar';
  botonEliminar.setAttribute('aria-label', `Eliminar ${producto.nombre}`);
  botonEliminar.addEventListener('click', () => eliminarProducto(producto.id));

  detalles.append(nombre, precio);
  elemento.append(detalles, botonEliminar);
  return elemento;
}

function mostrarProductos(productos) {
  listaProductos.replaceChildren();

  productos.forEach((producto) => {
    listaProductos.appendChild(crearElementoProducto(producto));
  });

  estadoVacio.hidden = productos.length > 0;
  contadorProductos.textContent =
    `${productos.length} ${productos.length === 1 ? 'producto' : 'productos'}`;
}

function cargarProductos() {
  if (!baseDatos) {
    mostrarEstado('La base de datos no está disponible. Recarga la página para volver a conectar.', 'error');
    return;
  }

  let transaccion;

  try {
    transaccion = baseDatos.transaction(nombreAlmacen, 'readonly');
    const solicitud = transaccion.objectStore(nombreAlmacen).getAll();

    solicitud.onsuccess = () => {
      mostrarProductos(solicitud.result);
    };

    transaccion.onabort = () => {
      mostrarEstado(`No se pudieron cargar los productos: ${describirError(transaccion.error)}.`, 'error');
    };
  } catch (error) {
    mostrarEstado(`No se pudieron cargar los productos: ${describirError(error)}.`, 'error');
  }
}

function ejecutarEscritura(accion, alCompletar) {
  if (!baseDatos) {
    mostrarEstado('La base de datos no está disponible. Recarga la página para volver a conectar.', 'error');
    return;
  }

  let transaccion;
  let errorSincrono = false;

  try {
    transaccion = baseDatos.transaction(nombreAlmacen, 'readwrite');
    transaccion.oncomplete = () => {
      alCompletar();
      cargarProductos();
    };
    transaccion.onabort = () => {
      if (!errorSincrono) {
        mostrarEstado(`No se pudo completar la operación: ${describirError(transaccion.error)}.`, 'error');
      }
    };

    accion(transaccion.objectStore(nombreAlmacen));
  } catch (error) {
    errorSincrono = true;
    if (transaccion) {
      transaccion.abort();
    }
    mostrarEstado(`No se pudo completar la operación: ${describirError(error)}.`, 'error');
  }
}

function guardarProducto(event) {
  event.preventDefault();

  const nombre = campoNombre.value.trim();
  const precio = campoPrecio.valueAsNumber;

  if (!nombre) {
    mostrarEstado('Escribe el nombre del producto.', 'error');
    campoNombre.focus();
    return;
  }

  if (!Number.isFinite(precio) || precio < 0) {
    mostrarEstado('Ingresa un precio válido igual o mayor que cero.', 'error');
    campoPrecio.focus();
    return;
  }

  ejecutarEscritura(
    (almacen) => almacen.add({
      nombre,
      precio,
      creadoEn: new Date().toISOString()
    }),
    () => {
      formulario.reset();
      campoNombre.focus();
      mostrarEstado(`Producto "${nombre}" guardado correctamente.`, 'success');
    }
  );
}

function eliminarProducto(id) {
  ejecutarEscritura(
    (almacen) => almacen.delete(id),
    () => mostrarEstado('Producto eliminado correctamente.', 'success')
  );
}

function borrarTodosLosProductos() {
  if (!baseDatos || !window.confirm('¿Deseas eliminar todos los productos guardados?')) {
    return;
  }

  ejecutarEscritura(
    (almacen) => almacen.clear(),
    () => mostrarEstado('Se eliminaron todos los productos.', 'success')
  );
}

function abrirBaseDatos() {
  if (!window.indexedDB) {
    habilitarControles(false);
    mostrarEstado('Este navegador no tiene disponible la API IndexedDB.', 'error');
    return;
  }

  let solicitud;

  try {
    solicitud = window.indexedDB.open(nombreBaseDatos, versionBaseDatos);
  } catch (error) {
    mostrarEstado(`No se pudo abrir la base de datos: ${describirError(error)}.`, 'error');
    return;
  }

  solicitud.onupgradeneeded = (event) => {
    const db = event.target.result;

    if (!db.objectStoreNames.contains(nombreAlmacen)) {
      db.createObjectStore(nombreAlmacen, {
        keyPath: 'id',
        autoIncrement: true
      });
    }
  };

  solicitud.onsuccess = (event) => {
    baseDatos = event.target.result;
    baseDatos.onversionchange = () => {
      baseDatos.close();
      baseDatos = null;
      habilitarControles(false);
      mostrarEstado('La base de datos cambió de versión. Recarga la página para continuar.', 'error');
    };

    habilitarControles(true);
    mostrarEstado('Base de datos lista.', 'success');
    cargarProductos();
  };

  solicitud.onerror = () => {
    mostrarEstado(`No se pudo abrir la base de datos: ${describirError(solicitud.error)}.`, 'error');
  };

  solicitud.onblocked = () => {
    mostrarEstado('La conexión está bloqueada. Cierra otras pestañas de esta aplicación e inténtalo de nuevo.', 'error');
  };
}

formulario.addEventListener('submit', guardarProducto);
botonBorrar.addEventListener('click', borrarTodosLosProductos);
abrirBaseDatos();
