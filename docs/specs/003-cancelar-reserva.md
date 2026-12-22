# Especificación: cancelar una reserva

- **Función:** 3 · Cancelar una reserva
- **Estado:** borrador
- **Pruebas:** `tests/cancelar-reserva.test.js`

## Qué problema resuelve

Quien ya no necesita la sala la libera para que otra persona la use.

## Decisiones (preguntas abiertas resueltas)

| Pregunta | Decisión | Quién decidió |
|---|---|---|
| ¿Quién puede cancelar? | Solo quien tiene el código que se entregó al crear la reserva. No hay inicio de sesión, y el correo no sirve: lo conoce cualquiera. | Claude (confirmar) |
| ¿Se cancela una reserva que ya empezó? | No. | Claude (confirmar) |
| ¿Y si se pierde el código? | No se puede recuperar. | Claude (confirmar) |

## Contrato

`DELETE /api/reservas/:codigo`, sin cuerpo. Éxito: 200 con `{ "estado": "cancelada" }`; la reserva se borra. Errores, en este orden:

| Orden | Caso | Código | `error` |
|---|---|---|---|
| 1 | Ninguna reserva tiene ese código | 404 | `No existe una reserva con ese código` |
| 2 | La reserva ya empezó | 409 | `La reserva ya empezó y no se puede cancelar` |

## Criterios de aceptación

En todos: hay una reserva de la sala 1 el 2030-01-08 de 10:00 a 11:00 con su código.

- **CA-01** · Cuando se cancela con su código antes de las 10:00 de ese día, entonces responde 200 con `{ "estado": "cancelada" }`.
- **CA-02** · Dada la reserva cancelada, cuando se crea otra en la misma sala y horario, entonces responde 201.
- **CA-03** · Cuando se cancela con el código `00000000` o con el de una reserva ya cancelada, entonces responde 404 con `No existe una reserva con ese código`.
- **CA-04** · Cuando se cancela el 2030-01-08 a las 10:00 en punto o a las 12:00, entonces responde 409 con `La reserva ya empezó y no se puede cancelar`.

## Fuera de alcance

Recuperar el código, cancelar como administrador, avisar por correo y guardar un historial de cancelaciones.
