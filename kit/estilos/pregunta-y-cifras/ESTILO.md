# estilo `pregunta-y-cifras`

Una pregunta que duele, enorme y en mayúsculas; caen por la pantalla las cifras de quien la ve; una parte de la pregunta golpea resaltada en un color fuerte, y a los 3 segundos la app responde con su pantalla de verdad. Música desde el primer fotograma.

Sale de un vídeo de @gonahmias para la app Kesef (107 mil vistas con 1.827 seguidores): "SABÉS CUÁNTO GASTASTE." → caen $14.900, $3.200… → "¿PERO EN QUÉ?" resaltado → la app.

Esta receta vale para rehacerlo con lo que quieras: HyperFrames (este kit), Remotion, html + ffmpeg o un editor.

## La idea en una línea

"Sabes X. ¿Pero Y?" La primera mitad es algo que quien ve el vídeo cree saber; la parte resaltada es lo que no sabe, y es justo lo que tu app enseña. Las cifras que caen son la prueba de que tiene ese problema: muchas cantidades sueltas y ninguna respuesta.

Ejemplo (Quilla, un CRM para aseguradoras): "SABES CUÁNTAS PÓLIZAS HAS VENDIDO." · caen 13 importes · "¿PERO CUÁNTO HAS COBRADO?" · y la respuesta es el panel de Quilla con "Cobrado 1209,20 €", que es la suma de esos 13 importes.

Pon el sector dentro de la pregunta ("pólizas"): sin sonido, en el fotograma 0 ya se sabe a quién va.

**Regla de oro: las cifras tienen que ser de verdad.** Sácalas de tu app (de tu base de datos de ejemplo o de tus capturas). Si suman lo que enseña tu pantalla de respuesta, mejor: el vídeo deja de poder ser de otra app.

## Qué se ve, escena a escena

Todo cae en el pulso de la canción. Con 122 BPM, un pulso son 0,49 s.

| escena | pulsos | qué pasa |
| --- | --- | --- |
| gancho (pregunta) | 6 (2,95 s) | En el fotograma 0 ya están el titular entero y 3 cifras (es la miniatura). Del pulso 0,125 al 1,3 caen las demás cifras en cascada, de arriba abajo. En el pulso 1,5 golpea la parte resaltada. Las cifras se apagan al 45 % y se desenfocan 2 px: pasan a ser fondo. Medio pulso después sale encima una pastilla crema que dice qué son ("13 PAGOS"). En los últimos 0,22 s (el silencio) las cifras vuelven a brillar y vuelan todas a la vez hacia donde va a aparecer la cifra de la app. |
| respuesta 1 (la promesa) | 8 (3,93 s) | Golpe: aparece la pieza principal de la app justo donde han llegado las cifras (eran esa suma; en horizontal, en el mismo sitio donde estaba su columna), con el titular y el logo con su lema ("CRM PARA / ASEGURADORAS", dos líneas a 64 px) arriba a la derecha, enteros en el golpe: a los 3 s ya se lee qué es. En el pulso 1, la parte resaltada (la promesa, antes del segundo 4). Pulsos 0,5, 1,5 y 2,5: entran las filas de la app una a una, con una pastilla crema encima que dice qué son ("3 PENDIENTES", el contador del menú de la app). Dura lo que piden los títulos de las filas para leerse. |
| respuesta 2 | 11 (5,41 s) | Otra cosa que hace la app, con su pantalla en estados reales. No se enseña la pantalla entera: solo tres piezas suyas, apiladas y grandes (el campo de destino, el de fecha de fin y el precio), para que en un móvil se lea España → Francia, 09 → 13 y el precio: un cursor pulsa el destino en el pulso 3,5 y la fecha de fin en el 7, se aparta y desaparece; el campo pulsado se marca 0,45 s con un anillo del acento y el precio cambia en ese instante (39,50 → 49,50 → 80,10 €, 1,7-2 s cada uno), con otro anillo alrededor del precio que se apaga a los 0,3 s. Etiqueta: "AL INSTANTE.", que es lo que se ve. |
| cierre | 4 (1,97 s) | En el golpe sale todo entero (ya opaco): el logo con el nombre, muy grandes, la etiqueta resaltada ("CÓDIGO ABIERTO.") ya girada y el enlace en una pastilla grande (64 px); solo se asientan (escala 1,12-1,18 → 1). Sin cursor: no pulsa nada que cambie. |

