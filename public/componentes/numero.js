// <ui-numero><input type="number"></ui-numero>: botones − y +. Con teclado se usan las flechas del propio campo.
import { h } from './base.js';

customElements.define('ui-numero', class extends HTMLElement {
  connectedCallback() {
    if (this.querySelector('button')) return;
    const campo = this.querySelector('input');
    const crearBoton = (texto, cambiar) => {
      const boton = h('button', { type: 'button', tabindex: '-1', 'aria-hidden': 'true' }, texto);
      boton.addEventListener('click', () => {
        cambiar();
        campo.dispatchEvent(new Event('change', { bubbles: true }));
      });
      return boton;
    };
    this.prepend(crearBoton('−', () => campo.stepDown()));
    this.append(crearBoton('+', () => campo.stepUp()));
  }
});
