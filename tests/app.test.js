const test = require('node:test');
const assert = require('node:assert');
const { Readable } = require('node:stream');
const fs = require('node:fs');
const { leerCuerpo } = require('../src/app');
const { levantarApp } = require('./apoyo');

const app = levantarApp();

test('leerCuerpo conserva una tilde partida entre dos trozos de la petición', async () => {
  const bytes = Buffer.from('{"nombre":"José"}');
  const corte = bytes.indexOf(0xc3) + 1;
  const peticion = Readable.from([bytes.subarray(0, corte), bytes.subarray(corte)], { objectMode: false });
  assert.deepStrictEqual(await leerCuerpo(peticion), { nombre: 'José' });
});

test('un archivo que no se puede leer no detiene el servidor', { timeout: 3000 }, async (t) => {
  const original = fs.createReadStream;
  t.mock.method(fs, 'createReadStream', () => original('no-existe.html'));
  await assert.rejects(async () => (await fetch(`${app.base}/`)).text());
  assert.strictEqual((await app.pedir('GET', '/api/salud')).estado, 200);
});
