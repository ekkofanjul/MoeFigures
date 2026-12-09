# MOEFIGURES — Tienda de Figuras Coleccionables

Proyecto final desarrollado para el curso de Front-End por **Agustina Fanjul**.

## Propósito del proyecto
**MOEFIGURES** es una tienda online temática dedicada a la venta de figuras coleccionables de anime y cultura pop japonesa. La pagina te deja ver productos destacados y un catálogo dinámico obtenido desde una API externa, gestionar un carrito de compras persistente y enviar consultas mediante un formulario funcional.

## Tecnologías y funcionalidades implementadas
- **HTML5 Semántico y SEO:**
- **CSS3 Responsivo:** Diseño adaptable mediante Flexbox (tarjetas de productos), CSS Grid (sección de reseñas), Google Fonts (`Sixtyfour` y `VT323`) y Media Queries.
- **JavaScript:**
  - Consumo de API REST (`PokéAPI`) mediante `fetch()` para renderizar productos dinámicos.
  - Carrito de compras interactivo con contador en tiempo real, modificación de cantidades, cálculo de totales y persistencia con `localStorage`.
  - Validación de campos y formato de correo en el formulario de contacto integrado con **Formspree**.