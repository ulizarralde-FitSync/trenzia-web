# Guía de estilo de trenzia.es

Lo que hay publicado hoy en la web. Si vas a cambiar o añadir algo, mantén esto para que todo se vea igual. Si propones cambiar algo de esta guía, coméntalo antes.

**Portal (encargo del 09/12/2026):** la portada pasa a los tokens de T-170, los de la app rediseñada (ver «Portada (T-170)» al final). El resto de páginas sigue con la paleta V2 de abajo hasta que se rediseñen.

## Colores

Paleta oficial V2 con icono (Urko, 04/12/2026): la misma en la app, la web y las redes. Muestra: `comercial/marca/anexos/Paleta-oficial-V2-con-icono-2026-12-04.png`. Tinta de fondo, hueso para lo que se lee de cerca y naranja para acciones y acento. Grises oficiales: `#5B6068`, `#868B93` y `#9A9FA8`.

| Uso | Color |
|---|---|
| Fondo de página (tinta) | `#0B0C0E` |
| Texto sobre el fondo y titulares | `#FAFAFA` |
| Texto secundario sobre el fondo (entradilla, ayudas, pie) | `#9A9FA8` (7,4:1; hasta el 04/12, `#B8BCC4`) |
| Bordes y líneas sobre el fondo | `#5B6068` (3,1:1; hasta el 04/12, `#3A3E44`) |
| Tarjetas, campos, tablas y cajas (hueso) | `#EDE9E1`, con texto tinta `#0B0C0E` |
| Texto secundario en las tarjetas (titanio) | `#5B6068` |
| Separadores dentro de las tarjetas | `#D6D1C7` |
| Naranja de marca (relleno de botones y del bloque destacado, logo) | `#FF5A1F` |
| Correcto (barras, bordes y ✓ sobre hueso) | `#1F9A55`; como texto sobre hueso, `#16713F` (5,0:1) |
| Apagado o pendiente (solo bordes y barras, no texto) | `#868B93` |
| Error sobre hueso | `#B42318` |
| Error sobre el fondo | `#FF8A7A` |
| Azul de «Inscripción abierta» (sobre hueso) | `#1D5C99` |

**La regla del naranja:** el naranja va de relleno (botón principal, bloque destacado, chip o segmento elegido, fila marcada de una tabla) o como texto sobre tinta (el `<em>` de los titulares, los enlaces de las páginas legales). Nunca como texto sobre hueso: allí da 2,6:1. Sobre naranja, el texto va en tinta (6,3:1), nunca en blanco.

**Un solo bloque destacado por página**, relleno naranja con texto tinta y su botón en tinta con texto `#FAFAFA`: en la portada, el cierre («¿Quieres ver ya las pruebas…» y «Descarga Trenzia»); en `/oposiciones/`, el cierre del índice («¿No está la tuya?» y «Descarga Trenzia») y en cada ficha la frase de resultado con «Prepáralas con Trenzia». Las páginas cortas (probar, 404, confirmar, gestionar, encuesta y las legales) no llevan bloque: su único naranja es el botón principal.

Los enlaces dentro de una tarjeta hueso van en tinta y subrayados.

Solo tema oscuro (`color-scheme: dark` y `<meta name="theme-color" content="#0B0C0E">` en todas las páginas). Sin degradados ni sombras (la única excepción es la barra naranja a la izquierda de la tarjeta marcada, hecha con `box-shadow: inset`).

En `probar.css` están como variables: `--o` (naranja), `--k` (tinta), `--txt`, `--line`, `--muted`, `--soft`, `--field` (hueso), `--titanio`, `--sep`, `--err`, `--err-hueso`, `--ok`. La portada, la 404 y las legales definen las suyas en su `<style>`; `/oposiciones/estilo.css`, las mismas más `--hueso`, `--apagado`, `--ok-texto` y `--azul`.

## Tipografía

