// La página usa la API y muestra sus mensajes tal cual: las reglas están solo en el servidor.
// Especificación: docs/specs/004-pagina-reservar.md
const campo = (id) => document.getElementById(id);

function mostrarMensaje(texto, esError = false) {
  campo('mensaje').textContent = texto;
  campo('mensaje').className = esError ? 'error' : '';
}

// Devuelve los datos de la respuesta, o lanza un Error con el mensaje para la persona.
async function llamarApi(ruta, opciones) {
  let respuesta;
  let datos;
  try {
    respuesta = await fetch(ruta, opciones);
    datos = await respuesta.json();
  } catch {
    throw new Error('No se pudo conectar. Intenta de nuevo.');
  }
  if (!respuesta.ok) throw new Error(datos.error);
  return datos;
}

async function cargarSalas() {
  try {
    const salas = await llamarApi('/api/salas');
    campo('salas').replaceChildren(...salas.map((sala) => {
      const placa = document.createElement('ui-placa');
      placa.sala = sala;
      return placa;
    }));
    campo('sala').replaceChildren(...salas.map((sala) => {
      const opcion = document.createElement('option');
      opcion.textContent = sala.nombre;
      opcion.value = sala.id;
      return opcion;
    }));
  } catch (error) {
    mostrarMensaje(error.message, true);
  }
}

async function mostrarOcupadas() {
  const sala = campo('sala').value;
  const fecha = campo('fecha').value;
  let texto = '';
  let horas = [];
  if (sala && fecha) {
    try {
      horas = await llamarApi(`/api/salas/${sala}/reservas?fecha=${fecha}`);
      texto = horas.length
        ? `Ocupada: ${horas.map((h) => `${h.inicio} a ${h.fin}`).join(', ')}`
        : 'Sin reservas ese día';
    } catch (error) {
      texto = error.message;
    }
    // Si cambió la selección mientras llegaba la respuesta, ya no corresponde.
    if (sala !== campo('sala').value || fecha !== campo('fecha').value) return;
  }
  campo('ocupadas').textContent = texto;
  campo('agenda').horas = horas;
}

// Conecta un formulario con una acción que devuelve el mensaje de éxito.
function alEnviar(id, accion) {
  campo(id).addEventListener('submit', async (evento) => {
    evento.preventDefault();
    try {
      mostrarMensaje(await accion());
    } catch (error) {
      mostrarMensaje(error.message, true);
    }
    await mostrarOcupadas();
  });
}

alEnviar('reservar', async () => {
  const { codigo } = await llamarApi('/api/reservas', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      salaId: Number(campo('sala').value),
      fecha: campo('fecha').value,
      inicio: campo('inicio').value,
      fin: campo('fin').value,
      nombre: campo('nombre').value,
      correo: campo('correo').value,
      asistentes: Number(campo('asistentes').value),
    }),
  });
  campo('boleto').codigo = codigo;
  return `Reserva creada. Guarda este código para cancelarla: ${codigo}`;
});

alEnviar('cancelar', async () => {
  const codigo = campo('codigo').value.trim();
  await llamarApi(`/api/reservas/${encodeURIComponent(codigo)}`, { method: 'DELETE' });
  if (campo('boleto').codigo === codigo) campo('boleto').codigo = ''; // El de otra reserva se conserva.
  return 'Reserva cancelada';
});

campo('sala').addEventListener('change', mostrarOcupadas);
campo('fecha').addEventListener('change', mostrarOcupadas);
cargarSalas();
