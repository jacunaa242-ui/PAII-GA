const zonas = document.querySelectorAll('[data-dropzone]');
const elementosArrastrables = document.querySelectorAll('[data-draggable]');
const estado = document.getElementById('status');
let elementoArrastrado = null;
let elementoSeleccionado = null;

function actualizarColumnas() {
  zonas.forEach((zona) => {
    const cantidad = zona.querySelectorAll('[data-draggable]').length;
    const contador = document.querySelector(`[data-count-for="${zona.id}"]`);
    const espacioVacio = zona.querySelector('.empty-state');

    if (contador) {
      contador.textContent = String(cantidad);
      contador.setAttribute('aria-label', `${cantidad} ${cantidad === 1 ? 'tarea' : 'tareas'}`);
    }

    if (espacioVacio) {
      espacioVacio.hidden = cantidad > 0;
    }
  });
}

function limpiarArrastre() {
  zonas.forEach((zona) => zona.classList.remove('is-over'));

  if (elementoArrastrado) {
    elementoArrastrado.classList.remove('is-dragging');
    elementoArrastrado = null;
  }
}

function moverElemento(elemento, zonaDestino) {
  if (!elemento || !zonaDestino || elemento.parentElement === zonaDestino) {
    return false;
  }

  zonaDestino.appendChild(elemento);
  actualizarColumnas();
  return true;
}

elementosArrastrables.forEach((elemento) => {
  elemento.addEventListener('dragstart', (event) => {
    elementoArrastrado = event.currentTarget;
    event.dataTransfer.effectAllowed = 'move';
    event.dataTransfer.setData('text/plain', elementoArrastrado.id);
    elementoArrastrado.classList.add('is-dragging');
    estado.textContent = 'Arrastrando tarea. Suéltala en la columna que prefieras.';
  });

  elemento.addEventListener('dragend', limpiarArrastre);

  elemento.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && elementoSeleccionado === elemento) {
      elementoSeleccionado = null;
      elemento.setAttribute('aria-pressed', 'false');
      elemento.classList.remove('is-selected');
      estado.textContent = 'Movimiento cancelado.';
      event.preventDefault();
      event.stopPropagation();
      return;
    }

    if (event.key !== 'Enter' && event.key !== ' ') {
      return;
    }

    event.preventDefault();
    event.stopPropagation();

    if (elementoSeleccionado === elemento) {
      estado.textContent = 'Elige una columna de destino o pulsa Escape para cancelar.';
      return;
    }

    if (elementoSeleccionado) {
      elementoSeleccionado.setAttribute('aria-pressed', 'false');
      elementoSeleccionado.classList.remove('is-selected');
    }

    elementoSeleccionado = elemento;
    elemento.setAttribute('aria-pressed', 'true');
    elemento.classList.add('is-selected');
    estado.textContent = 'Tarea seleccionada. Pulsa Enter o Espacio en la columna de destino, o Escape para cancelar.';

    const otraZona = Array.from(zonas).find((zona) => zona !== elemento.parentElement);
    if (otraZona) {
      otraZona.focus();
    }
  });
});

zonas.forEach((zona) => {
  zona.addEventListener('dragover', (event) => {
    if (!elementoArrastrado) {
      return;
    }

    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
    zona.classList.add('is-over');
  });

  zona.addEventListener('dragleave', (event) => {
    if (!event.relatedTarget || !zona.contains(event.relatedTarget)) {
      zona.classList.remove('is-over');
    }
  });

  zona.addEventListener('drop', (event) => {
    event.preventDefault();
    zona.classList.remove('is-over');

    if (!elementoArrastrado) {
      return;
    }

    const seMovio = moverElemento(elementoArrastrado, zona);
    estado.textContent = seMovio
      ? `Tarea movida a ${zona.getAttribute('aria-label')}.`
      : 'La tarea ya está en esta columna.';
    limpiarArrastre();
  });

  zona.addEventListener('keydown', (event) => {
    if (!elementoSeleccionado) {
      return;
    }

    if (event.key === 'Escape') {
      const elementoCancelado = elementoSeleccionado;
      elementoCancelado.setAttribute('aria-pressed', 'false');
      elementoCancelado.classList.remove('is-selected');
      elementoSeleccionado = null;
      estado.textContent = 'Movimiento cancelado.';
      elementoCancelado.focus();
      event.preventDefault();
      return;
    }

    if (event.key !== 'Enter' && event.key !== ' ') {
      return;
    }

    event.preventDefault();
    const elementoMovido = elementoSeleccionado;
    const seMovio = moverElemento(elementoMovido, zona);
    elementoMovido.setAttribute('aria-pressed', 'false');
    elementoMovido.classList.remove('is-selected');
    elementoSeleccionado = null;
    estado.textContent = seMovio
      ? `Tarea movida a ${zona.getAttribute('aria-label')}.`
      : 'La tarea ya está en esta columna.';
    elementoMovido.focus();
  });
});

actualizarColumnas();
