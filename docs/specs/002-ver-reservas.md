# Especificación: ver las reservas de una sala en un día

- **Función:** 2 · Ver las reservas de una sala en un día
- **Estado:** borrador
- **Pruebas:** `tests/ver-reservas.test.js`

## Qué problema resuelve

Antes de reservar, una persona quiere saber qué horas de una sala están ocupadas ese día.

## Decisiones (preguntas abiertas resueltas)

| Pregunta | Decisión | Quién decidió |
|---|---|---|
| ¿Qué se muestra de las otras personas? | Nada: solo las horas ocupadas. Para saber qué está libre no hace falta más. | Claude (confirmar) |
| ¿Se pueden ver días pasados o fines de semana? | Sí, cualquier fecha que exista. | Claude (confirmar) |

## Contrato

`GET /api/salas/:id/reservas?fecha=AAAA-MM-DD`

Éxito: 200 con una lista de `{ inicio, fin }`, ordenada por hora de inicio. Errores, en este orden:

| Orden | Caso | Código | `error` |
|---|---|---|---|
| 1 | La sala no existe | 404 | `La sala no existe` |
| 2 | Falta la fecha o no es válida | 400 | `Indica una fecha válida (AAAA-MM-DD)` |

## Criterios de aceptación

En todos: la sala 1 tiene reservas el 2030-01-08 de 15:00 a 16:00 y de 10:00 a 11:00, creadas en ese orden.

- **CA-01** · Cuando se consulta la sala 1 el 2030-01-08, entonces responde 200 con `[{"inicio":"10:00","fin":"11:00"},{"inicio":"15:00","fin":"16:00"}]`.
- **CA-02** · Cuando se consulta la sala 1 el 2030-01-09 o la sala 2 el 2030-01-08, entonces responde 200 con `[]`.
- **CA-03** · Cuando se consulta la sala 99 o la sala `abc`, entonces responde 404 con `La sala no existe`.
- **CA-04** · Cuando se consulta la sala 1 sin fecha, con `08/01/2030` o con `2030-02-30`, entonces responde 400 con `Indica una fecha válida (AAAA-MM-DD)`.

## Fuera de alcance

Mostrar quién reservó, ver varias salas o varios días a la vez y buscar una sala libre.
