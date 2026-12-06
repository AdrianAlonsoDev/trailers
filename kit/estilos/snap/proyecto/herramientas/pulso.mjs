#!/usr/bin/env node
// Mide los pulsos por minuto (bpm) de una canción y en qué segundo cae su primer bombo.
//
// Uso (desde la carpeta del proyecto):
//   node herramientas/pulso.mjs <cancion.mp3> [segundos_a_analizar]
//
// Con eso se rellenan dos cosas:
//   - `BPM` en src/Trailer.tsx: todos los cortes salen de ese número.
//   - <segundo_desde> de herramientas/sonido.sh: el segundo de la canción que cae en el primer fotograma.
//
// Qué hace: pasa la canción a mono con ffmpeg, saca dónde hay golpes (cuánto sube el sonido de un instante al
// siguiente), busca el tempo que mejor los repite y lo afina probando una rejilla de pulsos sobre todo el tramo.
// Al final enseña la fuerza de la canción cada 8 pulsos, para ver dónde sube y elegir desde qué pulso cortarla.
// Analiza los primeros 90 s si no dices otra cosa. Solo necesita node y ffmpeg.
//
// Vale para canciones con un pulso claro y un tempo fijo (casi toda la música electrónica y de tráiler).
// Si la canción cambia de tempo o no tiene golpes marcados, el número puede salir mal: compruébalo en el studio.
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";

const falla = (m) => {
  console.error(`pulso.mjs: ${m}`);
  process.exit(1);
};

const [cancion, durArg] = process.argv.slice(2);
if (!cancion) falla("falta la canción. uso: node herramientas/pulso.mjs <cancion.mp3> [segundos_a_analizar]");
if (!existsSync(cancion)) falla(`no encuentro la canción: ${cancion}`);
const DUR = durArg ? Number(String(durArg).replace(",", ".")) : 90;
if (!(DUR >= 10)) falla("los segundos a analizar tienen que ser un número de 10 o más.");

const SR = 11025; // muestras por segundo con las que se analiza
const N = 512; // ventana de la transformada (46 ms)
const HOP = 64; // paso entre ventanas (5,8 ms)
const DT = HOP / SR;

// --- la canción, en mono -----------------------------------------------------------------------------------
const r = spawnSync("ffmpeg", ["-v", "error", "-i", cancion, "-vn", "-ac", "1", "-ar", String(SR), "-t", String(DUR), "-f", "f32le", "-"], {
  maxBuffer: 1 << 30,
});
if (r.error) falla(r.error.code === "ENOENT" ? "falta ffmpeg. instálalo (en mac: brew install ffmpeg) y vuelve a probar." : String(r.error));
if (r.status !== 0) falla(`ffmpeg no ha podido leer la canción:\n${r.stderr}`);
const leidas = Math.floor(r.stdout.length / 4);
if (leidas < SR * 10) falla("la canción dura menos de 10 s: no hay bastante para medir.");
// Se le pone una ventana de silencio delante: así un golpe que suena nada más empezar también cuenta como golpe.
// T0 es lo que dura ese silencio; se resta de todos los tiempos.
const n = leidas + N;
const x = new Float32Array(n);
x.set(new Float32Array(r.stdout.buffer.slice(r.stdout.byteOffset, r.stdout.byteOffset + leidas * 4)), N);
const T0 = N / SR;

// --- dónde hay golpes: cuánto sube cada frecuencia de una ventana a la siguiente ---------------------------
const hann = Float64Array.from({ length: N }, (_, i) => 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / N));
const rev = new Uint16Array(N);
for (let i = 0, bits = Math.log2(N); i < N; i++) {
  let v = 0;
  for (let b = 0; b < bits; b++) v |= ((i >> b) & 1) << (bits - 1 - b);
  rev[i] = v;
}
const cosT = Float64Array.from({ length: N / 2 }, (_, i) => Math.cos((2 * Math.PI * i) / N));
const sinT = Float64Array.from({ length: N / 2 }, (_, i) => Math.sin((2 * Math.PI * i) / N));
const re = new Float64Array(N);
const im = new Float64Array(N);
const fft = () => {
  for (let size = 2; size <= N; size *= 2) {
    const half = size / 2;
    const step = N / size;
    for (let i = 0; i < N; i += size) {
      for (let j = 0; j < half; j++) {
        const c = cosT[j * step];
        const s = -sinT[j * step];
        const a = i + j;
        const b = a + half;
        const tr = re[b] * c - im[b] * s;
        const ti = re[b] * s + im[b] * c;
        re[b] = re[a] - tr;
        im[b] = im[a] - ti;
        re[a] += tr;
        im[a] += ti;
      }
    }
  }
};

