// La aplicación: recibe cada petición y decide qué responder.
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { listarSalas } = require('./salas');
const { crearReserva, horasOcupadas, cancelarReserva } = require('./reservas');

const CARPETA_PUBLICA = path.join(__dirname, '..', 'public');
const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml' };

function responderJson(res, estado, datos) {
  res.writeHead(estado, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(datos));
}

// Lee el cuerpo JSON de un POST o PUT. Si no es JSON válido, devuelve null.
async function leerCuerpo(req) {
  req.setEncoding('utf8'); // Sin esto, una tilde partida entre dos trozos se daña.
  let texto = '';
  for await (const parte of req) texto += parte;
  try {
    return JSON.parse(texto || '{}');
  } catch {
    return null;
  }
}

function servirArchivo(res, ruta) {
  const archivo = path.join(CARPETA_PUBLICA, ruta === '/' ? 'index.html' : ruta);
  if (!archivo.startsWith(CARPETA_PUBLICA + path.sep) || !fs.existsSync(archivo) || fs.statSync(archivo).isDirectory()) {
    return responderJson(res, 404, { error: 'Ruta no encontrada' });
  }
  res.writeHead(200, { 'Content-Type': TIPOS[path.extname(archivo)] || 'application/octet-stream' });
  fs.createReadStream(archivo).on('error', () => res.destroy()).pipe(res);
}

// Si la operación falló responde su error; si no, los datos con el código de éxito.
function responderResultado(res, resultado, estado, datos) {
  if (resultado.error) return responderJson(res, resultado.estado, { error: resultado.error });
  return responderJson(res, estado, datos);
}

async function manejar(req, res, ahora) {
  const url = new URL(req.url, 'http://localhost');
  const ruta = url.pathname;

  if (req.method === 'GET' && ruta === '/api/salud') {
    return responderJson(res, 200, { estado: 'ok' });
  }
  if (req.method === 'GET' && ruta === '/api/salas') {
    return responderJson(res, 200, listarSalas());
  }
  if (req.method === 'POST' && ruta === '/api/reservas') {
    const resultado = crearReserva(await leerCuerpo(req), ahora());
    return responderResultado(res, resultado, 201, resultado.reserva);
  }
  const deSala = ruta.match(/^\/api\/salas\/([^/]+)\/reservas$/);
  if (req.method === 'GET' && deSala) {
    const resultado = horasOcupadas(deSala[1], url.searchParams.get('fecha'));
    return responderResultado(res, resultado, 200, resultado.horas);
  }
  const deReserva = ruta.match(/^\/api\/reservas\/([^/]+)$/);
  if (req.method === 'DELETE' && deReserva) {
    return responderResultado(res, cancelarReserva(deReserva[1], ahora()), 200, { estado: 'cancelada' });
  }
  if (ruta.startsWith('/api/')) {
    return responderJson(res, 404, { error: 'Ruta no encontrada' });
  }
  if (req.method === 'GET') {
    return servirArchivo(res, ruta);
  }
  return responderJson(res, 405, { error: 'Método no permitido' });
}

// `ahora` se puede reemplazar en las pruebas para fijar la fecha y la hora.
function crearApp({ ahora = () => new Date() } = {}) {
  return http.createServer((req, res) => {
    manejar(req, res, ahora).catch(() => responderJson(res, 500, { error: 'Error interno' }));
  });
}

module.exports = { crearApp, leerCuerpo, responderJson };
