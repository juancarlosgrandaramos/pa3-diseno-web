# PA3 Diseño Web: La Tesela, tienda online con carrito

Tienda de pedidos para llevar de **La Tesela, Pollería y Parrillas** (Arequipa), un negocio ficticio.
Producto Académico 3 del curso **Diseño Web** (Universidad Continental), trabajo individual de
**Juan Carlos Granda Ramos**.

Está hecha solo con HTML5, CSS3 y JavaScript puro (vanilla): sin frameworks, sin librerías y sin plantillas.
Tiene 3 páginas, 12 productos en 3 categorías y un carrito que se guarda entre páginas.

- **Repositorio:** https://github.com/juancarlosgrandaramos/pa3-diseno-web
- **Sitio publicado:** https://juancarlosgrandaramos.github.io/pa3-diseno-web/

## Cómo probarlo

1. Descomprime `PA3_Granda_Ramos.zip` y haz doble clic en `index.html`. Funciona directo desde el
   archivo (`file://`), sin servidor. También puedes entrar al sitio publicado.
2. En **Inicio**, mira la cuenta regresiva de la oferta del día y presiona «Agregar al carrito»: aparece un
   aviso y el contador del header sube.
3. En **Carta**:
   - presiona `/` para ir al buscador y escribe «pollo»; `Esc` lo limpia;
   - filtra por categoría y ordena por precio;
   - el botón de Anticuchos sale deshabilitado porque está agotado.
4. Presiona `E` (o «Panel de eventos» en el pie de página) y haz clic en una tarjeta: el panel muestra el
   recorrido del clic en captura, objetivo y burbujeo. Si haces clic en el corazón de favorito, el
   recorrido se corta ahí porque ese botón llama a `stopPropagation()`.
5. En **Carrito**:
   - cambia cantidades con + y −, o escribe un número y presiona Enter;
   - aplica `TESELA10 BRASA5` para encadenar dos cupones;
   - intenta confirmar con el formulario vacío para ver la validación, y después llénalo para recibir
     tu número de pedido.

| Cupón | Descuento |
| --- | --- |
| `TESELA10` | 10 % sobre el pedido |
| `BRASA5` | S/ 5 menos en pedidos desde S/ 60 |
| `PARRILLA15` | 15 % en pedidos desde S/ 120 |

Además, hay descuento automático por monto: 5 % desde S/ 100 y 8 % desde S/ 150. El delivery cuesta S/ 6
y es gratis desde S/ 80.

## Planificación

| Fase | Qué hice | Estado |
| --- | --- | --- |
| 1. Análisis | Leí la rúbrica y la convertí en una lista de evidencias por criterio (C1 a C12) | Hecho |
| 2. Datos y clases | `data.js` con el catálogo; `modelos.js` con Producto, Plato, Combo, Bebida y Carrito | Hecho |
| 3. Utilidades | `utils.js` con los tipos de función de la rúbrica | Hecho |
| 4. Maquetado | 3 páginas semánticas y `styles.css` mobile-first con la marca del PA2 | Hecho |
| 5. Interactividad | `app.js`: render, carrito, cupones, formulario, eventos y panel de eventos | Hecho |
| 6. Pruebas | Pruebas automáticas con Playwright en `file://` y en servidor, html-validate y W3C | Hecho |
| 7. Entrega | Capturas para el informe, ZIP de la implementación y publicación en GitHub Pages | Hecho |

## Decisiones técnicas

- **Scripts clásicos con `defer`, sin módulos.** El sitio tiene que abrir con doble clic (`file://`), donde
  `type="module"` y `fetch` de archivos locales fallan. Los 4 scripts se cargan en orden:
  `utils.js`, luego `modelos.js`, luego `data.js` y al final `app.js`.
- **Datos en un archivo JS.** El catálogo vive en `data.js` como un array de objetos creados con las clases.
  Así no hace falta `fetch`.
- **Carrito persistente con `localStorage` dentro de `try/catch`.** Si el navegador bloquea el
  almacenamiento, el carrito igual funciona en la página actual.
- **Map para el carrito y las categorías.** El carrito guarda `id → { producto, cantidad }` y las
  categorías alimentan los filtros.
- **Polimorfismo real.** Plato suma el envase, Bebida suma hielo y vaso, y Combo aplica su descuento. El
  render llama a `precioFinal()` y `descripcion()` sin preguntar el tipo de producto.
- **Precios con IGV incluido.** El resumen separa la base y el IGV (18 %) con redondeo a 2 decimales.
- **Sin `innerHTML` con datos.** Todo se crea con `createElement` y `textContent`.
- **Accesibilidad:**
  - `aria-live` en el contador y en los avisos;
  - `aria-pressed` en filtros y favoritos;
  - `aria-invalid` en el formulario;
  - foco visible, enlace para saltar al contenido y `prefers-reduced-motion`.
- **Imágenes `.webp` de 800 × 600 (el hero de 1600 × 900).** La más pesada tiene 104 KB.

## Estructura

