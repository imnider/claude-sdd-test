# Especificación: diseño visual

- **Función:** mejora de la 4 · Una página para reservar (pedida por el usuario, no está en `docs/requerimiento.md`)
- **Estado:** borrador
- **Pruebas:** `tests/diseno.test.js`

## Qué problema resuelve

La página funciona, pero parece un formulario sin terminar. Debe verse corporativa, simple y con carácter propio, en claro y en oscuro.

## Decisiones (preguntas abiertas resueltas)

| Pregunta | Decisión | Quién decidió |
|---|---|---|
| ¿Qué estilo? | Corporativo, simple, colores planos, sin degradados, con modo claro y oscuro. | Usuario |
| ¿Cómo se mantiene la armonía? | Con componentes internos, y todo personalizado: listas, calendario, scrollbar. | Usuario |
| ¿Cuál es la idea visual? | Señalética de edificio: cada sala es una placa con su color y su piso en grande. La sala elegida da el color de acento a toda la página. | Claude (confirmar) |
| ¿Cómo se hacen los componentes sin framework? | Elementos personalizados del navegador (`<ui-select>`, `<ui-fecha>`…), uno por archivo. Envuelven el campo nativo, que sigue guardando el valor. | Claude (confirmar) |
| ¿Qué modo se ve la primera vez? | El del sistema. Si la persona lo cambia, se recuerda en ese navegador. | Claude (confirmar) |
| ¿Qué tipografía? | Las del sistema (DIN en títulos si existe). No se descarga nada. | Claude (confirmar) |
| ¿Qué se anima? | Solo respuestas a una acción: elegir sala, ver el día, recibir el código, cambiar de modo. Nada se mueve solo. | Claude (confirmar) |

## Contrato

| Archivo en `public/` | Qué contiene |
|---|---|
| `estilos/tokens.css` | Únicos valores de color y de duración. Cada color, con `light-dark(claro, oscuro)` |
| `estilos/base.css` | Página, texto, foco, selección, scrollbar |
| `estilos/componentes.css` | Un bloque por componente |
| `tema.js` | Aplica el modo guardado antes de pintar. Clave `tema` en `localStorage`: `claro` u `oscuro` |
| `componentes/*.js` | Un componente por archivo |
| `interfaz.js` | Carga los componentes y los conecta entre sí |
| `app.js` | Habla con la API (especificación 004). No sabe de estilos |

| Componente | Para qué |
|---|---|
| `ui-select` | Lista desplegable. Con `horas="08:00-18:00"` genera las horas cada 30 minutos |
| `ui-fecha` | Calendario. Atenúa lo que la API rechaza (pasado, fin de semana, más de 60 días) |
| `ui-numero` | Número con botones − y + |
| `ui-placa` | Placa de una sala; al pulsarla se elige |
| `ui-agenda` | El día de 08:00 a 18:00: ocupado, libre y lo que se está eligiendo. Al pulsar una hora libre se elige una hora desde ahí |
| `ui-boleto` | Código de la reserva, con botón para copiar. Al aparecer, Desde y Hasta se vacían |
| `ui-aviso` | Muestra `#mensaje` flotando. El éxito se oculta a los 8 segundos; el error, al cerrarlo |
| `ui-tema` | Botón de modo claro u oscuro |

Las listas y el calendario se usan con teclado: flechas, Inicio, Fin, Enter y Escape.

## Criterios de aceptación

- **CA-01** · Cuando se buscan `linear-gradient`, `radial-gradient` y `conic-gradient` en los archivos de `public/`, entonces hay 0 apariciones.
- **CA-02** · Cuando se buscan colores escritos a mano (`#hex`, `rgb()`, `hsl()`) en `public/` fuera de `estilos/tokens.css` y `favicon.svg`, entonces hay 0 apariciones.
- **CA-03** · Dados los colores de `tokens.css`, cuando se mide el contraste de cada pareja de texto y fondo en claro y en oscuro, entonces es de 4.5 o más.
- **CA-04** · Dado `tema` = `oscuro` en `localStorage`, cuando carga la página, entonces `<html>` tiene `data-tema="oscuro"`; con un valor desconocido o sin acceso a `localStorage`, no tiene `data-tema` y manda el sistema.
- **CA-05** · Cuando se abre `/`, entonces cada `select`, campo de fecha y campo numérico está dentro de su componente (`ui-select`, `ui-fecha`, `ui-numero`).
- **CA-06** · Cuando se revisa cada `transition` y `animation` del CSS, entonces su duración sale de un token `--t-…`, y todos los tokens valen `0s` con `prefers-reduced-motion: reduce`.

## Fuera de alcance

Fuentes descargadas, logotipo, elegir colores a gusto de cada persona y estilos para imprimir.
