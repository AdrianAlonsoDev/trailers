// Tema del tráiler: los colores y las fuentes. Es lo primero que se cambia para que el tráiler parezca de tu app.
//
// Qué cambiar:
// - `C.rojo` es el único color de acento: pon el de tu marca. Se usa en las palabras que viajan, el subrayado,
//   la etiqueta de la primera tarjeta, la frase en color y el icono del cierre.
// - `C.claro` y `C.oscuro` son los dos fondos. El tráiler alterna planos oscuros (los golpes) y claros (lo demás).
// - `C.tinta` y `C.crema` son el texto sobre claro y sobre oscuro. Los demás grises salen de ahí.
// - Las tres fuentes: cualquiera de Google Fonts, importada de `@remotion/google-fonts/<Nombre>`.
//   SANS es la del texto de casi todos los planos, SERIF la del título del muro y MONO la de las direcciones.
//   Si tu texto lleva tildes o eñes, deja el subconjunto "latin-ext" además de "latin".
// - Los golpes del principio (drop-line y spec-sweep) van en Inter, que es la fuente que traen esos dos componentes.
//   Para cambiarla, pásales `fontFamily` en Trailer.tsx.
import { loadFont as loadSerif } from "@remotion/google-fonts/RobotoSerif";
import { loadFont as loadPoppins } from "@remotion/google-fonts/Poppins";
import { loadFont as loadMono } from "@remotion/google-fonts/JetBrainsMono";
import type { SnapCnTheme } from "@/lib/snap-cn-ui";

export const SERIF = loadSerif("normal", {
  weights: ["400", "500", "600"],
  subsets: ["latin", "latin-ext"],
}).fontFamily;
export const SANS = loadPoppins("normal", {
  weights: ["400", "500", "600"],
  subsets: ["latin", "latin-ext"],
}).fontFamily;
export const MONO = loadMono("normal", {
  weights: ["500", "700"],
  subsets: ["latin", "latin-ext"],
}).fontFamily;

export const C = {
  claro: "#f8f6f1", // el fondo de los planos claros
  tinte: "#eeeae1", // un tono más oscuro que el fondo claro (detrás de las imágenes mientras cargan)
  linea: "#e7e2d7", // los bordes de las tarjetas
  tinta: "#0f0f0f", // el texto sobre claro
  tinta2: "#4d4a44", // las líneas pequeñas de debajo
  mut: "#8a857c", // el texto apagado
  oscuro: "#0d0d10", // el fondo de los planos oscuros
  crema: "#f3efe7", // el texto sobre oscuro
  rojo: "#d8261c", // el único acento: el color de tu marca
};

/** El tema que se pasa a los componentes de snapcn en los planos claros. */
export const TEMA_CLARO: Partial<SnapCnTheme> = {
  background: C.claro,
  foreground: C.tinta,
  card: "#ffffff",
  cardForeground: C.tinta,
  primary: C.rojo,
  ring: C.rojo,
  border: C.linea,
  muted: C.tinte,
  mutedForeground: C.mut,
  fontFamily: SANS,
};

/** El mismo tema en oscuro, por si añades un componente sobre fondo oscuro: `theme={TEMA_OSCURO} mode="dark"`. */
export const TEMA_OSCURO: Partial<SnapCnTheme> = {
  background: C.oscuro,
  foreground: C.crema,
  card: "#17171b",
  cardForeground: C.crema,
  primary: C.rojo,
  ring: C.rojo,
  border: "#2a2a30",
  fontFamily: SANS,
};
