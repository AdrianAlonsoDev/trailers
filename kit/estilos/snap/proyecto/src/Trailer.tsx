// El tráiler del estilo snap: 14 planos que cortan a golpe de música, sin voz. 13 son componentes gratis de snapcn
// (11 distintos: drop-line y spec-sweep salen dos veces) y uno está hecho a mano (el muro de tarjetas).
// Es el montaje del tráiler de la competición de tráilers de @adrian_dev (la muestra del estilo), con textos de
// ejemplo para una app cualquiera. La receta entera, plano a plano, está en ESTILO.md (en el kit: estilos/snap/ESTILO.md).
import type { ReactNode } from "react";
import { AbsoluteFill, Audio, Easing, Freeze, Img, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { SnapCnUIProvider } from "@/lib/snap-cn-ui";
import { DropLine, timeline } from "@/components/snap-cn/drop-line";
import { SpecSweep } from "@/components/snap-cn/spec-sweep";
import { WordGather } from "@/components/snap-cn/word-gather";
import { TextSwap } from "@/components/snap-cn/text-swap";
import { CaptureReveal } from "@/components/snap-cn/capture-reveal";
import { LaptopFrame } from "@/components/snap-cn/laptop-frame";
import { TypeMorph } from "@/components/snap-cn/type-morph";
import { TextReveal } from "@/components/snap-cn/text-reveal";
import { TextBuild } from "@/components/snap-cn/text-build";
import { TextSelect } from "@/components/snap-cn/text-select";
import { BloomLockup } from "@/components/snap-cn/bloom-lockup";
import { C, MONO, SANS, SERIF, TEMA_CLARO } from "./tema";

// ---------------------------------------------------------------------------
// LO QUE SE CAMBIA: la canción, todos los textos y todas las imágenes. Aquí y solo aquí.
// (Los colores y las fuentes están en tema.ts.)

/** Los pulsos por minuto de tu canción. Todos los cortes salen de este número. La de la muestra va a 124. */
const BPM = 124;

/**
 * Para oír la canción en el studio mientras cuadras los cortes: guárdala en public/ (por ejemplo public/musica.mp3)
 * y pon aquí su nombre. `null` = sin sonido. El vídeo final no usa esto: el sonido lo pone herramientas/sonido.sh.
 */
const MUSICA: string | null = null;
/** El segundo de la canción que cae en el primer fotograma: su primer bombo, o el bombo desde el que la cortas. */
const MUSICA_DESDE = 0.045;

/** Las imágenes están en public/ejemplo/. Son marcadores: cámbialos por capturas de tu app. */
const ej = (f: string) => staticFile(`ejemplo/${f}`);

/**
 * Los textos, uno por plano. Los de ejemplo dicen qué va en cada sitio. Si pones uno mucho más largo, míralo en el
 * studio: drop-line y spec-sweep encogen la letra para que quepa; text-swap, text-reveal y text-build no (bájales
 * `fontSize` más abajo). Y una frase larga, aunque quepa, no da tiempo a leerla.
 */
export const TEXTOS = {
  /** Plano 1: dos golpes (drop-line). El primero cae en el primer bombo y el segundo, dos pulsos después. */
  golpes: ["tu app", "en dos golpes"],
  /** Plano 2: spec-sweep, enorme. Se pinta "lo que · promete" y un brillo lo recorre. */
  puesto: ["lo que", "promete"],
  /** Plano 3: spec-sweep más pequeño, cuatro pulsos. */
  segundo: "y lo que gana quien la usa",
  /** Plano 4: word-gather. La primera palabra sale sola y las demás llegan volando, en el color de acento. */
  quien: "para quién es y qué le resuelve, en una sola frase",
  /** Plano 5: el muro hecho a mano. El título de arriba y lo que pone en el hueco que queda libre. */
  muroTitulo: "lo que ya hace",
  muroHueco: "¿lo siguiente?",
  /** Plano 6: text-swap. La primera frase se va y entra la segunda. */
  kitAntes: "lo de antes",
  kitDespues: "lo de ahora",
  /** Plano 7: capture-reveal sobre una captura real de tu app o de tu web. `|` parte el titular en dos líneas. */
  kitCopiando: "el botón que importa",
  kitCopiado: "lo que pasa al pulsarlo",
  kitTitular: "lo que te ahorras →|en una frase",
  kitWeb: "tuapp.com",
  /** Plano 8: drop-line, un solo golpe. */
  presentados: "ya la usa gente",
  /** Plano 9: tu app dentro del portátil. Esto es lo que pone en la píldora de arriba. */
  portatilNotch: "tu app · en marcha",
  /** Plano 10: type-morph. Se escribe A + B, se queda B y se convierte en C. */
  respondeA: "pruébala ",
  respondeB: "hoy",
  respondeC: "es gratis",
  /**
   * Plano 11: text-reveal, en el color de acento. La primera palabra entra sola, 2,3 veces más grande, y las demás
   * llegan después: que la primera sea corta (una dirección entera como primera palabra se sale del cuadro).
   */
  plazo: "entra en tuapp.com",
  /** Plano 12: text-build. Las palabras entran de una en una. */
  jurado: "abre → elige → listo",
  /** Plano 13: text-select. Se escribe pequeña, crece y se subraya como texto seleccionado. */
  quienPuede: "para quién · cuánto cuesta",
  /** Plano 14: bloom-lockup. El nombre, la dirección debajo y una línea pequeña al pie. */
  marca: "tu app",
  web: "tuapp.com",
  kitPie: "tu @ · tu enlace",
};

/**
 * Las tarjetas del muro (plano 5): cinco, cada una con su imagen 16:9, su nombre y una línea.
 * La primera entra sola y grande y después se va a su hueco. `etiqueta` es la pastilla de color (opcional).
 */
export const MURO_TARJETAS: Tarjeta[] = [
  { img: ej("captura-1.png"), nombre: "lo primero que hace", linea: "una línea que lo explica", etiqueta: "nuevo" },
  { img: ej("captura-2.png"), nombre: "lo segundo", linea: "una línea que lo explica" },
  { img: ej("captura-3.png"), nombre: "lo tercero", linea: "una línea que lo explica" },
  { img: ej("captura-4.png"), nombre: "lo cuarto", linea: "una línea que lo explica" },
  { img: ej("captura-5.png"), nombre: "lo quinto", linea: "una línea que lo explica" },
];

/** En qué pulso del plano llega cada tarjeta (la primera ya está) y en cuál se va la primera a su hueco. */
const MURO_LLEGADAS = [0, 6, 8, 9, 10];
const MURO_ASIENTA = 4;
const MURO_HUECO = 11;

/** Plano 7: la captura que se "copia". Ancha, de 1440 × 900 o parecida: se coloca a lo ancho, empezando por arriba. */
const CAPTURA = ej("captura-web.png");

/**
 * Plano 9: lo que se ve en la pantalla del portátil. Vale una imagen o un vídeo de public/:
 * si el nombre acaba en .mp4, .webm, .mov o .m4v se reproduce como vídeo (sin sonido); si no, se pone como imagen.
 */
const PORTATIL = ej("pantalla.png");
/** Si es un vídeo, el segundo del vídeo desde el que empieza. */
const PORTATIL_DESDE = 0;

/** Plano 14: las imágenes que florecen alrededor del icono. Si hay menos que huecos, se repiten. */
const CIERRE_FOTOS = [
  ej("captura-1.png"),
  ej("captura-2.png"),
  ej("captura-3.png"),
  ej("captura-4.png"),
  ej("captura-5.png"),
  ej("captura-6.png"),
];

/** Plano 14: tu icono, como trazos SVG dentro de una caja de `width` × `height`. Aquí, un punto. `fill` es cuánto ocupa. */
const ICONO = { width: 100, height: 100, shapes: ["M50 22a28 28 0 1 0 0.001 0z"], fill: 0.5 } as const;

// ---------------------------------------------------------------------------
// Tiempo: todo va por pulsos de la canción. A 124 bpm un pulso dura 14,516 fotogramas (0,484 s).
// El fotograma 0 del vídeo es el primer bombo: la canción se corta desde ahí (MUSICA_DESDE, o el segundo que le
// pases a herramientas/sonido.sh).

const FPS = 30;
const PULSO = (60 / BPM) * FPS;
/** El fotograma en el que cae el pulso `n`. Todos los cortes van en un `p(n)`. */
const p = (n: number) => Math.round(n * PULSO);
/** Lo que dura el tráiler: 77 pulsos y dos fotogramas más. A 124 bpm, 1120 fotogramas (37,33 s). */
export const TOTAL = p(77) + 2;

// ---------------------------------------------------------------------------
// Planos

/**
 * Un plano entre los fotogramas absolutos `a` y `b`, corte seco en los dos lados.
 * El fondo se pinta más alto que el cuadro: en horizontal no cambia nada, y en vertical (mira ESTILO.md) llena
 * también lo que queda por encima y por debajo del tráiler.
 */
const Plano = ({ a, b, fondo, children }: { a: number; b: number; fondo?: string; children: ReactNode }) => (
  <Sequence from={a} durationInFrames={b - a}>
    {fondo ? <AbsoluteFill style={{ backgroundColor: fondo, top: "-125%", bottom: "-125%", height: "auto" }} /> : null}
    {children}
  </Sequence>
);

/** Los colores de tema.ts para los componentes sobre fondo oscuro que no los reciben por otra prop. */
const OSCURO = { background: C.oscuro, foreground: C.crema };

/**
 * Cada componente de snapcn trae su propio reloj (su animación dura lo que dura). `Reloj` lo cuadra con los pulsos:
 * el componente va por su fotograma `a[i]` cuando el plano va por `de[i]`, en línea recta entre medias.
 * Sirve para acelerarlo, frenarlo, saltarse su principio o dejarlo quieto al final.
 */
const Reloj = ({ de, a, children }: { de: number[]; a: number[]; children: ReactNode }) => {
  const f = useCurrentFrame();
  return <Freeze frame={interpolate(f, de, a)}>{children}</Freeze>;
};

const sube = (f: number, desde: number, dura: number) =>
  interpolate(f, [desde, desde + dura], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });

