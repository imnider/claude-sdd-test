# Proyecto final

## Función elegida

Número y título en `docs/requerimiento.md`: **1 · Crear una reserva**. Además: 2 · Ver las reservas de una sala en un día, 3 · Cancelar una reserva y 4 · Una página para reservar, con un diseño visual propio.

## Especificación

- Enlace a la especificación: [001 · Crear una reserva](specs/001-crear-reserva.md). Las demás: [002](specs/002-ver-reservas.md), [003](specs/003-cancelar-reserva.md), [004](specs/004-pagina-reservar.md) y [005](specs/005-diseno-visual.md).
- Criterios de aceptación medibles (función 1; los de las otras están en su especificación). «Hoy» es lunes 2030-01-07 a las 09:00 y la reserva base es sala 1, 2030-01-08, de 10:00 a 11:00:
  - **CA-01** · Dada la reserva base ya creada, cuando se pide la misma sala de 11:00 a 12:00, la misma sala de 09:00 a 10:00 o la sala 2 de 10:00 a 11:00, entonces responde 201 con `salaId`, `fecha`, `inicio`, `fin`, `asistentes` y `codigo`, sin nombre ni correo. También responde 201 en los límites: de 08:00 a 12:00, de 14:00 a 18:00, hoy desde las 09:00 en punto y el día 60 (2030-03-08).
  - **CA-02** · Dada la reserva base ya creada, cuando se pide la sala 1 ese día de 10:00 a 11:00, 10:30 a 11:30, 09:30 a 10:30 o 09:00 a 12:00, entonces responde 409 con `La sala ya está reservada en ese horario`.
  - **CA-03** · Dada la sala 3 (capacidad 4), cuando se pide con 5 asistentes, entonces responde 400 con `La sala tiene capacidad para 4 personas`.
  - **CA-04** · Cuando se pide en sábado (2030-01-12), en domingo (2030-01-13), de 07:30 a 08:30, de 17:30 a 18:30, de 10:15 a 11:00, de 10:00 a 14:30, de 11:00 a 10:00 o de 10:00 a 10:00, entonces responde 400 con el mensaje de horario.
  - **CA-05** · Cuando se pide para 2030-01-04 (pasado), para hoy de 08:00 a 09:00 o para 2030-03-11 (63 días), entonces responde 400 con `La reserva debe ser desde ahora y hasta 60 días después de hoy`.
  - **CA-06** · Cuando se pide sin nombre, con correo `ana` y con 0 asistentes, entonces responde 400 con `Revisa estos datos: nombre, correo, asistentes`.
- Preguntas abiertas que resolviste y cómo. Las propuso Claude y las aprobó el autor:
  - ¿Una reserva puede empezar a la hora en que termina otra? Sí. La hora de fin no se ocupa.
  - ¿Hay horario laboral? Lunes a viernes, de 08:00 a 18:00. No hay calendario de feriados.
  - ¿Cuánto puede durar? De 30 minutos a 4 horas, en bloques de 30 minutos (`:00` y `:30`).
  - ¿Y si los asistentes superan la capacidad? Se rechaza y se dice la capacidad.
  - ¿Se reserva en el pasado? ¿Con cuánta anticipación? En el pasado no. Como máximo, 60 días después de hoy.
  - ¿Qué zona horaria y qué formato? La hora local del servidor. Fecha `AAAA-MM-DD`, hora `HH:MM` de 24 horas.
  - ¿Qué mensaje se ve si algo no se puede? Uno en español que dice qué corregir (ver Contrato). Se informa un solo error a la vez.
  - ¿Para qué se guardan nombre y correo? El pedido los exige. Quedan en memoria con la reserva y ninguna ruta los muestra.
  - ¿Qué se devuelve de quien reserva? Nada: ni nombre ni correo. Se devuelve un código secreto para cancelar (función 3).
  - ¿Quién puede cancelar? Solo quien tiene el código que se entregó al reservar.
  - ¿Qué se muestra de las otras personas? Nada, solo las horas ocupadas.
- Qué queda fuera de alcance: editar una reserva, reservas repetidas, feriados, enviar correos, guardar en disco e inicio de sesión. Antes de abrir la app a la red faltaría limitar el tamaño de la petición y revisar el sitio web de origen.

## Evidencia

- Pruebas nuevas (archivo y nombre de cada una):

- `tests/reservas.test.js`
  - CA-01 · crea reservas contiguas o en otra sala y no devuelve datos personales
  - CA-01 · acepta los límites de horario, duración y anticipación
  - CA-02 · rechaza con 409 los cruces en la misma sala
  - CA-03 · rechaza más asistentes que la capacidad de la sala
  - CA-04 · rechaza fines de semana, horas fuera de horario, bloques y duraciones no permitidas
  - CA-05 · rechaza reservas en el pasado o a más de 60 días
  - CA-06 · nombra los datos que faltan o no son válidos
