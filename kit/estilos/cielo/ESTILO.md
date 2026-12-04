# estilo cielo

sale del tráiler que hizo Titouan Gillet para Emergent ([el tweet](https://x.com/titouangillet/status/2128551410031907328), 3/12/2026). la idea en una línea: **empieza a oscuras, con planos de cine y una palabra por plano, se funde en blanco y abre a un cielo claro donde tu app flota en tarjetas blancas**. la oscuridad es el problema; el cielo es tu app.

se usa con `"estilo": "cielo"` en `trailer.json`: parte de `plantilla/trailer.json`, pon el estilo y añade los campos de abajo. el motor es `plantilla/trailer.py` y el estilo entero está en `estilos/cielo/`.

## la receta, para rehacerlo con lo que quieras (hyperframes, remotion, html + ffmpeg o un editor)

### 1. el arranque de cine (0 a 2,4 s)
- 4 planos de vídeo de **0,6 s** cada uno (al compás de la música: a 99,7 bpm un golpe dura 0,6 s); el último lleva la frase entera y se funde a blanco.
- cada plano: luz baja y cálida, **un solo motivo iluminado** (una ventana, unas manos, una bombilla, una silueta) y mucho negro alrededor. nada que parezca vídeo de empresa (oficinas, gente sonriendo a cámara, apretones de manos).
- tratamiento: contraste +8 %, saturación −12 %, brillo −8 %, una veladura cálida (naranja al 10 % en luz suave), viñeta fuerte (negro al 60 % en las esquinas) y grano que salta 24 veces por segundo. cada plano se acerca un 7 % mientras dura.
- **una palabra por plano, dicha por la voz en el mismo instante**, y cada una hace algo distinto con la imagen:
  - **caja**: la palabra en negro dentro de una caja blanca (150 px), y a mitad del plano, suelta y pequeña (50 px).
  - **brillo**: la palabra encendida como un letrero sobre la textura (200 px, blanco cálido, resplandor naranja, trama de puntos de 7 px).
  - **salto**: la misma palabra cambia de tamaño a golpes dentro del plano: mediana (130 px), enorme (300 px, cortada por los bordes) y en una caja blanca pequeña (50 px).
  - **parpadeo**: la palabra está (150 px) y desaparece, desenfocada, justo cuando el plano parpadea. lo que se pierde.
- **un protagonista**: el arranque abre y vuelve al mismo plano (aquí el ojo), con otro plano en medio. así la mirada tiene a quién seguir, como el hombre que dibuja en la referencia.
  - **frase**: en el último plano, la frase entera pequeña (46 px) y quieta.
- los últimos 0,3 s el plano se quema a blanco (brillo ×2,2) y entra un blanco que lo cubre todo. **no es un corte: es un fundido a blanco.**
- la promesa empieza a decirse 0,4 s antes del corte a luz, con la música hundida, y se termina de leer en el cielo.

### 2. el cielo (el mundo de tu app)
- cielo pálido, azul lechoso, muy luminoso: rayos de sol que caen desde un punto por encima del cuadro, un brillo blanco arriba y un horizonte de nubes abajo. aquí se usa el cielo de la web de quilla (`recursos/cielo.png`, licencia MIT) encuadrado por abajo, con saturación ×0,34, brillo ×1,44 y contraste ×0,78, una bruma blanca encima, y los rayos en css (un degradado cónico de 8 haces que apuntan hacia abajo, desenfocado 16 px, que gira 1,6° por segundo). sirve cualquier foto o clip de cielo claro con nubes abajo.
- el cielo es **el mismo en todas las escenas de luz**, con un acercamiento lento y continuo (del 110 % al 100 % en 16 s): así no hay saltos de fondo entre escenas.
- del blanco al cielo en 0,55 s. la promesa se lee en blanco (112 px) con una sombra azul muy suave, palabra a palabra, al ritmo de la voz (cada palabra entra desenfocada y sube 18 px en 0,42 s).
- la marca entra en cuanto se ha leído la promesa (aquí a los 3,15 s, antes de que la voz diga el nombre) y la pastilla 0,3 s después. cuando entra la marca (logo + nombre en minúscula, 150 px), la promesa **no se va**: sube y se queda arriba como titular (al 62 %). debajo, una **pastilla blanca** redonda con lo que es (44 px). así, a los 4 s y sin sonido, se lee qué se regala y qué es.

### 3. la app en tarjetas blancas
- nunca una pantalla entera de golpe: **un recorte de la app real** dentro de una tarjeta blanca (radio 32 px, 18 px de margen blanco, sombra azulada grande y un halo blanco de 7 px), grande y centrada, flotando 12 px.
- **primer plano**: la tarjeta entra entera y a los 0,6 s se acerca (2,4×) alrededor de lo que importa, para que la letra del botón se vea 2,4 veces más grande.
- un aro azul marca lo que importa (el precio) cuando la voz lo dice.
- el **cursor con nombre** ("tu cliente", "tú": flecha azul de 72 px con borde blanco y etiqueta de 36 px) entra y **pulsa el botón de verdad** (contratar, editar, una tarifa). con el clic, el botón se hunde y suena el clic.
- **cada clic tiene consecuencia**: la póliza ya en vigor (sola y entera 0,7 s; después un primer plano de 2,8× sobre "En vigor", con su aro), o la misma pantalla después del cambio, fundida encima (la tarifa pasa de 7,90 a 9,90 y, 0,45 s después, el presupuesto de 39,50 € a 49,50 €, que se queda 1,75 s). todo con capturas reales de antes y después.
- arriba, si hace falta, la frase que se oye, en blanco (58 px). en el primer plano no: la voz carga con la frase.

### 4. el interludio (1,8 s)
- fondo negro arriba, encendido de tu color desde abajo (aquí azul quilla: de negro a #6cb4ff).
- una frase corta en el centro (84 px) y 4 baldosas blancas brillantes (160 px, radio 40 px, nombres de 32 px) con iconos del menú de tu app, girando en elipse alrededor de la frase. cada una entra con un rebote.
- al final, las demás se apagan y una (Pendientes) vuela al sitio exacto donde aparece el título de la pantalla siguiente: el corte a blanco continúa el movimiento.

### 5. el lienzo partido (2,4 s) y lo que señala (1,8 s)
- fondo blanco con rayas grises finas que lo parten en tres columnas: **tu cliente** (su móvil) | una lista que se va marcando | **tú** (tu panel).
- la pantalla de la derecha ya está al cortar (su título cae donde acabó el icono del interludio).
- cada punto de la lista se marca (círculo azul con check) cuando la voz lo dice, y un aro azul señala esa misma cosa en el panel. el móvil y el panel cuentan la misma historia (la clienta del móvil es la de la fila que se señala), y con lo último de la lista el lienzo se acerca 2,2× a esa fila.
- corte a esa misma cosa abierta, en una tarjeta sobre el cielo: aquí la conversación real de la clienta ("Ampliar dos días la póliza" y su mensaje), con un aro en el mensaje. es la misma póliza que salió "En vigor": una sola historia de principio a fin.

### 6. el cierre (2,7 s)
- la marca en blanco sobre tu color (degradado claro arriba), medio segundo.
- corte a negro: la marca brillando (resplandor blanco y azul), "código abierto" (44 px) y debajo la dirección del repositorio en su propia línea (72 px), quieta unos 2 s.

## tipografía
**figtree** (OFL, en `fuentes/`): una sans geométrica de trazo regular, como la de la referencia. todo en minúscula salvo nombres. peso 500 casi siempre, 600 en la marca. los tamaños cambian a golpes, no con animación.

## voz y sonido
- **lleva voz**: las palabras en pantalla son las que dice, en el instante en que las dice. voz masculina tranquila (aquí edge-tts `es-ES-AlvaroNeural`, tono −6 Hz). mide cuándo cae cada palabra (con whisper, `-ml 1`) y ponlo en `palabras_en` de cada frase.
- canción: **Mixkit 606, "Drawing the Sky" (Eugenio Mininni)**, https://mixkit.co/free-stock-music/discover/drawing-the-sky-606/ , 99,7 bpm. su energía se dobla en el segundo 14,9: ponla con `musica_desde = 14,83 − segundo del corte a luz` para que la subida caiga en el cielo y los cortes del arranque en sus golpes.
- el arranque entero va 8 dB más bajo y la música, además, apagada (filtro de graves); **se hunde 0,5 s antes del corte a luz** y vuelve de golpe, abierta y 5 dB más alta, sin apartarse de la voz durante el primer segundo (y baja antes del final de la promesa, para que se oiga entera): el cielo es el momento más fuerte del tráiler (medido en la v3: arranque -21 a -29, cielo -9, resto -14,6). después baja bajo la voz.
- efectos: **solo clic, aparece, golpe y crt-off**. ningún efecto al cambiar de escena. el golpe va al empezar cada escena, con el golpe de imagen; aparece, cuando entra una tarjeta; clic, en cada clic del cursor; crt-off, con la tele que se apaga al final.

## los planos de cine de la muestra (Mixkit, licencia gratuita; el kit no los trae)
bájalos de su página y recórtalos a 1920×1080 en `tu-app/medios/`:

| plano | id | enlace | desde |
| --- | --- | --- | --- |
| primerísimo plano de un ojo con gafas, la pantalla reflejada (en espejo y reencuadrado para dejar sitio a la palabra; solo hay versión 720p) | 48010 | https://mixkit.co/free-stock-video/eyes-of-a-man-working-at-night-48010/ | 0,8 s |
| manos tecleando a contraluz de una ventana | 17450 | https://mixkit.co/free-stock-video/working-on-a-laptop-at-night-17450/ | 10,0 s |
| el mismo ojo otra vez, con su parpadeo (el tercer plano: "un proyecto." desaparece cuando cierra el ojo) | 48010 | https://mixkit.co/free-stock-video/eyes-of-a-man-working-at-night-48010/ | 1,65 s |
| silueta cabizbaja en una ventana al atardecer | 402 | https://mixkit.co/free-stock-video/man-stands-in-the-shadows-402/ | 3,0 s |

```sh
ffmpeg -ss 10.0 -i 17450.mp4 -t 1.2 -an -vf "scale=1920:1080,fps=30" -c:v libx264 -crf 15 -g 1 medios/17450.mp4
# el ojo: en espejo y recortado para que el ojo quede a la derecha y la palabra en el centro
ffmpeg -ss 0.8 -i 48010.mp4 -t 1.0 -an -vf "hflip,crop=1024:576:0:40,scale=1920:1080:flags=lanczos,fps=30" -c:v libx264 -crf 15 -g 1 medios/48010.mp4
# el mismo ojo, con su parpadeo hacia los 0,35 s del corte
ffmpeg -ss 1.65 -i 48010.mp4 -t 0.9 -an -vf "hflip,crop=1024:576:0:40,scale=1920:1080:flags=lanczos,fps=30" -c:v libx264 -crf 15 -g 1 medios/48010b.mp4
# la silueta
ffmpeg -ss 3.0 -i 402.mp4 -t 1.2 -an -vf "scale=1920:1080,fps=30" -c:v libx264 -crf 15 -g 1 medios/402.mp4
```

elige los tuyos con este criterio: luz baja y cálida, un solo motivo, mucho espacio negro, y que cada plano diga algo de tu frase (la del robo: un ojo que mira su pantalla, unas manos que trabajan, el mismo ojo que parpadea y lo pierde, alguien solo). **nada de coches ni de calles con tráfico**: Adrián dijo de unos planos de coches que eran "muy normalitos"; el primer plano de la v1 (2017, un edificio con coches pasando) se cambió por eso.

## el tráiler de la web de tráilers (la preview del kit, 4/12)
es la preview de este estilo en la página del kit: el tráiler de la propia web de tráilers, el mismo guion en todos los estilos. va montado con escenas de `piezas` (abajo): cada pieza lleva sus segundos, sacados de cuándo dice la voz cada palabra, y cada clic, la caja de la tarjeta medida en su captura.
- **0 a 2,6 s**: el portátil real enorme sobre negro con luz cálida y "os regalo mi portátil." en caja blanca (el fotograma 0 ya es la miniatura); "no es un sorteo" con la etiqueta de la web rehecha grande.
- **2,6 a 15,35 s, lo oscuro**: un plano de cine por idea con su palabra grande (reloj de arena, alguien a oscuras, manos en el teclado, un reloj, una ventana), y entre medias las tarjetas reales de los tweets sobre negro: el del 19/11, las respuestas de @craviottx y @borjaperfra (una con su "aparece" cada una) y el de Quilla con un aro en sus 125,7 mil. la canción, filtrada; 0,55 s de silencio y "ahora os toca a vosotros." sobre la ventana, que se quema en blanco.
- **15,35 s, el cielo**: la frase en una píldora blanca, la canción abierta y su pico. la web y el kit en una tarjeta blanca; los títulos van en píldoras blancas con letra azul oscuro de 100 a 130 px, nunca texto suelto sobre el cielo.
- **el kit**: los pasos 1, 2, 4 y 8 en la misma tarjeta. el cursor "tú" pulsa dentro de la caja de la tarjeta que se elige, en un hueco que no tape su nombre, y en ese mismo fotograma se cambia a la captura con esa opción elegida: así cada clic marca justo lo que pulsa; los clics suenan con la palabra (estilo, canción, voz, monta).
- **cierre**: el icono de Adrián (no su foto), @adrian_dev y la dirección en píldora; a los 35,62 s la tele vieja se apaga (la imagen se aplasta en una raya, la raya en un punto) con crt-off.
- música: **Minimal Emotion, Mixkit 160**, desde su segundo 14,65 (su subida cae en la luz).

| plano | id | descarga | desde |
| --- | --- | --- | --- |
| reloj de arena sobre negro ("hace dos semanas") | 28884 | https://assets.mixkit.co/videos/28884/28884-1080.mp4 | 3,2 s |
| alguien a oscuras que se tapa la cara ("no sabía hacer un tráiler") | 51393 | https://assets.mixkit.co/videos/51393/51393-1080.mp4 | 8,4 s |
| manos tecleando a contraluz ("me pasasteis") | 17450 | https://assets.mixkit.co/videos/17450/17450-1080.mp4 | 2,0 s |
| reloj de pared, oscurecido ("16 versiones") | 28886 | https://assets.mixkit.co/videos/28886/28886-1080.mp4 | 4,0 s |
| silueta que abre una ventana (el giro) | 924 | https://assets.mixkit.co/videos/924/924-1080.mp4 | 3,4 s |

```sh
ffmpeg -ss 3.2 -t 1.2 -i 28884.mp4 -an -vf "scale=1920:1080,fps=30" -c:v libx264 -crf 17 -pix_fmt yuv420p medios/reloj-arena.mp4
# igual con 51393 (8,4 s, 1,6 s) a-oscuras, 17450 (2,0 s, 1,3 s) manos, 28886 (4,0 s, 1,6 s) reloj y 924 (3,4 s, 2,3 s) ventana
```

## los campos del estilo en trailer.json
- escena con `piezas` (cualquier tipo; el tráiler de la web): `fondo` (negro | cielo), `planos` (como en el gancho, más `oscuro`: el brillo del plano), `golpes` (segundos del golpe de imagen) y `piezas`, cada una con segundos absolutos: `texto` (`lineas` de palabras con su `en`, `clase`: caja | oscura | pildora | suelta | brillo | sobre-cielo, `tam`, `tams`, `y`, `x`, `entero`, `desde`, `hasta`, `entra: golpe`), `etiqueta` (la de la web: `texto`, `tam`, `y`), `imagen` (`vistas`: cada una `src`, `w`, `h`, `recorte` [x, y, w, h] en px de la imagen y `en`; `ancho`, `x`, `y`, `marco: nada`, `redondo`, `entra`: sube | derecha | escala, `sale`: baja | sube, `movs`, `acerca`, `aros` y `clics` con `vista`, `x`, `y` en px de la imagen, `en`), `luz` (luz cálida detrás), `aclara` (quema un plano hacia el blanco), `blanco` y `tele` (`en`: la tele que se apaga).
- escena `gancho`: `planos` (cada uno con `video`, `en`, `segundos`, `desde`, `palabra`, `trato`: caja | brillo | salto | parpadeo (con `apaga`, segundo del parpadeo) | frase | contorno, y `tam`), `blanco_desde` (segundo de la escena en que empieza el blanco). la frase con `promesa` se termina de leer en el cielo.
- escena `giro`: `marca_en`, `pastilla`, `pastilla_en`, `promesa_sube` (px que sube la promesa cuando entra la marca; sin él, la promesa se va), `cursor` opcional (`quien`, `clic`).
- escena `producto`, en cada captura: `rotulo` (la frase arriba), `escala`, `centro_y`, `desplaza_x`, `densidad` (2 si la captura es a 2x), `acerca` (`en`, `a`, `fx`, `fy`, `y`, `dura`: el primer plano), `resalta` (`en`, `caja` en fracciones, `dura`), `cursor` (`quien`, `clic`, `x`, `y`, `ancho`, `alto`, `queda`), `cambia` (`archivo`, `en`: la misma pantalla después), `segunda` (`archivo`, `w`, `h`, `en`, `escala`, `desplaza_x`, `centro_y`, `solo` o `aparta`, `cambia`, `acerca`, `resalta_en`, `resalta_caja`, `resalta_dura`), o `vista: "partida"` con `izquierda`, `izquierda_titulo`, `derecha_titulo`, `pantalla_ya`, `acerca` (`en`, `a`, `fx`, `fy`: se acerca a una fila del panel) y `lista` (`texto`, `en`, `caja`).
- escena `interludio`: `texto`, `rx`, `ry` e `iconos` (`icono`: pendientes, presupuestos, polizas, siniestros, mensajes, clientes, cobrado; `nombre`; `destino`: [x, y, escala] a donde vuela al final).
- escena `cierre`: `pastilla` (opcional), `negro_en`, `linea` ("código abierto", `tam_linea`, `linea_y`), `enlace` (la dirección, `tam_enlace` 72 px, `enlace_y`), `tam_marca_negro`, `marca_negro_y`.
- `sonido`: `momentos`, `efectos_automaticos: false`, `silencio_antes_del_giro`, `volumen_antes_del_giro_db`, `mezcla_antes_del_giro_db`, `pico_del_giro`, `pico_db` (ver CAMBIOS-MOTOR.md).
