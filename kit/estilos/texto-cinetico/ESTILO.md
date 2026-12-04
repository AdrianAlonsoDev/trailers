# texto-cinético

Un tráiler sobre fondo claro en el que la frase se escribe palabra a palabra al compás de la canción y la app de verdad entra en ángulo, como si estuviera sobre un lienzo de diseño: una caja de selección con tiradores salta al elemento del que habla la frase, un cursor la usa y unos rótulos técnicos pequeños enmarcan todo desde las esquinas. Sale de las referencias que más gustaron (muda de @deedydas, los de TypingMind y el de Notion de @moritzkremb), con otra composición.

Esta receta vale para rehacerlo sin HyperFrames: con Remotion, con html y ffmpeg, o en un editor (After Effects, Premiere, CapCut, Figma + Jitter). Los números son los de 1920 × 1080.

## Lo que se ve

1. **El lienzo**, igual de principio a fin (no cambia el fondo entre escenas; la única excepción es la negra del golpe, punto 4): el color de fondo de la app (en Quilla, blanco) con una cuadrícula de líneas de 1 px cada 120 px, de un 6 % del color del texto, y una mancha muy suave del color de acento abajo a la derecha (9 %, 1200 × 700 px).
2. **Los rótulos de las esquinas**, quietos todo el vídeo, en mono de 18 px, mayúsculas, espaciado 0,16 em, color del texto al 55 %:
   - arriba a la izquierda, el nombre y la pieza (`QUILLA / TRÁILER 01`);
   - arriba a la derecha, un reloj que corre (`T+02.45s`);
   - abajo a la izquierda, el capítulo (`01 — EL CLIENTE`, `02 — TU PANEL`…), que cambia en seco al cambiar de escena;
   - abajo a la derecha, `1920×1080 · 30 FPS · 130 BPM`;
   - una línea de 2 px a 84 px del borde de abajo, de lado a lado, que se va llenando con el color de acento durante todo el vídeo;
   - un cuadrado macizo de 9 px en cada esquina (en Quilla son las marcas de su diseño; con otra app, el detalle de su marca).
3. **Las frases**: grotesca apretada (Geist 600, espaciado −0,048 em, interlineado 1,02), alineadas a la izquierda a 120 px del borde. Cada palabra sale de debajo de su propia máscara (sube desde el 112 % de su alto), una palabra por corchea de la canción (media negra; a 130 BPM, 0,23 s), en 0,26 s con `power3.out`, para que cada palabra acabe de entrar antes de la siguiente. La palabra clave va en una **etiqueta del color de acento** con texto blanco y cuatro tiradores cuadrados blancos de 14 px con borde de acento en sus esquinas, como un elemento seleccionado en Figma; la etiqueta se dibuja de izquierda a derecha en 0,24 s y los tiradores saltan después (`back.out`). Si a la vez hay una caja de selección en la app, la etiqueta va sin tiradores: solo una cosa seleccionada cada vez. Cuando llega otra frase, las anteriores se quedan al 18 %. Para irse, cada palabra sube y desaparece por su máscara en 0,3 s (`power3.in`), una detrás de otra cada 0,02 s.
4. **El golpe de la promesa** (una vez por vídeo, en la caída de la canción). Lo de antes de la palabra clave entra antes, como una línea más de la frase («Y» y «contrata» en las dos corcheas previas), y la palabra clave cae sola en el golpe:
   - durante **una negra** (0,46 s), la pantalla entera es una imagen de la app (en Quilla, el cielo de su portada; sin imagen, el color de acento) con la palabra en blanco, Geist 700 a 440 px, centrada, espaciado −0,052 em; entra con un zoom de 1,06 a 1;
   - en la negra siguiente se invierte: vuelve el fondo y la imagen queda **dentro de las letras** (recortada por el texto, con las nubes en la parte baja de los trazos);
   - a la vez, todo el lienzo da un golpe de escala (1,035 → 1 en 0,55 s) y las frases anteriores suben y se quedan arriba a la izquierda a la mitad de tamaño, como un antetítulo.
   Si la promesa tiene más de dos palabras o un salto de línea, va en dos líneas a 310 px a la izquierda, con el mismo destello.