- `tests/ver-reservas.test.js`
  - CA-01 · devuelve solo las horas ocupadas, ordenadas por inicio
  - CA-02 · devuelve una lista vacía si ese día o esa sala no tiene reservas
  - CA-03 · responde 404 si la sala no existe
  - CA-04 · responde 400 si falta la fecha o no es válida
- `tests/cancelar-reserva.test.js`
  - CA-01 · cancela con el código antes de que empiece
  - CA-02 · al cancelar, el horario queda libre
  - CA-03 · responde 404 con un código desconocido o ya cancelado
  - CA-04 · responde 409 si la reserva ya empezó
- `tests/pagina.test.js`
  - CA-01 · el formulario tiene los 7 campos con etiqueta y las 4 salas
  - CA-02 · al reservar muestra el código para cancelar
  - CA-03 · si la API rechaza la reserva, muestra su mensaje como error
  - CA-03 · el navegador no valida por su cuenta, para que se vea el mensaje de la API
  - CA-04 · al elegir sala y fecha muestra las horas ocupadas
  - CA-05 · dice que no hay reservas si el día está libre
  - CA-06 · cancela con el código
  - CA-06 · cancelar otra reserva no quita de la vista el código recién entregado
- `tests/diseno.test.js`
  - CA-01 · no hay degradados
  - CA-02 · los colores solo están en tokens.css
  - CA-03 · el texto tiene contraste de 4.5 o más en claro y en oscuro
  - CA-04 · aplica el modo guardado y, si no hay uno válido, deja el del sistema
  - CA-05 · los campos nativos están dentro de su componente
  - CA-06 · toda animación usa un token de duración, que vale 0s con movimiento reducido
- `tests/app.test.js` (defectos corregidos, sin criterio)
  - leerCuerpo conserva una tilde partida entre dos trozos de la petición
  - un archivo que no se puede leer no detiene el servidor
  - no busca archivos en carpetas vecinas cuyo nombre empieza por public

- Rojo antes de implementar: 21 pruebas nuevas fallaban y las 3 de la plantilla pasaban (commit «Pruebas de las especificaciones 001 a 004 (en rojo)»). Las 6 del diseño también se vieron fallar antes.
- Salida de `npm test` (últimas líneas):

```
ℹ tests 35
ℹ suites 0
ℹ pass 35
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
```

- Si una parte no es código: no aplica. La página también se probó en Edge contra el servidor real: elegir sala y fecha, reservar, repetir la reserva (rechazada) y cancelar; y el diseño con ratón y teclado, en claro, oscuro y tamaño de móvil.

## Revisión

- Algo que Claude propuso y rechazaste o corregiste, y por qué: Acepté casi todo. Lo hice investigar primero el proyecto para que tuviera el contexto, y a partir de ahí se manejó muy bien; supongo que se debe a que es un proyecto bastante pequeño, pero en general fue una tarea que pudo cumplir solo con que yo respondiera dudas del negocio. Lo que sí corregí fue el diseño de la página: la primera versión era muy básica y pedí rehacerla con un estilo corporativo propio, colores planos sin degradados, modo claro y oscuro y todos los controles personalizados.
- Revisión de seguridad: ¿tu cambio expone datos de personas o secretos? ¿Cómo lo comprobaste? No expone datos ni secretos. Se comprobó a través de un agente revisor de seguridad y de un hook para proteger las variables de entorno. Detalle de la revisión:
  - La respuesta 201 y la consulta de horas no incluyen nombre ni correo. Lo comprueban `CA-01` de `reservas.test.js` y `CA-01` de `ver-reservas.test.js`.
  - Hallazgo corregido: un archivo de `public/` ilegible podía detener el servidor (`src/app.js`, `servirArchivo`).
  - Hallazgo corregido: la comprobación de la carpeta `public/` aceptaba carpetas vecinas con nombre parecido (`src/app.js`, `servirArchivo`).
  - Riesgo aceptado: otra web abierta en la misma máquina podría crear reservas, porque la API no revisa el origen. No podría leer datos.
  - Riesgo aceptado: no hay límite de tamaño de la petición. La app solo escucha en `127.0.0.1`.

## Qué aprendí

Aprendí que lo más importante es organizar el espacio de trabajo del agente: sus skills, subagentes y hooks; un buen espacio de trabajo permite que el código sea íntegro y funcional.
