# Tokyo Pulse — Historial de versiones

El número de versión es el mismo que `CACHE_VERSION` en `sw.js`.
En cada actualización hay que subir ese número para que los usuarios
reciban el aviso de "nueva versión disponible".

## v29 — 30 dic 2026
- **Idioma al abrir.** En el móvil y la tableta sale el idioma del aparato, si
  la app lo tiene; en el ordenador, inglés. Si alguien ya eligió idioma a
  mano, se respeta.

## v28 — 5 dic 2026
- **"Consigna de equipaje" pasa a "Consigna / Enviar equipaje"** (Luggage
  Storage / Send Luggage). Dentro hay dos partes bien separadas, cada una
  con su cabecera, su color y sus consejos: 🧳 Consigna de equipaje (las 4
  opciones de siempre, en ámbar) y 🚚 Enviar equipaje (Yamato y la guía del
  formulario, en rosa). Arriba, dos botones llevan directamente a cada parte.
- Las páginas de Cómo moverse admiten ahora `parts` en `data.js` para
  dividir una ficha en bloques. Las demás fichas no cambian.
- El buscador encuentra la parte de envío ("send luggage", "yamato",
  "enviar maleta").

## v27 — 5 dic 2026
- **Guía del formulario de Yamato.** En Cómo moverse → Consigna de equipaje
  hay una quinta tarjeta, "Yamato: envíala a tu siguiente hotel", con dos
  botones: la guía paso a paso para rellenar el formulario de envío (送り状)
  y la misma guía en PDF (`guides/yamato-form-guide.html` y `.pdf`).
  Textos de la tarjeta en inglés, español y francés.

