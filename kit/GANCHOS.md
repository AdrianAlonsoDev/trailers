# trucos para que tu tráiler enganche

lo que aprendí haciendo el [tráiler de quilla](https://x.com/adrian_dev/status/2126994600220839968) (16 versiones en una noche, más de 120.000 visitas) y lo que hacen los vídeos de lanzamiento que más se han visto en x estos meses. cada truco dice de dónde sale. valen para esta plantilla y para cualquier otra cosa: remotion, un prompt a fable o un editor.

## antes de abrir nada

1. **escribe el guion por escenas, cada una con sus segundos, antes de animar nada.** gancho, problema, giro, producto y cierre. en quilla fueron 53 s en cinco partes. animar sin guion es corregir a ciegas.
2. **dile a la ia qué tipo de pieza es.** "esto es un vídeo de lanzamiento, no un tweet" arregló el tono mejor que corregir frase a frase. un guion escrito como un tweet suena peor en voz alta.
3. **describe lo que se ve, no el efecto.** "los primeros segundos a oscuras, con el icono en el centro. luego una mano tapa la cámara y, al quitarla, hay luz" funciona. "hazlo épico" no.
4. **prueba dos herramientas con el mismo guion y quédate con la mejor.** en quilla se hizo la misma versión con hyperframes y con remotion, y ganó hyperframes.

## los 3 primeros segundos

5. **la promesa, antes del segundo 4.** en quilla, "y hoy os lo regalo entero" suena antes del segundo 4. la plantilla no te deja pasarte si marcas la frase como `"promesa": true`.
6. **ningún hueco después de la primera frase.** ahí es donde se va la gente. en quilla bastó con adelantar todo lo de después 1,6 segundos.
7. **abre con una sola frase grande:** lo que duele o lo que das. dos de los vídeos de lanzamiento hechos con ia más vistos en español este otoño empezaban así: [@gonahmias](https://x.com/gonahmias/status/2102893439159251247) con "SABÉS CUÁNTO GASTASTE." y [@borjaperfra](https://x.com/borjaperfra/status/2103945799461666922) con "Looking for a job has become a job."
8. **el primer fotograma ya tiene que decir algo.** x lo usa como miniatura. si sale en blanco o en negro, en el timeline se ve un cuadro vacío y nadie le da al play.
9. **si empiezas por lo malo, no lo alargues.** en quilla la parte oscura duraba 22 segundos y el giro tardaba en llegar. se quedó en 16 y la promesa se adelantó al principio.

## el ritmo

10. **una sola canción real, con ritmo constante, de principio a fin.** no la generes con ia. cuando en quilla se cambió a una música más misteriosa para la parte oscura, se perdió el ritmo que enganchaba. se arregló con la misma canción todo el vídeo: apagada en lo oscuro y abierta cuando llega la luz.
11. **el golpe de imagen con la música, solo al empezar cada escena.** los primeros segundos de cada escena, sí. si dura todo el vídeo, distrae.
12. **ni muy rápido ni muy lento.** si los planos pasan muy rápido no se entiende nada, y si se alargan la gente se va. el texto entra con el plano que le toca, no después de dos planos de relleno.
13. **pocos clips y con intención.** los vídeos de banco genéricos (un coche, alguien tecleando) restan. mejor tu app o nada.
14. **sin saltos entre escenas.** si dos escenas comparten fondo y este se mueve un poco al cambiar, parece un error. o cambias el fondo del todo o haces una transición continua, como un zoom.

## enseñar la app

15. **que se vea la app de verdad:** la web en un navegador, la app en el móvil y, si es open source, la terminal instalándola. pero con el estilo de tu vídeo: una captura que rompe la estética se nota.
16. **el cierre dice qué hacer ahora y dónde:** el enlace, el comando o la respuesta que esperas.

## la voz y el sonido

17. **tu voz, no una sintética.** en quilla la voz fue sintética hasta la versión 14, y después se cambió por la mía. para que cuadre con el vídeo, el autoprompter (`grabar-voz/`) te enseña cada frase con el tiempo que le cabe.
18. **la música baja cuando hablas.** si compiten, no se entiende ninguna de las dos.

## al terminar

19. **míralo en el móvil antes de publicarlo.** en quilla la copia del móvil no se veía en alta definición: se renderizó a 4k y a x se subió una copia a 1080p.
20. **míralo como alguien que no conoce tu app.** ¿en 3 segundos sé qué es y por qué me importa? ¿hay algún momento en el que me iría? ¿sé qué hacer al final? ¿se entiende con el sonido quitado?

## lo que aprendí con los tráilers de los premios (5 de diciembre)

ese día hice dos tráilers para anunciar los premios nuevos de esta competición, y entre los dos fueron 15 versiones. uno corto, a golpe de música, con los componentes gratis de [snapcn](https://snapcn.dev): es el estilo `snap` de este kit. otro más largo, que cuenta una historia con texto, un vídeo mío y una canción. lo de abajo son las correcciones que fui haciendo versión a versión. valen sobre todo para un tráiler que cuenta algo con texto y sin voz.

### el texto en pantalla

21. **que dé tiempo a leer cada frase entera.** fue la corrección que más repetí. cuenta lo que tardas tú en leerla dos veces y no la quites antes. si no cabe en la canción, empieza la canción antes; no recortes el texto.
22. **una frase cada vez.** nunca dos frases a la vez, ni una frase larga entera de golpe. pártela en trozos que van entrando uno detrás de otro y se quedan en pantalla: "en esta mesa", después lo siguiente... cada trozo sube la expectación.
23. **la letra, más pequeña y en el centro.** si el texto ocupa toda la pantalla, cuesta leerlo.
24. **el gancho, escrito sobre negro y con tiempo.** "ya no voy a regalar un portátil..." se escribe letra a letra, los puntos suspensivos parpadean y se queda un rato antes de cambiar.
25. **cada frase, algo que pasó de verdad, y todas juntas, una historia.** léelas en voz alta de seguido, del gancho al final. si una frase no lleva a la siguiente o no la dirías tú, fuera. nada de frases de anuncio.

### la imagen

26. **mejor una foto quieta con un zoom lento que un vídeo en bucle.** un vídeo corto que se repite da un salto en cada vuelta. usa la foto original (se ve con más calidad que un fotograma del vídeo) y acércate despacio hacia el centro, para que no parezca una foto estática.
27. **el vídeo vertical, con su encuadre.** si lo metes en horizontal con los lados borrosos, queda fatal, y si lo recortas a cuadrado, se corta lo que importa. para que dure más, ralentízalo un 10 %; con ffmpeg, `minterpolate` hace la cámara lenta suave.
28. **un clip que se acaba, fúndelo a negro.** si se queda congelado, parece un error.
29. **que la imagen entre poco a poco.** primero negro, después la foto va cogiendo color y, cuando ya se ve entera, se oscurece y entra el texto. si oscureces en cuanto aparece, no da tiempo a verla.
30. **lo importante, en el centro.** aunque tape algo de la foto.
31. **si sales tú, al final y sin prisa.** primero negro, después la frase y, poco a poco, tu foto. si sale lo primero, parece que quieres todo el protagonismo.

### las transiciones

32. **fundido a negro.** una viñeta que se cierra desde las esquinas y se apaga. ni desenfocar ni girar la imagen, ni círculos que se comen la pantalla.

### la música

33. **épica, pero sentimental, si cuentas algo tuyo.** las canciones de tráiler de película se quedaron grandes. en el de la historia fue "Outro", de M83.
34. **elige el trozo de la canción, no solo la canción.** córtala para que la subida caiga justo en la frase clave. en el de la historia cae en "así que voy a regalar mi portátil y mi samsung fold". para encontrarla, saca la curva de volumen de la canción (con ffmpeg, el filtro `ebur128`) y busca el salto.

### cómo trabajarlo

35. **no te cases con el primer guion ni con la primera canción.** las primeras versiones salieron mal porque todo se ajustaba a un texto y a una música que ya no servían. cuando algo no funciona, tira el texto y la música y empieza de cero.
36. **los componentes hechos, más lo que hagas tú a mano.** si un componente no hace justo lo que quieres, hazlo a mano. lo bueno sale de mezclar las dos cosas.
37. **cada cosa en su sitio, sin repetir planos.** ocho cortes seguidos de capturas casi iguales cansan. es mejor una tarjeta por tráiler, que van llenando huecos cada vez más rápido.

## de dónde sale todo esto

- el paso a paso del tráiler de quilla y los prompts que funcionaron: https://adrianalonsodev.github.io/quilla/#trailer
- el código de ese tráiler: https://github.com/AdrianAlonsoDev/quilla/tree/main/trailer
- el tweet de cómo lo hice: https://x.com/adrian_dev/status/2127428569802371189

¿tienes un truco que te haya funcionado? mándalo por pr, con un enlace al vídeo donde se vea (mira [CONTRIBUTING.md](CONTRIBUTING.md)).
