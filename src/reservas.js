// Reservas en memoria: se pierden al reiniciar el servidor (no hay base de datos).
// Reglas: docs/specs/001-crear-reserva.md, 002-ver-reservas.md y 003-cancelar-reserva.md.
// Las funciones que pueden fallar devuelven { estado, error } con el código HTTP y el mensaje.
const { randomBytes } = require('node:crypto');
const { buscarSala } = require('./salas');

const APERTURA = 8 * 60;
const CIERRE = 18 * 60;
const BLOQUE = 30;
const DURACION_MAXIMA = 4 * 60;
const DIAS_ANTICIPACION = 60;

const reservas = [];

// Las pruebas llaman a esto para empezar cada caso sin reservas.
function limpiarReservas() {
  reservas.length = 0;
}

function esFecha(texto) {
  if (typeof texto !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(texto)) return false;
  const fecha = new Date(`${texto}T00:00Z`);
  return !Number.isNaN(fecha.getTime()) && fecha.toISOString().startsWith(texto); // Descarta 2030-02-30.
}

const esHora = (texto) => typeof texto === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(texto);
const esTexto = (texto, maximo) => typeof texto === 'string' && texto.trim() !== '' && texto.length <= maximo;

// El orden de los campos es el orden en que se nombran en el mensaje de error.
const VALIDACIONES = {
  salaId: (valor) => Number.isInteger(valor) && buscarSala(valor) !== null,
  fecha: esFecha,
  inicio: esHora,
  fin: esHora,
  nombre: (valor) => esTexto(valor, 100),
  correo: (valor) => esTexto(valor, 254) && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(valor),
  asistentes: (valor) => Number.isInteger(valor) && valor >= 1,
};

function minutos(hora) {
  const [h, m] = hora.split(':').map(Number);
  return h * 60 + m;
}

// Fecha y hora en la zona horaria del servidor.
const momento = (fecha, hora) => new Date(`${fecha}T${hora}`);

function horarioPermitido({ fecha, inicio, fin }) {
  const dia = momento(fecha, inicio).getDay();
  const desde = minutos(inicio);
  const hasta = minutos(fin);
  return dia >= 1 && dia <= 5
    && desde >= APERTURA && hasta <= CIERRE
    && desde % BLOQUE === 0 && hasta % BLOQUE === 0
    && hasta > desde && hasta - desde <= DURACION_MAXIMA;
}

function anticipacionPermitida({ fecha, inicio }, ahora) {
  const limite = new Date(ahora);
  limite.setDate(limite.getDate() + DIAS_ANTICIPACION);
  limite.setHours(23, 59, 59, 999);
  const comienzo = momento(fecha, inicio);
  return comienzo >= ahora && comienzo <= limite;
}

function crearReserva(datos, ahora) {
  const incorrectos = Object.keys(VALIDACIONES).filter((campo) => !VALIDACIONES[campo](datos?.[campo]));
  if (incorrectos.length) return { estado: 400, error: `Revisa estos datos: ${incorrectos.join(', ')}` };

  const { salaId, fecha, inicio, fin, nombre, correo, asistentes } = datos;
  if (!horarioPermitido(datos)) {
    return { estado: 400, error: 'Se reserva de lunes a viernes, de 08:00 a 18:00, en bloques de 30 minutos y por un máximo de 4 horas' };
  }
  if (!anticipacionPermitida(datos, ahora)) {
    return { estado: 400, error: 'La reserva debe ser desde ahora y hasta 60 días después de hoy' };
  }
  const { capacidad } = buscarSala(salaId);
  if (asistentes > capacidad) {
    return { estado: 400, error: `La sala tiene capacidad para ${capacidad} personas` };
  }
  // Las horas HH:MM se comparan como texto. La hora de fin no se ocupa.
  if (reservas.some((r) => r.salaId === salaId && r.fecha === fecha && inicio < r.fin && r.inicio < fin)) {
    return { estado: 409, error: 'La sala ya está reservada en ese horario' };
  }

  const reserva = { salaId, fecha, inicio, fin, asistentes, codigo: randomBytes(4).toString('hex') };
  reservas.push({ ...reserva, nombre, correo });
  return { reserva }; // Sin nombre ni correo.
}

function horasOcupadas(salaId, fecha) {
  if (!buscarSala(salaId)) return { estado: 404, error: 'La sala no existe' };
  if (!esFecha(fecha)) return { estado: 400, error: 'Indica una fecha válida (AAAA-MM-DD)' };
  const horas = reservas
    .filter((r) => r.salaId === Number(salaId) && r.fecha === fecha)
    .map(({ inicio, fin }) => ({ inicio, fin }))
    .sort((a, b) => a.inicio.localeCompare(b.inicio));
  return { horas };
}

function cancelarReserva(codigo, ahora) {
  const indice = reservas.findIndex((r) => r.codigo === codigo);
  if (indice === -1) return { estado: 404, error: 'No existe una reserva con ese código' };
  const { fecha, inicio } = reservas[indice];
  if (momento(fecha, inicio) <= ahora) return { estado: 409, error: 'La reserva ya empezó y no se puede cancelar' };
  reservas.splice(indice, 1);
  return {};
}

module.exports = { limpiarReservas, crearReserva, horasOcupadas, cancelarReserva };
