// <ui-boleto hidden>: muestra el `codigo` de la reserva con letras que giran, como un tablero de salidas.
// Al recibir un código emite `reserva-creada`.
import { h } from './base.js';

const SIGNOS = '0123456789abcdef';

customElements.define('ui-boleto', class extends HTMLElement {
  get codigo() { return this.actual || ''; }

  set codigo(codigo) {
    this.actual = codigo;
    clearInterval(this.giro);
    this.hidden = !codigo;
    if (!codigo) return;
    const letras = [...codigo].map((letra) => h('span', {}, letra));
    const copiar = h('button', { type: 'button', class: 'boton secundario' }, 'Copiar código');
    copiar.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(codigo);
        copiar.textContent = 'Código copiado';
      } catch {
        copiar.textContent = 'No se pudo copiar: anótalo';
      }
    });
    this.replaceChildren(
      h('h2', {}, 'Tu código'),
      h('div', { class: 'letras', role: 'img', 'aria-label': codigo }, ...letras),
      h('p', { class: 'nota' }, 'Es la única forma de cancelar esta reserva. No se puede recuperar.'),
      copiar,
    );
    this.dispatchEvent(new CustomEvent('reserva-creada'));
    this.scrollIntoView({ block: 'nearest' });
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) this.girar(letras, codigo);
  }

  // Cada letra da unas vueltas y se detiene, de izquierda a derecha.
  girar(letras, codigo) {
    let paso = 0;
    this.giro = setInterval(() => {
      paso += 1;
      letras.forEach((letra, i) => {
        const final = 3 + i * 2;
        if (paso > final) return;
        letra.textContent = paso === final ? codigo[i] : SIGNOS[Math.floor(Math.random() * SIGNOS.length)];
        letra.classList.remove('gira');
        void letra.offsetWidth; // Reinicia la animación.
        letra.classList.add('gira');
      });
      if (paso > 3 + letras.length * 2) clearInterval(this.giro);
    }, 70);
  }
});
