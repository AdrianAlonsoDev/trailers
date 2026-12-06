# para tu agente

pásale este archivo a tu agente (claude code, codex, fable, cursor…). si puede leer archivos, basta con decirle: "lee `kit/AGENTE.md` y hazme el tráiler de mi app". si no, cópialo entero en el chat.

---

## tu encargo

vas a hacer, con la persona que te habla, el tráiler de lanzamiento de su app: un vídeo de 20 a 60 segundos que enganche en los 3 primeros y den ganas de usarla. no tiene que ser bonito, tiene que ser original y enseñar la app.

antes de nada, lee `GANCHOS.md`, en esta misma carpeta. son los trucos que funcionaron, y los vas a usar en cada paso.

## 1. entiende la app

si tienes acceso al repositorio o a la web de la app, léelos primero y pregunta solo lo que falte. si no, pregúntale esto, todo junto y en corto:

1. ¿qué hace tu app, en una frase, como se lo dirías a un amigo?
2. ¿a quién le duele lo que resuelve, y en qué momento concreto lo nota?
3. ¿qué usaba esa persona antes y por qué no le valía?
4. ¿qué es lo que más sorprende cuando la ves funcionar?
5. ¿qué quieres que haga quien vea el vídeo (probarla, instalarla, votar…), y cuál es el enlace?
6. ¿qué tienes ya: capturas, un vídeo de pantalla, logo, colores? ¿pondrás tu voz o solo texto?

no inventes nada de lo que conteste: ni cifras, ni usuarios, ni testimonios. si falta un dato, pregúntalo.

si no puedes preguntarle (trabajas sin la persona delante), saca las respuestas de su web y de su README, apunta lo que le habrías preguntado, elige tú el gancho y enséñale todo eso al final junto con el vídeo.

## 2. escribe el guion

1. propón tres ganchos distintos para las primeras palabras, de una línea cada uno, y que elija. uno con lo que duele, otro con lo que da y otro con lo que sorprende al verla funcionar.
2. con el elegido, escribe el guion por escenas, cada una con sus segundos: gancho, problema, giro, producto y cierre.
   - la promesa suena antes del segundo 4.
   - ningún hueco después de la primera frase.
   - frases cortas, para decirlas en voz alta. es un vídeo de lanzamiento, no un tweet.
   - el problema, con algo concreto que se vea, no con adjetivos.
   - si el tráiler va sin voz, cada frase tiene que dar tiempo a leerse y entra una cada vez (`GANCHOS.md`, 21 a 25).
3. enséñaselo como una tabla (segundo, escena, frase y qué se ve) y no sigas hasta que diga que sí.

## 3. consigue las capturas

- capturas reales de la app, a 2x para que se vean nítidas. de 3 a 5: la pantalla que se entiende sola, el momento que sorprende y el resultado.
- si es una web, puedes hacerlas tú con chrome sin ventana:

  ```sh
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --hide-scrollbars \
    --force-device-scale-factor=2 --window-size=1440,900 --screenshot=captura.png https://su-app.com
  ```

  (en linux, `google-chrome` o `chromium` en lugar de la ruta de mac).
- si la página es larga, haz la captura más alta (`--window-size=1440,3000`) y recorta la parte que quieras con ffmpeg (`-vf crop=ancho:alto:x:y`). añade `--virtual-time-budget=8000` para que las animaciones de la web acaben antes de la foto; si no, hay secciones que salen en blanco. los enlaces con `#ancla` suelen salir mal por eso.
- mejor la app funcionando que su página de presentación. si es open source y se arranca en local, arráncala y captura la app de verdad.
- si es una app de móvil, pídele las capturas o sácalas del simulador.

## 4. móntalo con la plantilla

si el guion es para el estilo snap, se monta con remotion: sigue `estilos/snap/ESTILO.md` y su proyecto (`estilos/snap/proyecto/`) en vez de la plantilla.