/** Una línea pequeña que sube en el fotograma `desde` del plano y se queda hasta el corte. */
const Linea = ({ texto, desde, abajo, tam, mono }: { texto: string; desde: number; abajo: number; tam: number; mono?: boolean }) => {
  const f = useCurrentFrame();
  const k = interpolate(f, [desde, desde + 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  if (k <= 0) return null;
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-end", paddingBottom: abajo }}>
      <div style={{ fontFamily: mono ? MONO : TEMA_CLARO.fontFamily, fontSize: tam, color: C.tinta2, opacity: k, transform: `translateY(${(1 - k) * 18}px)` }}>
        {texto}
      </div>
    </AbsoluteFill>
  );
};

/** bloom-lockup coloca todo en un escenario de 1920×1080: se dibuja a ese tamaño y se reduce al cuadro. */
const Escenario1080 = ({ children }: { children: ReactNode }) => (
  <AbsoluteFill style={{ overflow: "hidden" }}>
    <div style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, transform: `scale(${1280 / 1920})`, transformOrigin: "0 0" }}>
      {children}
    </div>
  </AbsoluteFill>
);

// ---------------------------------------------------------------------------
// El muro, hecho a mano: tarjetas que llenan una rejilla de 3 × 2, cada vez más rápido. El último hueco queda libre.