5. **La app en ángulo**: capturas reales a 2x, cada una como un plano con perspectiva (2600 px), un borde de 1,5 px, una sombra suave y las cuatro marcas cuadradas en sus esquinas. En el gancho, la tarjeta está ya colocada en el fotograma 0 a la derecha (720 px de ancho, X 6°, Y −16°) y casi quieta, para que se pueda comparar lo que cambia; justo antes de que cambie, la cámara se acerca al 120 % a la zona que va a cambiar (en Quilla, el destino y el precio: entra en una corchea, se queda y vuelve en una negra para que se vea el botón entero antes del clic); en el golpe sale disparada hacia abajo a la derecha. En el producto, entra desde abajo a la derecha girada (X 34°, Y −30°, Z 8°) y se asienta casi de frente, en X 5°, Y −10°, Z 1,2°, en 0,95 s con `expo.out`, para que se lea; mientras se habla de ella sigue girando muy despacio (2°). Por la izquierda se funde con el fondo (máscara de transparente a 660 px a opaco a 980 px) para dejar sitio al texto. Se va hacia arriba a la izquierda en 0,5 s.
6. **La caja de selección**: borde de 2,5 px del color de acento con un relleno del 6 %, cuatro tiradores y debajo una etiqueta de acento con la medida real del elemento en la app, en mono (`356 × 148`). Salta de un elemento a otro en 6 fotogramas (0,2 s, `power3.inOut`) y **llega** justo cuando cae la frase que habla de él, con el tono de selección; la cámara viaja antes (0,6 s, `expo.inOut`) para dejar el elemento en el centro de la mitad derecha, más cerca cuanto más pequeño es (escala entre 0,5 y 0,75, o la que diga `zoom`). En el gancho señala lo que acaba de cambiar (el precio). Puede saltar varias veces sobre la misma pantalla; para enseñar que algo cambia, mejor en corte seco con la caja quieta en pantalla y lo de dentro cambiando (las tres bases de Quilla, una por negra).
7. **El cursor**: flecha negra con borde blanco y sombra, dentro del plano. Llega a su sitio con `power3.inOut` en 1,6 negras, se encoge al pulsar (0,07 s ida y vuelta) y deja una onda circular del color de acento. Si la pulsación cambia la pantalla, se cambia la captura por otra captura real de ese estado (en Quilla, «Leer conversación» abre la conversación de ese caso), la cámara corta al elemento nuevo en 0,5 s (`expo.out`), las frases anteriores se van en 0,1 s, la frase de ahora sube al sitio de la primera y la caja llega con ella. La palabra clave de esa frase cae justo en el clic.
8. **El cierre**: el logo y el nombre a 200 px en el centro, la última frase debajo (76 px) y un campo con las cuatro marcas en las esquinas donde **el enlace se escribe solo**, en mono a 58 px: el dominio (`github.com/`) ya está escrito al aparecer el campo (una negra después del logo) y el resto se teclea a 25 ms por letra, con el cursor de texto pegado a la última letra y parpadeando a negras; al terminar, el botón cuadrado de la flecha se pinta del acento. El enlace tiene que quedar entero al menos 1 s.

## El guion que mejor le va

- **Gancho (0–4,6 s)**: lo que hace la app en una frase, con la app ya haciéndolo al lado desde el fotograma 0 (dos palabras ya puestas). Un cursor la usa una vez a mitad de frase y la caja señala lo que cambia; la promesa se parte: el principio entra como una línea más («Y contrata») y la palabra clave («*solo.*») cae sola en el golpe de la canción (antes del segundo 3), cuando el cursor pulsa el botón principal.
- **La app (4,6–12 s)**: dos o tres pantallas. En cada una, frases de dos o tres palabras («Ves lo *cobrado.*», «Lo *pendiente.*», «Y el *chat.*»), cada una con su caja de selección saltando al elemento; mejor si una pulsación del cursor lleva de una pantalla a la siguiente.
- **Cierre (últimos 2,5 s)**: logo, nombre, «Código abierto.» (o lo que tenga que hacer quien lo ve) y el enlace escribiéndose.
- Cada texto en pantalla al menos máx(1,5 s; 1 s + 0,3 s por palabra).

