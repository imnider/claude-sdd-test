// <ui-aviso><p role="status"></p></ui-aviso>: aparece cuando cambia el texto del párrafo.
// El éxito se oculta solo; el error (clase `error` en el párrafo) espera a que lo cierren.
import { h } from './base.js';

const DURACION = 8000;

customElements.define('ui-aviso', class extends HTMLElement {
  connectedCallback() {
    if (this.parrafo) return;
    this.parrafo = this.querySelector('p');
    const cerrar = h('button', { type: 'button', 'aria-label': 'Cerrar aviso' }, '×');
    cerrar.addEventListener('click', () => this.classList.remove('visible'));
    this.append(cerrar);
    new MutationObserver(() => this.mostrar()).observe(this.parrafo, { childList: true });
    if (this.parrafo.textContent) this.mostrar();
  }

  mostrar() {
    clearTimeout(this.espera);
    const esError = this.parrafo.classList.contains('error');
    this.classList.toggle('fallo', esError);
    this.classList.toggle('visible', this.parrafo.textContent !== '');
    if (!esError) this.espera = setTimeout(() => this.classList.remove('visible'), DURACION);
  }
});
