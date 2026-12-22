# Especificaciones

Una función = un archivo `NNN-nombre.md` = un archivo de pruebas. La especificación manda: si el código hace otra cosa, uno de los dos está mal.

| Nº | Especificación | Pruebas | Estado |
|---|---|---|---|
| 001 | [Crear una reserva](001-crear-reserva.md) | `tests/reservas.test.js` | borrador |
| 002 | [Ver las reservas de una sala en un día](002-ver-reservas.md) | `tests/ver-reservas.test.js` | borrador |
| 003 | [Cancelar una reserva](003-cancelar-reserva.md) | `tests/cancelar-reserva.test.js` | borrador |
| 004 | [Página para reservar](004-pagina-reservar.md) | `tests/pagina.test.js` | borrador |
| 005 | [Diseño visual](005-diseno-visual.md) | `tests/diseno.test.js` | borrador |

## Cómo se trabaja una función

| Paso | Skill | Resultado |
|---|---|---|
| 1. Especificar | `/especificar` | `NNN-nombre.md` con máximo 6 criterios |
| 2. Probar (rojo) | `/probar` | Una prueba por criterio, y fallan |
| 3. Implementar (verde) | `/implementar` | `npm test` con `fail 0` |
| 4. Entregar | `/entregar` | Revisión con subagentes y `docs/proyecto-final.md` al día |

`npm run specs` comprueba que cada criterio tenga su prueba (también corre solo, como hook, después de cada edición).

## Cambiar una función que ya existe

Edita su especificación, después sus pruebas y al final el código. No crees otra especificación para la misma función. La 005 es la excepción: separa el aspecto de la página (005) de lo que hace (004). El historial lo guarda git.
