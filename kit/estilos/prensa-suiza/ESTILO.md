# Estilo `neon` — Prensa Suiza Cinética

Receta completa y agnóstica de herramienta para recrear el estilo `neon` en HyperFrames, Remotion, Motion Canvas, After Effects o cualquier editor.

---

## 1. Concepto visual

Un tráiler de lanzamiento que se siente como un **objeto impreso suizo puesto en movimiento**, no como una presentación SaaS ni como una plantilla «cinemática» de IA.

- **Sin brillos neón difuminados, sin degradados oscuros genéricos, sin ventanas falsas de Safari con semáforos grises, sin clips de banco.**
- Todo vive dentro de una **retícula arquitectónica constante** de líneas de `1 px` con cruces de registro (`+`) en las esquinas.
- La tensión visual sale de la **inversión limpia de polaridad** (tinta obsidiana ↔ papel museo ↔ golpe de color acento) y de la **jerarquía tipográfica extrema** combinada con **capturas reales de la app**.

---

## 2. Paleta y sistema de superficies

Todos los colores se configuran desde `trailer.json` (`colores`), pero la lógica siempre respeta **tres superficies puras**:

| Rol | Token | Valor base (muestra Quilla) | Uso |
| --- | --- | --- | --- |
| Obsidiana | `--fondo` | `#0b0b0d` | Gancho (mitad superior), problema y cierre. Negro editorial, nunca gris lavado. |
| Papel museo | `--claro` | `#f4f1ea` | Gancho (hoja inferior de promesa) y galería de producto. Calidez táctil de papel pesado; hace que cualquier captura (clara u oscura) luzca como una lámina expuesta. |
| Tinta sobre papel | `--tinta` | `#0b0b0d` | Texto y bordes de `1.5 px` sobre `--claro`. |
| Papel sobre obsidiana | `--texto` | `#f4f1ea` | Texto principal sobre `--fondo`. |
| Acento principal | `--acento` | `#1456f5` | Cobalto eléctrico (o el color de firma de tu app). Destaca la promesa, inunda el giro, traza la retícula de foco en producto y pinta el botón final. |
| Tinta sobre acento | `--sobre_acento` | `#f8f9fc` | Texto blanco limpio sobre `--acento`. |
| Alerta (opcional) | `--alerta` | `#e5341d` | Bermellón de corrector. Solo para la palabra `*marcada*` de la primera frase del gancho (tensión/problema). Si no se define, hereda `--acento`. |

Sobre toda la composición se superpone un **grano fotográfico determinista** (SVG `feTurbulence` estático en mosaico al `2.8 %` de opacidad) para quitar la frialdad vectorial sin meter ruido aleatorio entre fotogramas.

---

## 3. Retícula y marco editorial persistente

Una capa fija recorre los 100 % del vídeo en 1920×1080 (y 1080×1920 en vertical):

- **Márgenes**: `56 px` a izquierda y derecha (`44 px` en vertical), barra superior de `64 px` (`72 px` en vertical), barra inferior de `52 px` (`60 px` en vertical).
- **Líneas estructurales**: 4 filetes de `1 px` + **4 cruces de registro (`+`, `13×13 px`)** en sus intersecciones interiores.
- **Barra superior**:
  - Izquierda: cuadrado sólido `10×10 px` (`■`) + nombre de la app en mayúsculas + `/` + subtítulo corto (`app.subtitulo`, oculto en el fotograma 0 si ya aparece en el antetítulo central para no duplicar texto).
  - Derecha: contador de capítulo (`01 / 04`, `02 / 04`…) y autor (`@usuario`).
- **Barra inferior**:
  - Izquierda: pista de progreso fina (`2 px` de alto) que crece linealmente de `0 %` a `100 %` a lo ancho hasta el enlace.
  - Derecha: enlace principal de la app.
- **Cambio de polaridad sin saltos**: el marco tiene 4 estados deterministas (`oscuro`, `partido`, `claro`, `acento`). En el gancho partido, la barra superior queda clara sobre obsidiana y la inferior pasa a tinta oscura sobre papel museo.

---

## 4. Tipografía y marcas de registro

Solo **dos familias** (incluidas en el kit con licencia SIL OFL 1.1, cero llamadas a CDN de fuentes):

- **Titulares y cuerpo**: `Geist` (variable `100–900`).
  - Titular gancho: `136–156 px` en 1080p (`88–126 px` en vertical), peso `700`, tracking `-0.05em`, interlineado `0.96`.
  - Titular promesa: `96–112 px` (`76–96 px` en vertical), peso `700`.
  - Nombre monumental (giro y cierre): `180–248 px`, peso `800`, tracking `-0.06em`, rematado por un **punto cuadrado arquitectónico (`■`)** de `0.15em` pegado a la derecha (`gap: 0.06em`), en blanco sobre el giro y en `--acento` sobre el cierre.
  - Números de capítulo en producto (`01`, `02`, `03`): `Geist` peso `300` (ligero), `96 px`, en `--acento`.
