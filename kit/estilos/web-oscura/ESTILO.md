# web-oscura

Un recorrido por la interfaz real de tu app sobre fondo oscuro, con un solo color de acento. Parece que bajas por una web: cada sección tiene su título arriba y la app debajo haciendo una sola cosa (una cifra que gira hasta su número, mensajes que entran, una fila que corre) y al final la marca con el enlace como botón y un cursor que lo pulsa. Sale del tráiler de la web de @Buchisitopp (15,7 s), con otra composición, otro texto y otros colores.

Vale para apps con pantallas que ya se ven bien en oscuro y que tienen cifras de verdad que enseñar (precios, cobros, usuarios, tiempos). Si tu app no tiene tema oscuro, captúrala en claro y súbele el contraste al fondo, pero pierde la gracia: la app tiene que parecer parte del vídeo.

## Qué se ve (muestra de Quilla, 14,06 s, 30 pulsos de la canción)

| segundo | sección | qué pasa |
| --- | --- | --- |
| 0–2,81 | gancho | fotograma 0 ya montado: a la izquierda, un antetítulo en mono ("QUILLA · CRM PARA ASEGURADORAS") y el titular en tres líneas (108 px); a la derecha, la cámara encima de la tarjeta real del presupuesto con 49,50 € a ~140 px. A 0,25 s, destello azul detrás de la cifra. De 0,7 a 1,17 s la cámara se aleja y aparece el formulario real detrás (girado 14°); a 0,88 s entra la promesa en azul ("Y contrata solo."). De 1,41 a 2,06 s se acerca a 1,7× sobre "Continuar" mientras la tarjeta del precio se aparta 160 px y sale de cuadro; el cursor pulsa a 2,71 s y se corta con la onda del clic. |
| 2,81–5,16 | sección | "Tú ves lo cobrado." La banda de cifras del panel a 1,45×: 6 · 1209,20 € · 1 giran hasta su número. De 0,85 a 1,3 s la cámara se acerca a 2,6× sobre "Cobrado" y un foco apaga todo menos esa tarjeta: 1209,20 € a ~110 px, quieto hasta el corte, que es seco. |
| 5,16–8,44 | sección | "Y hablas con él." El chat real a 4× (letra de 60 px; los mensajes, capturados a 4×). Desde el primer fotograma, "Elio Paredes · Cliente" y, con el resto del párrafo apagado, "tengo el parte médico" (1,4 s); la cámara baja en 0,35 s a la respuesta, que entra ya con su frase encendida en el centro ("Alex Moreno · Equipo" y "Hemos abierto la revisión"), nítida hasta el corte seco. |
| 8,44–11,25 | fila | "Adáptalo a tu negocio." alineado a la izquierda (otra composición que las secciones) y debajo una banda con el icono real (96 px, en el acento) y el nombre real (72 px) de cada base: el seguro marítimo centrado 0,55 s, paso de 0,45 s, el plan de bicis 0,70 s, paso, y el seguro de coche 0,66 s. Durante cada paso las otras se ven al 28 %; ya parada, solo queda la suya. |
| 11,25–14,06 | cierre | la marca (el aro se dibuja y el nombre sale del desenfoque), "CRM para aseguradoras.", "CÓDIGO ABIERTO · LICENCIA MIT" en mono a 36 px, el enlace como botón blanco y un cursor que lo pulsa. Quieto el último segundo.

Al salir de cada escena, lo de arriba se va hacia arriba en 0,2 s con 8 px de desenfoque. Donde lo importante es una cifra o una frase (el panel y el chat), corte seco: se queda nítido hasta el último fotograma. |

## La receta

