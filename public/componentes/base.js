// Lo que comparten los componentes.

// Crea un elemento: h('button', { type: 'button', class: 'boton' }, 'Copiar')
export function h(etiqueta, atributos = {}, ...hijos) {
  const elemento = document.createElement(etiqueta);
  for (const [nombre, valor] of Object.entries(atributos)) elemento.setAttribute(nombre, valor);
  elemento.append(...hijos);
  return elemento;
}

export const aMinutos = (hora) => Number(hora.slice(0, 2)) * 60 + Number(hora.slice(3));
export const aHora = (minutos) => `${String(Math.floor(minutos / 60)).padStart(2, '0')}:${String(minutos % 60).padStart(2, '0')}`;

// Cambia el valor de un campo y avisa, como si lo hubiera hecho la persona.
export function poner(campo, valor) {
  if (campo.value === String(valor)) return;
  campo.value = valor;
  campo.dispatchEvent(new Event('change', { bubbles: true }));
}

// Control con un panel que se abre debajo (ui-select, ui-fecha). Envuelve un campo nativo:
// lo oculta, refleja su valor y pasa el foco de la etiqueta al botón. Cada componente define preparar() y pintar().
export class Desplegable extends HTMLElement {
  connectedCallback() {
    if (this.boton) return;
    this.campo = this.querySelector('select, input');
    this.campo.classList.add('nativo');
    const etiqueta = document.querySelector(`label[for="${this.campo.id}"]`);
    etiqueta.id = `${this.campo.id}-etiqueta`;

    this.texto = h('span', { id: `${this.campo.id}-valor` });
    this.boton = h('button', { type: 'button', class: 'control', 'aria-expanded': 'false', 'aria-labelledby': `${etiqueta.id} ${this.texto.id}` }, this.texto);
    this.panel = h('div', { class: 'panel' });
    this.append(this.boton, this.panel);

    etiqueta.addEventListener('click', (e) => {
      e.preventDefault(); // Sin esto el navegador puede abrir su propia lista.
      this.boton.focus();
    });
    this.campo.addEventListener('change', () => this.pintar());
    this.boton.addEventListener('click', () => (this.abierto ? this.cerrar() : this.abrir()));
    this.addEventListener('focusout', (e) => { if (!this.contains(e.relatedTarget)) this.cerrar(); });
    this.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape' || !this.abierto) return;
      e.preventDefault();
      this.cerrar();
      this.boton.focus();
    });
    // Un clic en el panel no quita el foco (Safari no enfoca los botones al pulsarlos).
    this.panel.addEventListener('mousedown', (e) => e.preventDefault());
    this.preparar();
    this.pintar();
  }

  get abierto() { return this.classList.contains('abierto'); }

  abrir() {
    const { top, bottom } = this.boton.getBoundingClientRect();
    const falta = this.panel.offsetHeight + 8 > innerHeight - bottom;
    this.panel.classList.toggle('arriba', falta && top > this.panel.offsetHeight + 8);
    this.classList.add('abierto');
    this.boton.setAttribute('aria-expanded', 'true');
  }

  cerrar() {
    this.classList.remove('abierto');
    this.boton.setAttribute('aria-expanded', 'false');
  }

  mostrarValor(texto, vacio) {
    this.texto.textContent = texto;
    this.boton.toggleAttribute('data-vacio', vacio);
  }
}
