# kit de tráilers

un kit para hacer el tráiler de tu app: un vídeo escrito en html que [HyperFrames](https://github.com/heygen-com/hyperframes) convierte en un mp4, con su sonido mezclado. el estilo `snap` va aparte: es un proyecto de [remotion](https://www.remotion.dev) con los componentes gratis de [snapcn](https://snapcn.dev), y su receta está en `estilos/snap/ESTILO.md`. todo lo que cambia de una app a otra está en un solo archivo, `trailer.json`, y las capturas van en una carpeta, así que se le puede pasar entero a tu agente.

sale de lo aprendido haciendo el [tráiler de quilla](https://adrianalonsodev.github.io/quilla/#trailer), pero no es ese tráiler: es una plantilla nueva y neutra para que cada uno haga el suyo. la plantilla ya trae puesto lo que funcionó allí:

- el guion va por escenas, cada una con sus segundos: gancho, problema, giro, producto y cierre.
- la promesa suena antes del segundo 4: si una frase lleva `"promesa": true` y empieza más tarde, el kit no monta el vídeo, y si ninguna la lleva, te avisa.
- el vídeo arranca en el primer fotograma y avisa si queda hueco tras la primera frase, que es donde se pierde gente.
- una sola canción de principio a fin: suena apagada hasta el giro y se abre cuando llega.
- la imagen da un golpe con la música solo al empezar cada escena.
- funciona sin voz, con el texto en pantalla, y con tu voz, grabada frase a frase con el autoprompter de `grabar-voz/`.

## qué hay

| carpeta | qué es |
| --- | --- |
| `plantilla/` | el tráiler: `trailer.json` de ejemplo, `trailer.py` (monta, mezcla y renderiza), `voz_sintetica.py` (la voz con edge-tts) y `motor/` (el html, el css y la animación) |
| `AGENTE.md` | el archivo para pasarle a tu agente: te hace el tráiler contigo, paso a paso |
| `GANCHOS.md` | los trucos para que enganche, cada uno con su fuente |
| `grabar-voz/` | el autoprompter: una web local que te enseña cada frase, graba y te avisa si no cabe en su escena |
| `ejemplos/demo/` | un tráiler de prueba hecho con la plantilla sobre [la web de la competición](https://adrianalonsodev.github.io/trailers/) |
| `estilos/` | siete estilos, cada uno con su receta (`ESTILO.md`) y su muestra. seis traen su animación para la plantilla (`escenas.js` y `estilo.css`), y su muestra es el tráiler del primer anuncio (4 de diciembre) hecho en ese estilo. el séptimo, `snap`, va con remotion y los componentes de snapcn: su proyecto está en `estilos/snap/proyecto/` y su muestra es el tráiler de esta competición. también los que vaya mandando la gente (mira [CONTRIBUTING.md](CONTRIBUTING.md)) |
| `index.html` | [la página del kit](https://adrianalonsodev.github.io/trailers/kit/): eliges estilo, canción, animación, voz y formato, y te llevas el prompt para tu agente |

## en tres pasos

desde esta carpeta (`git clone https://github.com/AdrianAlonsoDev/trailers && cd trailers/kit`):

1. haz una carpeta para tu app con el guion de ejemplo y mete tus capturas en `capturas/` (png o jpg; hechas a 2x se ven nítidas):

   ```sh
   mkdir -p mi-app/capturas
   cp plantilla/trailer.json mi-app/
   ```

2. escribe tu guion en `mi-app/trailer.json`: el nombre, el enlace, las frases de cada escena, las capturas y los colores. o pásale la carpeta a tu agente.
   para eso está [AGENTE.md](AGENTE.md): te pregunta por tu app, te propone el guion y monta el vídeo contigo.

3. renderiza:

   ```sh
   python3 plantilla/trailer.py render mi-app
   ```

   el mp4 sale en `mi-app/renders/`. antes de renderizar te enseña cuándo empieza cada escena y cada frase, y lo que falla.

otras órdenes:

```sh
python3 plantilla/trailer.py ver mi-app                # vista previa en el navegador
python3 plantilla/trailer.py render mi-app --vertical  # 1080 × 1920 en vez de 1920 × 1080
python3 plantilla/trailer.py render mi-app --borrador  # más rápido, con menos calidad
python3 plantilla/trailer.py fotos mi-app              # fotogramas de cada escena para revisarlo
python3 plantilla/trailer.py frases mi-app             # cada frase con su segundo y su tiempo máximo
```

## requisitos

- node 22. HyperFrames se baja solo con `npx`, en la versión 0.9.72, que es con la que se hizo el tráiler de quilla.
- [ffmpeg](https://ffmpeg.org), con ffprobe.
- python 3, sin nada más: no hace falta numpy.
- internet al renderizar: `npx` y la librería de animación (GSAP) se bajan de la red.
- el estilo `snap` necesita node y npm: su proyecto de remotion (`estilos/snap/proyecto/`) se instala con `npm install`. remotion es gratis para personas, empresas de hasta 3 personas y organizaciones sin ánimo de lucro; las empresas más grandes necesitan su licencia de empresa ([su licencia](https://www.remotion.dev/docs/license)).

HyperFrames manda datos de uso anónimos; se apagan con `npx hyperframes@0.9.72 telemetry disable`.

## el guion: trailer.json

| campo | qué es |
| --- | --- |
| `app` | `nombre`, `enlace` (sale en el cierre y en la barra del navegador), `autor` (tu @) y `logo` (opcional, una imagen) |
| `formato` | `horizontal` (1920 × 1080) o `vertical` (1080 × 1920) |
| `colores` | `fondo`, `texto`, `acento` (la promesa, el giro y el enlace), `sobre_acento`, `claro` (el fondo del producto) y `tinta` |
| `escenas` | la lista de escenas, en orden, cada una con su `tipo` y sus `segundos` |
| `frases` | lo que se dice y se lee. `*así*` pinta palabras con el acento y `\n` parte la línea. cada frase puede llevar `id` (el nombre de su archivo de voz), `en` (segundo dentro de su escena; si no lo pones, va detrás de la anterior) y `promesa: true` |
| `capturas` | solo en el producto: `archivo`, `segundos`, `frase`, `marco` (`navegador`, `movil` o `ninguno`) y `foco` |
| `sonido` | `musica` (el archivo), `musica_desde` (segundo de la canción por el que empieza), `volumen_musica`, `filtrar_hasta_el_giro` |

una captura más alta que su ventana se desplaza de arriba abajo, como si alguien hiciera scroll. con `"foco": [x, y, ancho, alto]`, en fracciones de la captura (de 0 a 1), la cámara se acerca a esa zona.

| escena | qué hace la plantilla |
| --- | --- |
| `gancho` | letra enorme que entra palabra a palabra; la promesa entra en una etiqueta del color de acento |
| `problema` | cada frase es un aviso que se suma a la pila; al final se van todos |
| `giro` | el color de acento inunda la pantalla y sale el nombre de la app |
| `producto` | cada captura en su ventana, con su frase al lado |
| `cierre` | el nombre, la última frase y el enlace, y un cursor que lo pulsa |

## el sonido

la música y los efectos no vienen en el kit, porque la licencia de [Mixkit](https://mixkit.co) no deja redistribuirlos. sin ellos el vídeo se renderiza igual, pero sale mudo o solo con lo que haya. bájalos de Mixkit buscando su id y guárdalos con estos nombres en `plantilla/sonido/` (valen para todos tus tráilers) o en `mi-app/sonido/` (solo para esa app):

| archivo | cuándo suena | en Mixkit |
| --- | --- | --- |
| `musica.mp3` | todo el vídeo | una instrumental real con ritmo constante. la de quilla fue «Minimal Emotion», id 160, en [música](https://mixkit.co/free-stock-music/) |
| `efectos/golpe.mp3` | al llegar el giro y el cierre | impact, id 1143 |
| `efectos/aparece.mp3` | cada aviso del problema y el enlace del cierre | pop, id 2356 |
| `efectos/clic.mp3` | el clic del cursor en el cierre | pop click, id 2364 |

los efectos están en [efectos de sonido](https://mixkit.co/free-sound-effects/). la mezcla la hace `trailer.py` con ffmpeg: la música baja cuando hablas y el volumen final queda a -14 LUFS. si usas otros efectos, en `trailer.json` puedes decir en qué segundo del archivo está su golpe: `"sonido": {"efectos": {"golpe": {"pico": 0.3, "volumen": 0.8}}}`. y si quieres que la canción entre por otro sitio, `musica_desde`.

## la voz

sin voz, el texto va en pantalla y el tráiler se entiende con el sonido quitado. con voz, va un archivo por frase en `mi-app/voz/`, con el `id` de la frase como nombre (`01.wav`, `02.wav`…; también vale mp3 o m4a). si las frases no llevan `id`, se numeran en orden: `01`, `02`, `03`…

para grabarla con tu voz:

```sh
python3 grabar-voz/servidor.py mi-app        # abre http://localhost:8765
python3 grabar-voz/procesar_tomas.py mi-app  # limpia las tomas y deja mi-app/voz/<id>.wav
```

la web enseña una frase cada vez, con el tiempo que le cabe. grabas con la barra espaciadora, te dice si la toma cabe y te quedas la buena con enter. después, `procesar_tomas.py` quita los silencios, limpia el audio, iguala el volumen y, si una frase se pasa de tiempo, la acelera como mucho un 8 %. con voz, cada frase dura lo que dura tu toma y las siguientes se mueven solas.

con una voz sintética, `python3 plantilla/voz_sintetica.py mi-app` genera un archivo por frase en `mi-app/voz/` con edge-tts (`pip install edge-tts`, mejor en un entorno virtual). edge-tts manda el texto al servicio de voz de Microsoft, así que necesita internet. las opciones están al principio del archivo.

## trucos para que enganche

están en [GANCHOS.md](GANCHOS.md): lo que funcionó en el tráiler de quilla y en los vídeos de lanzamiento más vistos, cada truco con su fuente. valen también si no usas esta plantilla.

## otras herramientas

- [HyperFrames](https://github.com/heygen-com/hyperframes), de HeyGen: lo que convierte el html en vídeo.
- [launch-video-kit](https://github.com/borjaperfra/launch-video-kit), de @borjaperfra: locución, música, subtítulos y cámara para vídeos de producto hechos con Remotion.
- [snapcn](https://snapcn.dev): componentes gratis y MIT para remotion. son los del estilo `snap`.
- [remotion](https://www.remotion.dev): vídeo escrito en react. es con lo que se monta el estilo `snap`.
- [el tráiler de quilla por dentro](https://github.com/AdrianAlonsoDev/quilla/tree/main/trailer): la página, la mezcla, el guion y la web con la que se grabó la voz.

## licencia

el código es MIT ([LICENSE](LICENSE)). las fuentes Geist y Geist Mono son de Vercel, con su licencia (SIL Open Font License 1.1) en `plantilla/fuentes/`. la música y los efectos de Mixkit tienen sus propias licencias: léelas antes de usarlos en un vídeo tuyo.
