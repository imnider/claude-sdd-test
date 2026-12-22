---
name: probar
description: Escribe las pruebas de una especificación y las ve fallar (rojo), sin implementar. Úsala cuando ya existe docs/specs/NNN-*.md y antes de escribir código.
---

# Pruebas primero (rojo)

Especificación: $ARGUMENTS

1. Lee la especificación y `tests/apoyo.js` (levanta la app con un reloj fijo).
2. Escribe el archivo de pruebas que la especificación declara. Una prueba por criterio, y el nombre empieza con el criterio: `test('CA-01 · …')`. Compara código HTTP y cuerpo exactos.
3. Usa datos inventados (`ana@ejemplo.com`).
4. Corre `npm test`: las pruebas nuevas fallan porque falta la función (no por un error de la prueba) y las anteriores siguen en verde. Corre `npm run specs`.

No implementes nada ni cambies pruebas que ya existían. Termina con las pruebas en rojo y el motivo. Sigue `/implementar`.
