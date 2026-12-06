# estilo snap

un tráiler corto que corta a golpe de música. sin voz: todo lo dice el texto, pocas palabras por plano, y cada cambio de plano cae en un pulso de la canción. la muestra es el tráiler de esta competición: 37,33 s, 14 planos, 77 pulsos a 124 bpm.

está montado con [remotion](https://www.remotion.dev) y con los componentes gratis de [snapcn](https://snapcn.dev) (licencia MIT): 13 de los 14 planos son un componente de snapcn (11 distintos; dos se usan dos veces) y uno está hecho a mano.

**a diferencia de los otros estilos, este no usa `plantilla/trailer.py` ni `trailer.json`.** es un proyecto de remotion aparte, en `estilos/snap/proyecto/`. lo copias, cambias los textos y las imágenes en un solo archivo y lo renderizas.

va bien cuando lo que cuentas cabe en diez o quince frases muy cortas: un anuncio, un lanzamiento, una lista de lo que hace tu app. va mal si necesitas explicar algo largo o contar una historia con voz: para eso, los otros estilos.

## para empezar

hace falta node (probado con node 22) y, para el sonido, ffmpeg.

```sh
# desde la carpeta del repositorio: copia el proyecto (sin node_modules) y esta receta a donde quieras
rsync -a --exclude node_modules --exclude out --exclude renders kit/estilos/snap/proyecto/ ../mi-trailer/
cp kit/estilos/snap/ESTILO.md ../mi-trailer/
cd ../mi-trailer
npm install
npx remotion studio
```

el studio abre la composición `Trailer` en el navegador. todo lo que se cambia está arriba de `src/Trailer.tsx`, en el bloque **LO QUE SE CAMBIA** (los textos, las imágenes y los bpm), y en `src/tema.ts` (los colores y las fuentes). guardas y el studio se actualiza solo.

para sacar el vídeo:

```sh
# solo la imagen, sin sonido, a 1920 × 1080 (la composición es de 1280 × 720 y se renderiza a escala 1.5)
npx remotion render src/index.ts Trailer out/trailer.mp4 --scale=1.5 --muted

# la imagen y la canción, a -14 LUFS, en renders/trailer.mp4
bash herramientas/sonido.sh <cancion.mp3> <segundo_desde>

# un borrador rápido a la mitad de tamaño, para mirar
npx remotion render src/index.ts Trailer out/borrador.mp4 --scale=0.5 --muted
```

el render necesita conexión: las fuentes se bajan de google fonts mientras renderiza.

si trabajas con un agente, ábrele la carpeta y dile que lea `ESTILO.md` y `src/Trailer.tsx` antes de tocar nada.

## qué hay en el proyecto

| archivo | qué es |
| --- | --- |
| `src/Trailer.tsx` | el tráiler entero. arriba, lo que se cambia; debajo, el tiempo, las piezas y los 14 planos en orden |
| `src/tema.ts` | los colores y las fuentes. el único color de acento es `C.rojo` |
| `src/Root.tsx` | la composición: `Trailer`, 1280 × 720 a 30 fps |
| `src/components/snap-cn/` y `src/lib/snap-cn-ui/` | los componentes de snapcn que usa el tráiler y su librería común |
| `public/ejemplo/` | imágenes de relleno ("tu captura 1"...). cámbialas por capturas de tu app |
| `herramientas/sonido.sh` | renderiza y pone la canción |
| `herramientas/pulso.mjs` | mide los bpm y el primer bombo de una canción |
| `components.json` | el registro de snapcn, para añadir más componentes |
| `LICENSE-snapcn.txt` | la licencia MIT de snapcn |

## la muestra, plano a plano

es el tráiler de la competición (`muestra.mp4`). un pulso a 124 bpm dura 0,484 s.

| segundo | pulsos | plano | componente | qué se ve |
| --- | --- | --- | --- | --- |
| 0 – 1,94 | 0 a 4 | 1 | `drop-line` | fondo oscuro. "mi samsung fold s7" en el primer bombo y "y mi portátil" dos pulsos después. la última se hunde justo antes del corte |
| 1,94 – 2,90 | 4 a 6 | 2 | `spec-sweep` | "1º · elige", enorme. un brillo lo recorre de izquierda a derecha |
| 2,90 – 4,84 | 6 a 10 | 3 | `spec-sweep` | "el 2º se lleva el otro", más pequeño |
| 4,84 – 7,74 | 10 a 16 | 4 | `word-gather` | primer plano claro. "para" sola un instante y las demás palabras llegan volando, en rojo: "para los 2 mejores tráilers del proyecto en el que estás currando" |
| 7,74 – 15,48 | 16 a 32 | 5 | a mano | el muro: la tarjeta del tráiler de quilla entra sola y grande, se va a su hueco, y los tráilers de la comunidad llenan los demás cada vez más rápido. el último hueco se queda libre: "¿el tuyo?" |
| 15,48 – 17,90 | 32 a 37 | 6 | `text-swap` | "kit gratis · open source" quieta dos pulsos, y se cambia por "7 estilos · canción · voz" |
| 17,90 – 21,29 | 37 a 44 | 7 | `capture-reveal` | la página real del kit. el aviso "copiar prompt" pasa a "copiado. ya lo puedes pegar.", la captura baja y sube el titular "copias un prompt → tu agente lo monta", con la dirección debajo |
| 21,29 – 22,74 | 44 a 47 | 8 | `drop-line` | vuelve el oscuro: "ya hay gente presentada" |
| 22,74 – 25,16 | 47 a 52 | 9 | `laptop-frame` | el tráiler real de un participante dentro de un portátil. la píldora de arriba dice de quién es |
| 25,16 – 28,06 | 52 a 58 | 10 | `type-morph` | "respóndeme con el tuyo" se escribe, se queda "con el tuyo" y se convierte en "vale uno ya hecho" |
| 28,06 – 30,00 | 58 a 62 | 11 | `text-reveal` | el plazo, en rojo: "domingo 13 · 23:59" |
| 30,00 – 31,94 | 62 a 66 | 12 | `text-build` | "jurado: 4 finalistas → vota la comunidad", palabra a palabra |
| 31,94 – 33,87 | 66 a 70 | 13 | `text-select` | "solo España · entrega en mano", que se subraya como texto seleccionado |
| 33,87 – 37,33 | 70 a 77 | 14 | `bloom-lockup` | las imágenes de los tráilers florecen alrededor del icono y se quedan el nombre, la web y una línea al pie hasta el último fotograma |

el orden que hay debajo: **el gancho en oscuro (planos 1 a 3), para quién es (4), la prueba (5), lo que te doy (6 y 7), ya hay gente (8 y 9), qué tienes que hacer (10), hasta cuándo (11), las condiciones (12 y 13) y dónde (14).** el proyecto trae los mismos planos con textos de relleno que dicen qué va en cada sitio ("lo que promete", "para quién es y qué le resuelve, en una sola frase"...).

todos los cambios de plano son cortes secos en un pulso. no hay fundidos ni transiciones.

## cómo va el tiempo

todo se mide en pulsos de la canción, no en segundos. en `src/Trailer.tsx`:

- `BPM` son los pulsos por minuto de la canción. de ahí sale `PULSO = (60 / BPM) × 30` fotogramas: a 124 bpm, 14,516.
- `p(n)` es el fotograma en el que cae el pulso `n` (redondeado). **todos los cortes van en un `p(n)`**: como cada uno se redondea por separado, el vídeo no se va desfasando de la canción.
- `<Plano a={p(10)} b={p(16)} fondo={...}>` es un plano del pulso 10 al 16: corte seco al entrar y al salir, con su color de fondo.
- el fotograma 0 del vídeo es el primer bombo de la canción. por eso la canción se corta desde ese bombo (mira "el sonido").

cada componente de snapcn trae su propia animación, con su duración. para que cuadre con los pulsos hay dos herramientas:

1. **`speed`**, cuando basta con acelerarlo entero. `spec-sweep` va a 1.5, `text-reveal` a 1.55 y `text-build` a 2.4.
2. **`Reloj`**, cuando hay que decidir en qué pulso pasa cada cosa. por dentro son un `Freeze` y un `interpolate` de remotion: congela el componente en el fotograma que tú le digas.

```tsx
<Reloj de={[0, p(34) - p(32), p(37) - p(32)]} a={[0, 0, 47]}>
  <TextSwap fromText="..." toText="..." />
</Reloj>
```

`de` son fotogramas del plano y `a` son fotogramas del componente. se lee así: del 0 al pulso 34, el componente está parado en su fotograma 0 (la primera frase, quieta). del pulso 34 al 37, recorre sus fotogramas 0 a 47 (el cambio). con `Reloj` puedes parar un componente, saltarte su principio, acelerarlo solo un tramo o dejarlo quieto al final. otros dos ejemplos del tráiler:

- el primer plano: `de={[0, p(2) - 1, p(2), p(4) - 15, p(4)]}`. la primera palabra aguanta hasta un fotograma antes del pulso 2, la segunda entra justo en el pulso 2, y la caída del final (que dura 15 fotogramas) termina justo en el pulso 4.
- `word-gather`: `de={[0, 30, 87]} a={[18, 49, 49]}`. se salta sus 18 primeros fotogramas, llega a su final en 30 y se queda quieto.

dos cosas que hay que saber de `Reloj`:

- los números de `de` tienen que ir de menor a mayor. algunos están en fotogramas fijos, pensados para 124 bpm. probado entre 100 y 160 bpm: el tráiler se renderiza y cada plano llega a su final. aun así, con otra canción repasa los planos en el studio.
- todo lo que hay dentro va con el reloj cambiado. si metes un vídeo (como en el portátil), envuélvelo en `<Freeze frame={f}>` con el fotograma real del plano, para que el vídeo vaya a su velocidad. `Portatil` ya lo hace.

para alargar o acortar un plano, cambia los `p(n)` de ese plano y de los siguientes. para quitarlo, bórralo y resta sus pulsos a los de después. `TOTAL` es `p(77) + 2`: si cambias el último pulso, cámbialo también ahí.

## otra canción: los bpm y el primer bombo

```sh
node herramientas/pulso.mjs <cancion.mp3>
```

dice los bpm, en qué segundo cae el primer bombo y la fuerza de la canción cada 8 pulsos. con eso:

1. pon `BPM` en `src/Trailer.tsx`.
2. pasa el segundo del primer bombo a `sonido.sh` como `<segundo_desde>`.

funciona con canciones de pulso claro y tempo fijo, que es lo que pide este estilo. con las canciones de mixkit que se probaron da el número redondo (124, 128, 100, 140, 145...). si la canción cambia de tempo o no tiene golpes marcados, el número puede salir mal: compruébalo en el studio.

para oír la canción mientras cuadras los cortes, guárdala en `public/` y pon su nombre en `MUSICA` (arriba de `src/Trailer.tsx`), con su segundo en `MUSICA_DESDE`. es solo para el studio: el vídeo final lleva el sonido que pone `sonido.sh`.

## qué hace cada componente

los 13 planos de snapcn, con lo que hay que pasarle a cada componente.

| componente | planos | qué hace | lo que le pasas |
| --- | --- | --- | --- |
| `drop-line` | 1 y 8 | golpes de texto sobre oscuro: una tarjeta por golpe, corte seco entre ellas, y la última se hunde | `words`: la lista de golpes. `fontSize` es sobre un escenario de 1920 de ancho; si un golpe no cabe, la letra encoge sola |
| `spec-sweep` | 2 y 3 | una línea que entra palabra a palabra y un brillo que la recorre | `segments`: los trozos, cada uno con su `role` (`accent` se queda encendido, `muted` se queda a media luz). `sweepFrames` es lo que tarda el brillo. `fontSize` también es sobre un escenario de 1920; si no cabe, encoge sola |
| `word-gather` | 4 | la primera palabra sola, y las demás llegan volando y forman la frase | `text`: la frase. `maxWidth`: dónde parte las líneas (más ancho, menos líneas). `accent`: el color de las palabras mientras viajan |
| `text-swap` | 6 | una frase se va y entra otra | `fromText` y `toText`. `fontSize` va en píxeles del cuadro y no encoge sola |
| `capture-reveal` | 7 | una captura con un aviso encima; el aviso cambia, la captura baja y sube un titular | `src`: la captura. `capturing` y `copied`: los dos textos del aviso. `headline`: el titular (`\|` lo parte en dos líneas) |
| `laptop-frame` | 9 | un portátil que sube, con lo que quieras en la pantalla y una píldora arriba | lo de dentro (una imagen o un vídeo) y `notchLabel`: el texto de la píldora |
| `type-morph` | 10 | se escribe una frase, se queda con el final y lo convierte en otra | `lead` + `emphasis` es lo que se escribe; se queda `emphasis` y se convierte en `morphTo`. `size` es el alto de la letra como fracción del alto del cuadro |
| `text-reveal` | 11 | la primera palabra entra sola y grande; después encoge y llegan las demás | `text`, `color` y `fontSize`. **la primera palabra entra 2,3 veces más grande: que sea corta** (una dirección web entera como primera palabra se sale del cuadro) |
| `text-build` | 12 | las palabras entran de una en una y empujan a las anteriores | `text`. `gap` es el hueco entre palabras y `pushDuration` lo que tarda cada una. `fontSize` va en píxeles del cuadro y no encoge sola |
| `text-select` | 13 | una línea pequeña que crece y se subraya como texto seleccionado | `headline`. `zoom` es cuánto crece y `accentColor` el color del subrayado |
| `bloom-lockup` | 14 | el cierre: imágenes que florecen alrededor de tu icono y después el nombre con una línea debajo | `wordmark`, `tagline`, `images` (si hay menos que huecos, se repiten) y `logo`: tu icono como trazos svg. dibuja sobre un escenario de 1920 × 1080: por eso va dentro de `Escenario1080` |

el plano 5 (el muro) no es de snapcn: es `MuroComunidad`, en el mismo `Trailer.tsx`. cinco tarjetas que llenan una rejilla de 3 × 2. `MURO_LLEGADAS` dice en qué pulso del plano llega cada tarjeta, `MURO_ASIENTA` cuándo se va la primera a su hueco y `MURO_HUECO` cuándo aparece la pregunta del hueco libre.

### añadir otro componente gratis

```sh
npx shadcn@latest add @snapcn/<nombre>
```

lo deja en `src/components/snap-cn/` y no toca los archivos que ya están (probado con `text-swell`). **no le pongas `--overwrite`**: borraría los cambios para el kit de abajo. después:

```tsx
import { TextSwell } from "@/components/snap-cn/text-swell";

<Plano a={p(10)} b={p(14)} fondo={C.claro}>
  <TextSwell text="tu frase" theme={TEMA_CLARO} mode="light" />
</Plano>
```

y lo cuadras con `speed` o con `Reloj`. pásale siempre `theme={TEMA_CLARO} mode="light"` (o `theme={TEMA_OSCURO} mode="dark"` si va sobre oscuro): si no, sale en oscuro y con los colores de snapcn, no con los de `tema.ts`.

la lista entera, con una demo de cada uno, está en https://snapcn.dev/docs/components . cuando se hizo este estilo (diciembre de 2026) había 63 gratis. algunos que encajan aquí: `text-swell` (cada palabra crece al entrar), `punch-lines` (frases que caen una detrás de otra), `word-wheel` (una rueda de palabras al final de la frase), `check-cycle` (una frase con una casilla marcada y una palabra que va cambiando), `button-press` (un botón que se pulsa y carga), `count-grid` (un contador que revienta en una rejilla de imágenes), `phone-frame` (como el portátil, en móvil), `screen-recording` (una grabación de pantalla con la cámara acercándose) y `terminal-simulator` (una terminal que escribe un comando). snapcn tiene además componentes de pago; este estilo solo usa los gratis.

## los cambios para el kit

los componentes son los de snapcn con unos pocos añadidos. por eso se copian de aquí y no se instalan de nuevo. cada cambio está marcado en el código con "Cambio para el kit", y si no usas la prop nueva todo se comporta como el original:

| componente | prop añadida | para qué |
| --- | --- | --- |
| `capture-reveal` | `speed` | acelerarlo, como los demás (no la traía) |
| `capture-reveal` | `porcentaje` | `false` quita el contador de porcentaje del aviso |
| `laptop-frame` | `notchScale` | hace más grande la píldora de arriba, para que se lea |
| `laptop-frame` | `notchBattery` | `false` quita la batería de la píldora |
| `text-build` | `measureFace` | mide cada palabra con la fuente con la que se pinta, no con la del sistema |
| `bloom-lockup` | `taglineSize` | el tamaño de la línea de debajo del nombre |
| `bloom-lockup` | `taglineDrop` | baja esa línea, para que una dirección larga no pase por debajo del icono |
| `bloom-lockup` | `logoRadius` | el radio del cuadro del icono (0.5 es un círculo) |

los otros siete (`drop-line`, `spec-sweep`, `word-gather`, `text-swap`, `type-morph`, `text-reveal` y `text-select`) y la librería `snap-cn-ui` están como vienen.

## las imágenes

- **el muro (plano 5):** cinco imágenes de 16:9. la primera es la que entra sola y grande: pon la mejor.
- **la captura (plano 7):** una captura ancha de tu web o de tu app, de 1440 × 900 o parecida. se coloca a lo ancho, empezando por arriba.
- **el portátil (plano 9):** `PORTATIL` vale para una imagen o para un vídeo. si el nombre acaba en `.mp4`, `.webm`, `.mov` o `.m4v` se reproduce como vídeo, sin sonido, desde el segundo `PORTATIL_DESDE`. si es un vídeo, que dure más que el plano (5 pulsos: 2,4 s a 124 bpm), para que no se quede congelado.
- **el cierre (plano 14):** las que quieras; se recortan en mosaico. con seis ya se llena.
- **el icono (plano 14):** `ICONO`, como trazos svg. el de ejemplo es un punto.

las de `public/ejemplo/` se nombran con `ej("archivo.png")`. si las pones en otra carpeta de `public/`, con `staticFile("carpeta/archivo.png")`. el proyecto no trae imágenes de nadie: las de `public/ejemplo/` son marcadores.

## el sonido

**la canción de la muestra** es "Techno Fest Vibes", de Alejandro Magaña (A. M.), en mixkit con el id 124: https://mixkit.co/free-stock-music/discover/techno-fest-vibes/ . va a 124 bpm y en la muestra está cortada desde su segundo 0,045. no viene en el kit porque la licencia de mixkit no deja redistribuirla; es gratis y se baja de su página o directamente:

```sh
curl -L -o musica.mp3 https://assets.mixkit.co/music/124/124.mp3
bash herramientas/sonido.sh musica.mp3 0.045
```

`sonido.sh <cancion.mp3> <segundo_desde> [salida.mp4]` hace cuatro cosas: renderiza el vídeo sin sonido a 1920 × 1080, corta la canción desde ese segundo con la duración exacta del vídeo (y la apaga en los últimos 1,2 s), la deja a -14 LUFS con el pico por debajo de -2 dBTP, y la junta con el vídeo en `renders/trailer.mp4`. si ya tienes el vídeo renderizado y solo cambias la canción o el segundo, ponle `SIN_RENDER=1` delante.

(`pulso.mjs` dice que el primer bombo de esa canción arranca en el segundo 0,025. la muestra está cortada 20 milésimas después, poco más de medio fotograma. con tu canción, usa el número que te dé `pulso.mjs`.)

**si traes tu canción:**

- que tenga un pulso constante de principio a fin. es lo que sostiene el estilo (truco 10 de [GANCHOS.md](../../GANCHOS.md)).
- elige el trozo, no solo la canción (truco 34): que la subida caiga en tu plano clave. `pulso.mjs` enseña la fuerza cada 8 pulsos; busca la fila donde salta y resta. si la subida está en el segundo `S` y quieres que caiga en el pulso `n` del vídeo, corta desde `S − n × (60 / BPM)`. en la muestra la canción entra fuerte desde el primer bombo, así que no hizo falta.
- si la canción no es libre, x o youtube pueden quitarle el sonido al vídeo.
- no la generes con ia (truco 10).

para ver la curva de volumen de una canción con ffmpeg: `ffmpeg -i cancion.mp3 -af ebur128 -f null - 2>&1 | grep "M:"` (la columna `M` es el volumen de cada instante).

## pasar a vertical

**no basta con darle la vuelta al cuadro.** si pones 720 × 1280 en `Root.tsx` y nada más, se rompe la mitad: `drop-line` y `word-gather` se recortan por los lados, el muro y el cierre se salen (están colocados para 1280 de ancho), el portátil no cabe y `text-reveal` se corta.

**la vía rápida** (probada: sale a 1080 × 1920): el mismo tráiler, reducido al ancho del cuadro y centrado. el color de fondo de cada plano llena lo de arriba y lo de abajo. deja `src/Root.tsx` así:

```tsx
import { AbsoluteFill, Composition, Sequence } from "remotion";
import { Trailer, TOTAL } from "./Trailer";

// el tráiler entero (1280 × 720) reducido a 720 de ancho (× 0,5625 = 405 de alto) y centrado en 720 × 1280
const Vertical = () => (
  <AbsoluteFill>
    <Sequence layout="none" width={1280} height={720}>
      <div style={{ position: "absolute", left: 0, top: (1280 - 405) / 2, width: 1280, height: 720, transform: "scale(0.5625)", transformOrigin: "0 0" }}>
        <Trailer />
      </div>
    </Sequence>
  </AbsoluteFill>
);

export const RemotionRoot = () => (
  <>
    <Composition id="Trailer" component={Trailer} durationInFrames={TOTAL} fps={30} width={1280} height={720} />
    <Composition id="TrailerVertical" component={Vertical} durationInFrames={TOTAL} fps={30} width={720} height={1280} />
  </>
);
```

y renderiza con `COMPOSICION=TrailerVertical bash herramientas/sonido.sh <cancion.mp3> <segundo_desde> renders/trailer-vertical.mp4`.

lo que queda bien así: todos los planos de texto, que ocupan el mismo ancho de pantalla que en horizontal. lo que queda justo: el muro y el portátil salen pequeños, y en el cierre las imágenes se ven como una franja en el centro.

**la vía buena** es rehacer el encuadre de los planos que lo piden (truco 27: el vertical, con su encuadre). con el cuadro en 720 × 1280:

- se adaptan solos al ancho: `spec-sweep`, `capture-reveal` y `text-select`.
- no encogen solos: `text-swap`, `text-reveal` y `text-build` van en píxeles fijos, y `type-morph` en fracción del alto del cuadro. con frases cortas caben; si no, bájales el `fontSize` (o el `size`).
- `drop-line` y `word-gather` llenan el cuadro recortando los lados: baja el `fontSize` de `drop-line` y el `maxWidth` de `word-gather`, o déjalos dentro de la caja reducida de la vía rápida.
- `laptop-frame`: baja `scale` hasta que quepa.
- el muro: cambia la rejilla de 3 × 2 a 2 × 3 (`sitio`, `REJILLA_X` y `REJILLA_Y`) y los 640 y 360 del centro.
- el cierre: `Escenario1080` reduce un escenario de 1920 × 1080 al ancho del cuadro; decide si lo quieres como franja o más grande y recortado.
- las líneas pequeñas (`Linea`) se colocan desde abajo con `abajo`: súbelas.

míralo en el móvil antes de publicarlo (truco 19).

## las reglas que aplican aquí

salen de [GANCHOS.md](../../GANCHOS.md), trucos 21 a 37, que se escribieron haciendo este tráiler y el de la historia.

- **que cada plano se pueda leer (21).** es la regla que manda. aquí un plano de texto dura entre 2 y 6 pulsos, de 1 a 3 segundos, y más de la mitad duran 4 pulsos o menos (menos de 2 segundos). caben pocas palabras. en la muestra: 2 palabras en 2 pulsos ("1º · elige"), 6 palabras en 4 pulsos ("el 2º se lleva el otro") y la frase más larga, de 12 palabras, tiene 6 pulsos (2,9 s). si una frase no se lee, dale más pulsos o quítale palabras. no aceleres el componente.
- **una idea por plano (22).** nunca dos frases a la vez. si la frase es larga, pártela en dos planos o usa un componente que la trocea solo: `drop-line` (un golpe por tarjeta) o `text-build` (palabra a palabra).
- **la letra, en el centro y sin llenar la pantalla (23).** solo los golpes del principio van enormes. lo demás, más pequeño de lo que pide el cuerpo.
- **el primer fotograma ya dice algo (8 y 24).** el tráiler abre con el primer golpe sobre oscuro, y x lo usa de miniatura. que ese golpe sea lo que das o lo que duele.
- **léelo todo seguido, en voz alta (25).** los textos de `TEXTOS`, de arriba abajo, tienen que contar una sola cosa. cada frase, algo verdadero y que dirías tú. nada de frases de anuncio.
- **una imagen quieta con un zoom lento, mejor que un vídeo en bucle (26).** el muro ya se acerca despacio. en el portátil, una captura vale; un vídeo, solo si dura más que el plano (28: un clip que se acaba y se queda congelado parece un error).
- **lo importante, en el centro (30).**
- **cortes secos en el pulso, y nada más.** aquí no hay fundidos (el truco 32 es para el tráiler que cuenta una historia). el golpe de imagen va con el de la música (11).
- **no te cases con el primer guion ni con la primera canción (35).** cambiar los textos aquí cuesta un minuto: prueba varios.
- **los componentes hechos, más lo que hagas tú a mano (36).** si ningún componente hace lo que quieres, hazlo a mano. el muro es eso.
- **cada cosa en su sitio, sin repetir planos (37).** no pongas tres veces seguidas el mismo componente. para enseñar varias cosas parecidas, una tarjeta por cosa que van llenando huecos cada vez más rápido, no un corte por cada una.

y al terminar: míralo sin sonido. si se entiende qué es, para quién y qué hay que hacer, está.

## licencias

- el código de `src/components/snap-cn/` y `src/lib/snap-cn-ui/` es de [snapcn](https://github.com/shadcn-labs/snapcn), con licencia MIT (`proyecto/LICENSE-snapcn.txt`). lo demás es del kit, también MIT.
- remotion tiene su propia licencia: es gratis para personas, para empresas de hasta 3 empleados y para organizaciones sin ánimo de lucro; las demás necesitan su licencia de empresa. léela en https://www.remotion.dev/docs/license .
- las fuentes (Poppins, Roboto Serif, JetBrains Mono, Inter y las que traen los componentes) son de google fonts y se cargan al renderizar.
- la canción de la muestra es de mixkit, con su licencia gratuita. léela antes de usarla en un vídeo tuyo.
