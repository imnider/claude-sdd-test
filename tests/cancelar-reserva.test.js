// Pruebas de docs/specs/003-cancelar-reserva.md
const test = require('node:test');
const assert = require('node:assert');
const { levantarApp } = require('./apoyo');

const app = levantarApp();
let codigo;
test.beforeEach(async () => {
  codigo = (await app.reservar()).datos.codigo;
});
const cancelar = (valor) => app.pedir('DELETE', `/api/reservas/${valor}`);

test('CA-01 · cancela con el código antes de que empiece', async () => {
  assert.deepStrictEqual(await cancelar(codigo), { estado: 200, datos: { estado: 'cancelada' } });
});

test('CA-02 · al cancelar, el horario queda libre', async () => {
  await cancelar(codigo);
  assert.strictEqual((await app.reservar()).estado, 201);
});

test('CA-03 · responde 404 con un código desconocido o ya cancelado', async () => {
  assert.strictEqual((await cancelar(codigo)).estado, 200);
  for (const valor of ['00000000', codigo]) {
    assert.deepStrictEqual(await cancelar(valor), {
      estado: 404,
      datos: { error: 'No existe una reserva con ese código' },
    });
  }
});

test('CA-04 · responde 409 si la reserva ya empezó', async () => {
  for (const hora of ['2030-01-08T10:00', '2030-01-08T12:00']) {
    app.hora = hora;
    assert.deepStrictEqual(await cancelar(codigo), {
      estado: 409,
      datos: { error: 'La reserva ya empezó y no se puede cancelar' },
    }, hora);
  }
});
