self.addEventListener('message', (event) => {
  const limite = Number(event.data);

  if (!Number.isSafeInteger(limite) || limite < 1 || limite > 50000000) {
    self.postMessage({
      tipo: 'error',
      mensaje: 'Ingresa un número entero entre 1 y 50 000 000.'
    });
    return;
  }

  let suma = 0;

  for (let numero = 1; numero <= limite; numero += 1) {
    suma += numero;

    if (numero % 1000000 === 0 || numero === limite) {
      self.postMessage({
        tipo: 'progreso',
        porcentaje: (numero / limite) * 100
      });
    }
  }

  self.postMessage({
    tipo: 'resultado',
    limite,
    suma
  });
});
