# cómo mandar tu tráiler o tu estilo

el kit es abierto: la idea es que cada uno publique lo suyo y lo mande con un pull request. hay dos formas de aportar.

el kit vive en la carpeta `kit/` del repositorio [AdrianAlonsoDev/trailers](https://github.com/AdrianAlonsoDev/trailers), cuya raíz es la web de la competición. todo lo que mandes va dentro de `kit/`: las rutas de abajo empiezan ahí.

## 1. tu tráiler, hecho con un estilo que ya existe

una carpeta en `ejemplos/`, con tu usuario y tu app en el nombre:

```
ejemplos/tu-usuario-tu-app/
  trailer.json     tu guion
  capturas/        las capturas que usa
  LEEME.md         quién lo hizo y el enlace al tráiler publicado
```

## 2. un estilo nuevo

un estilo es otra forma de ver el mismo guion: otra tipografía, otras transiciones, otro orden visual. va en una carpeta en `estilos/`:

```
estilos/nombre-del-estilo/
  escenas.js       construye las escenas y las anima
  estilo.css       el aspecto
  base.html        opcional: si no está, se usa el de plantilla/motor/
  fuentes/         opcional: tus fuentes, con su licencia
  trailer.json     un guion de ejemplo que use el estilo
  capturas/        las capturas de ese ejemplo
  LEEME.md         quién lo hizo, qué cambia y el enlace al tráiler publicado con él
```

si tu estilo no es html para la plantilla sino un proyecto de remotion (u otra herramienta), haz como `estilos/snap/`: el proyecto en `proyecto/` (sin `node_modules`), su `ESTILO.md` con los comandos para montarlo y una `muestra.mp4`.

para usarlo, cualquiera pone `"estilo": "nombre-del-estilo"` en su `trailer.json`. lo más fácil es empezar copiando `plantilla/motor/escenas.js` y `plantilla/motor/estilo.css`.

lo que tiene que cumplir `escenas.js`:

- lee el guion de `window.TRAILER`, que escribe `trailer.py`. las escenas están en `TRAILER.escenas`, en orden, y cada una tiene ya su `<section class="escena">` dentro de `#escenario`.
- crea una sola línea de tiempo de GSAP en pausa y la registra en `window.__timelines["main"]`. los segundos son absolutos, del vídeo entero.
- es determinista: nada de `Math.random()`, `Date`, `fetch` ni medir el DOM. HyperFrames salta a cualquier segundo y tiene que salir siempre el mismo fotograma.
- si los efectos de sonido tienen que coincidir con algo de tu animación, usa los momentos que pone `trailer.py` (al empezar cada escena, cada frase del problema, cada captura y el cierre).

lo que trae cada escena: `tipo`, `inicio`, `dur`, `frases` y `capturas`. cada frase trae `id`, `texto`, `palabras` (cada una con sus trozos y si van en el color de acento), `inicio`, `dur`, `promesa` y `tam` (un tamaño de letra que cabe). cada captura trae `archivo`, `w`, `h`, `inicio`, `dur`, `marco`, `foco`, `desplazar` y su `frase`. además están `TRAILER.app`, `TRAILER.colores`, `TRAILER.formato`, `TRAILER.W`, `TRAILER.H` y `TRAILER.total`. para ver uno entero: `python3 plantilla/trailer.py montar plantilla` y abre `plantilla/.trailer/index.html`.

## antes de abrir el pull request

1. `python3 plantilla/trailer.py render tu-carpeta` tiene que acabar sin errores, y sin avisos que no sepas explicar.
2. publica el tráiler donde quieras (x, youtube…) y pon el enlace en tu `LEEME.md`.
3. en la descripción del pull request, pega dos o tres fotogramas (`python3 plantilla/trailer.py fotos tu-carpeta`).

## lo que no entra en el repositorio

- vídeos (mp4, mov, webm): se enlaza el publicado.
- música, efectos o clips de terceros que no se puedan redistribuir, como los de Mixkit.
- tu voz y tus tomas (`voz/`): cada uno graba la suya.
- nada que pese más de 5 MB. las capturas, mejor por debajo de 1 MB cada una.
- datos de otras personas sin su permiso, ni cifras o resultados que no sean ciertos.

con tu pull request aceptas que lo que mandas va con la misma licencia que el kit (MIT), salvo las fuentes o recursos que traigan la suya, que se dicen en el `LEEME.md`.