Total: 29 pulsos, 14,3 s. Para un tráiler más largo, añade escenas de respuesta (una idea por escena) y deja el gancho igual.

## Tipografía

- Una sola familia, muy gruesa: Geist a 900 (OFL, viene en el kit). Sirve cualquier sans gruesa con licencia libre (Archivo Black, Inter 900…).
- Todo en mayúsculas, interlineado 0,9, espaciado −0,02 em.
- Titular del gancho: 3 líneas cortas ("SABES CUÁNTAS / PÓLIZAS HAS / VENDIDO."), a ~130 px en horizontal (en los 1.110 px de la izquierda) y ~107 px en vertical (a todo el ancho). Titulares de respuesta: 110-135 px, en 2 o 3 líneas cortas (10-15 letras por línea). Nunca por debajo de 84 px.
- El texto siempre arranca en el mismo sitio: arriba a la izquierda (x 120, y 120 en horizontal; x 80, y 170 en vertical). El ojo no tiene que buscarlo.
- La etiqueta resaltada: en el gancho, tan grande como el titular (es el golpe); en las demás escenas, el 85 %. Una caja de color por línea (como un rotulador, `box-decoration-break: clone`), texto oscuro encima, girada −2,5°, separada del titular medio cuerpo de letra (al girar no lo roza).
- Los rótulos ("13 PAGOS" sobre las cifras, "3 PENDIENTES" sobre las filas): Geist Mono 700 a 64 y 48 px, texto oscuro sobre una pastilla crema. Dicen qué es lo que se ve, con números de la app; así se entiende sin sonido.
- Las cifras y los enlaces: la mono de la app (Geist Mono 600), para que parezcan números del panel.

## Colores

Un solo fondo oscuro y saturado para todo el vídeo, sin saltos de color entre escenas (lo pidió Adrián: "parece como que da un salto"). La referencia cambia de fondo; este estilo no.

| papel | Quilla | cómo elegirlo para otra app |
| --- | --- | --- |
| fondo | #0a2147, con una luz azul suave arriba a la derecha | el color de tu marca, muy oscuro (luminosidad 12-18 %) y saturado |
| texto | #fbf8f1 | blanco roto |
| acento (la etiqueta) | #e8552b, el naranja del icono de Quilla | el complementario del fondo, fuerte; que el texto oscuro se lea encima |
| texto sobre el acento | #1b1814 | casi negro |
| pastillas de las cifras | #14336f con borde blanco al 13 % | el fondo un punto más claro |

## Movimiento