## Ritmo

Todo va en golpes de la canción: el guion se escribe en negras (`"golpes"` y `"golpe"` con `"ritmo": {"bpm": …}`). Las palabras entran en corcheas (la frase grande, si tiene varias, en semicorcheas), la palabra del golpe cae sola en la caída y los cambios de pantalla van cada 2 a 6,5 negras. La canción empieza en el punto exacto para que **su entrada fuerte coincida con la palabra del golpe** (en la muestra, `musica_desde` 85,846 s, primer bombo de la parte fuerte en el 88,615 s y golpe del vídeo en el 2,77 s, a 6 negras del principio). Así las corcheas del vídeo caen en las de la canción.

## Sonido

- **Canción recomendada**: «Cat Walk», Mixkit id **371** (https://mixkit.co/free-stock-music/tag/corporate/), 130 BPM, instrumental real con ritmo constante. Desde el segundo **85,846**: los primeros 2,77 s son su parte de platillos a corcheas, sin huecos, y en el 88,615 entra su parte fuerte con bombo a negras, que dura hasta el 112 s; ese bombo cae en el golpe del vídeo. (Desde el 26,771 también cae un golpe a 2,77 s, pero su subida trae cortes de 0,2–0,3 s casi en silencio que suenan a hueco.) Alternativas a 122–128 BPM con ritmo desde el primer segundo: «Tech House vibes» (id 130) y «Minimal Techno 01» (id 162).
- **Efectos (Mixkit)**, todos en `sonido/efectos/` con estos nombres:
  - `clic.mp3`: «Select click», id 1109, en cada pulsación del cursor (golpe a los 0,065 s del archivo).
  - `seleccion.mp3`: «Cool interface click tone», id 2568, cada vez que salta la caja de selección.
  - `tecla.mp3`: «Single key type», id 2533, una tecla cada dos letras del enlace.
  - `golpe.mp3`: impact, id 1143, en la palabra del golpe. Recortado desde su segundo 0,5 (sin la subida que trae delante), para que los 0,2 s de antes del golpe queden en silencio; golpe a los 0,05 s del archivo recortado.
  - **Ningún efecto al cambiar de escena.** Los cambios de escena suenan con la música y, si acaso, con el golpe.
  - `aparece.mp3`: pop, id 2356, al aparecer el campo del enlace.
- **Mezcla**: música a 0,5, efectos entre 0,3 y 0,85, un hueco de 0,2 s en la música justo antes de la palabra del golpe, final a −14 LUFS. El pico de volumen cae en el golpe.

## Una historia con voz (el tráiler de la web de tráilers)

Para un tráiler con voz y una historia (lo malo a oscuras, el giro y la luz), el estilo tiene una escena libre, `"vista": "lienzo"`, toda en segundos desde su inicio. Los campos de abajo se añaden al `trailer.json` de la app, con el formato de `plantilla/trailer.json`.

- **Palabra a palabra con la voz**: cada frase lleva `"tiempos"` (el segundo de cada palabra desde su inicio, sacado de whisper), así cada palabra cae cuando se dice. `"tam_fijo"` y saltos de línea a mano (`\n`), a 80–92 px en la columna izquierda (120 px del borde, 830 de ancho) o a 150 px centrada. Con `"visibles"` y `"eco": true`, las palabras ya están en el fotograma 0 y dan un salto pequeño cuando la voz las dice. `"atenua"` la deja al 22 % cuando entra la siguiente; `"oculta": true` solo pone su voz (cuando lo que dice ya está en pantalla, como la etiqueta «no es un sorteo» de la web).
- **Lo oscuro**: escenas con `"oscuro": true` pasan el lienzo a `#0e0e10` con el texto `#f2f0eb` (rejilla, rótulos y bordes se recalculan); vuelve al claro en la primera escena sin él. Las tarjetas blancas de los tweets resaltan solas sobre el oscuro.
- **El giro, a la manera del estilo**: tras un silencio, la frase del giro grande y centrada; una negra antes de la luz, una caja de selección la rodea con su medida; en el golpe de luz la caja se llena del fondo claro y se estira hasta ocupar la pantalla en 0,26 s (`power3.in`), con la medida pasando a `1920 × 1080` (campo `"luz"` de la escena). La frase queda encima y pasa a tinta oscura, así se sigue leyendo mientras la luz crece.
- **`planos`**: imágenes colocadas en el lienzo (capturas, tarjetas de tweets, un recorte), cada una con `en`/`sale`, cómo `entra` (`angulo`, `corte`, `dibuja`, `pop` o `ya`), sus `tomas` (`caja` en px de la imagen que va al `foco` de la pantalla con su `zoom`; zoom 1,3–2,3 para que una línea de un tweet se lea en el móvil), su `sel` (la caja de selección y su `medida`) y sus `clics` (`x`, `y` y `estado`: la imagen cambia en el mismo fotograma del clic). `"suelto": true` quita el marco (tarjetas con su propia sombra, recortes). Se van volando hacia la derecha, para no pasar por encima de la frase.
- **Los clics del kit**: cada paso es una captura real con la opción de antes elegida y otra con la pulsada; el cursor cae en el centro de la tarjeta (de `coordenadas.json`) y en ese fotograma cambia a la captura con esa tarjeta elegida. Entre pasos, corte seco con la tarjeta en el mismo sitio de la pantalla.
- **La tele vieja**: `"apagar"` en el cierre (segundos desde su inicio): la imagen se aplasta en una raya blanca (0,15 s), luego en un punto (0,18 s) que se apaga, y negro. Con `crt-off.wav`.
- **Sonido**: solo `clic`, `aparece`, `golpe` y `crt-off` (`"efectos_permitidos"` en el guion). Golpe al empezar cada escena salvo la del silencio (`"golpe": false`). Canción «Minimal Emotion», Mixkit id 160, desde su segundo 14,65 (su subida cae en la luz), limpia en el gancho (`"sin_filtro_hasta": 2.6`), apagada con paso bajo en lo oscuro y abierta en la luz.

## Colores y tipografía

- Fondo, texto y un solo acento, los de la app. En Quilla: fondo `#ffffff`, texto `#111111`, acento `#0f6bdc` (su `--sky`).
- Geist (titulares y frases) y Geist Mono (rótulos, medidas, enlace), las dos con licencia OFL e incluidas en el kit.
- Funciona también en oscuro: los grises del lienzo, los rótulos y los bordes salen del color del texto mezclado con el fondo.

## Con este kit (HyperFrames)

```json
{
  "estilo": "texto-cinetico",
  "ritmo": { "bpm": 130 },
  "categoria": "CRM para aseguradoras",
  "rotulo": "Quilla / tráiler 01",
  "textura": "recursos/cielo.jpg",
  "escenas": [
    { "tipo": "gancho", "golpes": 10, "capitulo": "el cliente",
      "frases": [
        { "texto": "Tu cliente se\ncalcula el precio.", "golpe": 0, "visibles": 2 },
        { "texto": "Y contrata", "golpe": 5 },
        { "texto": "*solo.*", "golpe": 6, "promesa": true, "grande": true } ],
      "capturas": [ { "archivo": "capturas/calculadora.png", "estados": ["capturas/calculadora-2.png"], "ancho": 720,
        "acciones": [ { "golpe": 2.5, "caja": [46, 542, 768, 92] },
                      { "golpe": 3.5, "x": 627, "y": 228, "estado": 1, "caja": [46, 542, 768, 92] },
                      { "golpe": 6, "x": 430, "y": 841 } ],
        "enfoque": [ { "golpe": 2, "x": 430, "y": 410, "zoom": 1.2 }, { "golpe": 4, "zoom": 1 } ] } ] },
    { "tipo": "producto", "capturas": [
        { "archivo": "capturas/panel.png", "estados": ["capturas/chat.png"], "golpes": 3, "capitulo": "tu panel",
          "caja": [1316, 310, 712, 296], "zoom": 0.95, "frase": { "texto": "Ves lo *cobrado.*", "golpe": 0.5 } },
        { "archivo": "capturas/panel.png", "golpes": 5, "acciones": [ { "golpe": 1, "x": 2599, "y": 926, "estado": 1 } ],
          "caja": [594, 317, 1051, 288], "zoom": 0.95, "frase": { "texto": "Y el *chat.*", "golpe": 0 } },
        { "archivo": "capturas/bases.png", "golpes": 6.5, "capitulo": "tu negocio", "zoom": 0.85,
          "caja": [594, 527, 700, 694],
          "saltos": [ { "golpe": 2, "caja": [2050, 527, 700, 694], "mira": [2050, 527, 700, 694], "corte": true },
                      { "golpe": 3, "caja": [1322, 527, 700, 694], "mira": [1322, 527, 700, 694], "corte": true } ],
          "frase": { "texto": "Lo cambias para\n*tu negocio.*", "golpe": 0 } } ] },
    { "tipo": "cierre", "golpes": 5, "frases": [ { "texto": "Código abierto.", "golpe": 1 } ] }
  ]
}
```

- `acciones`: dónde pulsa el cursor (`x`, `y` en píxeles de la captura) y en qué golpe (en el gancho, desde el principio de la escena; en el producto, desde el principio de esa captura); `estado` cambia a esa captura de `estados` (empieza en 1). En el gancho, una acción con `caja` pone la caja en lo que va a cambiar (sin `x` ni `y`, solo se mueve la caja; si la caja ya estaba ahí, da un pulso): así el ojo está en el precio antes de que cambie.
- `estados`: otras capturas reales de la misma pantalla, del mismo tamaño. En el producto se ponen en la primera captura del grupo y las cajas de después del clic van en píxeles de la pantalla nueva.
- `caja`: `[x, y, ancho, alto]` del elemento en píxeles de la captura (si la captura es a 2x, la medida que se ve es la mitad). Capturas seguidas del mismo archivo comparten plano: la cámara viaja y la caja salta.
- `saltos`: más saltos de la caja sobre la misma pantalla, cada uno con su `golpe` (desde el principio de la captura) y su `caja`; con `mira`, la cámara acompaña a la caja hasta esa zona; con `"corte": true`, el salto es un corte seco: la caja se queda quieta en pantalla y lo de dentro cambia (en la muestra, seguro marítimo → seguro de coche → plan de bicicleta, como una marca que rueda). Que no caiga mientras la pantalla aún está entrando (su primer segundo).
- `mira`: la zona que encuadra la cámara, si no es la de la `caja`.
- `visibles`: cuántas palabras de la primera frase están ya en el fotograma 0.
- `grande`: la palabra del golpe (con `promesa`); con una o dos palabras va centrada a 440 px.
- `enfoque` (en la captura del gancho): `[{ "golpe": 2, "x": 430, "y": 410, "zoom": 1.2 }, { "golpe": 4, "zoom": 1 }]`, la cámara se acerca a ese punto de la tarjeta y vuelve.
- `destello` (primer nivel): cuántas negras dura la pantalla llena del golpe (1 por defecto).
- `zoom` en una captura fuerza lo cerca que se ve (por defecto, entre 0,5 y 0,75 según el tamaño de la caja). Lo que tenga que leerse en un móvil (un importe, el nombre de un negocio) necesita 0,85–0,95.
- Los tipos `problema`, `texto` y `giro` también funcionan: frases apiladas, o una frase grande.
- El formato base del guion está en `plantilla/trailer.json`; los campos de este estilo se añaden a él.

El estilo trae su `sonido.py` para que cada efecto caiga en el fotograma de su acción, y usa estos campos de `plantilla/trailer.py`: golpes, campos de más, capturas en el gancho, silencios y `sin_filtro_hasta`.