- Texto en **Inter** y titulares (h1 y h2) en **Poppins Bold**, como la app (paleta oficial, 04/12/2026). Alojadas en la propia web, en `/fuentes/` (woff2 recortadas a alfabeto latino, de Fontsource, licencia OFL en `fuentes/OFL-*.txt`), con `font-display: swap`; nunca desde Google Fonts. Si no cargan, la del sistema: `-apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif`. El logo ya lleva Poppins trazada en vectores.
- Interlineado 1,6.
- Titular principal (h1): 34 px en la portada y 30 px en las páginas de probadores, negrita, interlineado 1,2. La parte destacada va en naranja (`<em>` sin cursiva). En las páginas legales, 28 px.
- Títulos de sección (h2): 26 px en la portada, 20 px en las páginas de probadores y 21 px en las legales.
- Entradilla: 18 o 19 px, en `#9A9FA8`.
- Texto pequeño (ayudas, pie): 14 px.
- Campos de formulario: 16 px como mínimo, para que el iPhone no haga zoom.

## Logo

Fuente única: el kit del logo v3 (`tienda\trenzia-logo-v3\`, con cesión de derechos). Los archivos de la web se copian de ahí tal cual; no se redibujan ni se cambian.

- **Cabecera:** `lockup.svg`, el lockup oscuro del kit (`lockup\trenzia-lockup-dark.svg`): la T en naranja `#FF5A1F` y «Trenzia» en blanco, en Poppins Bold ya trazada en vectores. Mide 48 px de alto en la portada y en la 404, y 40 px en las páginas de probadores y en `/oposiciones/` (allí va dentro de la página, lo escribe el generador). Lleva `alt="Trenzia"` y no se escribe el nombre aparte. Las páginas legales no llevan logo.
- **`logo.svg`:** el símbolo naranja del kit (`symbol\trenzia-symbol-orange.svg`), sin fondo. Es el que usa el JSON-LD de la portada.
- **Iconos:** `favicon.svg`, `favicon.ico`, `favicon-16.png`, `favicon-32.png`, `favicon-48.png` y `apple-touch-icon.png` (el `apple-touch-icon-180.png` del kit), copiados de `favicon\`. Por debajo de 48 px se usa la T simplificada; el kit ya lo hace así. Los enlaces llevan `?v=3`: si cambian los iconos, sube ese número.
- **`og-image.png`:** 1200 × 630, fondo `#0C0C0C` y el lockup centrado a 900 px de ancho, sin más texto (el web-68 no la cambia).

## Formas y componentes

- **Botón principal:** fondo naranja, texto tinta `#0B0C0E` en negrita a 19 px (6,3:1; hasta el web-68 iba en blanco), forma de píldora (`border-radius: 999px`), relleno de 13 a 14 px por 22 a 26 px.
- **Botón secundario:** transparente, borde de 2 px y texto en negrita, los dos en `#FAFAFA`, también en píldora (web-68; antes, borde naranja). A 17 px en el móvil para que quepa en una línea; desde 520 px de ancho va al lado del principal, a 19 px y con su misma altura.
- **Insignias de las tiendas** (web-66): las oficiales en español, sin modificar, en `img/`: «Consíguelo en el App Store» (`insignia-app-store.svg`, de Apple Marketing Tools: en español de España dice «Consíguelo», no «Descárgalo») y «Disponible en Google Play» (`insignia-google-play.png`, del generador de Google, con margen transparente arriba y abajo). El `alt` es el texto de la insignia. App Store a 48 px de alto y Google Play a 62 px, para que se vean del mismo tamaño y quepan en una línea a 375 px. Nunca una insignia redibujada. Enlazan a la ficha de cada tienda en la misma pestaña, con `rel="noopener"`.
- **Tarjetas y cajas:** fondo hueso `#EDE9E1` sin borde, texto tinta, esquinas de 12 px, relleno de 18 a 20 px. Dentro, los botones secundarios van en tinta. Las tarjetas de la lista del selector de oposición, más compactas: 14 × 16 px.
- **Campos de formulario:** fondo hueso `#EDE9E1`, texto tinta, borde `#5B6068`, esquinas de 8 px. Dentro de una tarjeta hueso, fondo `#FAFAFA` y borde titanio.
- **Chips de filtro:** píldora hueso con texto tinta y borde `#5B6068`. Seleccionado: relleno naranja y texto tinta en negrita.
- **Capturas de la app** (portada, web-61): imagen de producto, no decoración. Pantallas reales de la app, recortadas por dentro del marco de la tienda (sin el rótulo ni el borde del marco). Sin marco de teléfono dibujado, sin sombras ni degradados: esquinas de 12 px y borde de 1 px `#5B6068`. En WebP, a 390 px y a 780 px (2x) en `img/`, con `width` y `height`, `loading="lazy"` y un `alt` que describe la pantalla. Como mucho 320 px de ancho en el móvil y 280 px en escritorio, donde van a un lado y el texto al otro, alternando.
- **Bloque de captura:** título (h3) de 21 px y dos líneas de texto en `#9A9FA8`.
- **Preguntas frecuentes** (portada): desplegables (`<details>`), cada una en una tarjeta hueso con texto tinta, la pregunta en negrita a 17 px y la respuesta debajo de una línea `#D6D1C7`; los enlaces, en tinta y subrayados. Cada una lleva `data-faq` con un identificador corto (para el evento `faq_abierta`) y van también en el JSON-LD como `FAQPage`, con el mismo texto.
- **Foco (accesibilidad):** contorno de 2 px: `#FAFAFA` sobre el fondo, tinta dentro de las tarjetas hueso y del bloque naranja, naranja en los campos. No se quita nunca.

### Pruebas físicas por oposición (`/oposiciones/`)

Mismas medidas que las páginas de probadores (640 px, h1 de 30 px). Su estilo está en `oposiciones/estilo.css`.

- **Tarjeta de organismo** (índice): hueso con texto tinta, 14 × 16 px. Si tiene página, lleva la barra naranja a la izquierda (`box-shadow: inset`) y una flecha `›` en tinta.
- **Etiqueta de estado de la convocatoria:** píldora de 12,5 px con borde y texto del mismo color: azul `#1D5C99` para «Inscripción abierta», verde (`#16713F`, borde `#1F9A55`) para «Pruebas pendientes», relleno naranja con texto tinta para «Próximamente» y titanio con borde `#868B93` para «Cerrada», «Anulada» y «Suspendida». El texto es el estado tal como llega de la app; si no tiene fecha, añade «, sin fecha».
- **Selector de convocatorias:** una tarjeta-botón hueso por convocatoria, una sola elegida (`role="radio"`). La elegida, con borde naranja y la barra naranja a la izquierda.
- **Avisos:** caja de 14 px sobre el fondo, con borde `#5B6068` y borde izquierdo de 3 px: gris para «sin fecha» y «no revisado por Trenzia», naranja para los demás. Siempre va el último: «Fuente:» con el enlace a las bases. «Manda siempre la convocatoria oficial» va una sola vez, al final de la frase de cotejo, y el pie de la página lo repite.
- **Tablas de marcas:** dentro de un desplegable («Ver la tabla oficial»), dos columnas (Marca y Puntos), dentro de la tarjeta hueso de la prueba, con una línea `#D6D1C7` entre filas; la fila de tu marca, con relleno naranja y texto tinta. Si la prueba puntúa en escala lineal, la tabla tiene solo dos filas y debajo la frase «Entre medias, proporcional (dos decimales)».
- **Calculadora:** una tarjeta hueso por prueba con el campo de la marca (16 px, máximo 150 px de ancho), los puntos en grande (22 px, negrita), una barra de progreso naranja de 6 px sobre `#D6D1C7` y un mensaje de 14 px en verde `#16713F` (apto) o rojo `#B42318` (no apto). Debajo, la tarjeta hueso del total (30 px) con la regla de la convocatoria en una lista con ✓, ✕ u ○.
- **Sexo:** control segmentado en píldora; el elegido, con relleno naranja y texto tinta.
- **Frase de resultado** (web-61): encima de «Prepáralas con Trenzia», 17 px en tinta, los dos dentro del bloque destacado naranja. Sale del resultado de `nota.js` (te faltan X en una prueba, puntos para el total o la media, apto, o el número de pruebas); sin JavaScript, «Trenzia reparte estas pruebas en un plan y lo ajusta cada día.».
- **Botón «Prepáralas con Trenzia»:** dentro del bloque destacado, en tinta con texto `#FAFAFA`; arriba de la ficha, el secundario. Lleva a `probar.html?oposicion=CODIGO`, que desde el portal redirige a la descarga de la portada (`/#descarga`, con su `?ref=`).

## Maquetación

- Una sola columna centrada: 720 px de ancho máximo en la portada y 640 px en las páginas de probadores.
- Márgenes laterales de 16 a 20 px.
- Móvil primero: casi todas las visitas llegarán desde Instagram y TikTok. En pantalla ancha, como mucho tres columnas (como "Cómo funciona", a partir de 720 px).
- Nunca scroll horizontal.
- Pie con una línea `#5B6068` arriba, enlaces en `#FAFAFA` y texto en `#9A9FA8`.

## Técnico

- HTML y CSS a mano, sin frameworks ni librerías.
- Nada cargado de otros servidores (fuentes, scripts, analítica, formularios de terceros). Afecta a la política de privacidad: coméntalo antes. La única conexión es la de las páginas de probadores con nuestro propio servidor (Supabase), que es donde se guardan los datos del formulario.
- Las páginas de probadores comparten `probar.css`. La portada lleva su estilo dentro del propio HTML.
- **`oposiciones/` no se edita a mano:** la genera el generador de la web a partir del archivo de la app (`oposiciones.json` y `nota.js`, que es el cálculo de la app y no se toca). También escribe su bloque de `sitemap.xml`. Para cambiar textos o estilo, se cambia el generador y se vuelve a generar. La calculadora funciona en el navegador: no se conecta a nada ni guarda nada.
- Las páginas legales (privacidad, términos, aviso legal, accesibilidad, eliminar cuenta) van oscuras como el resto desde el web-68 (decisión de Urko, 02/12): fondo tinta, texto `#FAFAFA` y 760 px de ancho máximo. El naranja va en la línea bajo el título, en el borde izquierdo de las citas y en los enlaces (6,3:1 sobre tinta). Las tablas, cajas y citas van en hueso con texto tinta, y dentro los enlaces en tinta y subrayados. El contenido va en `<main>` y el pie de enlaces en `<footer>`; las tablas, dentro de `<div class="tabla" role="region">` con su propio scroll horizontal.

## Portada (T-170)

Tokens de la app rediseñada (`producto/rediseno-T-170/`), en el `<style>` de `index.html`:

| Uso | Variable | Color |
|---|---|---|
| Fondo | `--bg` | `#0B0C0E` |
| Superficie (preguntas, caja «Nadie puede prometer…», fondo de capturas) | `--s1` | `#14161A` |
| Superficie elevada | `--s2` | `#1C1F24` |
| Bordes y líneas | `--borde` | `#2A2E35` |
| Texto | `--txt` | `#FAFAFA` |
| Texto secundario (entradilla, bloques, respuestas) | `--muted` | `#B8BDC7` |
| Texto terciario (rótulos, pie) | `--sutil` | `#A3A8B2` |
| Titanio (las dos líneas grises del rótulo; texto en tarjetas hueso) | `--titanio` | `#5B6068` |
| Naranja (botón principal, `<em>` del titular, bloque de cierre) | `--o` | `#FF5A1F`, con texto tinta |
| Hueso (tarjetas de «Cómo funciona») | `--hueso` | `#EDE9E1`, con texto tinta |

- **Tipografía:** Inter en todo, titulares incluidos, con cifras tabulares (`font-variant-numeric: tabular-nums`). Poppins queda solo en el logo, que ya va trazado. h1 de 32/36 px en el móvil y 40/44 desde 520 px, con `letter-spacing` de -0,025 a -0,03 em; h2 de 28/34; h3 de 20/26.
- **Radios:** 6 (insignias), 12 (botones y preguntas), 16 (capturas y tarjetas) y 20 px (bloque de cierre). Plano: sin sombras, degradados ni desenfoques.
- **Botón principal:** naranja con texto tinta, 12 px de radio y 44 px de alto como mínimo (52 el grande del cierre). Ya no va en píldora.
- **Cabecera:** logo, enlace «Oposiciones» y botón «Descarga Trenzia» (a `#descarga`, las insignias de la primera pantalla). Por debajo de 480 px, el símbolo (`logo.svg`) en lugar del lockup para que quepa a 360 px.
- **Rótulo de sección:** número de dos cifras a 12 px y las tres líneas del símbolo en pequeño (la primera naranja, las otras titanio). Es el único uso del motivo, junto con las líneas muy tenues de fondo del bloque de cierre.
- **Preguntas frecuentes:** tarjetas `--s1` con borde `--borde`, ya no hueso. El bloque de cierre naranja va justo antes de ellas. La línea de posición salió con el portal.
- **Bloques de «Qué hace Trenzia»:** captura de 280 px y texto al lado, alternando, en 880 px de ancho como mucho. Un bloque sin captura va con un borde `--borde` de 3 px a la izquierda.
- **Ancho:** 1040 px como mucho, con 16 px de margen en el móvil y 24 desde 520 px; el texto corrido, a 720 px.
- **Movimiento:** solo el desplazamiento suave a `#descarga`, y solo con `prefers-reduced-motion: no-preference`.
- **Medición:** cabecera `data-origen="portada_cabecera"`, sección 7 `portada_oposiciones` y cierre `portada_abajo` (`clic_oposiciones`); insignias `portada_arriba` y `portada_faq` (`clic_tienda`).

## Reglas para colaborar

- Trabaja en un fork y abre un Pull Request por idea. Para cambios grandes, cuenta la idea antes en una Issue.
- No borres ni cambies el archivo `CNAME`: sin él, trenzia.es deja de funcionar.
- `probar.html`, `probar-confirmar.html`, `probar-gestionar.html` y `opinion.html` recogen datos de personas y hablan con el servidor. Si necesitas tocarlas, avisa antes.
- Si añades o cambias una página pública, añádela o sube su fecha (`lastmod`) en `sitemap.xml`.
- **Páginas legales con los datos del titular** (privacidad, términos y aviso legal, en todos los idiomas): siempre con `<meta name="robots" content="noindex">` dentro del `<head>` y **fuera de `sitemap.xml`**. No se bloquean en `robots.txt`, para que el buscador pueda leer la etiqueta. Siguen publicadas y enlazadas desde la web, la app y las fichas de las tiendas. Decisión de Urko (28/12), con visto bueno del asesor legal; primera vez en el #157.
- En el Pull Request, pon capturas en móvil y en ordenador.

## Pendiente

Colores y fuentes ya son los de la app (paleta oficial, 04/12/2026). Fuera de la paleta quedan, a propósito: el verde de texto `#16713F` (el oficial `#1F9A55` da 3,0:1 sobre hueso y no llega para texto), el separador hueso `#D6D1C7`, el azul `#1D5C99` y los rojos de error, que son funcionales. La `og-image.png` sigue con fondo `#0C0C0C` y el blanco del logo es el del kit.