- Titular: está entero desde el fotograma 0; solo asienta de escala 1,03 a 1 en 0,5 s.
- Cifras: en horizontal tienen su columna a la derecha (x 1.285-1.870), en dos columnas en zigzag que bajan 66 px por cifra; en vertical, debajo del texto. Caen 110 px con un giro de ±9° a ±3°, 0,34 s, `back.out(1.8)`. Una cada ~0,06 s. Así la etiqueta nunca las tapa.
- Cifras al panel: en el silencio antes de la respuesta, vuelven al 100 % y viajan todas a la vez al centro de la cifra de la app con `sine.inOut` (escala 0,35) y desaparecen en el corte; la pieza de la app está entera en ese instante y late de 0,9 a 1 con `back.out(2.4)`.
- Etiqueta resaltada: está opaca desde el golpe; entra desde su esquina de arriba a la izquierda a escala 1,12, +3° y 40 px a la izquierda, y se asienta a 1 y −2,5° en 0,2 s, `back.out(2)`. Crece hacia abajo, así que nunca pisa el titular. Es el golpe de la escena.
- Piezas de una pantalla (la calculadora): entran juntas como un bloque, subiendo 20 px en 0,18 s (`power2.out`), sin giro ni escala.
- Pieza principal de la app (si no le llegan cifras): sube 170 px desde escala 0,9 y −3°, 0,55 s, `expo.out`.
- Cursor: uno solo que va de un sitio a otro (0,25-0,5 s, `power3.inOut`) y llega justo cuando cambia la pantalla; al pulsar se encoge al 82 % y deja una onda, el campo pulsado se marca con un anillo del acento 0,45 s, y el cursor se aparta 140 px en 0,15 s (`power2.out`) y se desvanece en 0,2 s para que se vea lo que ha cambiado; vuelve a aparecer para el siguiente clic. Solo pulsa cosas que cambian algo.
- Filas: suben 80 px desde 0,95, 0,4 s, `back.out(1.6)`, cada medio pulso.
- Estados de una pantalla: cambio seco en el pulso (es la app recalculando), con un anillo del acento que late.
- Golpe de imagen (todo el cuadro de 1,025 a 1 en 0,38 s) solo al empezar cada escena. Nada más late con la música.
- Cortes secos en el pulso. Sin fundidos.

## Cómo se enseña la app

- Si lo que cambia es pequeño dentro de su pantalla (un campo de un formulario), se enseñan solo las piezas que cambian: trozos reales de la captura, cada uno en su tarjeta, apilados a 820 px de ancho. Los píxeles siguen siendo de la app; solo se quita lo que no cambia.
- Nunca la captura entera ni la barra del navegador. Recortes de la pantalla real a 3x, en tarjetas con esquinas de 22 px y sombra larga: la pieza que responde (la cifra) grande, y las filas aparte, recortadas a su título y su estado (sin el número ni el icono), para que se lean y entren una a una como en la app.
- Panel en horizontal: titular arriba a la izquierda; la cifra a la derecha (840 px, hasta x 1.800), en el sitio de la columna de cifras de la pregunta; las filas a la izquierda (x 120, 680 px) bajo la etiqueta y su rótulo. En vertical, todo en columna y el logo con su lema abajo.
- Lo que no se lee en un móvil no se enseña como si se leyera: en horizontal, la pieza que tiene que leerse es una cifra grande; las filas son textura de "lo pendiente".
- Mejor la app corriendo en local que capturas viejas: así las cifras son las de su base de datos de ejemplo y se pueden sacar los estados que cambian.
- Nada de interfaz inventada: el anillo y el cursor van por encima, pero los píxeles de dentro son de la app.

## Sonido