const cuadros = Math.floor((n - N) / HOP) + 1;
const BINS = N / 2;
const flujo = new Float64Array(cuadros); // cuánto sube el sonido en cada cuadro
const fuerza = new Float64Array(cuadros); // cuánto suena cada cuadro
let antes = new Float64Array(BINS);
let ahora = new Float64Array(BINS);
for (let c = 0; c < cuadros; c++) {
  const o = c * HOP;
  for (let i = 0; i < N; i++) {
    re[rev[i]] = x[o + i] * hann[i];
    im[rev[i]] = 0;
  }
  fft();
  let sube = 0;
  let total = 0;
  for (let k = 1; k < BINS; k++) {
    const mag = Math.hypot(re[k], im[k]);
    total += mag * mag;
    const l = Math.log1p(10 * mag);
    ahora[k] = l;
    if (c > 0 && l > antes[k]) sube += l - antes[k];
  }
  flujo[c] = sube;
  fuerza[c] = total;
  [antes, ahora] = [ahora, antes];
}
// se le quita la media de alrededor (0,4 s), para quedarse con los golpes y no con el volumen
const golpes = new Float64Array(cuadros);
{
  const m = Math.round(0.2 / DT);
  let suma = 0;
  let cuenta = 0;
  let a = 0;
  let b = -1;
  for (let c = 0; c < cuadros; c++) {
    const hasta = Math.min(cuadros - 1, c + m);
    const desde = Math.max(0, c - m);
    while (b < hasta) {
      suma += flujo[++b];
      cuenta++;
    }
    while (a < desde) {
      suma -= flujo[a++];
      cuenta--;
    }
    golpes[c] = Math.max(0, flujo[c] - suma / cuenta);
  }
}

// --- el tempo aproximado: cada cuánto se repiten los golpes ------------------------------------------------
const media = golpes.reduce((s, v) => s + v, 0) / cuadros;
const g0 = golpes.map((v) => v - media);
const auto = (lag) => {
  let s = 0;
  for (let i = 0; i + lag < cuadros; i++) s += g0[i] * g0[i + lag];
  return s / (cuadros - lag);
};
let mejor = { bpm: 120, nota: -Infinity };
for (let lag = Math.floor(60 / 200 / DT); lag <= Math.ceil(60 / 60 / DT); lag++) {
  const bpm = 60 / (lag * DT);
  const cerca120 = Math.exp(-0.5 * (Math.log2(bpm / 120) / 0.9) ** 2); // entre el doble y la mitad, el más cercano a 120
  const nota = auto(lag) * cerca120;
  if (nota > mejor.nota) mejor = { bpm, nota };
}

// --- afinarlo: la rejilla de pulsos que mejor cae sobre los golpes de todo el tramo -------------------------
// Se dobla la canción sobre sí misma cada pulso: si el tempo es el bueno, todos los golpes caen en el mismo sitio.
const rejilla = (bpm) => {
  const T = 60 / bpm;
  const cajas = Math.max(8, Math.round(T / DT));
  const h = new Float64Array(cajas);
  for (let c = 0; c < cuadros; c++) {
    const fase = ((c * DT) % T) / T;
    const pos = fase * cajas;
    const i = Math.floor(pos) % cajas;
    const f = pos - Math.floor(pos);
    h[i] += golpes[c] * (1 - f);
    h[(i + 1) % cajas] += golpes[c] * f;
  }
  let max = 0;
  let donde = 0;
  for (let i = 0; i < cajas; i++) {
    const v = h[i] + 0.5 * (h[(i + 1) % cajas] + h[(i - 1 + cajas) % cajas]);
    if (v > max) {
      max = v;
      donde = i;
    }
  }
  return { nota: max, fase: (donde / cajas) * T };
};
const afina = (centro, ancho, paso) => {
  let m = { bpm: centro, nota: -Infinity, fase: 0 };
  for (let b = centro - ancho; b <= centro + ancho + 1e-9; b += paso) {
    const r2 = rejilla(b);
    if (r2.nota > m.nota) m = { bpm: b, ...r2 };
  }
  return m;
};
let fino = afina(mejor.bpm, mejor.bpm * 0.03, 0.02);
fino = afina(fino.bpm, 0.03, 0.002);
const BPM = fino.bpm;
const T = 60 / BPM;

