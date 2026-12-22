# Especificación: página para reservar

- **Función:** 4 · Una página para reservar
- **Estado:** borrador
- **Pruebas:** `tests/pagina.test.js`

## Qué problema resuelve

La gente reserva, ve qué horas están ocupadas y cancela desde el navegador, sin planilla.

## Decisiones (preguntas abiertas resueltas)

| Pregunta | Decisión | Quién decidió |
|---|---|---|
| ¿Una página o varias? | Una sola, la que ya existe: salas, reservar y cancelar. | Claude (confirmar) |
| ¿Dónde están las reglas? | Decide la API. La página solo ayuda a elegir (ofrece las horas y los días que se pueden reservar) y muestra el mensaje que la API devuelve, tal cual; el navegador no valida por su cuenta (`novalidate`). | Claude (confirmar) |
| ¿Cuándo se ven las horas ocupadas? | Al elegir sala y fecha, y se actualizan después de reservar o cancelar. | Claude (confirmar) |

## Contrato

En `public/index.html`:

- Formulario `#reservar` con los campos `sala`, `inicio` y `fin` (listas), `fecha`, `nombre`, `correo` y `asistentes`. El `id` de cada campo es su nombre, y cada uno tiene su etiqueta.
- `#ocupadas`: horas ocupadas de la sala y la fecha elegidas.
- Formulario `#cancelar` con el campo `codigo`.
- `#mensaje`: resultado de la última acción. Si falla, tiene la clase `error`.

`public/app.js` usa las rutas de las especificaciones 001, 002 y 003. Si la API no responde, el mensaje es `No se pudo conectar. Intenta de nuevo.`.

El aspecto y los componentes están en la [005](005-diseno-visual.md).

## Criterios de aceptación

En todos: «hoy» es 2030-01-07 a las 09:00, y se usa la sala 1 el 2030-01-08.

- **CA-01** · Cuando se abre `/`, entonces el formulario `#reservar` tiene los 7 campos del contrato, cada uno con su etiqueta, y la lista `sala` ofrece las 4 salas.
- **CA-02** · Cuando se envía una reserva válida de 10:00 a 11:00, entonces `#mensaje` dice `Reserva creada. Guarda este código para cancelarla: ` y el código de 8 caracteres.
- **CA-03** · Dada una reserva de 10:00 a 11:00, cuando se envía otra igual, entonces `#mensaje` dice `La sala ya está reservada en ese horario` y tiene la clase `error`.
- **CA-04** · Dada una reserva de 10:00 a 11:00, cuando se eligen esa sala y esa fecha, entonces `#ocupadas` dice `Ocupada: 10:00 a 11:00`.
- **CA-05** · Dada una sala sin reservas, cuando se eligen la sala y la fecha, entonces `#ocupadas` dice `Sin reservas ese día`.
- **CA-06** · Dada una reserva, cuando se envía su código en `#cancelar`, entonces `#mensaje` dice `Reserva cancelada`.

## Fuera de alcance

Vista de varios días a la vez, marcos de trabajo (frameworks), idiomas distintos del español y recordar los datos de la persona.
