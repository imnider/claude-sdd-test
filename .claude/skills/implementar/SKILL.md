---
name: implementar
description: Implementa una especificación hasta que sus pruebas pasen (verde). Úsala cuando las pruebas de esa especificación ya existen y están en rojo.
---

# Implementar hasta verde

Especificación: $ARGUMENTS

1. Lee la especificación y sus pruebas. Si las pruebas no existen, detente: primero `/probar`.
2. Escribe lo mínimo para que pasen. Reglas de negocio en `src/reservas.js`; rutas en `src/app.js`; página en `public/`. Sin dependencias.
3. No cambies las pruebas. Si crees que una está mal, explica por qué y pregunta.
4. Si aparece una decisión que la especificación no cubre, escríbela en su tabla como «Claude (confirmar)».
5. Termina cuando `npm test` diga `fail 0` y `npm run specs` coincida. Informa el resultado y las decisiones nuevas.

Sigue `/entregar`.
