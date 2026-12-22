# Especificaciones

Una función = un archivo `NNN-nombre.md` = un archivo de pruebas. La especificación manda: si el código hace otra cosa, uno de los dos está mal.

| Nº | Especificación | Pruebas | Estado |
|---|---|---|---|

## Cómo se trabaja una función

| Paso | Skill | Resultado |
|---|---|---|
| 1. Especificar | `/especificar` | `NNN-nombre.md` con máximo 6 criterios |
| 2. Probar (rojo) | `/probar` | Una prueba por criterio, y fallan |
| 3. Implementar (verde) | `/implementar` | `npm test` con `fail 0` |
| 4. Entregar | `/entregar` | Revisión con subagentes y `docs/proyecto-final.md` al día |

`npm run specs` comprueba que cada criterio tenga su prueba (también corre solo, como hook, después de cada edición).

## Cambiar una función que ya existe

Edita su especificación, después sus pruebas y al final el código. No crees otra especificación para la misma función. El historial lo guarda git.
