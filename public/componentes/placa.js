// <ui-placa>: placa de una sala. Recibe `sala` y `activa`; al pulsarla emite `elegir-sala` con el id.
import { h } from './base.js';

customElements.define('ui-placa', class extends HTMLElement {
  connectedCallback() {
    if (this.boton) return;
    const { id, nombre, capacidad, piso } = this.sala;
    this.dataset.sala = id;
    this.boton = h('button', { type: 'button', class: 'placa', 'aria-pressed': String(Boolean(this.elegida)) },
      h('span', { class: 'piso' }, h('span', {}, 'Piso'), ' ', h('b', {}, String(piso))),
      h('span', { class: 'nombre' }, nombre),
      h('span', { class: 'capacidad' }, `Hasta ${capacidad} personas`));
    this.boton.addEventListener('click', () => {
      this.dispatchEvent(new CustomEvent('elegir-sala', { detail: id, bubbles: true }));
    });
    this.append(this.boton);
  }

  set activa(valor) {
    this.elegida = valor;
    this.boton?.setAttribute('aria-pressed', String(valor));
  }
});
