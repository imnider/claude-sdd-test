# Reservas de salas

Una API y una página para reservar salas de reunión sin que se crucen las reservas. Es el proyecto integrador del curso «Desarrollo con agentes de código (Claude Code)»: cada función se especificó, se probó y después se construyó con Claude.

Node.js 20 o más nuevo, **sin dependencias**: no hace falta `npm install`.

```
npm start       # http://localhost:3000, solo en esta máquina
npm test        # todas las pruebas
npm run specs   # comprueba que cada criterio tenga su prueba
```

Las reservas están en memoria: se pierden al reiniciar el servidor.

## Qué hace

| Función | Ruta | Especificación | Pruebas |
|---|---|---|---|
| Crear una reserva | `POST /api/reservas` | [001](docs/specs/001-crear-reserva.md) | [`reservas.test.js`](tests/reservas.test.js) |
| Ver las horas ocupadas de una sala | `GET /api/salas/:id/reservas?fecha=AAAA-MM-DD` | [002](docs/specs/002-ver-reservas.md) | [`ver-reservas.test.js`](tests/ver-reservas.test.js) |
| Cancelar con el código de la reserva | `DELETE /api/reservas/:codigo` | [003](docs/specs/003-cancelar-reserva.md) | [`cancelar-reserva.test.js`](tests/cancelar-reserva.test.js) |
| Página para reservar | `/` | [004](docs/specs/004-pagina-reservar.md) | [`pagina.test.js`](tests/pagina.test.js) |
| Diseño visual, claro y oscuro | `/` | [005](docs/specs/005-diseno-visual.md) | [`diseno.test.js`](tests/diseno.test.js) |

El nombre de cada prueba empieza con el criterio que comprueba. Por ejemplo, `CA-02` en `reservas.test.js` comprueba el `CA-02` de la especificación 001.

## Cómo está organizado

| Carpeta | Qué hay |
|---|---|
| `src/`, `server.js` | La API: rutas en `app.js`, reglas en `reservas.js`, catálogo en `salas.js` |
| `public/` | La página, sin framework: `app.js` habla con la API, `componentes/` tiene un elemento por archivo y `estilos/tokens.css` los colores |
| `data/` | Las salas |
| `tests/` | Un archivo por especificación; `apoyo.js` levanta la app con un reloj fijo |
| `docs/specs/` | Las especificaciones y [cómo se trabaja con ellas](docs/specs/README.md) |
| `docs/` | El [pedido original](docs/requerimiento.md) y la [entrega](docs/proyecto-final.md) |
| `.claude/` | Skills, subagentes y hooks para trabajar con Claude Code |

> **Nada real en este repositorio.** Las pruebas y los ejemplos usan datos inventados, como `ana@ejemplo.com`. No subas datos de personas ni claves.
