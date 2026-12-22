// Carga los componentes y los conecta entre sí. No habla con la API: eso lo hace app.js.
// Especificación: docs/specs/005-diseno-visual.md
import { poner, aMinutos, aHora } from './componentes/base.js';
import './componentes/select.js';
import './componentes/fecha.js';
import './componentes/numero.js';
import './componentes/placa.js';
import './componentes/agenda.js';
import './componentes/boleto.js';
import './componentes/aviso.js';
import './componentes/tema.js';

const [sala, inicio, fin, salas, agenda, boleto] = ['sala', 'inicio', 'fin', 'salas', 'agenda', 'boleto'].map((id) => document.getElementById(id));
const CIERRE = aMinutos(agenda.getAttribute('hasta'));

// La sala elegida da el color a la página y marca su placa.
function marcarSala() {
  document.documentElement.dataset.sala = sala.value;
  for (const placa of salas.children) placa.activa = String(placa.sala.id) === sala.value;
}

const marcarHorario = () => { agenda.eleccion = { inicio: inicio.value, fin: fin.value }; };
const unaHoraDespues = (hora) => aHora(Math.min(aMinutos(hora) + 60, CIERRE));

sala.addEventListener('change', marcarSala);
salas.addEventListener('elegir-sala', (e) => poner(sala, e.detail));
inicio.addEventListener('change', () => {
  if (inicio.value && fin.value <= inicio.value) poner(fin, unaHoraDespues(inicio.value));
  marcarHorario();
});
fin.addEventListener('change', marcarHorario);
agenda.addEventListener('elegir-hora', (e) => {
  poner(inicio, e.detail);
  poner(fin, unaHoraDespues(e.detail));
});
// Ese horario ya está ocupado (por la propia reserva): se vacía para elegir otro.
boleto.addEventListener('reserva-creada', () => {
  poner(inicio, '');
  poner(fin, '');
});
if (sala.value) sala.dispatchEvent(new Event('change')); // Si las salas llegaron antes que los componentes.