export type Tarjeta = { img: string; nombre: string; linea: string; etiqueta?: string };

const ANCHO = 300;
const HUECO = 24;
const PORTADA_H = ((ANCHO - 20) * 9) / 16;
const ALTO = 10 + PORTADA_H + 10 + 52;
const REJILLA_X = (1280 - (3 * ANCHO + 2 * HUECO)) / 2;
const REJILLA_Y = 176;
const sitio = (i: number) => ({ x: REJILLA_X + (i % 3) * (ANCHO + HUECO), y: REJILLA_Y + Math.floor(i / 3) * (ALTO + HUECO) });

const TarjetaWeb = ({ t }: { t: Tarjeta }) => (
  <div
    style={{
      width: ANCHO,
      height: ALTO,
      boxSizing: "border-box",
      padding: 10,
      background: "#ffffff",
      border: `1px solid ${C.linea}`,
      borderRadius: 18,
      boxShadow: "0 16px 30px -18px rgba(60,45,20,.38), 0 1px 3px rgba(0,0,0,.04)",
    }}
  >
    <div style={{ position: "relative", width: ANCHO - 20, height: PORTADA_H, borderRadius: 10, overflow: "hidden", background: C.tinte }}>
      <Img src={t.img} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      {t.etiqueta ? (
        <div
          style={{
            position: "absolute",
            top: 8,
            right: 8,
            fontFamily: MONO,
            fontWeight: 700,
            fontSize: 10,
            letterSpacing: "0.08em",
            textTransform: "uppercase",
            color: "#fff",
            background: C.rojo,
            borderRadius: 99,
            padding: "4px 8px 3px",
          }}
        >
          {t.etiqueta}
        </div>
      ) : null}
    </div>
    <div style={{ padding: "9px 4px 0" }}>
      <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 18.5, lineHeight: 1.15, color: C.tinta }}>{t.nombre}</div>
      <div style={{ fontFamily: MONO, fontWeight: 500, fontSize: 12.5, marginTop: 4, color: C.mut }}>{t.linea}</div>
    </div>
  </div>
);