// --- dónde empieza exactamente el golpe: se mira la onda alrededor de cada pulso ----------------------------
// La rejilla da el pulso con unos milisegundos de margen. Aquí se busca, pulso a pulso, la muestra donde el
// sonido arranca (su subida más brusca), y se toma la mediana de todos.
const paso = Math.round(SR * 0.001); // 1 ms
const vent = Math.round(SR * 0.004); // energía en ventanas de 4 ms
let energiaMedia = 0;
for (let i = 0; i < n; i++) energiaMedia += x[i] * x[i];
const suelo = (energiaMedia / n) * vent * 1e-3; // por debajo de esto es silencio: no cuenta como subida
const arranque = (t) => {
  const desde = Math.max(0, Math.round((t + T0 - 0.06) * SR));
  const hasta = Math.min(n - vent - 1, Math.round((t + T0 + 0.06) * SR));
  let previa = null;
  let mejorSubida = 0;
  let mejorT = null;
  for (let i = desde; i <= hasta; i += paso) {
    let e = suelo;
    for (let j = 0; j < vent; j++) e += x[i + j] * x[i + j];
    const l = Math.log(e);
    if (previa !== null && l - previa > mejorSubida) {
      mejorSubida = l - previa;
      mejorT = (i + vent) / SR - T0; // la ventana que acaba de llenarse: el golpe está al final
    }
    previa = l;
  }
  return mejorT === null ? null : { t: mejorT, subida: mejorSubida };
};
const total = leidas / SR;
const pulsos = [];
// la fase de la rejilla está medida con el silencio delante: el primer pulso que cae dentro de la canción
let fase0 = fino.fase - T0;
while (fase0 < -0.03) fase0 += T;
while (fase0 - T >= -0.03) fase0 -= T;
for (let k = 0; fase0 + k * T < total - 0.1; k++) {
  const t = fase0 + k * T;
  const c = Math.min(cuadros - 1, Math.max(0, Math.round((t + T0) / DT)));
  let g = 0;
  for (let d = -6; d <= 6; d++) g = Math.max(g, golpes[Math.min(cuadros - 1, Math.max(0, c + d))]);
  pulsos.push({ k, t, golpe: g });
}
const mediana = (v) => {
  const s = [...v].sort((a, b) => a - b);
  return s.length ? s[Math.floor(s.length / 2)] : 0;
};
const golpeMediano = mediana(pulsos.map((q) => q.golpe));
const fuertes = pulsos.filter((q) => q.golpe >= 0.5 * golpeMediano);
const desvios = [];
for (const q of fuertes.slice(0, 64)) {
  const a = arranque(q.t);
  if (a && a.subida > 0.5) desvios.push(a.t - q.t);
}
const ajuste = desvios.length >= 4 ? mediana(desvios) : 0;
const primero = fuertes.length ? fuertes[0] : pulsos[0];
const primerBombo = Math.max(0, primero.t + ajuste);

// --- la fuerza de la canción cada 8 pulsos, desde el primer bombo -------------------------------------------
const fuerzaEntre = (a, b) => {
  const ca = Math.max(0, Math.round((a + T0) / DT));
  const cb = Math.min(cuadros, Math.round((b + T0) / DT));
  let s = 0;
  for (let c = ca; c < cb; c++) s += fuerza[c];
  return cb > ca ? s / (cb - ca) : 0;
};
const tramos = [];
for (let k = 0; primerBombo + (k + 8) * T <= total; k += 8) {
  tramos.push({ pulso: k, t: primerBombo + k * T, f: fuerzaEntre(primerBombo + k * T, primerBombo + (k + 8) * T) });
}
const fmax = Math.max(...tramos.map((q) => q.f), 1e-12);

const es = (v, d) => v.toFixed(d).replace(".", ",");
console.log(`canción: ${cancion} (analizados ${es(total, 1)} s)`);
const redondo = Math.round(BPM * 2) / 2;
const casi = Math.abs(BPM - redondo) <= 0.04;
const pon = casi ? redondo : Number(BPM.toFixed(2));
console.log(`bpm: ${BPM.toFixed(2)}${casi && redondo !== Number(BPM.toFixed(2)) ? ` (casi seguro ${redondo}: las canciones suelen ir a un número redondo)` : ""}   → pon BPM = ${pon} en src/Trailer.tsx`);
console.log(`primer bombo: ${primerBombo.toFixed(3)} s   → el <segundo_desde> de herramientas/sonido.sh para empezar ahí`);
console.log(`un pulso dura ${es(T, 4)} s (${es(T * 30, 3)} fotogramas a 30 fps)`);
if (BPM < 90) console.log(`ojo: si la notas el doble de rápida, es que va a ${(pon * 2).toFixed(0)} bpm. escúchala y elige.`);
if (BPM > 160) console.log(`ojo: si la notas la mitad de rápida, es que va a ${(pon / 2).toFixed(1)} bpm. escúchala y elige.`);
console.log("");
console.log("la fuerza de la canción cada 8 pulsos (para cortarla desde otro sitio, usa el segundo de esa fila):");
console.log("  pulso   segundo   fuerza");
for (const q of tramos) {
  const db = 10 * Math.log10(q.f / fmax + 1e-12);
  const barras = Math.max(0, Math.round(20 + db / 1.5));
  console.log(`  ${String(q.pulso).padStart(5)}   ${q.t.toFixed(3).padStart(7)}   ${"█".repeat(barras)} ${db > -0.05 ? "0" : es(db, 1)} dB`);
}
