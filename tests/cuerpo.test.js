const test = require('node:test');
const assert = require('node:assert');
const { Readable } = require('node:stream');
const { leerCuerpo } = require('../src/app');

test('leerCuerpo conserva una tilde partida entre dos trozos de la petición', async () => {
  const bytes = Buffer.from('{"nombre":"José"}');
  const corte = bytes.indexOf(0xc3) + 1;
  const peticion = Readable.from([bytes.subarray(0, corte), bytes.subarray(corte)], { objectMode: false });
  assert.deepStrictEqual(await leerCuerpo(peticion), { nombre: 'José' });
});
