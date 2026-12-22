# Especificación: <función>

- **Función:** número y título en `docs/requerimiento.md`
- **Estado:** borrador | aprobada
- **Pruebas:** `tests/<nombre>.test.js`

## Qué problema resuelve

Una o dos frases, en el lenguaje de quien lo pidió.

## Decisiones (preguntas abiertas resueltas)

| Pregunta | Decisión | Quién decidió |
|---|---|---|
| … | … | Usuario |
| … | … | Claude (confirmar) |

En «Quién decidió» van solo dos valores: **Usuario** (la persona lo respondió) o **Claude (confirmar)** (nadie lo respondió y Claude propuso algo que falta revisar). Antes de aprobar la especificación, cada fila «Claude (confirmar)» se acepta (pasa a «Usuario») o se cambia.

## Contrato

Lo que hace falta para implementar sin adivinar: ruta y método, datos de entrada con su formato, respuesta exacta y en qué orden se revisan los errores.

## Criterios de aceptación

Cada criterio se puede comprobar con una prueba: datos concretos y un resultado esperado exacto (códigos HTTP, mensajes, horas, estados). Nada de «rápido», «correcto» o «amigable». Como máximo 6.

- **CA-01** · Dado … cuando … entonces …
- **CA-02** · Dado … cuando … entonces …
- **CA-03** · Dado … cuando … entonces …

## Fuera de alcance

Lo que esta función **no** incluye (para que nadie lo construya «por si acaso»).
