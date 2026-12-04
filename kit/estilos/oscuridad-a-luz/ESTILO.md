# estilo «oscuridad a luz»

lo malo primero, a oscuras y en rojo. una mano tapa la cámara y, al quitarla, entra la luz con tu app de verdad. al final el rojo vuelve a pelear un instante y la imagen se apaga como una tele vieja. de 10 a 15 segundos.

sale del [tráiler de quilla](https://adrianalonsodev.github.io/quilla/#trailer) (53 s, más de 120.000 visitas), convertido en algo que vale para cualquier app y mucho más corto: allí lo oscuro duraba 16 s; aquí dura 3.

```json
"estilo": "oscuridad-a-luz"
```

la preview de este estilo en la página del kit es el tráiler de la propia web de tráilers. ahí la luz es el papel claro de esa web, con el texto en negro. con el kit sale igual si pones un `colores.luz` claro (papel, crema: `#f3efe6`) y no pones `opciones.fondo_luz`: el texto de la luz, la cabecera y el cierre pasan a `tinta` y el acento a rojo. con un `luz` oscuro o saturado, o con una imagen de fondo, el texto de la luz va en blanco. la tabla de abajo es un ejemplo de 14,8 s sobre otra app.

## qué se ve, segundo a segundo (ejemplo de 14,8 s)

| segundo | escena | qué se ve | qué suena |
| --- | --- | --- | --- |
| 0,0 | gancho | negro con un halo rojo. a la izquierda, lo que duele en letra enorme (168 px), con la palabra que duele en rojo y un cursor rojo que parpadea: «¿cotizas seguros *a mano?*». a la derecha, tu logo en rojo (su gemelo malo), a media luz, respirando despacio. arriba, en mono pequeño, tu @ y qué es la app. **este fotograma ya es la miniatura**. | la canción, apagada detrás de un filtro. |
| 1,24 | gancho | la palabra que duele se desgarra: una tira de «a mano?» se desplaza 24 px durante 0,12 s. | un fallo de señal. |
| 1,4 a 1,55 | gancho | **el destello**: 5 fotogramas de luz con la promesa entera en blanco y un primer plano del dato de tu app (aquí, 39,50 €), al mismo tamaño y en el mismo sitio en que lo enseñará la luz. entra y sale con un temblor. | un fallo corto al entrar y otro al salir. |
| 1,5 a 2,45 | gancho | la ira: el logo rojo crece hasta 1,45, se enciende y se enfoca, un latido fuerte, la señal se rompe. desde 2,05, una mano (la silueta de una palma con cuatro dedos y el pulgar, a contraluz del rojo) sube desde abajo a la derecha, se desenfoca al acercarse y tapa la cámara. | un latido y estática. |
| 2,45 a 2,75 | giro | negro. | un latido sordo y cortado, y silencio: la canción se ha cerrado del todo. |
| 2,75 | producto | la mano se aparta hacia abajo a la izquierda en 0,32 s (su borde descubre la luz en unos 9 fotogramas), un blanco muy corto (12 %, 0,2 s) y **la luz**: debajo estaba el mismo dato del destello, enorme, opaco y del mismo tamaño, y la promesa «tu cliente se calcula el precio.» ya escrita. a los 3 s se lee entera. | **el drop de la canción, sin filtro, con un golpe**. |
| 2,75 a 12,0 | producto | tres momentos de la app de verdad, uno por escena: la cámara se abre del dato al formulario, el cursor cambia el destino y el precio pasa a 74,50 € (se ilumina), «y contrata solo.» y clic en «Contratar ahora»; el panel entra directo en «Cobrado 1209,20 €», lo ilumina y se abre a «Pendientes» con sus filas; el editor: el cursor elige la base del taller de bicis y se abre su editor real, con el título «Plan anual de mantenimiento de bicicleta» de cerca y el campo del nombre iluminado. la frase de cada momento a la izquierda o arriba, en blanco. | un clic por pulsación y un «select» por cambio, y nada más. |
| 12,0 | cierre | el nombre de la app con su logo en blanco, una frase corta y el enlace en una pastilla blanca a 52 px. | el sello. |
| 13,0 y 13,9 | cierre | **el rojo pelea**: 3 fotogramas de señal rota y el cierre salta a negro con el logo rojo y el texto rojo (0,2 s la primera vez, 3 fotogramas la segunda). el enlace sigue en su pastilla clara: se lee siempre. | cada salto apaga la canción con el filtro y suena un fallo. |
| 14,2 | cierre | **la tele vieja**: la imagen se aplasta en vertical en 0,2 s hasta una línea blanca con brillo, la línea se encoge a un punto rojo en 0,2 s y el punto se apaga. | la tele que se apaga; la canción se corta en seco. |

## las reglas que lo hacen funcionar

- **lo oscuro dura 3 segundos como mucho.** el problema en una frase, nada más. si cambias el nombre de la app, la frase tiene que dejar de ser verdad (aquí dice «seguros»).
- **la promesa se ve dos veces antes del segundo 3**: de refilón en el destello (1,4 s) y entera con la luz (2,75 s). el dato del destello y el primero de la luz son el mismo y están en el mismo sitio: la mano lo descubre.
- **a los 3 s, sin sonido, se entiende**: la pregunta que duele, la promesa y la app haciéndolo.
- **el fotograma 0 está terminado**: la frase completa, el logo rojo y el halo. nada entra desde la nada.
- **todo va al compás.** la canción va a 129 bpm (un golpe cada 0,465 s) y el drop cae justo cuando se aparta la mano. el destello, la mano, cada escena y cada salto del cierre caen en un golpe, contados hacia atrás y hacia delante desde la luz. dentro de una escena no hay golpes de imagen: el logo rojo solo respira.
- **un silencio antes del momento clave**: bajo la mano, la canción se cierra hasta desaparecer y solo queda un latido. el pico de volumen es la luz.
- **un solo fondo luminoso para toda la parte buena**, con un zum lento y continuo: sin saltos entre escenas.
- **la app de verdad, en el estilo del vídeo**: capturas reales en una ventana de cristal sobre la luz, y los cambios de estado son capturas reales de antes y de después. nada de interfaz dibujada. lo único añadido es el cursor y el brillo de lo que cambia.
- **el golpe de imagen solo al empezar cada escena de la luz** (más fuerte en la luz).
- **el rojo es el gemelo malo de tu logo**: el mismo logo, en rojo y a media luz, para que mande la frase. si no hay logo, un círculo rojo.
- **cada escena enseña su resultado de cerca**: la cámara va al dato (el precio, lo cobrado, la base elegida) y lo ilumina. el dato se lee a 60-150 px.

## tipografía y color

- letra: Geist (OFL, viene en el kit). lo oscuro: 168 px, peso 400, tracking -0,05 em, interlineado 0,96, con un leve desdoble rojo/azul (sombra -3 px roja, +3 px azul). la luz: hasta 112 px, peso 500, tracking -0,045 em, en blanco con una sombra azul suave (con un `luz` claro y sin imagen, en `tinta` y sin sombra). cabeceras: Geist Mono 22 px en mayúsculas, tracking 0,12 em. el enlace del cierre: Geist Mono 52 px.
- colores (en `trailer.json`, `colores`): `oscuro` #050505, `rojo` #ff2a2a, `rojo-claro` #ff4a4a (las palabras con `*acento*` en lo oscuro), `luz` (el color de la parte buena, sale de fondo si no hay imagen; por defecto azul cielo #1f7bea, y no hereda `acento`, que puede ser rojo), `luz-2` (el borde oscuro del degradado; con un `luz` claro, por defecto el mismo `luz`), `texto` #f4f3ef, `tinta` #111111.
- encima de lo oscuro: líneas de barrido (1 px cada 3 px), grano y viñeta.

## el sonido

una sola canción de principio a fin. **recomendada: «Minimal Emotion», Mixkit id 160** (129 bpm, el drop en el segundo 30,0 del archivo), la del tráiler de quilla, por su ritmo constante. si usas otra, pon en `sonido` su `bpm` y el segundo de su `drop`.

los efectos, de [mixkit.co/free-sound-effects](https://mixkit.co/free-sound-effects/), en `mi-app/sonido/efectos/` con estos nombres:

| archivo | cuándo | Mixkit |
| --- | --- | --- |
| `latido` | la ira y cuando la mano toca la cámara | heartbeat, id 498 |
| `fallo` | cada desgarro de la señal | glitch break, id 2951 |
| `fallo-corto` | cada destello y cada salto al rojo | small glitch, id 2595 |
| `estatica` | justo antes de la mano | glitch static, id 1457 |
| `golpe` | la luz | impact, id 1143 |
| `clic` | el cursor pulsa | pop click, id 2364 |
| `seleccion` | la app cambia de estado | select, id 3124 |
| `aparece` | el enlace del cierre | pop, id 2356 |
| `sello` | el nombre del cierre | logo, id 2900 |
| `tele` | la tele que se apaga | power up (id 2602) al revés y más grave, con el arranque de short static (id 1456) |

efectos: ningún efecto al cambiar de escena; ese cambio lo marca la música.

la tele se hace así con ffmpeg (deja `tele.wav` en `efectos/`):

```sh
ffmpeg -i power-up-2602.wav -af "areverse,asetrate=48000*0.7,aresample=48000,atrim=0:1.2,afade=t=out:st=0.9:d=0.3" tele-a.wav
ffmpeg -i short-static-1456.wav -af "atrim=0:0.25,afade=t=out:st=0.15:d=0.1" tele-b.wav
ffmpeg -i tele-b.wav -i tele-a.wav -filter_complex "amix=inputs=2:normalize=0" tele.wav
```

la mezcla la hace `sonido.py`, con ffmpeg: la canción por un filtro de paso bajo que se abre poco a poco (de 1,1 a 3,6 kHz) y que la mano cierra hasta 220 Hz; la copia limpia entra en la luz; en el cierre, una copia filtrada a 500 Hz suena en cada salto al rojo; todo se corta con la tele; y el total queda a -14 LUFS con el pico real a -3 dBTP (un limitador suave y dos pasadas de loudnorm), porque HyperFrames baja el audio entero si al codificarlo pasa de -1 dBTP.

## el guion (`trailer.json`)

```json
"escenas": [
  { "tipo": "gancho", "segundos": 2.45,
    "frases": [ { "texto": "¿cotizas seguros\n*a mano?*" } ],
    "destellos": [[1.40, 1.55]], "destello_foco": [0.44, 0.52, 0.4, 0.11] },
  { "tipo": "giro", "segundos": 0.3 },
  { "tipo": "producto", "capturas": [
    { "archivo": "capturas/01.png", "segundos": 3.25,
      "frase": { "texto": "tu cliente\nse calcula\nel precio.", "en": 0, "promesa": true },
      "cambios": [
        { "en": 0, "foco": [0.44, 0.52, 0.4, 0.11], "duracion": 0.01 },
        { "en": 0.35, "foco": [0.17, 0.2, 0.68, 0.68], "duracion": 0.5 },
        { "en": 0.9, "clic": [0.66, 0.25], "archivo": "capturas/01-despues.png", "marca": [0.49, 0.525, 0.34, 0.12] },
        { "en": 0.95, "texto": "y contrata solo." },
        { "en": 2.0, "clic": [0.5, 0.818] } ] },
    { "archivo": "capturas/02.png", "segundos": 3.25, "frase": { "texto": "...", "en": 0.1 },
      "cambios": [ { "en": 0, "foco": [0.4, 0.18, 0.38, 0.3], "duracion": 0.6 },
                   { "en": 0.7, "marca": [0.458, 0.195, 0.242, 0.195] },
                   { "en": 1.95, "foco": [0.17, 0, 0.83, 0.66], "duracion": 0.6 } ] } ] },
  { "tipo": "cierre", "segundos": 2.8, "frases": [ { "texto": "código abierto.", "en": 0.3 } ] }
]
```

- `gancho`: la primera frase está desde el fotograma 0; si pones más, entran con un fallo de señal en su `en` (mejor una sola). `destellos`: cuándo se cuela la luz, en segundos de la escena (si no lo pones, uno de 0,2 s hacia el 57 % del gancho; 5 o 6 fotogramas bastan, y cuanto más corto, más tiempo se lee la frase). el destello enseña la frase con `"promesa": true` y la primera captura; `destello_foco` ([x, y, ancho, alto] en fracciones de la primera captura) la enseña en primer plano, solo el dato. empieza la primera captura con la cámara en ese mismo rectángulo (un cambio en `en: 0` con `duracion` 0,01) y la mano descubrirá el dato del destello.
- `problema` (opcional; mejor no usarlo, lo oscuro dura 3 s): sus frases se dicen a oscuras, en lugar de la frase del gancho, cada una entrando con un fallo de señal.
- `giro`: el negro bajo la mano. si lleva una frase, sale pequeña en el centro, encima de la palma. su final es el segundo de la luz, y ahí cae el drop.
- `producto`: una captura por momento. `cambios`, en segundos de la captura: `clic` (dónde pulsa el cursor, en fracciones de la captura), `archivo` (la captura del después: entra de golpe), `marca` (el rectángulo que se ilumina), `foco` (la cámara se acerca a ese rectángulo; `duracion`, en segundos, y si es 0,15 o menos es un corte sin sonido), `texto` (una línea más de la frase). `foco` en la captura acerca la cámara al empezar. la frase de cada captura tiene que verse 1 s + 0,3 s por palabra (mínimo 1,5 s) antes de que la escena salga: dale `segundos` de sobra.
- `cierre`: el nombre de la app y su logo, sus frases y `app.enlace`. `rojo`: los saltos al rojo, en segundos del cierre (por defecto, dos: en el 2.º golpe durante 0,2 s y en el 4.º durante 3 fotogramas). `apagar`: cuánto dura la tele (0,68 s).
- `opciones`: `fondo_luz` (una imagen de tu app para la luz; si no, un degradado de `luz`) y `lema` (qué es, en la cabecera: «crm para aseguradoras · código abierto»).
- `app.logo`: mejor un svg o png con transparencia; se usa como máscara, en rojo y en blanco. sin logo, el rojo es un círculo y el cierre solo pone el nombre (a 210 px si cabe en una línea; si es largo, más pequeño).

capturas: de la app funcionando, a 2x; la que va a salir en primer plano (el dato del destello y de la luz, que se ve a 2,5 aumentos), a 4x. para los cambios, dos capturas del mismo encuadre, antes y después de pulsar (con playwright: `page.screenshot({ clip })` antes y después del clic).

## rehacerlo sin HyperFrames (Remotion, html y ffmpeg, o un editor)

1. pon la canción y marca su drop. todo se cuenta desde ahí: la luz cae en el drop; lo de antes, en golpes hacia atrás (0,465 s a 129 bpm).
2. lo oscuro: fondo #050505 con un degradado radial rojo oscuro (#2a0405) hacia la derecha; tu logo en #ff2a2a, 420 px, al 50 % y desenfocado 10 px, con un halo de 110 px al 34 %, que respira despacio (de 1 a 1,04 y vuelta, cuatro golpes por respiración); en la ira (el último segundo antes de la mano) crece hasta 1,45 y se enciende; la frase a 168 px a la izquierda; barrido, grano y viñeta encima.
3. los fallos de señal: 3-6 fotogramas en los que 5 barras rojas (6-24 px de alto, modo screen) saltan de sitio, dos tiras de la frase se desplazan en rojo y lo demás tiembla ±22 px.
4. el destello: 6 fotogramas de la imagen de la luz con la promesa y un primer plano del dato de la app, recortado a la misma escala y en el mismo punto de la pantalla en que lo enseñará la primera escena de la luz, entrando con un temblor de ±16 px. 0,16 s antes, una tira de la palabra que duele se desplaza 24 px durante 0,12 s.
5. la mano: una silueta en svg (palma, cuatro dedos redondeados y el pulgar pegado a la palma), casi negra, con un resplandor rojo cálido alrededor (drop-shadow) para que se lea a contraluz del logo rojo. entra en 0,4 s (ease in, tarde: la frase se lee hasta el final) desde abajo a la derecha, de escala 0,85 a 4,4 y de -18° a -5°, y su desenfoque pasa de 3 a 26 px al acercarse; tapada, la palma queda centrada. sale en 0,32 s, lineal, hacia abajo a la izquierda, y su borde va descubriendo la luz; un blanco del 12 % se va en 0,2 s. debajo, la primera captura ya está entera y con la cámara sobre el dato del destello.
6. la luz: tu fondo con un zum de 1,14 a 1,0 durante toda la parte buena; cada captura en una ventana de cristal (borde blanco al 70 %, 22 px de radio, sombra azul) que entra desde abajo con un giro en X de 14° en 0,9 s (expo out); la frase entra palabra a palabra (0,05 s entre palabras; la primera, de golpe: 0,02 s). la cámara se acerca al dato de cada escena y lo ilumina con un borde blanco brillante.
7. el cierre: logo y nombre a 210 px en blanco, frase a 64 px, enlace en mono 52 px en una pastilla blanca que no cambia en los saltos al rojo. los saltos al rojo: fondo negro y rojo, logo rojo con brillo, texto con desdoble rojo/azul, barras. la tele: escala vertical a 0,004 en 0,2 s (power4 in) con un blanco que sube, luego una línea blanca de 6 px con brillo que se encoge en horizontal en 0,2 s, y un punto rojo de 14 px que se apaga en 0,28 s.
8. el sonido, como en la tabla de arriba: en un editor, dos pistas de la misma canción (una con paso bajo automatizado, otra limpia) cortadas en el drop.
