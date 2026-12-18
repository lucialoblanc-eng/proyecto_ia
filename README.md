# Plataforma para amantes del arte · Flujo JTBD-01 «Descubrir y reservar»

Implementación en código de la sección **Flujo · JTBD-01 · Descubrir y reservar** del archivo de Figma
*Proyecto_Modulo_IA_Lucia_Lopez* (página Pantallas_Example, nodo `187:1996`).

## Tipo de proyecto

Web estática **HTML + CSS + JavaScript sin dependencias ni paso de compilación**:

- Es un prototipo navegable de 6 pantallas y un estado de error, sin backend: no necesita framework.
- Se abre con doble clic o con cualquier servidor estático y se puede publicar tal cual en GitHub Pages.
- Responsive: una sola página por pantalla, con diseño de escritorio (1440, contenido de 1320) y móvil (375, márgenes de 16) a partir de 768 px.

## Pantallas

| Figma | Archivo |
| --- | --- |
| 01 · Portada (listado de exposiciones, patrón 03.2) | `index.html` |
| 02 · Ficha de la exposición | `exposicion.html` |
| 03 · Fecha y hora | `reserva-fecha.html` |
| 04 · Entradas | `reserva-entradas.html` |
| 05 · Datos y pago | `reserva-pago.html` |
| 05b · Pago rechazado | `reserva-pago.html?pago=rechazado` |
| 06 · Confirmación | `reserva-confirmacion.html` |

## Comportamiento (prototipo del 4 dic 2026)

- «Reservar entrada» lleva al paso 03; «Saber más» o la tarjeta, a la ficha 02.
- Filtros de la portada operativos (acordeones, casillas, etiquetas activas, «Borrar todo», contador con `aria-live`).
  En móvil, barra con Filtros/Botón y etiquetas; el panel se abre a pantalla completa con «Ver N resultados».
  Primera tarjeta extendida y el resto condensadas; tocar las fechas despliega o pliega la tarjeta.
- Menú móvil (☰) y diálogo de cancelar (✕ en la compra) aparecen con un fundido de 200 ms; Esc los cierra.
  «Sí, quiero cancelar mi compra» vuelve a la ficha; «No, continuar con la compra» cierra el diálogo.
  En la confirmación la ✕ cierra sin preguntar.
- La reserva (día, hora, tarifa, número de entradas, nombre, email y método) se guarda en `sessionStorage`
  y el Resumen, los pasos y la Entrada final se actualizan con ella.
- Secciones sin pantalla (Artistas, Obras, Sedes, Comunidad, buscar, mensajes, Mi cuenta) quedan sin enlace.

## Estructura

```
index.html, exposicion.html, reserva-*.html
css/tokens.css   tokens semánticos (Texto/…, Superficie/…, Marca/…, Borde/…, espaciado, tipografía)
css/styles.css   componentes y layout (escritorio y móvil)
js/app.js        Nav/Cabecera, Nav/Compra, diálogo, estado de la reserva y lógica de cada pantalla
assets/icons/    iconos SVG exportados de Figma
```

## Ver en local

```
python -m http.server 8080
```

y abrir <http://localhost:8080>.