const MuroComunidad = ({ tarjetas, titulo, hueco }: { tarjetas: Tarjeta[]; titulo: string; hueco: string }) => {
  const f = useCurrentFrame();
  const asienta = p(MURO_ASIENTA);
  // La rejilla entera se acerca un poco desde que aparece, para que no se quede quieta.
  const zoom = interpolate(f, [asienta, p(16)], [1, 1.035], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const rejilla = sube(f, asienta, 12);
  const huecoK = sube(f, p(MURO_HUECO), 10);
  return (
    <AbsoluteFill style={{ background: C.claro }}>
      <AbsoluteFill style={{ transform: `scale(${zoom})`, transformOrigin: "50% 55%" }}>
        {/* El título. */}
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: 78,
            textAlign: "center",
            fontFamily: SERIF,
            fontWeight: 500,
            fontSize: 52,
            letterSpacing: "-0.02em",
            color: C.tinta,
            opacity: rejilla,
            transform: `translateY(${(1 - rejilla) * 16}px)`,
          }}
        >
          {titulo}
        </div>
        {/* Los seis huecos, con borde discontinuo. */}
        {Array.from({ length: 6 }, (_, i) => {
          const s = sitio(i);
          return (
            <div
              key={`h${i}`}
              style={{
                position: "absolute",
                left: s.x,
                top: s.y,
                width: ANCHO,
                height: ALTO,
                boxSizing: "border-box",
                border: "1.5px dashed #cdc6b6",
                borderRadius: 18,
                opacity: rejilla,
              }}
            />
          );
        })}
        {/* El último hueco se queda libre, con su pregunta. */}
        <div
          style={{
            position: "absolute",
            left: sitio(5).x,
            top: sitio(5).y,
            width: ANCHO,
            height: ALTO,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontFamily: SERIF,
            fontWeight: 500,
            fontSize: 34,
            color: C.rojo,
            opacity: huecoK,
            transform: `scale(${0.9 + 0.1 * huecoK})`,
          }}
        >
          {hueco}
        </div>
        {/* Las tarjetas: la primera de grande al centro a su hueco; las demás caen en el suyo. */}
        {tarjetas.slice(0, 5).map((t, i) => {
          const dest = sitio(i);
          if (i === 0) {
            const k = interpolate(f, [asienta, asienta + 14], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: Easing.bezier(0.65, 0, 0.35, 1),
            });
            const entra = sube(f, 0, 8);
            const grande = interpolate(f, [0, asienta], [2.0, 2.08], { extrapolateRight: "clamp" });
            const s = grande + (1 - grande) * k;
            const cx = 640 - (ANCHO * grande) / 2;
            const cy = 360 - (ALTO * grande) / 2 + (1 - entra) * 30;
            const x = cx + (dest.x - cx) * k;
            const y = cy + (dest.y - cy) * k;
            return (
              <div key={i} style={{ position: "absolute", left: 0, top: 0, transform: `translate(${x}px, ${y}px) scale(${s})`, transformOrigin: "0 0", opacity: entra }}>
                <TarjetaWeb t={t} />
              </div>
            );
          }
          const llega = p(MURO_LLEGADAS[i] ?? MURO_LLEGADAS[MURO_LLEGADAS.length - 1]);
          const k = sube(f, llega, 9);
          if (k <= 0) return null;
          const s = 1.12 - 0.12 * k;
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: 0,
                top: 0,
                transform: `translate(${dest.x - (ANCHO * (s - 1)) / 2}px, ${dest.y + (1 - k) * 46 - (ALTO * (s - 1)) / 2}px) scale(${s})`,
                transformOrigin: "0 0",
                opacity: k,
              }}
            >
              <TarjetaWeb t={t} />
            </div>
          );
        })}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const esVideo = (src: string) => /\.(mp4|webm|mov|m4v)(\?|$)/i.test(src);