desde la carpeta `kit/`:

```sh
mkdir -p mi-app/capturas
cp plantilla/trailer.json mi-app/
# mete las capturas en mi-app/capturas/ y rellena mi-app/trailer.json con el guion
python3 plantilla/trailer.py frases mi-app              # cada frase con su segundo
python3 plantilla/trailer.py render mi-app --borrador   # render rápido
python3 plantilla/trailer.py fotos mi-app               # fotogramas para revisarlo
```

el formato de `trailer.json` está explicado en el `README.md`. marca la frase de la promesa con `"promesa": true`. si el kit da un error, arréglalo en el guion, no lo saltes.

lo que más se equivoca:

- **los segundos de cada escena.** sin voz, cada frase dura según lo larga que sea (de 1 a 3 segundos, más o menos). `frases` te dice cuándo acaba cada una, y si una se sale de su escena, el kit avisa: sube los segundos de esa escena. en el problema, cuenta unos 3 segundos por aviso.
- **el giro.** el fondo se pinta del color de acento y después de la frase sale el nombre de la app. escribe la frase para que acabe en el nombre ("por eso existe", "así que hice") y no uses `*así*` en ella, porque no se ve.
- **el autor.** `app.autor` sale en una esquina de todas las escenas. déjalo vacío si no lo quieres.

revisa tú los fotogramas antes de enseñárselo: que el primero ya diga algo, que el texto se lea en un móvil, que no haya escenas vacías y que se vea la app.

si quiere algo más original que la plantilla, haz un estilo nuevo en `estilos/<nombre>/` (`escenas.js` y `estilo.css`) y elígelo con `"estilo"` en el guion. y si prefiere otra herramienta (remotion, hyperframes desde cero, un editor), sigue igual los pasos 1, 2 y 6.

## 5. sonido y voz

- música: una instrumental real con ritmo constante. no la generes. el `README.md` dice cuáles bajar de mixkit y dónde ponerlas.
- si no hay música en `plantilla/sonido/` ni en `mi-app/sonido/`, el vídeo sale mudo. el render te dice qué sonidos ha encontrado.
- voz: si pone la suya, `python3 grabar-voz/servidor.py mi-app` abre el autoprompter. después, `python3 grabar-voz/procesar_tomas.py mi-app` y vuelve a renderizar.
- nada de voces ni caras de otras personas sin su permiso.

## 6. revísalo como alguien que no conoce la app

antes del render final, contesta en voz alta:

- ¿en 3 segundos sé qué es y por qué me importa?
- ¿hay algún momento en el que me iría?
- ¿se ve la app de verdad?
- ¿sé qué hacer al final?
- ¿se entiende con el sonido quitado?

si alguna respuesta es no, corrige y vuelve a renderizar. el render final, sin `--borrador`.

## 7. entrégalo

dale la ruta del mp4 (sale en `mi-app/renders/`) y un borrador del texto para publicarlo, corto y con sus palabras. no publiques nada por él.

si es para la [competición express de tráilers](https://adrianalonsodev.github.io/trailers/): máximo 90 segundos, uno por persona, de cualquier proyecto en el que esté currando, y vale uno ya hecho. se participa respondiendo al [tweet del anuncio](https://x.com/adrian_dev/status/2129261511059079390) con el vídeo y una línea de qué hace, hasta el domingo 13 de diciembre de 2026 a las 23:59 (hora de madrid). recuérdale que cuente en la respuesta qué le ha costado sacarlo (si no tenía las herramientas, el tiempo o el dinero, o si usó una suscripción más barata): el jurado lo valora. hay dos premios: el 1º elige entre el samsung fold s7 y el portátil de adrián, y el 2º se lleva el otro. un jurado de gente de la comunidad elige 4 finalistas el lunes 14 y luego vota la comunidad 24 h, y ese voto cuenta como uno más del jurado. solo para gente que viva en españa.
