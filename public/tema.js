// Aplica el modo guardado antes de pintar la página, para que no parpadee. Sin modo guardado manda el sistema.
try {
  const guardado = localStorage.getItem('tema');
  if (guardado === 'claro' || guardado === 'oscuro') document.documentElement.dataset.tema = guardado;
} catch {
  // Sin acceso a localStorage: queda el modo del sistema.
}