- **Metadatos, índices, barras y URLs**: `Geist Mono` (`14–22 px`, `tabular-nums`, mayúsculas con tracking `0.10–0.18em`).
- **Firma tipográfica en palabras `*acento*`**: cualquier palabra marcada con asteriscos se envuelve en una **caja de registro editorial** (fondo sólido `--acento` o `--alerta`, radio `2 px`, texto invertido y **4 cuadrados de registro de `7×7 px`** en las 4 esquinas exteriores).

**Regla de lectura obligatoria**: cada frase permanece visible al menos `max(1.5 s, 1.0 s + 0.3 s × palabras)`.

---

## 5. Qué se ve escena por escena

### 1) `gancho` — Póster de doble polaridad + anticipo real
- **Fotograma 0 (miniatura terminada)**: nunca empieza en negro ni a medio montar. A `t = 0.00 s`, la frase 1 y su antetítulo (`app.subtitulo`) ya están al `100 %` de opacidad en obsidiana, con la palabra clave destacada en `--alerta`. Solo hace un micro-asentamiento de escala (`1.028 → 1.0`, `0.30 s`, `expo.out`).
- **Entrada de la promesa (`promesa: true`, antes del segundo 4 y sin hueco tras la frase 1)**:
  - La mitad superior obsidiana se repliega al `43 %` de altura y la frase 1 baja a `scale 0.64`, `opacity 0.52` (sigue legible arriba como contexto).
  - Desde abajo sube una **hoja de papel museo (`57 %` de altura)** con borde superior de `2 px` en tinta.
  - A la izquierda sube el titular de la promesa desde una máscara limpia (`yPercent: 108 → 0`, `0.38 s`, `expo.out`), con su palabra clave en caja cobalto (`--acento`).
  - **Visor anticipo de la app real**: si el guion incluye capturas en `producto`, a mitad de la promesa (antes del segundo 3) se abre a la derecha un visor enmarcado con la primera captura real y un suave empuje óptico hacia el foco (hasta `1.08×`, solo si ni el plano de llegada ni el camino hasta él cortan un texto; si no, el visor se queda quieto en un encuadre limpio). Así, con el sonido quitado a los 3 s ya se sabe qué hace la app y se ve real.

### 2) `problema` (opcional, para tráilers largos de 20–60 s)
- Sin tarjetas flotantes ni rotaciones torcidas.
- Lista editorial sobre obsidiana con **filas separadas por filetes de `1 px`**, barra lateral de `4 px` en `--acento` y número monoespaciado (`01`, `02`, `03`).
- Cada fila entra desde `-34 px` en horizontal (`0.36 s`, `expo.out`) y las anteriores bajan a `opacity 0.30`.

### 3) `giro` — Golpe de color acento
- Fondo íntegro en `--acento` con retícula sutil translúcida (`13 %`).
- Sobre el nombre: frase del guion (si hay) o `app.subtitulo` flanqueado por dos filetes horizontales simétricos (`─── subtítulo ───`).
- El nombre monumental sale de una ranura invisible (`yPercent: 112 → 0`, `scale: 0.95 → 1`, `0.38 s`, `expo.out`). En muestras de 10–15 s basta con `0.94 s` (2 pulsos musicales) justo sobre el drop.

### 4) `producto` — Galería en papel museo + visor óptico (cero barra de Safari)
- Fondo `--claro` dividido por un filete vertical (`528 px` a la izquierda en horizontal).
- **Columna izquierda**: índice ligero enorme (`01 / 03`), divisor de `1 px`, titular corto (`4 palabras` máx. en muestras rápidas) con palabra destacada en caja de registro, y **barras de segmento** donde el segmento activo se llena linealmente durante la captura.
- **Columna derecha (`1212×874 px`)**: la captura real dentro de un **visor arquitectónico** con borde de `1.5 px` en tinta, sombra de contacto de galería, **4 corchetes exteriores (`┌ ┐ └ ┘`)** a `8 px` de las esquinas y una micro-barra negra superior de `32 px` (`■ APP · 01/03` + URL). Nada de semáforos ni chrome de navegador.
- **Cámara + retícula óptica de foco (`foco: [x, y, w, h]`)**:
  1. `0.00–0.34 s`: se ve la pantalla completa para dar contexto inmediato (si la captura es más alta que el visor, cortada arriba y abajo por franjas sin texto).
  2. `0.34–1.22 s`: la cámara acerca con suavidad (`power3.inOut`), como mucho `1.26×` en bandas anchas, `1.32×` en 1x y `1.42×` en 2x, para nunca pixelar.
  3. **Encuadre limpio (regla dura)**: el plano final contiene el foco entero con aire y sus 4 bordes caen en franjas de la captura sin texto, con al menos un `2 %` del ancho del visor de aire en pantalla entre un borde lateral y cualquier letra (`0.8 %` arriba y abajo). Nunca queda una palabra ni un título a medias en el borde: si un borde solo puede cortar un trozo de interfaz sin texto (un panel, un campo), corta eso. Si para cortar limpio hay que acercar menos, se acerca menos; si no hay ningún acercamiento limpio, la captura no se mueve y la retícula marca el dato. Se calcula leyendo los píxeles de la captura (dónde hay trazos de letra) antes del primer fotograma.
  4. Simultáneamente, una **retícula de foco en `--acento`** (`3 px` + 4 esquinas cuadradas + tinte al `8 %`) se fija al píxel exacto sobre las coordenadas normalizadas de `foco` dentro del mismo contenedor transformado.
  5. Tras encuadrar, una micro-deriva (`+2.2 %`) mantiene el plano vivo sin marear, fija en el foco o en un borde del plano; solo se hace si sus bordes siguen en franjas sin texto y el foco sigue dentro.
