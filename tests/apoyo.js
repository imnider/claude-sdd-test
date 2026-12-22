// Apoyo para las pruebas: levanta la app en un puerto libre con un reloj que la prueba controla.
const test = require('node:test');
const { crearApp } = require('../src/app');
const { limpiarReservas } = require('../src/reservas');

const HOY = '2030-01-07T09:00'; // lunes

const RESERVA = {
  salaId: 1,
  fecha: '2030-01-08',
  inicio: '10:00',
  fin: '11:00',
  nombre: 'Ana',
  correo: 'ana@ejemplo.com',
  asistentes: 4,
};

// Registra el arranque y el cierre. Cada prueba empieza sin reservas y con la hora en HOY.
function levantarApp() {
  const app = { base: '', hora: HOY };
  let servidor;
  test.before(async () => {
    servidor = crearApp({ ahora: () => new Date(app.hora) }).listen(0, '127.0.0.1');
    await new Promise((listo) => servidor.once('listening', listo));
    app.base = `http://127.0.0.1:${servidor.address().port}`;
  });
  test.beforeEach(() => {
    limpiarReservas();
    app.hora = HOY;
  });
  test.after(() => {
    servidor.close();
    servidor.closeAllConnections(); // Una petición colgada no deja colgadas las pruebas.
  });

  // Devuelve { estado, datos } para comparar código HTTP y cuerpo a la vez.
  app.pedir = async (metodo, ruta, cuerpo) => {
    const res = await fetch(app.base + ruta, { method: metodo, body: cuerpo && JSON.stringify(cuerpo) });
    return { estado: res.status, datos: await res.json() };
  };
  // Crea la reserva base con los cambios indicados.
  app.reservar = (cambios) => app.pedir('POST', '/api/reservas', { ...RESERVA, ...cambios });
  return app;
}

module.exports = { levantarApp, RESERVA };
