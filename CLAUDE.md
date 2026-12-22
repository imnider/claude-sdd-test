# Reservas de salas

Proyecto integrador del curso: una API y una página para reservar salas de reunión. Node.js **sin dependencias** (solo módulos de Node: `node:http`, `node:test`). Sin base de datos: las salas están en `data/salas.json` y las reservas, en memoria.

## Comandos

- `npm test`: todas las pruebas (`node --test`). Deben quedar en verde antes de dar algo por terminado.
- `npm run specs`: comprueba que cada criterio de `docs/specs/` tenga su prueba.
- `npm start`: servidor en http://localhost:3000 (solo en esta máquina, `127.0.0.1`).
- No hace falta `npm install`: no hay dependencias. No agregues ninguna sin preguntar.

## Cómo está hecho

- `server.js` arranca la app; `src/app.js` decide qué responder a cada ruta (`/api/...` responde JSON; lo demás sirve `public/`).
- `src/salas.js`: catálogo de salas. `src/reservas.js`: reglas y reservas en memoria, con `limpiarReservas()` para las pruebas. Sus funciones devuelven `{ estado, error }` si algo no se puede.
- `crearApp({ ahora })` recibe el reloj, para fijar la fecha en las pruebas.
- `src/app.js` exporta `leerCuerpo(req)` (JSON del cuerpo; `null` si no es válido) y `responderJson(res, estado, datos)`.
- Los errores de la API responden `{ "error": "mensaje" }` en español, con el código HTTP que corresponde (400, 404, 409).
- `public/index.html` + `public/app.js`: la página, HTML y JS sin framework. `app.js` solo habla con la API.
- Aspecto (spec 005): un elemento personalizado por archivo en `public/componentes/`, conectados en `public/interfaz.js`. Colores y duraciones solo en `public/estilos/tokens.css`; nada de degradados.
- Las pruebas están en `tests/`, un archivo por especificación. `tests/apoyo.js` levanta la app en un puerto libre con un reloj fijo.

## Cómo trabajamos

- El pedido está en `docs/requerimiento.md`. Está incompleto a propósito: tiene preguntas abiertas. Las decisiones están en cada especificación.
- Flujo de una función: `/especificar` → `/probar` → `/implementar` → `/entregar` (detalle en `docs/specs/README.md`). Los subagentes `revisor-spec` y `revisor-seguridad` revisan antes de entregar.
- Antes de construir una función hay una especificación en `docs/specs/` (plantilla: `docs/specs/plantilla.md`) con criterios de aceptación medibles. Si algo no está en la especificación, pregunta: no lo inventes.
- Cada criterio de aceptación tiene al menos una prueba que lo comprueba, y el nombre de la prueba nombra el criterio (por ejemplo `CA-03`).
- Pruebas primero: se escriben, se ven fallar (rojo) y después se implementa hasta verde.
- No cambies pruebas que ya existían para que pasen: si una falla, explica por qué.
- Trabajamos en `main`, sin ramas.
- Dos hooks corren `npm test` y `npm run specs` después de cada edición con Edit o Write; si editas por la terminal, córrelos tú. El archivo `.env` no se lee ni se edita.
- Nada de datos reales de personas: en pruebas y ejemplos, datos inventados (`ana@ejemplo.com`).
- La entrega es `docs/proyecto-final.md`. Las fichas del curso están en `docs/curso/` (solo en esta máquina, fuera de git).
