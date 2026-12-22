// Pruebas de docs/specs/004-pagina-reservar.md
// Corre public/app.js contra la API real, con un documento mínimo en lugar del navegador (sin dependencias).
const test = require('node:test');
const assert = require('node:assert');
const vm = require('node:vm');
const { levantarApp, RESERVA } = require('./apoyo');

const app = levantarApp();
const CAMPOS = ['sala', 'fecha', 'inicio', 'fin', 'nombre', 'correo', 'asistentes'];

function crearElemento() {
  const escuchas = {};
  return {
    value: '', textContent: '', className: '', children: [],
    append(...hijos) { this.children.push(...hijos); },
    replaceChildren(...hijos) { this.children = hijos; },
    addEventListener(evento, funcion) { escuchas[evento] = funcion; },
    disparar: (evento) => escuchas[evento]({ preventDefault() {} }),
  };
}

// Abre la página y espera a que cargue las salas.
async function abrirPagina() {
  const html = await (await fetch(`${app.base}/`)).text();
  const codigo = await (await fetch(`${app.base}/app.js`)).text();
  const elementos = Object.fromEntries([...html.matchAll(/\bid="([^"]+)"/g)].map((m) => [m[1], crearElemento()]));
  vm.runInNewContext(codigo, {
    document: { getElementById: (id) => elementos[id] || null, createElement: crearElemento },
    fetch: (ruta, opciones) => fetch(app.base + ruta, opciones),
  });
  for (let i = 0; i < 100 && !elementos.sala?.children.length; i++) await new Promise((r) => setTimeout(r, 10));
  return { html, ...elementos };
}

async function llenarYEnviar(pagina) {
  const valores = { ...RESERVA, sala: RESERVA.salaId };
  for (const campo of CAMPOS) pagina[campo].value = String(valores[campo]);
  await pagina.reservar.disparar('submit');
}

async function elegirSalaYFecha(pagina) {
  pagina.sala.value = '1';
  pagina.fecha.value = '2030-01-08';
  await pagina.fecha.disparar('change');
}

test('CA-01 · el formulario tiene los 7 campos con etiqueta y las 4 salas', async () => {
  const pagina = await abrirPagina();
  const formulario = (pagina.html.match(/<form id="reservar"[\s\S]*?<\/form>/) || [''])[0];
  for (const campo of CAMPOS) {
    assert.match(formulario, new RegExp(`<label for="${campo}">[^<]+</label>`));
    assert.match(formulario, new RegExp(`<(input|select) id="${campo}"`));
  }
  assert.strictEqual(pagina.sala.children.length, 4);
});

test('CA-02 · al reservar muestra el código para cancelar', async () => {
  const pagina = await abrirPagina();
  await llenarYEnviar(pagina);
  assert.match(pagina.mensaje.textContent, /^Reserva creada\. Guarda este código para cancelarla: [0-9a-f]{8}$/);
});

test('CA-03 · si la API rechaza la reserva, muestra su mensaje como error', async () => {
  await app.reservar();
  const pagina = await abrirPagina();
  await llenarYEnviar(pagina);
  assert.strictEqual(pagina.mensaje.textContent, 'La sala ya está reservada en ese horario');
  assert.strictEqual(pagina.mensaje.className, 'error');
});

test('CA-03 · el navegador no valida por su cuenta, para que se vea el mensaje de la API', async () => {
  const { html } = await abrirPagina();
  assert.match(html, /<form id="reservar" novalidate>/);
  assert.match(html, /<form id="cancelar" novalidate>/);
});

test('CA-04 · al elegir sala y fecha muestra las horas ocupadas', async () => {
  await app.reservar();
  const pagina = await abrirPagina();
  await elegirSalaYFecha(pagina);
  assert.strictEqual(pagina.ocupadas.textContent, 'Ocupada: 10:00 a 11:00');
});

test('CA-05 · dice que no hay reservas si el día está libre', async () => {
  const pagina = await abrirPagina();
  await elegirSalaYFecha(pagina);
  assert.strictEqual(pagina.ocupadas.textContent, 'Sin reservas ese día');
});

test('CA-06 · cancela con el código', async () => {
  const { codigo } = (await app.reservar()).datos;
  const pagina = await abrirPagina();
  pagina.codigo.value = codigo;
  await pagina.cancelar.disparar('submit');
  assert.strictEqual(pagina.mensaje.textContent, 'Reserva cancelada');
});

test('CA-06 · cancelar otra reserva no quita de la vista el código recién entregado', async () => {
  const otra = (await app.reservar({ inicio: '15:00', fin: '16:00' })).datos.codigo;
  const pagina = await abrirPagina();
  await llenarYEnviar(pagina);
  const reciente = pagina.boleto.codigo;
  pagina.codigo.value = otra;
  await pagina.cancelar.disparar('submit');
  assert.strictEqual(pagina.mensaje.textContent, 'Reserva cancelada');
  assert.strictEqual(pagina.boleto.codigo, reciente);
  pagina.codigo.value = reciente;
  await pagina.cancelar.disparar('submit');
  assert.strictEqual(pagina.boleto.codigo, '');
});
