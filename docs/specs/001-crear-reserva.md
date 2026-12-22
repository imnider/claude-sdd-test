# Especificación: crear una reserva

- **Función:** 1 · Crear una reserva
- **Estado:** borrador
- **Pruebas:** `tests/reservas.test.js`

## Qué problema resuelve

Hoy dos equipos llegan a la misma sala a la misma hora. Una persona reserva una sala para un horario y el sistema no deja que otra reserva se cruce.

## Decisiones (preguntas abiertas resueltas)

| Pregunta | Decisión | Quién decidió |
|---|---|---|
| ¿Una reserva puede empezar a la hora en que termina otra? | Sí. La hora de fin no se ocupa. | Claude (confirmar) |
| ¿Hay horario laboral? | Lunes a viernes, de 08:00 a 18:00. No hay calendario de feriados. | Claude (confirmar) |
| ¿Cuánto puede durar? | De 30 minutos a 4 horas, en bloques de 30 minutos (`:00` y `:30`). | Claude (confirmar) |
| ¿Y si los asistentes superan la capacidad? | Se rechaza y se dice la capacidad. | Claude (confirmar) |
| ¿Se reserva en el pasado? ¿Con cuánta anticipación? | En el pasado no. Como máximo, 60 días después de hoy. | Claude (confirmar) |
| ¿Qué zona horaria y qué formato? | La hora local del servidor. Fecha `AAAA-MM-DD`, hora `HH:MM` de 24 horas. | Claude (confirmar) |
| ¿Qué mensaje se ve si algo no se puede? | Uno en español que dice qué corregir (ver Contrato). Se informa un solo error a la vez. | Claude (confirmar) |
| ¿Para qué se guardan nombre y correo? | El pedido los exige. Quedan en memoria con la reserva y ninguna ruta los muestra. | Claude (confirmar) |
| ¿Qué se devuelve de quien reserva? | Nada: ni nombre ni correo. Se devuelve un código secreto para cancelar (función 3). | Claude (confirmar) |

## Contrato

`POST /api/reservas` con JSON:

| Campo | Formato |
|---|---|
| `salaId` | número entero, una sala que existe |
| `fecha` | texto `AAAA-MM-DD`, una fecha que existe |
| `inicio`, `fin` | texto `HH:MM` de 24 horas |
| `nombre` | texto no vacío, hasta 100 caracteres |
| `correo` | texto con forma `algo@dominio.ext`, hasta 254 caracteres |
| `asistentes` | número entero, 1 o más |

Éxito: 201 con `{ salaId, fecha, inicio, fin, asistentes, codigo }`. `codigo` son 8 caracteres hexadecimales al azar.

Errores, revisados en este orden (se responde el primero que ocurra):

| Orden | Caso | Código | `error` |
|---|---|---|---|
| 1 | Datos que faltan o no cumplen el formato | 400 | `Revisa estos datos: ` y los campos, en el orden de la tabla, separados por `, ` |
| 2 | Horario no permitido | 400 | `Se reserva de lunes a viernes, de 08:00 a 18:00, en bloques de 30 minutos y por un máximo de 4 horas` |
| 3 | Pasado o más de 60 días | 400 | `La reserva debe ser desde ahora y hasta 60 días después de hoy` |
| 4 | Más asistentes que capacidad | 400 | `La sala tiene capacidad para N personas` |
| 5 | Cruce con otra reserva de la misma sala | 409 | `La sala ya está reservada en ese horario` |

## Criterios de aceptación

En todos: «hoy» es lunes 2030-01-07 a las 09:00, y la reserva base es sala 1, 2030-01-08, 10:00 a 11:00, Ana, `ana@ejemplo.com`, 4 asistentes.

- **CA-01** · Dada la reserva base ya creada, cuando se pide la misma sala de 11:00 a 12:00, la misma sala de 09:00 a 10:00 o la sala 2 de 10:00 a 11:00, entonces responde 201 con `salaId`, `fecha`, `inicio`, `fin`, `asistentes` y `codigo`, sin nombre ni correo. También responde 201 en los límites: de 08:00 a 12:00, de 14:00 a 18:00, hoy desde las 09:00 en punto y el día 60 (2030-03-08).
- **CA-02** · Dada la reserva base ya creada, cuando se pide la sala 1 ese día de 10:00 a 11:00, 10:30 a 11:30, 09:30 a 10:30 o 09:00 a 12:00, entonces responde 409 con `La sala ya está reservada en ese horario`.
- **CA-03** · Dada la sala 3 (capacidad 4), cuando se pide con 5 asistentes, entonces responde 400 con `La sala tiene capacidad para 4 personas`.
- **CA-04** · Cuando se pide en sábado (2030-01-12), en domingo (2030-01-13), de 07:30 a 08:30, de 17:30 a 18:30, de 10:15 a 11:00, de 10:00 a 14:30, de 11:00 a 10:00 o de 10:00 a 10:00, entonces responde 400 con el mensaje de horario.
- **CA-05** · Cuando se pide para 2030-01-04 (pasado), para hoy de 08:00 a 09:00 o para 2030-03-11 (63 días), entonces responde 400 con `La reserva debe ser desde ahora y hasta 60 días después de hoy`.
- **CA-06** · Cuando se pide sin nombre, con correo `ana` y con 0 asistentes, entonces responde 400 con `Revisa estos datos: nombre, correo, asistentes`.

## Fuera de alcance

Editar una reserva, reservas repetidas, feriados, enviar correos, guardar en disco, inicio de sesión, límite de tamaño de la petición y control del sitio web de origen. Los tres últimos hay que resolverlos antes de abrir la app a la red.