- **Cambio entre capturas**: la saliente sube `-24 px` y desaparece en `0.24 s`; la entrante se descubre con cortinilla vertical (`clip-path: inset(100% 0 0 0) → inset(0)`) sobre la caja interior, manteniendo visibles los 4 corchetes exteriores.

### 5) `cierre` — Firma sobre obsidiana y clic mecánico
- Fondo obsidiana con retícula.
- Nombre monumental con **punto cuadrado en `--acento`**, regla horizontal centrada (`scaleX: 0 → 1`), frase final breve y **módulo CTA recto** (`border-radius: 4 px`) en `--acento` dividido en URL monoespaciada + compartimento de flecha (`↗`).
- El CTA entra por barrido horizontal a `+0.88 s` (sincronizado con el efecto `aparece`).
- A `+2.60 s` (si el cierre dura `≥ 3.05 s`), un cursor vectorial preciso llega desde abajo-derecha sobre el bloque de la flecha, pulsa (`scale 0.955`) y dispara un contorno expansivo cuadrado en `--acento` (sincronizado con `clic`).

---

## 6. Ritmo, transiciones y sonido

- **Música**: una sola canción instrumental real con pulso constante (nunca generada por IA). En la muestra se usa la pista a **128 BPM** (`1 pulso = 0.46875 s`, `1 compás = 1.875 s`) entrando en `musica_desde: 26.25`:
  - `0.00–1.875 s`: pulso contenido bajo filtro paso-bajo (`700 Hz`).
  - `1.875–3.750 s`: **respiro natural de 1 compás** donde cae el bombo de la canción justo antes del momento clave.
  - `3.750 s`: **drop real de la pista** + apertura del filtro paso-bajo + impacto (`golpe`).
  - `3.75–15.00 s`: groove constante hasta el fade final (`1.2 s`).
- **Transiciones entre escenas**: una cortina arquitectónica ultrarrápida (`0.09 s` entra, `0.13 s` sale) tapa el corte exacto en `e.inicio` para que nunca haya saltos de fondo; al entrar en `giro`, la cortina cobalto desaparece en el mismo fotograma `e.inicio` para que el nombre aparezca sin un solo fotograma vacío.
- **Golpe de cámara con la música**: solo al empezar cada escena (`scale 1.038 → 1.0` en `giro`, `1.018 → 1.0` en el resto, `expo.out`). Nunca durante el cuerpo de la escena.
- **Efectos de sonido (mezclados a `-14 LUFS`, techo `-1 dB`)**. Ningún efecto al cambiar de escena ni de captura. Los cortes de escena suenan solo con la música y, donde toca, el golpe:
  - `golpe` (impact grave, pico en `0.58 s`, volumen `0.92`): en `giro` (pico de volumen del vídeo) y en `cierre`.
  - `aparece` (pop): en cada fila de `problema` y en la aparición del CTA de `cierre`.
  - `clic` (pop click): en la pulsación final del cursor.

---

## 7. Cómo usarlo en el kit

En cualquier `trailer.json`, añade `"estilo": "prensa-suiza"`. Funciona con todos los campos estándar del kit y admite dos extras opcionales:

```json
{
  "estilo": "prensa-suiza",
  "app": {
    "nombre": "TuApp",
    "subtitulo": "Qué es en 3-5 palabras",
    "enlace": "tuapp.com",
    "autor": "@tu_usuario"
  },
  "colores": {
    "fondo": "#0b0b0d",
    "texto": "#f4f1ea",
    "acento": "#1456f5",
    "sobre_acento": "#f8f9fc",
    "claro": "#f4f1ea",
    "tinta": "#0b0b0d",
    "alerta": "#e5341d"
  }
}
```