## v26 — 26 oct 2026
- **Nuevo botón en la portada: Tokyo Route.** El botón ancho de abajo abre
  ahora la app de rutas en metro y tren por Tokio
  (https://tokyo-route-travel.pages.dev/), con icono propio y texto en los
  6 idiomas.
- **Stamp Rally se muda a Aprende y juega → Quiz y juegos**, en segundo
  lugar, con su descripción traducida. La tarjeta de Quiz y juegos pasa a
  "5 juegos".
- El buscador encuentra Tokyo Route ("ruta", "cómo llegar", "metro"…) y
  Stamp Rally ("stamp", "sellos").

## v25 — 21 oct 2026
- **Intro rehecha: remolino de luz.** Fuera los láseres y la rejilla. Ahora
  son las propias partículas las que emiten luz: un remolino 3D (espiral +
  embudo, visto desde arriba mientras la cámara gira) en el que cada
  partícula es una luz de neón que va cambiando de color en ondas que
  recorren los brazos de la espiral — rosa, cian, violeta, lima, ámbar —, con
  algunas partículas blancas muy brillantes. Brillo real (bloom) y estelas de
  luz que giran y cambian de color, con un toque psicodélico.
- **La palabra se forma poco a poco.** El remolino se aplana y sus partículas
  se van desprendiendo y volando en espiral, brillando, hasta formar TOKYO
  PULSE / 東京パルス de izquierda a derecha, letra a letra (unos 2,4 s). Las
  letras conservan un brillo arcoíris lento.
- La carga y la explosión espacial se quedan igual.
- El brillo es el mismo en móviles a 30 fps y en pantallas de 120 Hz.

## v24 — 20 oct 2026
- **Arreglo: la intro no salía.** Dos causas:
  1. El service worker servía siempre la versión guardada y las versiones
     nuevas esperaban a que tocaras "Actualizar". Al publicar, el navegador
     seguía con la versión vieja. Ahora la versión nueva se activa sola, los
     archivos de la app se piden primero a la red (la caché solo se usa sin
     conexión o si la red tarda más de 4 s) y se revalidan siempre con el
     servidor, así que lo publicado se ve en la siguiente apertura.
  2. La intro no se reproducía al recargar ni si ya la habías visto hacía
     menos de 20 minutos, y nunca con "reducir movimiento" activado (Windows
     con efectos de animación desactivados, Android con "quitar
     animaciones"). Ahora sale cada vez que abres la app: completa la primera
     vez del día y corta las demás. Con reducir movimiento, la corta.
- **Arreglo: el tiempo se quedaba "pensando".** Las peticiones del tiempo y
  de divisas no tenían límite de espera; con mala cobertura podían colgarse
  minutos. Ahora se rinden a los 8 s (tiempo) y 6 s (divisas) y muestran el
  aviso de sin conexión.
- `?intro=0` sigue desactivando la intro; `?intro=1` fuerza la completa.

## v23 — 20 oct 2026
- **Intro: polvo y láseres de neón.** El remolino ya no es de moléculas:
  ahora es un torbellino de polvo en 3D sobre una rejilla de neón tipo
  synthwave. Seis láseres (cian, rosa, violeta, verde) se encienden uno a
  uno con parpadeo y barren el remolino; el polvo se ilumina del color del
  láser que lo atraviesa, como un láser de discoteca entre humo, con
  desenfoque de profundidad. Al colapsar, los láseres apuntan al título y lo
  recorren antes de apagarse. La explosión añade rayos de luz.
- **Nuevo: Último tren** (traído de la app de K's House y adaptado a
  cualquier viajero). Aparece arriba del todo en Comer y beber, con cuenta
  atrás en directo. Guardas dónde te alojas y la hora de tu último tren (se
  queda solo en tu móvil); botón para buscarlo en Google Maps hacia tu
  alojamiento, enlace a Jorudan, consejos y plan B si lo pierdes.
- **Nuevo: Eat at Tokyo** (antes "Nearby restaurants" en la app del hostal),
  dentro de Comer y beber. Categorías: Ramen, Fideos, Sushi, Katsu y tempura,
  Parrilla. Se ha quitado Karaage.
  - Ramen: todos juntos y solo dos apartados, Ramen y Aburasoba y tsukemen.
    Fuera Watanabe y el de miso (Himuro); nuevo Mutekiya (Ikebukuro);
    Yokohama Iekei se queda como "un ramen que nunca falla".
  - Sushi: fuera Nihonkai, entra Sushiro.
  - Katsu y parrilla: los mismos, ahora con enlace a su web oficial (en
    inglés cuando existe) y botón "El más cercano" en Google Maps, en vez de
    enlaces a los locales junto al hostal. "An" es en realidad la cadena
    Shichirin Yakiniku Anan (七輪焼肉 安安).
- Todo traducido a los 6 idiomas, con búsqueda y enlaces del asistente IA.

## v22 — 20 oct 2026
- **Intro nueva: "Singularidad".** 2 s de remolino 3D con ~32.000 partículas
  (disco en espiral + embudo que sube del ojo) y moléculas reales iluminadas
  (agua, CO₂, metano, amoníaco, anillos de benceno) girando dentro, con la
  cámara orbitando. El remolino colapsa en espiral y forma TOKYO PULSE /
  東京パルス, se carga de energía y estalla como una explosión en el espacio:
  núcleo incandescente, onda de choque cromática, anillo de restos inclinado
  y nebulosa. La app aparece detrás mientras los restos se disipan.
- **Seguridad:** Content-Security-Policy (en `index.html` y en `_headers`),
  `_headers` nuevo para Cloudflare Pages (anti-iframe, nosniff,
  Referrer-Policy, Permissions-Policy, HSTS), integridad SRI en la hoja de
  iconos del CDN, validación de los tipos de cambio y del nombre de lugar
  antes de meterlos en el HTML, y el service worker ya no cachea cualquier
  respuesta de terceros (solo tiempo y divisas).
- **Asistente IA:** timeout de 25 s (antes, si el Worker no respondía, el chat
  se quedaba bloqueado para siempre), comprobación del código HTTP (mensaje
  claro con 429), límite de 2000 caracteres y sin enviar cookies ni referer.
- **Arreglo:** tras pulsar "atrás", cambiar de idioma te devolvía a la
  pantalla de la que habías salido. Ahora repinta la pantalla correcta.
- **Arreglo:** si los favoritos guardados se corrompían, la pantalla "Me"
  fallaba. Ahora se ignoran los datos inválidos.
- **Arreglo:** el "primer arranque del día" de la intro usaba la fecha UTC,
  así que en Japón el día cambiaba a las 9:00. Ahora usa la fecha local.

## v21 — 12 oct 2026
- El widget del tiempo ahora abre `meteonova.pages.dev`, la versión actual de
  MeteoNova (9 idiomas, IA, calidad del aire, fase lunar y avisos de tifones y
  terremotos). Antes apuntaba a la build antigua de GitHub Pages
  (`/MeteoNova4/`), que sigue en pie pero se ha quedado atrás.
- La dirección está ahora en una constante, `WEATHER_APP_URL` (app.js), para
  cambiarla en un solo sitio.

## v20 — 12 oct 2026
- **Las estaciones ya funcionan de verdad.** El otoño solo cubría noviembre,
  así que las hojas rojas y amarillas (arce y ginkgo) se veían 30 días al año
  y las grullas volaban los otros 300. Nuevo calendario:
  hojas de otoño del 1 oct al 5 dic · nieve del 6 dic al 14 mar ·
  sakura del 15 mar al 20 abr · grullas del 21 abr al 30 sep.
- Nieve nueva para el invierno (copos que caen), antes no existía.
- Las hojas se ven un poco más grandes.
- **La intro ya se ve.** Antes se reproducía una sola vez y nunca más ese día,
  así que casi nadie llegaba a verla. Ahora: completa en la primera apertura
  de cada día, versión corta (4 s) si vuelves más tarde, y nada si solo
  recargas. La versión corta ya incluye la ciudad, que es lo mejor.
- **Toca el título TOKYO PULSE de la portada para volver a verla** cuando
  quieras. Etiqueta traducida a los 6 idiomas.
- Arreglo importante: en la primera visita, el service worker recargaba la
  página al tomar el control y cortaba la intro a la mitad; además la daba
  por vista. Ahora solo recarga cuando hay una actualización de verdad, y la
  intro no cuenta como vista hasta que aparece en pantalla.
- La carpeta `guides/` con las 5 portadas (EN, ES, FR, IT, DE) ya va incluida
  en el proyecto y en el ZIP, así que al subirlo no hay que añadirla a mano.

## v19 — 11 oct 2026
- Arreglo en la intro: se quedaba congelada en el primer latido en móviles
  lentos o si la pestaña no estaba en primer plano. La pausa por "pestaña en
  segundo plano" se calculaba midiendo cuánto tardaba cada fotograma, así que
  un fotograma lento bastaba para parar el reloj. Ahora se pausa solo cuando
  el navegador avisa de verdad de que la pestaña está oculta (`visibilitychange`),
  y un dispositivo lento llega igual al final, solo que con menos fluidez.
- El modo ligero (menos partículas, sin halo) entra antes en equipos justos.
- La red de seguridad que retira la intro a los 12 s ya no la corta si está
  reproduciéndose bien o esperando a que vuelvas a la pestaña.

## v18 — 11 oct 2026
- **Intro nueva.** Secuencia de apertura en WebGL, archivo nuevo `intro.js`:
  un latido en la oscuridad, 30.000 partículas que estallan en una galaxia
  en espiral, caen formando un Tokio de neón en alambre (con la Torre de
  Tokio y el Skytree) y por último se recomponen en TOKYO PULSE / 東京パルス
  antes de disolverse y dejar paso a la app.
- Sin librerías ni CDN: WebGL puro, unos 25 KB, cacheado por el service
  worker, así que también funciona sin conexión.
- Se ve entera la primera vez; después, una versión corta (~3 s) como mucho
  una vez al día. Botón "Saltar" siempre. No se reproduce si el móvil no
  tiene WebGL o si el usuario pidió reducir el movimiento.
- Se adapta sola: si el dispositivo no da los fps, baja partículas y quita
  el halo; si cambias de pestaña, la intro espera en vez de seguir sin ti.
- El título usa los colores de la portada (TOKYO blanco, PULSE rosa) y el
  lema está traducido a los 6 idiomas de la app.
- `index.html` lleva un fragmento en el `<head>` para que la portada no
  asome un instante antes de la intro.

## v17 — 22 sep 2026
- La app queda traducida por completo al francés, igual que el español:
  lugares gratis, frikis, excursiones, transporte, los 7 artículos de
  Curiosidades, modales, el quiz, consejos de frases, favoritos,
  buscador, asistente IA y tipos de cambio.
- `i18n-content.js` y `i18n-data.js` tienen ahora un bloque `fr` además
  del `es`.
- Buscador en francés: entiende "gratuit", "pas cher", "argent",
  "brasserie"… (tablas `SEARCH_KW_FR` y `SEARCH_PAGE_KW_FR` en app.js).
- Plantas de edificios: en francés se cuentan a la europea
  (4F japonés = 3e étage).

## v16 — 22 sep 2026
- Arreglo: portadas de la guía que no se veían. Cloudflare Pages responde
  con index.html (y código 200) cuando falta un archivo, y el service
  worker lo guardaba en caché como si fuera la imagen. Ahora comprueba que
  una imagen/script no sea en realidad HTML antes de guardarla, y borra las
  copias malas que quedaran de versiones anteriores.
- Recordatorio: al subir el sitio, la carpeta `guides/` con las 5 portadas
  tiene que ir incluida.

## v15 — 22 sep 2026
- La versión en español queda traducida por completo dentro de la app:
  nombres y descripciones de Cosas gratis, Sitios frikis, Excursiones y
  Cómo moverse; los 7 artículos de Curiosidades; normas de Modales;
  las 23 preguntas del quiz; consejos de Frases; favoritos, buscador,
  asistente IA y cuadro de tipos de cambio.
- Nuevo archivo `i18n-data.js`: traduce el contenido largo de los datos,
  campo a campo y por id. `app.js` guarda una copia en inglés y aplica el
  idioma encima (`tpApplyDataLang`), así cambiar de idioma no deja nada
  mezclado.
- `i18n-content.js`: nuevas etiquetas (quiz, excursiones, favoritos,
  buscador, juegos) y textos con números.
- Buscador: en español muestra los resultados traducidos y entiende
  palabras en español ("gratis", "barato", "dinero", "mirador"…) además
  de las inglesas.
- Se quedan en su idioma original los nombres propios (locales, líneas,
  estaciones), las direcciones y las palabras japonesas.

## v14 — 17 sep 2026
- La tarjeta "Guía turística oficial" pasa a ser la primera en Explora.

## v13 — 17 sep 2026
- Nueva sección "Guía turística oficial" dentro de Explora
  (inglés, español, francés, italiano y alemán).
- "Leer la guía" abre el visor online oficial de Go Tokyo;
  "Descargar PDF" abre el PDF oficial.
- Portadas en la carpeta `guides/` (se guardan para verse sin conexión).
- La guía aparece en el buscador y el asistente IA puede enlazarla (id `guide`).
- Para una edición nueva de la guía: cambiar `GUIDE_EDITION` y la carpeta
  `2026/03` en `guidePdfUrl` (app.js).

## v12
- Versión anterior a estos cambios.
