// <ui-tema>: cambia entre modo claro y oscuro y lo recuerda (ver también public/tema.js).
import { h } from './base.js';

const sistemaOscuro = matchMedia('(prefers-color-scheme: dark)');

customElements.define('ui-tema', class extends HTMLElement {
  connectedCallback() {
    if (this.boton) return;
    this.texto = h('span');
    this.boton = h('button', { type: 'button', class: 'control tema' }, h('i', { 'aria-hidden': 'true' }), this.texto);
    this.boton.addEventListener('click', () => this.cambiar());
    sistemaOscuro.addEventListener('change', () => this.pintar());
    this.append(this.boton);
    this.pintar();
  }

  get modo() { return document.documentElement.dataset.tema || (sistemaOscuro.matches ? 'oscuro' : 'claro'); }

  pintar() {
    this.boton.dataset.modo = this.modo;
    this.texto.textContent = this.modo === 'oscuro' ? 'Modo claro' : 'Modo oscuro'; // Dice a qué modo cambia.
  }

  cambiar() {
    const nuevo = this.modo === 'oscuro' ? 'claro' : 'oscuro';
    try {
      localStorage.setItem('tema', nuevo);
    } catch {
      // Sin acceso a localStorage: el cambio dura hasta recargar.
    }
    const aplicar = () => {
      document.documentElement.dataset.tema = nuevo;
      this.pintar();
    };
    if (document.startViewTransition) document.startViewTransition(aplicar);
    else aplicar();
  }
});
