// <ui-agenda desde="08:00" hasta="18:00">: el día dibujado. Recibe `horas` (ocupadas) y `eleccion` ({ inicio, fin }).
// Al pulsar un bloque libre emite `elegir-hora`. Es un atajo visual: el texto de #ocupadas y las listas
// Desde y Hasta dan lo mismo a quien usa teclado o lector de pantalla.
import { h, aMinutos, aHora } from './base.js';

const BLOQUE = 30;

customElements.define('ui-agenda', class extends HTMLElement {
  connectedCallback() {
    if (this.dia) return;
    this.setAttribute('aria-hidden', 'true');
    this.desde = aMinutos(this.getAttribute('desde'));
    this.hasta = aMinutos(this.getAttribute('hasta'));
    const bloques = (this.hasta - this.desde) / BLOQUE;
    this.dia = h('div', { class: 'dia', style: `--bloques: ${bloques}` });
    for (let i = 0; i <= bloques; i += 1) {
      const enPunto = i % 2 === 0;
      const hora = aHora(this.desde + i * BLOQUE);
      if (enPunto) this.dia.append(h('span', { class: 'hora', style: `--i: ${i}` }, hora));
      if (i === bloques) break;
      const bloque = h('div', { class: enPunto ? 'bloque en-punto' : 'bloque', style: `--i: ${i}` });
      bloque.addEventListener('click', () => this.dispatchEvent(new CustomEvent('elegir-hora', { detail: hora })));
      this.dia.append(bloque);
    }
    this.elegido = h('div', { class: 'tramo elegido', hidden: '' }, 'Tu reserva');
    this.dia.append(this.elegido);
    this.append(this.dia);
    this.ocupadas = [];
  }

  // Posición (--i) y largo (--n) de un tramo, en bloques.
  estilo({ inicio, fin }) {
    return `--i: ${(aMinutos(inicio) - this.desde) / BLOQUE}; --n: ${(aMinutos(fin) - aMinutos(inicio)) / BLOQUE}`;
  }

  set horas(horas) {
    // Si nada cambió no se vuelve a dibujar, para no repetir la animación.
    if (JSON.stringify(horas) === JSON.stringify(this.ocupadas)) return;
    this.ocupadas = horas;
    this.dia.querySelectorAll('.ocupado').forEach((tramo) => tramo.remove());
    for (const hora of horas) {
      this.elegido.before(h('div', { class: 'tramo ocupado', style: this.estilo(hora) }, `Ocupada hasta las ${hora.fin}`));
    }
    this.marcarChoque();
  }

  set eleccion(eleccion) {
    const valida = eleccion.inicio !== '' && eleccion.fin > eleccion.inicio;
    this.actual = valida ? eleccion : null;
    this.elegido.hidden = !valida;
    if (valida) this.elegido.setAttribute('style', this.estilo(eleccion));
    this.marcarChoque();
  }

  marcarChoque() {
    const { actual } = this;
    this.elegido.classList.toggle('choca', Boolean(actual) && this.ocupadas.some((o) => actual.inicio < o.fin && o.inicio < actual.fin));
  }
});