- Canción: «Tech House vibes», de Alejandro Magaña, Mixkit id 130 (https://assets.mixkit.co/music/130/130.mp3), 122 BPM. Empieza en el segundo 62,995 de la canción, que es el principio de una frase de 8 compases y uno de sus tramos más llenos. A volumen lleno desde el fotograma 0, sin entrada.
- Efectos (los del kit, de Mixkit): pop suave (id 2356) cada dos cifras que caen, al 22 %, y otro al salir "13 PAGOS"; golpe (impact, id 1143) cuando entra la etiqueta de la pregunta, al entrar la respuesta y al entrar el cierre; pop al 45 % en cada fila; clic (id 2364) cada vez que el cursor pulsa.
- Efectos: ninguno al cambiar de escena. Los cortes los marca el golpe.
- El silencio, el momento clave: todo se calla 0,22 s (la música y también el máster, después del limitador, para que no queden colas) mientras las cifras vuelan, y vuelve de golpe con el impacto, que entra por su pico (se salta su subida: el archivo empieza en 0,48 s) cuando aparece la cifra de la app.
- Volumen final −14 LUFS.

## Con este kit

```json
{
  "estilo": "pregunta-y-cifras",
  "sonido": { "musica": "sonido/musica.mp3", "musica_desde": 62.995, "bpm": 122, "filtrar_hasta_el_giro": false, "hueco": 1.0 },
  "escenas": [
    { "tipo": "gancho", "pulsos": 6,
      "frases": [{ "texto": "sabes cuántas\npólizas has\nvendido." }, { "texto": "¿pero cuánto\nhas cobrado?" }],
      "cifras": ["133,50 €", "51,00 €", "…"], "cifras_quietas": 3, "resaltado_en_pulsos": 1.5, "titulo_cifras": "13 pagos" },
    { "tipo": "respuesta", "pulsos": 8, "disposicion": "panel", "marca": "CRM para\naseguradoras", "rotulo_filas": "3 pendientes",
      "silencio_antes": 0.22, "golpe_al_entrar": true, "cifras_al_panel": true,
      "frases": [{ "texto": "lo cobrado\ny lo pendiente," }, { "texto": "en un panel.", "promesa": true }],
      "capturas": [{ "archivo": "capturas/cobrado.png", "rol": "principal" },
                   { "archivo": "capturas/fila-1.png", "rol": "fila", "pulso": 0.5 },
                   { "archivo": "capturas/fila-2.png", "rol": "fila", "pulso": 1.5 }] },
    { "tipo": "respuesta", "pulsos": 11,
      "frases": [{ "texto": "tu cliente\nse calcula\nel precio" }, { "texto": "al instante." }],
      "piezas": [[0.048, 0.099, 0.597, 0.169], [0.048, 0.406, 0.597, 0.169], [0.023, 0.779, 0.952, 0.221]],
      "capturas": [{ "archivo": "capturas/calc-1-destino.png", "rol": "estado" },
                   { "archivo": "capturas/calc-2-destino.png", "rol": "estado", "pulso": 3.5,
                     "toca": [0.25, 0.186], "campo": [0.048, 0.099, 0.597, 0.169] },
                   { "archivo": "capturas/calc-3-destino.png", "rol": "estado", "pulso": 7,
                     "toca": [0.2, 0.495], "campo": [0.048, 0.406, 0.597, 0.169] }],
      "cambia": [0.023, 0.779, 0.952, 0.221] },
    { "tipo": "cierre", "pulsos": 4, "resaltado_en_pulsos": 0, "enlace_en_pulsos": 0,
      "frases": [{ "texto": "código abierto." }] }
  ]
}
```

- `app.logo` (una imagen) o `app.logo_svg` (el svg tal cual) para la marca.
- `piezas` (en la escena): los trozos de la captura que se enseñan, `[x, y, ancho, alto]` en fracciones; valen para todos sus estados.
- `cambia`, `campo`, `toca` y `clic` van en fracciones de la captura: `[x, y, ancho, alto]`, `[x, y]` y `{x, y}`. `toca` es dónde pulsa el cursor para pasar a ese estado y `campo`, el campo que se marca; `cambia`, lo que cambia (el precio); `clic`, un último clic opcional (solo si lleva a algo).
- `silencio_antes` (segundos) en la escena que responde: el silencio, las cifras que vuelan y el golpe por su pico. `cifras_al_panel: true` hace que las cifras acaben en la pieza principal.
- En el cierre, `"clic_enlace": true` pone el cursor sobre el enlace (por defecto no).
- `momentos.py` coloca cada cosa en el pulso y da a `trailer.py` la lista de efectos y el silencio; `escenas.js` solo dibuja. Si cambias un tiempo, cámbialo en `momentos.py`.
- La muestra completa está en `estilo-c-pregunta-y-cifras/muestra/trailer.json`.
- Para sacarla: `python3 kit/plantilla/trailer.py render muestra` (horizontal 1920×1080) y `python3 kit/plantilla/trailer.py render muestra --vertical` (1080×1920). Con el mismo trailer.json salen las dos; en vertical el texto va a todo el ancho, las cifras caen debajo y el logo con su lema baja al pie.

## Lo que no se copia de la referencia

- La mascota: Quilla no la tiene, y no se inventa. Su sitio lo ocupa la respuesta, que llega antes.
- Los cambios de color de fondo entre escenas.
- El fotograma 0 a medio aparecer: aquí está entero.
