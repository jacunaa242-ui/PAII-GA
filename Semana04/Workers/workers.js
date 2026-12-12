const campoLimite = document.getElementById('limite');
const botonIniciar = document.getElementById('btnIniciar');
const botonCancelar = document.getElementById('btnCancelar');
const barraProgreso = document.getElementById('progreso');
const estado = document.getElementById('estado');
const resultado = document.getElementById('resultado');

let worker = null;

function terminarWorker() {
  if (worker) {
    worker.terminate();
    worker = null;
  }

  botonIniciar.disabled = false;
  botonCancelar.disabled = true;
}

function iniciarCalculo() {
  const limite = Number(campoLimite.value);

  if (!campoLimite.reportValidity()) {
    return;
  }

  if (typeof Worker === 'undefined') {
    estado.textContent = 'Este navegador no es compatible con Web Workers.';
    return;
  }

  try {
    worker = new Worker('calculoWorker.js');
  } catch (error) {
    estado.textContent = `No se pudo iniciar el Worker: ${error.message}`;
    return;
  }

  botonIniciar.disabled = true;
  botonCancelar.disabled = false;
  barraProgreso.value = 0;
  resultado.textContent = '';
  estado.textContent = 'Iniciando cálculo en segundo plano...';

  worker.addEventListener('message', (event) => {
    const mensaje = event.data;

    if (mensaje.tipo === 'progreso') {
      barraProgreso.value = mensaje.porcentaje;
      estado.textContent = `Calculando... ${Math.floor(mensaje.porcentaje)}%`;
    } else if (mensaje.tipo === 'resultado') {
      barraProgreso.value = 100;
      resultado.textContent =
        `La suma de 1 a ${mensaje.limite.toLocaleString('es')} es ${mensaje.suma.toLocaleString('es')}.`;
      estado.textContent = 'Cálculo completado.';
      terminarWorker();
    } else if (mensaje.tipo === 'error') {
      estado.textContent = mensaje.mensaje;
      terminarWorker();
    }
  });

  worker.addEventListener('error', () => {
    estado.textContent = 'Ocurrió un error durante el cálculo.';
    terminarWorker();
  });

  worker.postMessage(limite);
}

botonIniciar.addEventListener('click', iniciarCalculo);
botonCancelar.addEventListener('click', () => {
  terminarWorker();
  estado.textContent = 'Cálculo cancelado.';
});
