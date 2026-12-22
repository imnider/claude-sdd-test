// <ui-fecha dias="60"><input type="date"></ui-fecha>
// Calendario con teclado. Atenúa el pasado, los fines de semana y lo que pase de `dias`.
import { h, Desplegable } from './base.js';

const aIso = (f) => `${f.getFullYear()}-${String(f.getMonth() + 1).padStart(2, '0')}-${String(f.getDate()).padStart(2, '0')}`;
const aFecha = (iso) => new Date(`${iso}T00:00`);
const sumar = (fecha, dias) => new Date(fecha.getFullYear(), fecha.getMonth(), fecha.getDate() + dias);
const formato = (opciones) => new Intl.DateTimeFormat('es', opciones);
const LARGA = formato({ weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
const CORTA = formato({ weekday: 'short', day: 'numeric', month: 'short' });
const MES = formato({ month: 'long', year: 'numeric' });

class UiFecha extends Desplegable {
  preparar() {
    this.boton.append(h('i', { class: 'icono-fecha', 'aria-hidden': 'true' }));
    this.boton.setAttribute('aria-haspopup', 'dialog');
    this.panel.setAttribute('role', 'dialog');
    this.panel.setAttribute('aria-label', 'Elegir fecha');

    const anterior = h('button', { type: 'button', 'aria-label': 'Mes anterior' }, h('i'));
    const siguiente = h('button', { type: 'button', 'aria-label': 'Mes siguiente' }, h('i'));
    anterior.addEventListener('click', () => this.irAlMes(-1));
    siguiente.addEventListener('click', () => this.irAlMes(1));
    this.titulo = h('span', { 'aria-live': 'polite' });
    this.tabla = h('table', { class: 'dias' });
    this.panel.append(h('div', { class: 'mes' }, anterior, this.titulo, siguiente), this.tabla);

    this.tabla.addEventListener('click', (e) => {
      const dia = e.target.closest('button');
      if (dia) this.elegir(aFecha(dia.dataset.fecha));
    });
    this.tabla.addEventListener('keydown', (e) => this.alPulsarTecla(e));
    this.boton.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowDown') return;
      e.preventDefault();
      this.abrir();
    });
    if (!this.campo.value) this.campo.value = aIso(this.proximoDisponible());
  }

  disponible(fecha) {
    const hoy = aFecha(aIso(new Date()));
    return fecha >= hoy && fecha <= sumar(hoy, Number(this.getAttribute('dias'))) && fecha.getDay() % 6 !== 0;
  }

  // Desde mañana: hoy puede no quedar horario.
  proximoDisponible() {
    let fecha = sumar(new Date(), 1);
    while (fecha.getDay() % 6 === 0) fecha = sumar(fecha, 1);
    return fecha;
  }

  pintar() {
    this.foco = this.campo.value ? aFecha(this.campo.value) : this.proximoDisponible();
    this.mostrarValor(this.campo.value ? CORTA.format(this.foco) : 'Elige una fecha', !this.campo.value);
    this.pintarMes();
  }

  pintarMes(sentido = '') {
    const primero = new Date(this.foco.getFullYear(), this.foco.getMonth(), 1);
    const inicio = sumar(primero, -((primero.getDay() + 6) % 7)); // La semana empieza el lunes.
    this.titulo.textContent = MES.format(primero);
    const filas = [h('tr', {}, ...['lu', 'ma', 'mi', 'ju', 'vi', 'sá', 'do'].map((d) => h('th', { scope: 'col' }, d)))];
    for (let semana = 0; semana < 6; semana += 1) {
      filas.push(h('tr', {}, ...Array.from({ length: 7 }, (_, i) => {
        const fecha = sumar(inicio, semana * 7 + i);
        return fecha.getMonth() === primero.getMonth() ? h('td', {}, this.crearDia(fecha)) : h('td');
      })));
    }
    this.tabla.replaceChildren(...filas);
    this.tabla.className = 'dias';
    if (sentido) {
      void this.tabla.offsetWidth; // Reinicia la animación.
      this.tabla.classList.add(sentido);
    }
  }

  crearDia(fecha) {
    const iso = aIso(fecha);
    return h('button', {
      type: 'button',
      class: iso === aIso(new Date()) ? 'hoy' : '',
      'data-fecha': iso,
      'aria-label': LARGA.format(fecha),
      'aria-pressed': String(iso === this.campo.value),
      'aria-disabled': String(!this.disponible(fecha)),
      tabindex: iso === aIso(this.foco) ? '0' : '-1',
    }, String(fecha.getDate()));
  }

  abrir() {
    this.pintar();
    super.abrir();
    this.enfocarDia();
  }

  enfocarDia() { this.tabla.querySelector('[tabindex="0"]').focus({ preventScroll: true }); }

  mover(fecha) {
    const meses = (fecha.getFullYear() - this.foco.getFullYear()) * 12 + fecha.getMonth() - this.foco.getMonth();
    this.foco = fecha;
    this.pintarMes(meses > 0 ? 'siguiente' : meses < 0 ? 'anterior' : '');
  }

  irAlMes(cambio) {
    const { foco } = this;
    const ultimo = new Date(foco.getFullYear(), foco.getMonth() + cambio + 1, 0).getDate();
    this.mover(new Date(foco.getFullYear(), foco.getMonth() + cambio, Math.min(foco.getDate(), ultimo)));
  }

  elegir(fecha) {
    if (!this.disponible(fecha)) return;
    this.campo.value = aIso(fecha);
    this.cerrar();
    this.boton.focus();
    this.campo.dispatchEvent(new Event('change', { bubbles: true }));
  }

  alPulsarTecla(e) {
    const lunes = (this.foco.getDay() + 6) % 7;
    const dias = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7, Home: -lunes, End: 6 - lunes };
    if (e.key in dias) this.mover(sumar(this.foco, dias[e.key]));
    else if (e.key === 'PageUp') this.irAlMes(-1);
    else if (e.key === 'PageDown') this.irAlMes(1);
    else return;
    e.preventDefault();
    this.enfocarDia();
  }
}

customElements.define('ui-fecha', UiFecha);