/** Tu app dentro del portátil: sube, se enciende la píldora y la pantalla se queda a la vista. */
const Portatil = () => {
  const f = useCurrentFrame();
  const llena = { position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" } as const;
  return (
    <Reloj de={[0, 14, 24, 40, 73]} a={[26, 66, 118, 136, 139]}>
      <LaptopFrame notchLabel={TEXTOS.portatilNotch} notchScale={2.2} notchBattery={false} indicatorColor={C.rojo} scale={1} floatLoop={false} mode="light">
        {/* El portátil va con el reloj cambiado; lo de dentro, al paso normal del plano. */}
        <Freeze frame={f}>
          {esVideo(PORTATIL) ? (
            <OffthreadVideo src={PORTATIL} muted trimBefore={Math.round(PORTATIL_DESDE * FPS)} style={llena} />
          ) : (
            <Img src={PORTATIL} style={llena} />
          )}
        </Freeze>
      </LaptopFrame>
    </Reloj>
  );
};

/** Los fotogramas propios de drop-line con dos palabras y con una: cuándo corta cada palabra y cuándo se hunde la última. */
const DOS = timeline(2);
const UNA = timeline(1);

export const Trailer = () => (
  <SnapCnUIProvider theme={{ primary: C.rojo, ring: C.rojo }} mode="dark">
    <AbsoluteFill style={{ background: C.oscuro }}>
      {MUSICA ? <Audio src={staticFile(MUSICA)} trimBefore={Math.round(MUSICA_DESDE * FPS)} /> : null}

      {/* 1 · pulsos 0–4 (0–1,94 s) · el primer golpe en el primer bombo y el segundo dos pulsos después; se hunde en el pulso 4 */}
      <Plano a={0} b={p(4)} fondo={C.oscuro}>
        <Reloj de={[0, p(2) - 1, p(2), p(4) - (DOS.end - DOS.drop), p(4)]} a={[0, 8.9, DOS.starts[1], DOS.drop, DOS.end]}>
          <DropLine words={TEXTOS.golpes} fontSize={168} ink={C.oscuro} paper={C.crema} mode="dark" />
        </Reloj>
      </Plano>

      {/* 2 · pulsos 4–6 (1,94–2,90 s) · dos trozos enormes con un punto en medio */}
      <Plano a={p(4)} b={p(6)} fondo={C.oscuro}>
        <SpecSweep
          segments={[
            { text: TEXTOS.puesto[0], role: "accent" },
            { text: "·", role: "muted" },
            { text: TEXTOS.puesto[1], role: "accent" },
          ]}
          fontSize={210}
          stagger={2}
          sweepFrames={26}
          theme={OSCURO}
          mode="dark"
          speed={1.5}
        />
      </Plano>

      {/* 3 · pulsos 6–10 (2,90–4,84 s) · una frase entera, más pequeña */}
      <Plano a={p(6)} b={p(10)} fondo={C.oscuro}>
        <SpecSweep segments={[{ text: TEXTOS.segundo, role: "accent" }]} fontSize={130} stagger={2} sweepFrames={26} theme={OSCURO} mode="dark" speed={1.5} />
      </Plano>

      {/* 4 · pulsos 10–16 (4,84–7,74 s) · primer plano claro: la frase que dice para quién es */}
      <Plano a={p(10)} b={p(16)} fondo={C.claro}>
        {/* La primera palabra sola un instante y enseguida llegan las demás: el componente va de su 18 al 49 en 30 fotogramas. */}
        <Reloj de={[0, 30, 87]} a={[18, 49, 49]}>
          <WordGather text={TEXTOS.quien} maxWidth={560} accent={C.rojo} theme={TEMA_CLARO} mode="light" />
        </Reloj>
      </Plano>

      {/* 5 · pulsos 16–32 (7,74–15,48 s) · el muro: la primera tarjeta entra sola y las demás van llenando huecos, cada vez más rápido */}
      <Plano a={p(16)} b={p(32)} fondo={C.claro}>
        <MuroComunidad tarjetas={MURO_TARJETAS} titulo={TEXTOS.muroTitulo} hueco={TEXTOS.muroHueco} />
      </Plano>

      {/* 6 · pulsos 32–37 (15,48–17,90 s) · una frase dos pulsos quieta y se cambia por otra */}
      <Plano a={p(32)} b={p(37)} fondo={C.claro}>
        <Reloj de={[0, p(34) - p(32), p(37) - p(32)]} a={[0, 0, 47]}>
          <TextSwap fromText={TEXTOS.kitAntes} toText={TEXTOS.kitDespues} fontSize={80} color={C.tinta} theme={TEMA_CLARO} mode="light" speed={1.25} />
        </Reloj>
      </Plano>

      {/* 7 · pulsos 37–44 (17,90–21,29 s) · la captura real, el aviso que cambia, el titular y la dirección */}
      <Plano a={p(37)} b={p(44)} fondo={C.claro}>
        <CaptureReveal
          src={CAPTURA}
          capturing={TEXTOS.kitCopiando}
          porcentaje={false}
          copied={TEXTOS.kitCopiado}
          headline={TEXTOS.kitTitular}
          speed={1.6}
          theme={TEMA_CLARO}
          mode="light"
        />
        <Linea texto={TEXTOS.kitWeb} desde={64} abajo={196} tam={34} mono />
      </Plano>

      {/* 8 · pulsos 44–47 (21,29–22,74 s) · vuelve el oscuro: un golpe solo */}
      <Plano a={p(44)} b={p(47)} fondo={C.oscuro}>
        <Reloj de={[0, p(3) - (UNA.end - UNA.drop), p(3)]} a={[0, UNA.drop, UNA.end]}>
          <DropLine words={[TEXTOS.presentados]} fontSize={120} ink={C.oscuro} paper={C.crema} mode="dark" />
        </Reloj>
      </Plano>

      {/* 9 · pulsos 47–52 (22,74–25,16 s) · tu app dentro del portátil */}
      <Plano a={p(47)} b={p(52)} fondo={C.claro}>
        <Portatil />
      </Plano>

      {/* 10 · pulsos 52–58 (25,16–28,06 s) · la llamada: se escribe, se queda lo importante y se convierte en otra frase */}
      <Plano a={p(52)} b={p(58)} fondo={C.claro}>
        <Reloj de={[0, 62, p(58) - p(52)]} a={[0, 68, 70]}>
          <TypeMorph lead={TEXTOS.respondeA} emphasis={TEXTOS.respondeB} morphTo={TEXTOS.respondeC} finally_={TEXTOS.respondeC} size={0.1} accent={C.rojo} background={C.claro} ink={C.tinta} theme={TEMA_CLARO} mode="light" />
        </Reloj>
      </Plano>

      {/* 11 · pulsos 58–62 (28,06–30,00 s) · el dato clave, en el color de acento */}
      <Plano a={p(58)} b={p(62)} fondo={C.claro}>
        <TextReveal text={TEXTOS.plazo} color={C.rojo} fontSize={110} theme={TEMA_CLARO} mode="light" speed={1.55} />
      </Plano>

      {/* 12 · pulsos 62–66 (30,00–31,94 s) · los pasos, palabra a palabra */}
      <Plano a={p(62)} b={p(66)} fondo={C.claro}>
        <TextBuild text={TEXTOS.jurado} fontSize={50} gap={16} measureFace pushDuration={9} color={C.tinta} theme={TEMA_CLARO} mode="light" speed={2.4} />
      </Plano>

      {/* 13 · pulsos 66–70 (31,94–33,87 s) · la letra pequeña, que se subraya */}
      <Plano a={p(66)} b={p(70)} fondo={C.claro}>
        <Reloj de={[0, p(70) - p(66)]} a={[6, 6 + p(70) - p(66)]}>
          <TextSelect headline={TEXTOS.quienPuede} fontSize={36} zoom={1.35} accentColor={C.rojo} theme={TEMA_CLARO} mode="light" speed={1.25} />
        </Reloj>
      </Plano>

      {/* 14 · pulsos 70–77 (33,87–37,33 s) · las imágenes florecen alrededor del icono y se quedan el nombre y la dirección hasta el último fotograma */}
      <Plano a={p(70)} b={TOTAL} fondo={C.claro}>
        <Escenario1080>
          <Reloj de={[0, p(72) - p(70), p(72) - p(70) + 50, TOTAL - p(70)]} a={[12, 55, 120, 120]}>
            <BloomLockup
              wordmark={TEXTOS.marca}
              tagline={TEXTOS.web}
              logo={ICONO}
              images={CIERRE_FOTOS}
              wordmarkSize={150}
              taglineSize={54}
              taglineDrop={30}
              logoRadius={0.5}
              theme={{ ...TEMA_CLARO, card: C.rojo }}
              mode="light"
            />
          </Reloj>
        </Escenario1080>
        <Linea texto={TEXTOS.kitPie} desde={62} abajo={138} tam={32} />
      </Plano>
    </AbsoluteFill>
  </SnapCnUIProvider>
);
