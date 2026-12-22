---
name: especificar
description: Escribe o cambia la especificación de una función en docs/specs/. Úsala antes de construir cualquier función nueva o de cambiar el comportamiento de una existente.
---

# Especificar una función

Función pedida: $ARGUMENTS

1. Lee `docs/requerimiento.md`, `docs/specs/README.md` y las especificaciones que ya existen: no contradigas sus decisiones.
2. Resuelve las preguntas abiertas que toquen a esta función. Pregunta al usuario con opciones y una recomendación. Si te delegó las decisiones, elige tú y marca la fila como «Claude (confirmar)». Nunca escribas «Usuario» en algo que el usuario no respondió.
3. Copia `docs/specs/plantilla.md` a `docs/specs/NNN-nombre.md` (siguiente número libre) y complétala.
4. Comprueba cada criterio: datos de entrada concretos y **un solo** resultado exacto. Máximo 6; lo que no quepa va a «Fuera de alcance».
5. Agrega la fila al índice de `docs/specs/README.md` y corre `npm run specs`.

No escribas código ni pruebas. Termina con la lista de decisiones «Claude (confirmar)». Sigue `/probar`.
