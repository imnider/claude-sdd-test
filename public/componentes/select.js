// <ui-select><select>…</select></ui-select>
// Lista desplegable con teclado. horas="08:00-18:00" genera una opción cada 30 minutos.
import { h, Desplegable, aMinutos, aHora } from './base.js';

class UiSelect extends Desplegable {
  preparar() {
    this.activa = -1;
    this.busqueda = '';
    this.lista = h('ul', { class: 'opciones', role: 'listbox', id: `${this.campo.id}-lista`, 'aria-label': 'Opciones' });
    this.panel.append(this.lista);
    this.boton.append(h('i', { class: 'flecha', 'aria-hidden': 'true' }));
    this.boton.setAttribute('role', 'combobox');
    this.boton.setAttribute('aria-haspopup', 'listbox');
    this.boton.setAttribute('aria-controls', this.lista.id);

    this.boton.addEventListener('keydown', (e) => this.alPulsarTecla(e));
    this.lista.addEventListener('click', (e) => this.elegir([...this.lista.children].indexOf(e.target.closest('li'))));
    this.lista.addEventListener('mousemove', (e) => this.activar([...this.lista.children].indexOf(e.target.closest('li')), false));

    const horas = this.getAttribute('horas');
    if (horas) {
      const [desde, hasta] = horas.split('-').map(aMinutos);
      for (let m = desde; m <= hasta; m += 30) this.campo.append(new Option(aHora(m)));
    }
    // Las salas llegan después, desde la API.
    new MutationObserver(() => {
      this.pintar();
      this.campo.dispatchEvent(new Event('change', { bubbles: true }));
    }).observe(this.campo, { childList: true });
  }

  // La primera opción sin valor es el texto de ayuda y no se ofrece en la lista.
  get opciones() { return [...this.campo.options].filter((o) => o.value !== ''); }

  pintar() {
    const elegida = this.campo.selectedOptions[0];
    this.mostrarValor(elegida ? elegida.text : 'Cargando…', !this.campo.value);
    this.lista.replaceChildren(...this.opciones.map((o, i) => h('li', {
      role: 'option', id: `${this.lista.id}-${i}`, 'aria-selected': String(o === elegida),
    }, o.text)));
  }

  abrir() {
    super.abrir();
    this.activar(Math.max(0, this.opciones.findIndex((o) => o.selected)));
  }

  cerrar() {
    super.cerrar();
    this.boton.removeAttribute('aria-activedescendant');
  }

  activar(indice, desplazar = true) {
    const opcion = this.lista.children[indice];
    if (!opcion) return;
    this.lista.querySelector('.activa')?.classList.remove('activa');
    opcion.classList.add('activa');
    this.activa = indice;
    this.boton.setAttribute('aria-activedescendant', opcion.id);
    if (!desplazar) return;
    // Solo mueve la lista: scrollIntoView movería también la página.
    const { offsetTop: arriba, offsetHeight: alto } = opcion;
    if (arriba < this.lista.scrollTop) this.lista.scrollTop = arriba;
    else if (arriba + alto > this.lista.scrollTop + this.lista.clientHeight) this.lista.scrollTop = arriba + alto - this.lista.clientHeight;
  }

  elegir(indice) {
    const opcion = this.opciones[indice];
    if (!opcion) return;
    this.cerrar();
    if (opcion.selected) return;
    opcion.selected = true;
    this.campo.dispatchEvent(new Event('change', { bubbles: true }));
  }

  alPulsarTecla(e) {
    const ultima = this.opciones.length - 1;
    const destinos = {
      ArrowDown: Math.min(this.activa + 1, ultima),
      ArrowUp: Math.max(this.activa - 1, 0),
      Home: 0,
      End: ultima,
      PageDown: Math.min(this.activa + 6, ultima),
      PageUp: Math.max(this.activa - 6, 0),
    };
    if (e.ctrlKey || e.metaKey) return;
    if (e.key in destinos) {
      e.preventDefault();
      if (this.abierto) this.activar(destinos[e.key]);
      else this.abrir();
    } else if (this.abierto && (e.key === 'Enter' || (e.key === ' ' && !this.busqueda))) {
      e.preventDefault();
      this.elegir(this.activa);
    } else if (this.abierto && e.key === 'Tab') {
      this.elegir(this.activa);
    } else if (e.key.length === 1 && e.key !== ' ') {
      this.buscar(e.key);
    }
  }

  // Al escribir, salta a la opción que empieza así.
  buscar(letra) {
    clearTimeout(this.espera);
    this.espera = setTimeout(() => { this.busqueda = ''; }, 600);
    this.busqueda += letra.toLowerCase();
    if (!this.abierto) this.abrir();
    this.activar(this.opciones.findIndex((o) => o.text.toLowerCase().startsWith(this.busqueda)));
  }
}

customElements.define('ui-select', UiSelect);
