// Pruebas de docs/specs/002-ver-reservas.md
const test = require('node:test');
const assert = require('node:assert');
const { levantarApp } = require('./apoyo');

const app = levantarApp();
test.beforeEach(async () => {
  await app.reservar({ inicio: '15:00', fin: '16:00' });
  await app.reservar({ inicio: '10:00', fin: '11:00' });
});

test('CA-01 · devuelve solo las horas ocupadas, ordenadas por inicio', async () => {
  assert.deepStrictEqual(await app.pedir('GET', '/api/salas/1/reservas?fecha=2030-01-08'), {
    estado: 200,
    datos: [{ inicio: '10:00', fin: '11:00' }, { inicio: '15:00', fin: '16:00' }],
  });
});

test('CA-02 · devuelve una lista vacía si ese día o esa sala no tiene reservas', async () => {
  for (const ruta of ['/api/salas/1/reservas?fecha=2030-01-09', '/api/salas/2/reservas?fecha=2030-01-08']) {
    assert.deepStrictEqual(await app.pedir('GET', ruta), { estado: 200, datos: [] }, ruta);
  }
});

test('CA-03 · responde 404 si la sala no existe', async () => {
  for (const sala of ['99', 'abc']) {
    assert.deepStrictEqual(await app.pedir('GET', `/api/salas/${sala}/reservas?fecha=2030-01-08`), {
      estado: 404,
      datos: { error: 'La sala no existe' },
    }, sala);
  }
});

test('CA-04 · responde 400 si falta la fecha o no es válida', async () => {
  for (const consulta of ['', '?fecha=08/01/2030', '?fecha=2030-02-30']) {
    assert.deepStrictEqual(await app.pedir('GET', `/api/salas/1/reservas${consulta}`), {
      estado: 400,
      datos: { error: 'Indica una fecha válida (AAAA-MM-DD)' },
    }, consulta);
  }
});