```
.
├── index.html     → Inicio: hero, oferta del día con cuenta regresiva y destacados
├── carta.html     → Catálogo: buscador, filtros, orden y grilla
├── carrito.html   → Carrito: lista editable, resumen, cupones y formulario de pedido
├── css/styles.css
├── js/
│   ├── data.js     → catálogo, categorías y cupones
│   ├── modelos.js  → Producto, Plato, Combo, Bebida y Carrito
│   ├── utils.js    → funciones (normales, flecha, recursivas, orden superior, creciente)
│   └── app.js      → DOM, eventos y render por página
├── img/            → fotos .webp y favicon
└── README.md
```

## Checklist de la rúbrica

Cada evidencia está marcada en el código con un comentario `[Cn]`.

- [x] **C1. Valores, tipos y operadores:** tipos: number, string, boolean, null, undefined ([js/utils.js:4](js/utils.js#L4)), redondeo a 2 decimales ([js/utils.js:12](js/utils.js#L12)), cálculo del IGV incluido ([js/utils.js:21](js/utils.js#L21)), typeof ([js/utils.js:27](js/utils.js#L27)), === y ternario ([js/utils.js:35](js/utils.js#L35)), operador ?? ([js/modelos.js:11](js/modelos.js#L11)), && y comparaciones ([js/app.js:230](js/app.js#L230)).
- [x] **C2. Estructuras de control:** if / else if / else (descuento por monto) ([js/utils.js:59](js/utils.js#L59)), if / else if / else (stock) ([js/modelos.js:29](js/modelos.js#L29)), switch (orden) ([js/app.js:241](js/app.js#L241)), for (render) ([js/app.js:176](js/app.js#L176)), for...of ([js/app.js:369](js/app.js#L369)), while (cupones encadenados) ([js/utils.js:75](js/utils.js#L75)), do...while (número de pedido) ([js/utils.js:125](js/utils.js#L125)).
- [x] **C3. Funciones:** declaración ([js/utils.js:15](js/utils.js#L15)), expresión de función ([js/utils.js:33](js/utils.js#L33)), flecha ([js/app.js:12](js/app.js#L12)), parámetros rest ([js/utils.js:39](js/utils.js#L39)), arguments ([js/utils.js:42](js/utils.js#L42)), valores por defecto ([js/utils.js:53](js/utils.js#L53)), orden superior (closure) ([js/utils.js:70](js/utils.js#L70)), recursiva contarUnidades() ([js/utils.js:97](js/utils.js#L97)), suma recursiva ([js/utils.js:106](js/utils.js#L106)), función creciente rellenarCeros() ([js/utils.js:113](js/utils.js#L113)).
- [x] **C4. Objetos y arrays:** array de objetos ([js/data.js:160](js/data.js#L160)), spread y find ([js/data.js:110](js/data.js#L110)), filter ([js/app.js:235](js/app.js#L235)), map ([js/app.js:313](js/app.js#L313)), reduce ([js/modelos.js:207](js/modelos.js#L207)), some ([js/modelos.js:216](js/modelos.js#L216)), sort con spread ([js/app.js:243](js/app.js#L243)), includes ([js/app.js:275](js/app.js#L275)), desestructuración ([js/app.js:45](js/app.js#L45)).
- [x] **C5. Encapsulamiento y métodos:** class Carrito con #items y #cupon ([js/modelos.js:125](js/modelos.js#L125)), métodos públicos ([js/modelos.js:141](js/modelos.js#L141)), getters ([js/modelos.js:200](js/modelos.js#L200)), método privado #guardar() ([js/modelos.js:239](js/modelos.js#L239)).
- [x] **C6. Prototipos y clases:** class Producto ([js/modelos.js:3](js/modelos.js#L3)), Producto.prototype.etiqueta ([js/modelos.js:27](js/modelos.js#L27)), extends y super ([js/modelos.js:41](js/modelos.js#L41)), Object.create y Object.getPrototypeOf ([js/modelos.js:101](js/modelos.js#L101)).
- [x] **C7. Mapas y polimorfismo:** Map del carrito ([js/modelos.js:127](js/modelos.js#L127)), Map de categorías ([js/data.js:3](js/data.js#L3)), Plato.precioFinal() ([js/modelos.js:50](js/modelos.js#L50)), Bebida.precioFinal() ([js/modelos.js:70](js/modelos.js#L70)), Combo.precioFinal() ([js/modelos.js:90](js/modelos.js#L90)), render polimórfico ([js/app.js:148](js/app.js#L148)).
- [x] **C8. Eventos y DOM:** createElement y textContent ([js/app.js:15](js/app.js#L15)), classList ([js/app.js:29](js/app.js#L29)), teclado: / y E ([js/app.js:101](js/app.js#L101)), keyup y Escape ([js/app.js:283](js/app.js#L283)), Enter en la cantidad ([js/app.js:396](js/app.js#L396)), scroll: header, progreso, volver arriba ([js/app.js:53](js/app.js#L53)), focus / blur ([js/app.js:476](js/app.js#L476)), DOMContentLoaded y load ([js/app.js:557](js/app.js#L557)), setInterval ([js/app.js:212](js/app.js#L212)), setTimeout ([js/app.js:34](js/app.js#L34)).
- [x] **C9. Propagación:** delegación (burbujeo) ([js/app.js:184](js/app.js#L184)), { capture: true } ([js/app.js:196](js/app.js#L196)), stopPropagation() ([js/app.js:133](js/app.js#L133)), panel de eventos ([js/app.js:62](js/app.js#L62)).
- [x] **C10. Interactividad:** agregar, quitar, cantidades ([js/app.js:395](js/app.js#L395)), total en vivo ([js/app.js:361](js/app.js#L361)), cupón ([js/app.js:430](js/app.js#L430)), validación ([js/app.js:451](js/app.js#L451)), confirmación con número ([js/app.js:522](js/app.js#L522)).
- [x] **C11. Trabajo en equipo y proactividad:** este README: planificación, decisiones técnicas, este checklist y la sección «Cómo probarlo».
- [x] **C12. Diseño y maquetado:** variables en :root ([css/styles.css:9](css/styles.css#L9)), Grid ([css/styles.css:674](css/styles.css#L674)), Flexbox ([css/styles.css:370](css/styles.css#L370)), media queries ([css/styles.css:1501](css/styles.css#L1501)), foco visible ([css/styles.css:198](css/styles.css#L198)), transiciones ([css/styles.css:686](css/styles.css#L686)), metadatos (igual en las 3 páginas) ([index.html:4](index.html#L4)), HTML semántico ([index.html:58](index.html#L58)).

## Validación

- **HTML:** `html-validate` da 0 problemas en las 3 páginas y el validador del W3C da 0 mensajes.
- **Consola:** 0 errores, tanto en `file://` como en servidor local.
- **Pruebas automáticas:** se probaron con Playwright el contador, la búsqueda, los filtros, el orden, el
  carrito, los cupones, el formulario y el panel de eventos.

## Créditos de las fotos

Todas las fotos son de [Unsplash](https://unsplash.com) y se usan bajo la licencia de Unsplash. Las
recorté y comprimí a `.webp`.

| Archivo | Autor | Foto original |
| --- | --- | --- |
| `img/hero-brasa.webp` | Heng Chiu | [Ver en Unsplash](https://unsplash.com/photos/kamado-grill-with-glowing-charcoal-fire-VK1eFXF9ty0) |
| `img/pollo-cuarto.webp` | Sven Lippmann | [Ver en Unsplash](https://unsplash.com/photos/a-whole-chicken-is-cooking-on-a-grill-hsoJOlqsBeU) |
| `img/pollo-medio.webp` | Amanda Lim | [Ver en Unsplash](https://unsplash.com/photos/roasted-chicken-on-black-metal-grill-e_A-SFvqV08) |
| `img/brochetas.webp` | Mihir Sabnis | [Ver en Unsplash](https://unsplash.com/photos/several-skewers-of-chicken-and-vegetables-on-a-grill-FOZbF67e-DE) |
| `img/anticuchos.webp` | Victoria Shes | [Ver en Unsplash](https://unsplash.com/photos/grilled-meat-and-vegetable-on-the-table-UC0HZdUitWY) |
| `img/lomo-saltado.webp` | Khanh Nguyen | [Ver en Unsplash](https://unsplash.com/photos/fries-and-meat-covered-in-delicious-sauce-HvaxK-l2Fpc) |
| `img/bife-parrilla.webp` | joe boshra | [Ver en Unsplash](https://unsplash.com/photos/steak-with-mushrooms-and-french-fries-served-with-vegetables-RasCDEDSEKE) |
| `img/chicha-morada.webp` | Jason Leung | [Ver en Unsplash](https://unsplash.com/photos/a-glass-filled-with-purple-liquid-sitting-on-top-of-a-wooden-table-jB87tNnF84o) |
| `img/limonada.webp` | Laura Chouette | [Ver en Unsplash](https://unsplash.com/photos/clear-drinking-glass-with-lemon-juice-TecD-1MTMiE) |
| `img/agua-con-gas.webp` | Natalie Kinnear | [Ver en Unsplash](https://unsplash.com/photos/lemon-slices-in-carbonated-liquid-BkuUOofPGkE) |
| `img/combo-brasa-dos.webp` | Tadahiro Higuchi | [Ver en Unsplash](https://unsplash.com/photos/roasted-chicken-with-vegetables-and-mashed-potatoes-wDtErSkmevs) |
| `img/combo-parrillero.webp` | Christopher Chung | [Ver en Unsplash](https://unsplash.com/photos/grilled-meats-fries-olives-and-pita-bread-platter-1gM1sC9gXEY) |
| `img/combo-familiar.webp` | Gang Hao | [Ver en Unsplash](https://unsplash.com/photos/a-large-platter-of-assorted-grilled-meats-and-vegetables-o__sIR_14dA) |

Tipografías: Fraunces y Hanken Grotesk, de Google Fonts (licencia SIL OFL). El favicon es el logo de Teselia
que hice para el PA2.
