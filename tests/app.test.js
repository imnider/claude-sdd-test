const test = require('node:test');
const assert = require('node:assert');
const { Readable } = require('node:stream');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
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

test('no busca archivos en carpetas vecinas cuyo nombre empieza por public', async (t) => {
  const buscados = [];
  t.mock.method(fs, 'existsSync', (ruta) => { buscados.push(ruta); return false; });
  const estado = await new Promise((listo, fallo) => {
    http.get(app.base, { path: 'x://h/..\\public-privado\\a.txt' }, (res) => { res.resume(); listo(res.statusCode); }).on('error', fallo);
  });
  assert.strictEqual(estado, 404);
  const publica = path.join(__dirname, '..', 'public') + path.sep;
  assert.deepStrictEqual(buscados.filter((ruta) => !ruta.startsWith(publica)), []);
});
