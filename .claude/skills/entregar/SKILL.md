---
name: entregar
description: Revisa una función terminada y actualiza la entrega (docs/proyecto-final.md y README.md). Úsala cuando las pruebas ya están en verde y antes de guardar o subir.
---

# Revisar y entregar

1. Corre `npm test` y `npm run specs`. Si algo falla, detente e informa.
2. Lanza en paralelo los subagentes `revisor-spec` y `revisor-seguridad`. Comprueba tú cada hallazgo antes de darlo por cierto; corrige los reales, con prueba primero.
3. Actualiza `docs/proyecto-final.md` («Función elegida», «Especificación», «Evidencia» con la salida real de `npm test`) y la tabla de pruebas de `README.md`.
4. «Revisión» y «Qué aprendí» son del usuario: dale hechos comprobados, no opiniones escritas en su nombre.
5. Comprueba que no haya datos reales de personas ni secretos en `git diff`.
6. Muestra las decisiones «Claude (confirmar)» que queden. Haz commit en `main` si el usuario lo pidió, y `git push` solo con su visto bueno.
