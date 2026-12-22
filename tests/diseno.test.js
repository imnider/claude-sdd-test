// Pruebas de docs/specs/005-diseno-visual.md
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const PUBLICA = path.join(__dirname, '..', 'public');
const leer = (archivo) => fs.readFileSync(path.join(PUBLICA, archivo), 'utf8');
const archivos = fs.readdirSync(PUBLICA, { recursive: true })
  .map((nombre) => nombre.replaceAll('\\', '/'))
  .filter((nombre) => /\.(html|css|js|svg)$/.test(nombre));

// Líneas de los archivos que cumplen la expresión, para que la falla diga dónde.
function buscar(nombres, expresion) {
  return nombres.flatMap((nombre) => leer(nombre).split('\n')
    .map((linea, i) => `${nombre}:${i + 1} ${linea.trim()}`)
    .filter((linea) => expresion.test(linea.slice(linea.indexOf(' ')))));
}

test('CA-01 · no hay degradados', () => {
  assert.ok(archivos.includes('estilos/tokens.css'));
  assert.deepStrictEqual(buscar(archivos, /(linear|radial|conic)-gradient/), []);
});

test('CA-02 · los colores solo están en tokens.css', () => {
  assert.ok(archivos.includes('estilos/tokens.css'));
  const resto = archivos.filter((nombre) => !['estilos/tokens.css', 'favicon.svg'].includes(nombre));
  assert.deepStrictEqual(buscar(resto, /#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})\b|\b(rgb|hsl)a?\(/i), []);
});

function luminancia(hex) {
  const [r, g, b] = [1, 3, 5]
    .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function contraste(a, b) {
  const [claro, oscuro] = [luminancia(a), luminancia(b)].sort((x, y) => y - x);
  return (claro + 0.05) / (oscuro + 0.05);
}

test('CA-03 · el texto tiene contraste de 4.5 o más en claro y en oscuro', () => {
  const colores = Object.fromEntries([...leer('estilos/tokens.css')
    .matchAll(/--([\w-]+):\s*light-dark\((#[0-9a-f]{6}),\s*(#[0-9a-f]{6})\)/gi)].map((m) => [m[1], [m[2], m[3]]]));
  const salas = ['sala-1', 'sala-2', 'sala-3', 'sala-4'];
  const parejas = [
    ...['tinta', 'tinta-suave', 'error', ...salas].flatMap((texto) => [[texto, 'fondo'], [texto, 'superficie']]),
    ...['error', ...salas].map((fondo) => ['sobre-color', fondo]),
  ];
  for (const [texto, fondo] of parejas) {
    for (const modo of [0, 1]) {
      const valor = contraste(colores[texto][modo], colores[fondo][modo]);
      assert.ok(valor >= 4.5, `${texto} sobre ${fondo} (${modo ? 'oscuro' : 'claro'}): ${valor.toFixed(2)}`);
    }
  }
});

test('CA-04 · aplica el modo guardado y, si no hay uno válido, deja el del sistema', () => {
  const abrirCon = (localStorage) => {
    const documentElement = { dataset: {} };
    vm.runInNewContext(leer('tema.js'), { document: { documentElement }, localStorage });
    return { ...documentElement.dataset };
  };
  assert.deepStrictEqual(abrirCon({ getItem: (clave) => (clave === 'tema' ? 'oscuro' : null) }), { tema: 'oscuro' });
  assert.deepStrictEqual(abrirCon({ getItem: () => 'morado' }), {});
  assert.deepStrictEqual(abrirCon({ getItem: () => { throw new Error('sin acceso'); } }), {});
  assert.match(leer('index.html').split('</head>')[0], /<script src="tema\.js"><\/script>/);
});

test('CA-05 · los campos nativos están dentro de su componente', () => {
  const html = leer('index.html');
  const contar = (expresion) => (html.match(expresion) || []).length;
  assert.strictEqual(contar(/<select /g), 3);
  assert.strictEqual(contar(/<ui-select[^>]*>\s*<select /g), 3);
  assert.strictEqual(contar(/<ui-fecha[^>]*>\s*<input id="fecha" type="date"/g), 1);
  assert.strictEqual(contar(/<ui-numero[^>]*>\s*<input id="asistentes" type="number"/g), 1);
});

test('CA-06 · toda animación usa un token de duración, que vale 0s con movimiento reducido', () => {
  const hojas = archivos.filter((nombre) => nombre.endsWith('.css'));
  const declaraciones = hojas.flatMap((nombre) => leer(nombre).match(/(?<![\w-])(transition|animation):[^;]+;/g) || []);
  assert.ok(declaraciones.length > 0);
  assert.deepStrictEqual(declaraciones.filter((d) => !/:\s*none;/.test(d) && !d.includes('var(--t-')), []);

  const tokens = leer('estilos/tokens.css');
  const nombres = new Set(tokens.match(/--t-[\w-]+(?=:)/g));
  const reducido = tokens.slice(tokens.indexOf('prefers-reduced-motion: reduce'));
  for (const nombre of nombres) assert.ok(reducido.includes(`${nombre}: 0s;`), nombre);
});