**Fondo.** Casi negro (#060709) con dos manchas grandes y difuminadas del color de acento (desenfoque de 90 px, 40–55 % de opacidad), una arriba a la derecha y otra abajo a la izquierda, que se mueven despacio durante todo el vídeo. Es una sola capa para todo el vídeo, fuera de las escenas: nunca salta entre una y otra. Una tercera luz en el centro se enciende 0,1 s y se apaga en 0,8 s en cada momento clave (una cifra que llega, el golpe del cierre). Grano muy suave (5 %).

**Color.** Un solo acento, el de la app (en Quilla, su azul cielo #5aa9ff; las luces, su azul fuerte #1f7bea). Va en la promesa, en la segunda mitad de cada título, en los destellos y en el aro del logo. Todo lo demás, blanco (#f5f5f7) y los grises de la propia app.

**Tipografía.** La de la app si se puede (Quilla usa Geist y Geist Mono). Titulares en semibold (600), interletrado −0,045 em, interlineado 0,98. Gancho a 108 px; títulos de sección a 88 px, centrados y a 78 px del borde de arriba. Las palabras entran una detrás de otra (cada 0,06 s): salen de un desenfoque de 16 px, suben un 32 % de su alto y aparecen en 0,5 s (power3.out). La primera frase del gancho no entra: está escrita en el fotograma 0 y solo se asienta (escala 1,035 → 1 en 0,9 s).

**La app.** Nada de capturas quietas en una ventana. Se captura la app de verdad, en oscuro y a 3×, por piezas: la pantalla entera, la pantalla sin las cifras y sin las piezas que van a entrar, cada pieza recortada y la caja de cada cosa en px. En el vídeo, la pantalla va en su sitio y las piezas entran una a una en su sitio exacto. La pantalla se funde con el fondo por los bordes (máscara: transparente arriba hasta el 15–30 %, opaca hasta el 84 %, y un 9 % a cada lado), así parece que la app vive en el vídeo.

**Focos.** Para que se lea una sola cosa de una pantalla llena, se oscurece la captura menos un hueco (la tarjeta de la cifra, la frase del mensaje) en 0,35–0,45 s, con el color del fondo que hay debajo al 72–82 %. Así no se inventa nada: es la misma pantalla con la luz puesta en un sitio.

**Cifras que cuentan.** Cada dígito es una tira (hueco, 0–9 tantas vueltas como su posición, y el dígito final) que sube hasta su número en ~1 s con power3.out; los de la derecha giran más y llegan un poco después; el desenfoque baja de 3 px a 0. La coma y el € aparecen a un tercio. Misma fuente, tamaño, peso e interletrado que la app (salen de la captura). Al llegar: destello del acento detrás y golpe de escala del 3,5 %. La cifra del gancho no cuenta: está ya en su número en el fotograma 0 (la miniatura tiene que estar terminada) y solo lleva el destello.

**Tamaños que se leen de un vistazo.** Una cifra a ~110–140 px de alto de letra; el texto de un mensaje a ~60 px; un nombre de la fila a ~72 px. Es lo que se lee en un móvil, donde el vídeo mide 360 px de ancho. Si la captura no llega, se acerca más la cámara y se enseña menos; si se acerca a más de 3×, se captura a esa escala.

**Cámara.** En cada sección, la cámara dice qué punto de la captura va al centro y a qué zoom, en momentos concretos: [segundo, x, y, zoom]. Entre uno y otro, power2.inOut. Al entrar, la vista viene de 130–150 px más abajo, girada 16° hacia atrás y desenfocada 10 px, y se pone recta en 0,55–0,75 s (expo.out). Al salir se va hacia arriba en 0,2 s con desenfoque de 8 px. Es el movimiento de bajar por una web.

**Ritmo.** Gancho de 6 pulsos (2,81 s), panel de 5 (2,34 s), chat de 7 (3,28 s), fila de 6 y cierre de 6: 30 pulsos, 14,06 s. El gancho corta justo después del clic. Todos los cortes caen en el pulso. Una idea por sección. Cada texto está en pantalla al menos máx(1,5 s; 1 s + 0,3 s por palabra).

**Golpe de imagen.** Solo al empezar cada sección: escala 1,03 → 1 en 0,45 s.

**Sonido.** Una canción con pulso constante de principio a fin, sin filtro. Pop cuando llega una cifra o entra un mensaje; clic en cada pulsación del cursor; golpe al empezar una parte nueva y en el cierre. **Ningún efecto al cambiar de sección**: los cambios de sección van en silencio, marcados solo por el pulso de la canción. 0,3 s antes del golpe del cierre, la música baja al 12 % (el silencio antes del momento clave). Mezcla a −14 LUFS.

**Canción recomendada.** «Minimal Emotion», de Mixkit, id 160 (la del tráiler de Quilla), empezando en el segundo 29,94, donde entra la parte fuerte: va a 128 pulsos por minuto, un pulso cada 0,46875 s. Efectos de Mixkit: pop 2356, pop click 2364 e impact 1143.

## Con este kit

En `trailer.json`, `"estilo": "web-oscura"` y estos tipos de escena (las medidas de piezas, cifras y focos van en px de la captura):

- `gancho`: `etiqueta` (antetítulo en mono, opcional), `frases` (la primera, con `"en": 0`, ya está escrita en el fotograma 0; la promesa, con `*así*` para el acento), `piezas` (`archivo`, `w`, `h`, `lugar: [x, y, escala]` en px del vídeo, `giro: [grados Y, grados X]`, `atras: true` para la de detrás, `opacidad: [[segundo, valor], ...]`, `desplaza: [desde, hasta, dx, dy]` para apartarla), `camara: [[segundo, x, y, zoom], ...]` (lo que está en (a, b) del vídeo pasa a (x + zoom·a, y + zoom·b); `[0, 0, 0, 1]` es el plano general), `cifras` (`pieza`, `texto`, `x`, `y`, `w`, `h`, `tam`, `peso`, `espaciado`, `fuente: "sans" | "mono"`, `alinear`, `en`, `dur`, `quieta: true` para que ya esté en el fotograma 0, `antes` para lo que enseña la app antes de tener la cifra) y `clic: {pieza, caja: [x, y, w, h]}`.
- `seccion`: `frases` (el título), `pantalla: {archivo, w, h}`, `centro: [x, y]` del vídeo, `camara: [[segundo, x, y, zoom], ...]` (ese punto de la captura va al centro), `mascara: [% transparente, % opaco, % lateral]`, `piezas` (con `x`, `y`, `en` y `entra: "derecha" | "izquierda" | "pop" | "fundido"`; "fundido" si lleva un foco encima), `cifras` y `focos: [{caja, hueco, color, alfa, en, dur}]`.
- `fila`: `frases`, `titulo_lugar: [x, y]` (título a la izquierda) y, o bien `etiquetas: [{svg, nombre}]` con `tam`, `icono`, `separacion`, `banda_y`, `borde` (% de fundido lateral) y `paradas: [[x, segundos], ...]` + `paso` (para centrar el elemento i, x = 960 − su centro en la fila; los anchos de los nombres se miden con la fuente) y `atenuar`, o con `desde`, `recorrido` y `quieto: [principio, final]` para que corra de una vez; o bien `piezas` (`archivo`, `w`, `h`, `corte: true`) con `escala` y `recorrido`, que corren sin parar.
- `cierre`: `frases` (la primera es la línea bajo la marca; las demás, el sello en mono), `etiqueta_extra` y el enlace de `app.enlace` como botón.
- En todas, `"salida": false` para cortar en seco, y `efectos: [[rol, segundo], ...]`: el sonido y también cuándo pulsa el cursor (`clic`) y cuándo aparece el botón (`aparece`).

Las capturas por piezas se sacan con un script de Playwright como el de la muestra (`capturas-app/capturar.mjs` en la carpeta de trabajo): para cada pantalla, guarda la foto, la foto sin cifras, la foto vacía, los recortes y un JSON con las cajas y el estilo de las cifras (`getComputedStyle`). Las cajas de una frase dentro de un mensaje (para el foco) y los SVG de los iconos salen igual, de la app (`capturas-app/medir.mjs`).

## Sin HyperFrames (Remotion, html + ffmpeg o un editor)

- Remotion o html: lo mismo con `interpolate`/`spring` o GSAP. Cada sección es un `<Sequence>`; el fondo, fuera de las secuencias.
- Editor (After Effects, Premiere, CapCut, DaVinci): la pantalla entera como capa base; cada pieza recortada como capa encima, en su posición; las cifras como texto con la fuente de la app y el efecto de "contador" o de "slot"; la cámara, con un nulo padre que escala y mueve. Máscara con degradado en los bordes. El foco, un sólido del color del fondo al 75–80 % con un rectángulo recortado. Cortes en el pulso de la canción.
