// Pruebas de docs/specs/001-crear-reserva.md
const test = require('node:test');
const assert = require('node:assert');
const { levantarApp } = require('./apoyo');

const app = levantarApp();

test('CA-01 · crea reservas contiguas o en otra sala y no devuelve datos personales', async () => {
  assert.strictEqual((await app.reservar()).estado, 201);
  const casos = [
    { salaId: 1, inicio: '11:00', fin: '12:00' },
    { salaId: 1, inicio: '09:00', fin: '10:00' },
    { salaId: 2, inicio: '10:00', fin: '11:00' },
  ];
  for (const caso of casos) {
    const { estado, datos } = await app.reservar(caso);
    assert.strictEqual(estado, 201);
    const { codigo, ...resto } = datos;
    assert.match(codigo, /^[0-9a-f]{8}$/);
    assert.deepStrictEqual(resto, { ...caso, fecha: '2030-01-08', asistentes: 4 });
  }
});

test('CA-01 · acepta los límites de horario, duración y anticipación', async () => {
  const casos = [
    { inicio: '08:00', fin: '12:00' },
    { inicio: '14:00', fin: '18:00' },
    { fecha: '2030-01-07', inicio: '09:00', fin: '10:00' },
    { fecha: '2030-03-08' },
  ];
  for (const caso of casos) assert.strictEqual((await app.reservar(caso)).estado, 201, JSON.stringify(caso));
});

test('CA-02 · rechaza con 409 los cruces en la misma sala', async () => {
  assert.strictEqual((await app.reservar()).estado, 201);
  for (const [inicio, fin] of [['10:00', '11:00'], ['10:30', '11:30'], ['09:30', '10:30'], ['09:00', '12:00']]) {
    assert.deepStrictEqual(
      await app.reservar({ inicio, fin }),
      { estado: 409, datos: { error: 'La sala ya está reservada en ese horario' } },
      `${inicio} a ${fin}`,
    );
  }
});

test('CA-03 · rechaza más asistentes que la capacidad de la sala', async () => {
  assert.deepStrictEqual(await app.reservar({ salaId: 3, asistentes: 5 }), {
    estado: 400,
    datos: { error: 'La sala tiene capacidad para 4 personas' },
  });
});

test('CA-04 · rechaza fines de semana, horas fuera de horario, bloques y duraciones no permitidas', async () => {
  const casos = [
    { fecha: '2030-01-12' },
    { fecha: '2030-01-13' },
    { inicio: '07:30', fin: '08:30' },
    { inicio: '17:30', fin: '18:30' },
    { inicio: '10:15', fin: '11:00' },
    { inicio: '10:00', fin: '14:30' },
    { inicio: '11:00', fin: '10:00' },
    { inicio: '10:00', fin: '10:00' },
  ];
  for (const caso of casos) {
    assert.deepStrictEqual(await app.reservar(caso), {
      estado: 400,
      datos: { error: 'Se reserva de lunes a viernes, de 08:00 a 18:00, en bloques de 30 minutos y por un máximo de 4 horas' },
    }, JSON.stringify(caso));
  }
});

test('CA-05 · rechaza reservas en el pasado o a más de 60 días', async () => {
  const casos = [{ fecha: '2030-01-04' }, { fecha: '2030-01-07', inicio: '08:00', fin: '09:00' }, { fecha: '2030-03-11' }];
  for (const caso of casos) {
    assert.deepStrictEqual(await app.reservar(caso), {
      estado: 400,
      datos: { error: 'La reserva debe ser desde ahora y hasta 60 días después de hoy' },
    }, JSON.stringify(caso));
  }
});

test('CA-06 · nombra los datos que faltan o no son válidos', async () => {
  assert.deepStrictEqual(await app.reservar({ nombre: undefined, correo: 'ana', asistentes: 0 }), {
    estado: 400,
    datos: { error: 'Revisa estos datos: nombre, correo, asistentes' },
  });
});
