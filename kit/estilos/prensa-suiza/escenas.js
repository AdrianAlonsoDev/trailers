// Estilo "neon" — Editorial Suizo / Prensa Cinética.
// 100 % determinista: sin Math.random(), sin Date, sin medir el DOM. El encuadre de las
// capturas se calcula leyendo sus píxeles antes del primer fotograma (window.__hf.buildReady).
// Compatible con cualquier trailer.json del kit (horizontal 1920x1080 y vertical 1080x1920).
(() => {
  const D = window.TRAILER;
  const V = D.formato === "vertical";
  const root = document.getElementById("root");
  const docEl = document.documentElement;

  for (const [k, v] of Object.entries(D.colores || {})) {
    root.style.setProperty(`--${k}`, v);
    docEl.style.setProperty(`--${k}`, v);
  }
  // Si el guion no define "alerta", usa el color de acento.
  if (!D.colores || !D.colores.alerta) {
    const fallback = (D.colores && D.colores.acento) || "#1456f5";
    root.style.setProperty("--alerta", fallback);
    docEl.style.setProperty("--alerta", fallback);
  }
  if (!D.colores || !D.colores.sobre_alerta) {
    const fallbackText = (D.colores && D.colores.sobre_acento) || "#f8f9fc";
    root.style.setProperty("--sobre_alerta", fallbackText);
    docEl.style.setProperty("--sobre_alerta", fallbackText);
  }

  const tl = gsap.timeline({ paused: true });

  const nodo = (tag, cls, padre, texto) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (texto != null) n.textContent = texto;
    if (padre) padre.appendChild(n);
    return n;
  };

  const plano = (f) =>
    f.palabras
      .filter((p) => !p.br)
      .map((p) => p.s.map((x) => x[0]).join(""))
      .join(" ");

  // Construye una frase donde *palabra* recibe la marca de registro con 4 esquinas.
  const construirFrase = (f, padre, opts = {}) => {
    const { cls = "", alerta = false, tamOverride = null } = opts;
    const n = nodo("div", `frase ${cls}`.trim(), padre);
    n.style.fontSize = `${tamOverride || f.tam}px`;
    f.palabras.forEach((p, i) => {
      if (p.br) return n.appendChild(document.createElement("br"));
      if (i && !f.palabras[i - 1].br) n.appendChild(document.createTextNode(" "));
      const w = nodo("span", "w", n);
      p.s.forEach(([t, acento]) => {
        if (acento) {
          const m = nodo("span", `marca ${alerta ? "es-alerta" : ""}`.trim(), w);
          m.appendChild(document.createTextNode(t));
          ["e1", "e2", "e3", "e4"].forEach((e) => nodo("i", `esq ${e}`, m));
        } else {
          w.appendChild(document.createTextNode(t));
        }
      });
    });
    return n;
  };

  const agregarReticula = (padre, cls = "") => {
    const r = nodo("div", `reticula ${cls}`.trim(), padre);
    ["r1", "r2", "r3"].forEach((c) => nodo("i", c, r));
    return r;
  };

  const agregarEsquinasExternas = (padre) => {
    ["ve-tl", "ve-tr", "ve-bl", "ve-br"].forEach((c) => nodo("i", `visor-esquina ${c}`, padre));
  };

  // ---------- marco editorial persistente (cambia de polaridad sin saltos)
  const me = document.getElementById("marco-editorial");
  const meApp = me.querySelector(".me-app");
  const meSep = me.querySelector(".me-sep");
  const meSub = me.querySelector(".me-sub");
  const meCap = me.querySelector(".me-cap");
  const meAutor = me.querySelector(".me-autor");
  const meEnlace = me.querySelector(".me-enlace");
  const meFill = me.querySelector(".me-progreso-fill");

  meApp.textContent = (D.app.nombre || "APP").toUpperCase();
  if (D.app.subtitulo) {
    meSub.textContent = D.app.subtitulo;
  } else {
    meSep.style.display = "none";
    meSub.style.display = "none";
  }
  meAutor.textContent = D.app.autor || "";
  if (!D.app.autor) meAutor.style.display = "none";
  meEnlace.textContent = D.app.enlace || "";

  // Progreso lineal limpio de principio a fin.
  tl.fromTo(meFill, { scaleX: 0 }, { scaleX: 1, duration: D.total, ease: "none" }, 0);

  const TEMA_MARCO = {
    oscuro: {
      "--me-ink": D.colores.texto || "#f4f1ea",
      "--me-line": "rgba(244, 241, 234, 0.14)",
      "--me-cruz": "rgba(244, 241, 234, 0.48)",
      "--me-dot": D.colores.acento || "#1456f5",
      "--me-inf-ink": D.colores.texto || "#f4f1ea",
      "--me-inf-line": "rgba(244, 241, 234, 0.14)",
      "--me-inf-cruz": "rgba(244, 241, 234, 0.48)",
      "--me-bar-bg": "rgba(244, 241, 234, 0.16)",
      "--me-bar-fill": D.colores.acento || "#1456f5",
    },
    partido: {
      "--me-ink": D.colores.texto || "#f4f1ea",
      "--me-line": "rgba(244, 241, 234, 0.14)",
      "--me-cruz": "rgba(244, 241, 234, 0.48)",
      "--me-dot": D.colores.acento || "#1456f5",
      "--me-inf-ink": D.colores.tinta || "#0b0b0d",
      "--me-inf-line": "rgba(11, 11, 13, 0.14)",
      "--me-inf-cruz": "rgba(11, 11, 13, 0.48)",
      "--me-bar-bg": "rgba(11, 11, 13, 0.14)",
      "--me-bar-fill": D.colores.acento || "#1456f5",
    },
    claro: {
      "--me-ink": D.colores.tinta || "#0b0b0d",
      "--me-line": "rgba(11, 11, 13, 0.13)",
      "--me-cruz": "rgba(11, 11, 13, 0.45)",
      "--me-dot": D.colores.acento || "#1456f5",
      "--me-inf-ink": D.colores.tinta || "#0b0b0d",
      "--me-inf-line": "rgba(11, 11, 13, 0.13)",
      "--me-inf-cruz": "rgba(11, 11, 13, 0.45)",
      "--me-bar-bg": "rgba(11, 11, 13, 0.14)",
      "--me-bar-fill": D.colores.acento || "#1456f5",
    },
    acento: {
      "--me-ink": D.colores.sobre_acento || "#f8f9fc",
      "--me-line": "rgba(248, 249, 252, 0.22)",
      "--me-cruz": "rgba(248, 249, 252, 0.65)",
      "--me-dot": D.colores.sobre_acento || "#f8f9fc",
      "--me-inf-ink": D.colores.sobre_acento || "#f8f9fc",
      "--me-inf-line": "rgba(248, 249, 252, 0.22)",
      "--me-inf-cruz": "rgba(248, 249, 252, 0.65)",
      "--me-bar-bg": "rgba(248, 249, 252, 0.25)",
      "--me-bar-fill": D.colores.sobre_acento || "#f8f9fc",
    },
  };

  const ponerTemaMarco = (tema, at) => {
    const vars = TEMA_MARCO[tema] || TEMA_MARCO.oscuro;
    if (at <= 0.001) {
      tl.set(me, vars, 0);
    } else {
      tl.to(me, { ...vars, duration: 0.18, ease: "power2.out" }, at);
    }
  };

  const totalEsc = String(D.escenas.length).padStart(2, "0");

  // Indicadores de capítulo deterministas (sin tl.call, seguros ante seeks en cualquier orden)
  const capItems = D.escenas.map((_, i) => {
    const num = String(i + 1).padStart(2, "0");
    return nodo("span", "me-cap-item", meCap, `${num} / ${totalEsc}`);
  });
  D.escenas.forEach((e, i) => {
    tl.set(capItems[i], { opacity: i === 0 ? 1 : 0 }, 0);
    if (i > 0) {
      tl.set(capItems[i - 1], { opacity: 0 }, e.inicio);
      tl.set(capItems[i], { opacity: 1 }, e.inicio);
    }
  });

  // Primera captura real del producto (si existe), para el visor anticipo del gancho.
  const escenaProducto = D.escenas.find((x) => x.tipo === "producto");
  const primeraCaptura =
    escenaProducto && escenaProducto.capturas && escenaProducto.capturas.find((c) => c.archivo);

  // <encuadre>
  // =========================================================================
  // ENCUADRE LIMPIO (arreglo de encuadre de Claude, 4/12)
  // Un zoom sobre una captura nunca deja una palabra a medias en el borde del visor.
  // Se lee la captura una vez (dónde hay trazos de letra) y se eligen los 4 bordes
  // del encuadre en franjas sin texto. Si cortar limpio obliga a acercar menos,
  // se acerca menos; si no hay ningún acercamiento limpio, la captura no se mueve.
  // Todo en coordenadas del "escenario" de la imagen (la imagen a ancho de visor).
  // =========================================================================
  const ENC = {
    umbral: 44, // salto de luminancia entre vecinos que cuenta como trazo
    tolerancia: 2, // píxeles de trazo que se perdonan en una franja (ruido)
    radioX: 12, // aire mínimo a cada lado de un corte vertical (px de la captura a 1x)
    radioY: 7, // aire mínimo encima y debajo de un corte horizontal (px a 1x)
    margenFoco: 14, // aire alrededor de la retícula de foco (px del escenario)
    pegadoBorde: 4, // un borde a menos de esto del final de la imagen cuenta como final
    aireX: 0.02, // aire mínimo en pantalla entre un borde vertical y un texto (fracción del visor)
    aireY: 0.008, // lo mismo para los bordes de arriba y abajo
  };

  // Mapa de trazos: dos tablas de sumas acumuladas (trazos verticales y horizontales).
  const mapaDesdePixeles = (px, W, H) => {
    const Y = new Uint8Array(W * H);
    for (let i = 0, j = 0; i < W * H; i++, j += 4) {
      const a = px[j + 3];
      let y = (px[j] * 77 + px[j + 1] * 150 + px[j + 2] * 29) >> 8;
      if (a < 255) y = ((y * a + 255 * (255 - a)) / 255) | 0;
      Y[i] = y;
    }
    const W1 = W + 1;
    const satX = new Int32Array(W1 * (H + 1));
    const satY = new Int32Array(W1 * (H + 1));
    const U = ENC.umbral;
    for (let y = 0; y < H; y++) {
      let fx = 0;
      let fy = 0;
      const base = y * W;
      const k0 = (y + 1) * W1;
      for (let x = 0; x < W; x++) {
        const i = base + x;
        if (x > 0 && x < W - 1 && Math.abs(Y[i + 1] - Y[i - 1]) > U) fx++;
        if (y > 0 && y < H - 1 && Math.abs(Y[i + W] - Y[i - W]) > U) fy++;
        const k = k0 + x + 1;
        satX[k] = satX[k - W1] + fx;
        satY[k] = satY[k - W1] + fy;
      }
    }
    // Densidad de la captura: 1x en escritorio normal, 2x en retina, 3x en móvil
    const retrato = H > W * 1.5;
    const dpr = retrato ? Math.max(1, Math.round(W / 400)) : W > 2000 ? 2 : 1;
    return { W, H, satX, satY, dpr };
  };

  const mapaTinta = (img) => {
    const W = img.naturalWidth;
    const H = img.naturalHeight;
    if (!W || !H) return null;
    const cv = document.createElement("canvas");
    cv.width = W;
    cv.height = H;
    const cx = cv.getContext("2d", { willReadFrequently: true });
    cx.drawImage(img, 0, 0);
    return mapaDesdePixeles(cx.getImageData(0, 0, W, H).data, W, H);
  };

  const sumaRect = (m, sat, x0, y0, x1, y1) => {
    const W1 = m.W + 1;
    const a = Math.max(0, Math.min(m.W, Math.floor(x0)));
    const b = Math.max(0, Math.min(m.W, Math.ceil(x1)));
    const c = Math.max(0, Math.min(m.H, Math.floor(y0)));
    const d = Math.max(0, Math.min(m.H, Math.ceil(y1)));
    if (b <= a || d <= c) return 0;
    return sat[d * W1 + b] - sat[c * W1 + b] - sat[d * W1 + a] + sat[c * W1 + a];
  };

  // Busca el encuadre. o = { SW, SH: tamaño del escenario; VW, VH: hueco visible;
  // foco: [x, y, w, h] normalizado o null; sMax; deriva: 1 o p. ej. 1.022; barrido: true si
  // el movimiento dura todo el plano (empuje lento) y su camino tampoco puede cortar texto }
  // Devuelve, en px del escenario: s0, L0, T0 (escala y esquina del plano de partida),
  // s, L, T (las del plano final) y deriva con su punto fijo (ax, ay).
  const buscarEncuadre = (m, o) => {
    const { SW, SH, VW, VH } = o;
    const k = SW / m.W; // px del escenario por px de la captura
    const pb = ENC.pegadoBorde;
    const radios = (s) => [
      Math.max(ENC.radioX * m.dpr, (ENC.aireX * VW) / (k * s)),
      Math.max(ENC.radioY * m.dpr, (ENC.aireY * VW) / (k * s)),
    ];
    // ¿Hay texto en la franja que recorre un borde vertical (de xa a xb) a lo alto de [y0, y1]?
    const limpioV = (xa, xb, y0, y1, rx) =>
      sumaRect(m, m.satX, xa / k - rx, y0 / k, xb / k + rx + 1, y1 / k) <= ENC.tolerancia;
    const limpioH = (ya, yb, x0, x1, ry) =>
      sumaRect(m, m.satY, x0 / k, ya / k - ry, x1 / k, yb / k + ry + 1) <= ENC.tolerancia;
    // Un borde corta la imagen solo en la parte de su recorrido que cae dentro de ella;
    // pegado al final de la imagen o fuera de ella, no corta nada.
    const tramo = (a, b, ext) => [Math.max(Math.min(a, b), pb), Math.min(Math.max(a, b), ext - pb)];

    // desde: plano del que se parte en un empuje lento; sus bordes recorren el camino
    // hasta los del plano final y ese camino también tiene que estar libre de texto.
    const ventanaOk = (s, L, T, d, ax, ay, rx, ry, desde) => {
      const R = L + VW / s;
      const B = T + VH / s;
      const a = desde || { L: ax - (ax - L) / d, R: ax + (R - ax) / d, T: ay - (ay - T) / d, B: ay + (B - ay) / d };
      const y0 = Math.max(0, Math.min(T, a.T));
      const y1 = Math.min(SH, Math.max(B, a.B));
      const x0 = Math.max(0, Math.min(L, a.L));
      const x1 = Math.min(SW, Math.max(R, a.R));
      const bordes = [
        [tramo(L, a.L, SW), true],
        [tramo(a.R, R, SW), true],
        [tramo(T, a.T, SH), false],
        [tramo(a.B, B, SH), false],
      ];
      for (const [[lo, hi], vertical] of bordes) {
        if (hi < lo) continue;
        if (vertical ? !limpioV(lo, hi, y0, y1, rx) : !limpioH(lo, hi, x0, x1, ry)) return false;
      }
      return true;
    };

    // Foco con su aire (sin foco, el centro de la captura).
    const f = o.foco && o.foco.length === 4 ? o.foco : [0.5, 0.5, 0, 0];
    const p = o.foco ? ENC.margenFoco : 0;
    const fx0 = Math.max(0, f[0] * SW - p);
    const fx1 = Math.min(SW, (f[0] + f[2]) * SW + p);
    const fy0 = Math.max(0, f[1] * SH - p);
    const fy1 = Math.min(SH, (f[1] + f[3]) * SH + p);
    const fcx = (fx0 + fx1) / 2;
    const fcy = (fy0 + fy1) / 2;

    // Plano limpio a escala s que contiene el foco, el más cercano a él. "desde": plano
    // del que se parte en un empuje lento (su camino también tiene que ser limpio).
    const planoLimpio = (s, d, desde) => {
      const ww = VW / s;
      const wh = VH / s;
      const [rx, ry] = radios(s);
      const Lmin = Math.max(0, Math.ceil(fx1 - ww));
      const Lmax = Math.min(Math.floor(SW - ww), Math.floor(fx0));
      if (Lmin > Lmax + 0.001) return null;
      let Tmin = (SH - wh) / 2;
      let Tmax = Tmin;
      if (wh < SH - pb) {
        Tmin = Math.max(0, Math.ceil(fy1 - wh));
        Tmax = Math.min(Math.floor(SH - wh), Math.floor(fy0));
        if (Tmin > Tmax + 0.001) return null;
      }
      let mejor = null;
      for (let L = Lmin; L <= Lmax + 0.001; L += 1) {
        for (let T = Tmin; T <= Tmax + 0.001; T += 1) {
          const R = L + ww;
          const B = T + wh;
          let ancla = null;
          if (d === 1) {
            if (ventanaOk(s, L, T, 1, 0, 0, rx, ry, desde)) ancla = [fcx, fcy];
          } else {
            // La deriva acerca un 2 % más: se fija en el foco o en un borde del plano,
            // lo que deje los bordes en franjas limpias y el foco dentro.
            const anclas = [[fcx, fcy], [L, T], [R, T], [L, B], [R, B], [L, fcy], [R, fcy], [fcx, T], [fcx, B]];
            for (const [ax, ay] of anclas) {
              const dentro =
                ax - (ax - L) / d <= fx0 && ax + (R - ax) / d >= fx1 &&
                (wh >= SH - pb || (ay - (ay - T) / d <= fy0 && ay + (B - ay) / d >= fy1));
              if (dentro && ventanaOk(s, L, T, d, ax, ay, rx, ry)) {
                ancla = [ax, ay];
                break;
              }
            }
          }
          if (!ancla) continue;
          const dist = Math.hypot(L + ww / 2 - fcx, T + wh / 2 - fcy);
          if (!mejor || dist < mejor.dist) mejor = { s, L, T, deriva: d, ax: ancla[0], ay: ancla[1], dist };
        }
      }
      return mejor;
    };
    // Recorre escalas de sDesde a sHasta (en cualquier sentido) y devuelve el primer plano limpio.
    const buscar = (sDesde, sHasta, d, desde) => {
      const paso = sHasta >= sDesde ? 0.01 : -0.01;
      const n = Math.round(Math.abs(sHasta - sDesde) / 0.01);
      for (let i = 0; i <= n; i++) {
        const r = planoLimpio(Math.round((sDesde + i * paso) * 1000) / 1000, d, desde);
        if (r) return r;
      }
      return null;
    };

    // 1) Plano de partida: la captura a ancho de visor. Si es más alta que el hueco, el
    //    primer corte limpio empezando por arriba; si es más baja, centrada. Si a ese
    //    tamaño no hay ningún corte limpio, el acercamiento más pequeño que sí lo tenga.
    let inicio = null;
    let T0 = (SH - VH) / 2;
    if (VH >= SH - pb) {
      inicio = { s: 1, L: 0, T: T0 };
    } else {
      const [rx1, ry1] = radios(1);
      for (let t = 0; t <= SH - VH + 0.001; t += 1) {
        if (ventanaOk(1, 0, t, 1, 0, 0, rx1, ry1)) {
          inicio = { s: 1, L: 0, T: t };
          break;
        }
      }
    }
    if (!inicio && !o.desplazar && o.sMax > 1) {
      const r = buscar(1.01, o.sMax, 1, null);
      if (r) inicio = { s: r.s, L: r.L, T: r.T };
    }
    const inicioLimpio = Boolean(inicio);
    if (!inicio) inicio = { s: 1, L: 0, T: VH >= SH - pb ? T0 : 0 };
    T0 = inicio.T;
    const salida = {
      s0: inicio.s, L0: inicio.L, T0, s: inicio.s, L: inicio.L, T: T0,
      deriva: 1, ax: 0, ay: 0, limpio: false, inicioLimpio, Tfin: T0,
    };

    // Desplazamiento (capturas largas sin foco): acaba en el último corte limpio de abajo.
    if (o.desplazar) {
      const [rx1, ry1] = radios(1);
      for (let t = Math.floor(SH - VH); t > T0; t -= 1) {
        if (ventanaOk(1, 0, t, 1, 0, 0, rx1, ry1)) {
          salida.Tfin = t;
          break;
        }
      }
      return salida;
    }

    // 2) Plano final: el acercamiento más grande (hasta sMax, y no menor que el de
    //    partida) que contiene el foco entero, con su aire, y deja los 4 bordes en
    //    franjas sin texto. En un empuje lento, también todo el camino hasta él.
    const desde = o.barrido
      ? { L: inicio.L, T: inicio.T, R: inicio.L + VW / inicio.s, B: inicio.T + VH / inicio.s }
      : null;
    const sMin = Math.max(1, inicio.s);
    const quieto = buscar(Math.max(o.sMax, sMin), sMin, 1, desde);
    let elegido = quieto;
    if (o.deriva && o.deriva > 1) {
      // Se prefiere conservar la deriva si cuesta como mucho 0,04 de acercamiento.
      const tope = quieto ? quieto.s : Math.max(o.sMax, sMin);
      const conDeriva = buscar(tope, quieto ? Math.max(sMin, tope - 0.04) : sMin, o.deriva, null);
      if (conDeriva) elegido = conDeriva;
    }
    if (!elegido) return salida;
    return Object.assign(salida, elegido, { limpio: true });
  };

  // Trabajos de encuadre: se resuelven cuando la captura está cargada. HyperFrames
  // espera a window.__hf.buildReady antes de sacar ningún fotograma.
  const trabajosEncuadre = [];
  window.__neonEncuadres = [];
  const encuadrar = (img, o, aplicar) => {
    trabajosEncuadre.push(async () => {
      let r = null;
      try {
        if (!img.complete) {
          await new Promise((res) => {
            img.addEventListener("load", res, { once: true });
            img.addEventListener("error", res, { once: true });
          });
        }
        try {
          await img.decode();
        } catch (err) {}
        const m = mapaTinta(img);
        if (m) r = buscarEncuadre(m, o);
      } catch (err) {
        r = null;
      }
      // Sin lectura de la captura (p. ej. abierta como file://): quieta, sin zoom.
      if (!r) {
        const T0 = o.VH >= o.SH ? (o.SH - o.VH) / 2 : 0;
        r = { s0: 1, L0: 0, T0, T: T0, Tfin: Math.max(T0, o.SH - o.VH), s: 1, L: 0, deriva: 1, limpio: false, sinMapa: true };
      }
      window.__neonEncuadres.push({ archivo: img.getAttribute("src"), ...r });
      try {
        aplicar(r);
      } catch (err) {}
    });
  };
  // Transformación (origen 0 0) que enseña el plano con esquina L,T a escala s.
  const planoDe = (L, T, s) => ({ x: -L * s, y: -T * s, scale: s });
  const seMueve = (r) => r.s !== r.s0 || Math.abs(r.L - r.L0) >= 0.5 || Math.abs(r.T - r.T0) >= 0.5;
  // </encuadre>

  // Nombre monumental (con logo real si el guion trae uno, o bloque tipográfico puro).
  const construirNombreMonumental = (padre, escala = 1) => {
    const masc = nodo("div", "mascara-nombre", padre);
    masc.setAttribute("data-layout-allow-overflow", "");
    const n = nodo("div", "nombre-monumental", masc);
    const tamBase = V ? Math.min(180, D.app.tam || 150) : Math.min(248, Math.max(150, D.app.tam || 210));
    n.style.fontSize = `${Math.round(tamBase * escala)}px`;
    if (D.app.logo) {
      const img = nodo("img", "", n);
      img.src = D.app.logo;
      img.alt = "";
    }
    nodo("span", "", n, D.app.nombre || "");
    nodo("i", "nombre-cuadro", n);
    return n;
  };

  // =========================================================================
  // CONSTRUCTORES DE ESCENAS
  // =========================================================================
  const escenas = {
    // ---------- 1. GANCHO: Frame 0 ya es miniatura de póster; la promesa parte el lienzo en papel museo
    gancho(sec, e) {
      ponerTemaMarco("oscuro", e.inicio);
      const sup = nodo("div", "gancho-sup", sec);
      agregarReticula(sup);
      const supInner = nodo("div", "gancho-sup-inner", sup);

      const kickerTexto = D.app.subtitulo || D.app.nombre || D.app.autor || "";
      let kicker = null;
      if (kickerTexto) {
        kicker = nodo("div", `gancho-kicker ${D.colores && D.colores.alerta ? "" : "sin-alerta"}`.trim(), supInner);
        nodo("i", "", kicker);
        nodo("span", "", kicker, kickerTexto);
        // Evita duplicar el subtítulo en la barra superior mientras el kicker está en pantalla
        if (D.app.subtitulo) {
          tl.set([meSep, meSub], { opacity: 0 }, 0);
        }
      }

      const f1 = e.frases[0];
      const fPromesa = e.frases.find((f) => f.promesa) || e.frases[1] || null;
      const otras = e.frases.filter((f) => f !== f1 && f !== fPromesa);

      if (f1) {
        const tam1 = V
          ? Math.min(126, Math.max(88, Math.round(f1.tam * 0.96)))
          : Math.min(156, Math.max(108, Math.round(f1.tam * 0.94)));
        const n1 = construirFrase(f1, supInner, { alerta: true, tamOverride: tam1 });
        // FRAME 0 TERMINADO: opacidad 1 en t=0, solo un asentamiento óptico limpio sin vacío inicial.
        tl.fromTo(
          n1,
          { scale: 1.028 },
          { scale: 1, duration: 0.3, ease: "expo.out", transformOrigin: "0% 50%" },
          e.inicio
        );
      }

      // Frases intermedias si alguien pone más de 2 frases en el gancho
      otras.forEach((fo) => {
        const no = construirFrase(fo, supInner, { tamOverride: Math.min(92, fo.tam) });
        tl.set(no, { opacity: 0, y: 24 }, 0);
        tl.to(no, { opacity: 1, y: 0, duration: 0.32, ease: "expo.out" }, fo.inicio);
      });

      if (fPromesa) {
        const tP = fPromesa.inicio;
        const inf = nodo("div", "gancho-inf sobre-papel", sec);
        const grid = nodo("div", "gancho-inf-grid", inf);
        const colTxt = nodo("div", "gancho-promesa-col", grid);

        const ey = nodo("div", "gancho-eyebrow", colTxt);
        nodo("i", "", ey);
        nodo("span", "", ey, D.app.nombre ? D.app.nombre.toUpperCase() : "HOY");

        const mascP = nodo("div", "gancho-promesa-mascara", colTxt);
        const tieneVisor = Boolean(primeraCaptura);
        const tamP = V
          ? Math.min(96, Math.max(76, Math.round(fPromesa.tam * 0.84)))
          : tieneVisor
          ? Math.min(104, Math.max(82, Math.round(fPromesa.tam * 0.72)))
          : Math.min(132, Math.max(92, Math.round(fPromesa.tam * 0.9)));
        const nP = construirFrase(fPromesa, mascP, { alerta: false, tamOverride: tamP });

        // Parte superior se repliega con elegancia para dejar visible la frase 1 arriba
        tl.set(sup, { height: "100%" }, 0);
        tl.to(sup, { height: V ? "38%" : "43%", duration: 0.42, ease: "expo.out" }, tP);
        tl.to(
          supInner,
          { scale: V ? 0.72 : 0.64, opacity: 0.52, duration: 0.42, ease: "expo.out" },
          tP
        );
        if (kicker) {
          tl.to(kicker, { opacity: 0, y: -12, duration: 0.22, ease: "power2.in" }, tP);
          if (D.app.subtitulo) {
            tl.to(meSep, { opacity: 0.32, duration: 0.24 }, tP + 0.14);
            tl.to(meSub, { opacity: 0.72, duration: 0.24 }, tP + 0.14);
          }
        }

        // Hoja inferior de papel museo entra de abajo arriba sin salto
        tl.set(inf, { yPercent: 102 }, 0);
        tl.to(inf, { yPercent: 0, duration: 0.42, ease: "expo.out" }, tP);

        // Titular de promesa sale de su máscara horizontal
        tl.set(nP, { yPercent: 108 }, 0);
        tl.to(nP, { yPercent: 0, duration: 0.38, ease: "expo.out" }, tP + 0.06);
        tl.set(ey, { opacity: 0, x: -18 }, 0);
        tl.to(ey, { opacity: 1, x: 0, duration: 0.28, ease: "power3.out" }, tP + 0.08);

        // En la parte baja del marco cambiamos a polaridad "partido" (arriba claro sobre oscuro, abajo tinta sobre papel)
        ponerTemaMarco("partido", tP + 0.06);

        // Visor anticipo con la 1ª captura real (aparece antes del segundo 3 en el hueco musical)
        if (tieneVisor) {
          const colV = nodo("div", "gancho-visor-col", grid);
          agregarEsquinasExternas(colV);
          const visor = nodo("div", "gancho-visor", colV);
          const barra = nodo("div", "gancho-visor-barra", visor);
          const izq = nodo("div", "gv-izq", barra);
          nodo("i", "gv-dot", izq);
          nodo("span", "", izq, `${(D.app.nombre || "APP").toUpperCase()} · APP REAL`);
          nodo("span", "", barra, "01");

          const imgWrap = nodo("div", "gancho-visor-imgwrap", visor);
          const img = nodo("img", "", imgWrap);
          img.src = primeraCaptura.archivo;
          img.alt = "";

          // Si el tiempo da margen (p. ej. 3.75 s), entra en el compás de respiro (~tP + 0.935 -> 1.875 s)
          const tVisor = Math.min(tP + 0.935, Math.max(tP + 0.28, e.inicio + e.dur - 1.55));
          tl.set(colV, { opacity: 0, y: 20 }, 0);
          tl.to(colV, { opacity: 1, y: 0, duration: 0.36, ease: "expo.out" }, tVisor);
          tl.set(visor, { clipPath: "inset(100% 0% 0% 0%)" }, 0);
          tl.to(
            visor,
            { clipPath: "inset(0% 0% 0% 0%)", duration: 0.44, ease: "expo.out" },
            tVisor
          );
          // Micro-empuje óptico hacia el foco mientras la música prepara el drop, hasta
          // 1.08x y solo si el plano de llegada no corta ningún texto (si no, se queda quieto).
          // Hueco visible: columna de 676x432 (936x540 en vertical) menos borde y barra.
          const gw = V ? 933 : 673;
          const gh = V ? 509 : 401;
          if (primeraCaptura.w && primeraCaptura.h) {
            const gsh = (gw * primeraCaptura.h) / primeraCaptura.w;
            tl.set(img, { x: 0, y: gsh < gh ? (gh - gsh) / 2 : 0, scale: 1 }, 0);
            encuadrar(
              img,
              { SW: gw, SH: gsh, VW: gw, VH: gh, foco: primeraCaptura.foco || null, sMax: 1.08, deriva: 1, barrido: true },
              (r) => {
                const inicio = planoDe(r.L0, r.T0, r.s0);
                tl.set(img, inicio, tVisor);
                if (!seMueve(r)) return;
                tl.fromTo(
                  img,
                  inicio,
                  {
                    x: -r.L * r.s,
                    y: -r.T * r.s,
                    scale: r.s,
                    duration: Math.max(0.6, e.inicio + e.dur - tVisor),
                    ease: "sine.inOut",
                    immediateRender: false,
                  },
                  tVisor + 0.1
                );
              }
            );
          }
        }
      }
    },

    // ---------- 2. PROBLEMA: filas editoriales numeradas con barra de acento
    problema(sec, e) {
      ponerTemaMarco("oscuro", e.inicio);
      agregarReticula(sec);
      const lista = nodo("div", "problema-lista", sec);
      const filas = e.frases.map((f, idx) => {
        const fila = nodo("div", "problema-fila", lista);
        nodo("span", "problema-num", fila, String(idx + 1).padStart(2, "0"));
        const txt = nodo("div", "problema-txt", fila);
        const tam = Math.min(V ? 66 : 74, Math.max(44, Math.round(f.tam * 0.85)));
        construirFrase(f, txt, { tamOverride: tam });
        tl.set(fila, { opacity: 0, x: -34 }, 0);
        tl.to(fila, { opacity: 1, x: 0, duration: 0.36, ease: "expo.out" }, f.inicio);
        return fila;
      });
      e.frases.forEach((f, i) => {
        if (i) {
          tl.to(filas.slice(0, i), { opacity: 0.3, duration: 0.26, ease: "power2.out" }, f.inicio);
        }
      });
    },

    // ---------- 3. GIRO: impacto en color acento + nombre monumental saliendo de máscara
    giro(sec, e) {
      ponerTemaMarco("acento", e.inicio);
      agregarReticula(sec, "giro-reticula");
      const centro = nodo("div", "giro-centro", sec);

      const hayFrases = e.frases && e.frases.length > 0;
      if (hayFrases) {
        const wrapF = nodo("div", "giro-frases", centro);
        e.frases.forEach((f) => {
          const nf = construirFrase(f, wrapF, { tamOverride: Math.min(64, Math.max(42, f.tam)) });
          tl.set(nf, { opacity: 0, y: 24 }, 0);
          tl.to(nf, { opacity: 1, y: 0, duration: 0.32, ease: "expo.out" }, f.inicio);
        });
      } else if (D.app.subtitulo) {
        const ey = nodo("div", "giro-eyebrow", centro);
        nodo("i", "", ey);
        nodo("span", "", ey, D.app.subtitulo);
        nodo("i", "", ey);
        tl.set(ey, { opacity: 0, y: 14 }, 0);
        tl.to(ey, { opacity: 0.9, y: 0, duration: 0.28, ease: "expo.out" }, e.inicio + 0.04);
      }

      const nom = construirNombreMonumental(centro, V ? 1.05 : 1.08);
      const tNom = hayFrases
        ? Math.min(e.frases[e.frases.length - 1].inicio + 0.25, e.inicio + e.dur * 0.38)
        : e.inicio + 0.02;
      tl.set(nom, { yPercent: 112, scale: 0.95, transformOrigin: "50% 60%" }, 0);
      tl.to(
        nom,
        { yPercent: 0, scale: 1, duration: 0.38, ease: "expo.out" },
        tNom
      );
    },

    // ---------- 4. PRODUCTO: galería en papel museo, sin barra Safari, con cámara y retícula óptica
    producto(sec, e) {
      ponerTemaMarco("claro", e.inicio);

      nodo("div", "prod-rail-linea", sec);
      const N = e.capturas.length;

      e.capturas.forEach((c, k) => {
        const g = geometriaVisor(c);
        const esUltima = k === N - 1;
        const sigInicio = !esUltima ? e.capturas[k + 1].inicio : e.inicio + e.dur;

        // ---- columna izquierda editorial (número + titular + barras de progreso)
        const ley = nodo("div", "prod-leyenda sobre-papel", sec);
        const ind = nodo("div", "prod-indice", ley);
        nodo("span", "prod-indice-actual", ind, String(k + 1).padStart(2, "0"));
        nodo("span", "prod-indice-total", ind, `/ ${String(N).padStart(2, "0")}`);
        nodo("div", "prod-divisor", ley);

        if (c.frase) {
          const tamF = V
            ? Math.min(72, Math.max(54, Math.round(c.frase.tam * 0.92)))
            : Math.min(72, Math.max(50, Math.round(c.frase.tam * 1.04)));
          construirFrase(c.frase, ley, { tamOverride: tamF });
        }

        const pasos = nodo("div", "prod-pasos", ley);
        for (let j = 0; j < N; j++) {
          const estado = j < k ? "hecho" : j > k ? "pendiente" : "activo";
          const p = nodo("div", `prod-paso ${estado}`, pasos);
          const pf = nodo("div", "prod-paso-fill", p);
          if (j === k) {
            tl.fromTo(
              pf,
              { scaleX: 0 },
              { scaleX: 1, duration: c.dur, ease: "none" },
              c.inicio
            );
          }
        }

        // ---- visor arquitectónico de la captura real
        const wrap = nodo("div", "visor-wrap", sec);
        Object.assign(wrap.style, {
          left: `${g.x}px`,
          top: `${g.y}px`,
          width: `${g.w}px`,
          height: `${g.h}px`,
        });
        if (c.marco !== "movil") {
          agregarEsquinasExternas(wrap);
        }

        const caja = nodo("div", `visor-caja ${c.marco === "movil" ? "movil" : ""}`.trim(), wrap);
        if (c.marco !== "movil" && c.marco !== "ninguno") {
          const barra = nodo("div", "visor-barra", caja);
          barra.setAttribute("data-layout-ignore", "");
          const bIzq = nodo("div", "visor-barra-izq", barra);
          nodo("i", "", bIzq);
          nodo("span", "", bIzq, `${(D.app.nombre || "APP").toUpperCase()} · ${String(k + 1).padStart(2, "0")}/${String(N).padStart(2, "0")}`);
          nodo("span", "visor-barra-der", barra, D.app.enlace || "REAL UI");
        }

        const vista = nodo("div", "visor-vista", caja);
        if (c.archivo && c.w && c.h) {
          const ih = (g.vw * c.h) / c.w;
          // Escenario interno que contiene la imagen Y la retícula de foco (se mueven juntos al píxel)
          const stage = nodo("div", "visor-escena-img", vista);
          Object.assign(stage.style, { width: `${g.vw}px`, height: `${ih}px` });
          stage.setAttribute("data-layout-allow-overflow", "");

          const img = nodo("img", "", stage);
          img.src = c.archivo;
          img.alt = "";

          // Centrado vertical inicial si la imagen es más baja que el visor, o arriba si es más alta
          const yBase = ih < g.vh ? Math.round((g.vh - ih) / 2) : 0;
          tl.set(stage, { x: 0, y: yBase, scale: 1 }, 0);

          const tCam = c.inicio + 0.34;
          const durCam = Math.min(0.88, Math.max(0.45, c.dur * 0.42));
          // Hueco visible real del visor (sin su borde de 1.5 px; el móvil lleva el borde fuera)
          const hueco = c.marco === "movil" ? { VW: g.vw, VH: g.vh } : { VW: g.vw - 3, VH: g.vh - 3 };

          if (c.foco && c.foco.length === 4) {
            const [fx, fy, fw, fh] = c.foco;
            // Retícula óptica clavada en las coordenadas normalizadas exactas del foco
            const ret = nodo("div", "foco-reticula", stage);
            Object.assign(ret.style, {
              left: `${fx * g.vw}px`,
              top: `${fy * ih}px`,
              width: `${fw * g.vw}px`,
              height: `${fh * ih}px`,
            });
            ["fe1", "fe2", "fe3", "fe4"].forEach((fe) => nodo("i", `fe ${fe}`, ret));

            // Zoom óptico controlado: este es el acercamiento máximo que se busca. El plano
            // final lo elige buscarEncuadre: contiene el foco y no corta ningún texto por un
            // borde; si para eso hay que acercar menos (o nada), acerca menos (o nada).
            const esRetina = c.w >= 2000;
            const esBandaAncha = fw > 0.6;
            const maxS = esBandaAncha ? 1.26 : esRetina ? 1.42 : 1.32;
            const idealS = esBandaAncha
              ? Math.min(0.95 / fw, 0.78 / Math.max(0.18, fh))
              : Math.min(0.76 / Math.max(0.18, fw), 0.72 / Math.max(0.18, fh));
            const sMax = Math.max(1.16, Math.min(maxS, idealS));

            encuadrar(
              img,
              { SW: g.vw, SH: ih, ...hueco, foco: c.foco, sMax, deriva: 1.022 },
              (r) => {
                const inicio = planoDe(r.L0, r.T0, r.s0);
                const fin = planoDe(r.L, r.T, r.s);
                tl.set(stage, inicio, c.inicio);
                if (seMueve(r)) {
                  tl.fromTo(stage, inicio, { ...fin, duration: durCam, ease: "power3.inOut", immediateRender: false }, tCam);
                }
                // Micro-deriva suave tras el encuadre para mantener vida óptica, fija en el
                // punto que deja los bordes en franjas sin texto (si no lo hay, no hay deriva)
                if (r.deriva > 1) {
                  const resto = Math.max(0.3, c.inicio + c.dur - (tCam + durCam) - 0.15);
                  tl.fromTo(
                    stage,
                    fin,
                    {
                      scale: r.s * r.deriva,
                      x: fin.x + r.ax * r.s * (1 - r.deriva),
                      y: fin.y + r.ay * r.s * (1 - r.deriva),
                      duration: resto,
                      ease: "none",
                      immediateRender: false,
                    },
                    tCam + durCam
                  );
                }
              }
            );

            // Retícula de foco se fija justo cuando el zoom termina de encuadrar
            tl.set(ret, { opacity: 0, scale: 1.09, transformOrigin: "50% 50%" }, 0);
            tl.to(
              ret,
              { opacity: 1, scale: 1, duration: 0.34, ease: "expo.out" },
              tCam + durCam * 0.42
            );
          } else if (c.desplazar && ih > g.vh + 8) {
            // Desplazamiento de arriba abajo: empieza y acaba en cortes sin texto
            encuadrar(
              img,
              { SW: g.vw, SH: ih, ...hueco, foco: null, sMax: 1, deriva: 1, desplazar: true },
              (r) => {
                tl.set(stage, { x: 0, y: -r.T0, scale: 1 }, c.inicio);
                if (r.Tfin - r.T0 < 1) return;
                tl.fromTo(
                  stage,
                  { x: 0, y: -r.T0, scale: 1 },
                  { x: 0, y: -r.Tfin, scale: 1, duration: Math.max(0.6, c.dur - 0.8), ease: "sine.inOut", immediateRender: false },
                  tCam
                );
              }
            );
          } else {
            // Empuje lento hacia el centro, hasta 1.045x y solo si no corta texto
            encuadrar(
              img,
              { SW: g.vw, SH: ih, ...hueco, foco: null, sMax: 1.045, deriva: 1, barrido: true },
              (r) => {
                const inicio = planoDe(r.L0, r.T0, r.s0);
                tl.set(stage, inicio, c.inicio);
                if (!seMueve(r)) return;
                tl.fromTo(
                  stage,
                  inicio,
                  { ...planoDe(r.L, r.T, r.s), duration: c.dur, ease: "none", immediateRender: false },
                  c.inicio
                );
              }
            );
          }
        } else {
          nodo("div", "falta", vista, "aquí va una captura");
        }

        // ---- entrada y salida limpia de cada captura (preserva las 4 esquinas exteriores en todas)
        const tLey = c.frase ? Math.min(c.frase.inicio, c.inicio + 0.08) : c.inicio + 0.04;
        if (k === 0) {
          tl.set(wrap, { opacity: 0, y: 42, scale: 0.975 }, 0);
          tl.to(wrap, { opacity: 1, y: 0, scale: 1, duration: 0.44, ease: "expo.out" }, c.inicio);
          tl.set(ley, { opacity: 0, y: 26 }, 0);
          tl.to(ley, { opacity: 1, y: 0, duration: 0.38, ease: "expo.out" }, tLey);
        } else {
          tl.set(wrap, { opacity: 0, y: 26 }, 0);
          tl.to(wrap, { opacity: 1, y: 0, duration: 0.36, ease: "expo.out" }, c.inicio);
          tl.set(caja, { clipPath: "inset(100% 0% 0% 0%)" }, 0);
          tl.to(caja, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.42, ease: "expo.out" }, c.inicio);
          tl.set(ley, { opacity: 0, y: 28 }, 0);
          tl.to(ley, { opacity: 1, y: 0, duration: 0.34, ease: "expo.out" }, tLey);
        }

        if (!esUltima) {
          tl.to(wrap, { opacity: 0, y: -24, scale: 0.98, duration: 0.24, ease: "power2.in" }, sigInicio - 0.22);
          tl.to(ley, { opacity: 0, y: -18, duration: 0.22, ease: "power2.in" }, sigInicio - 0.22);
        }
      });
    },

    // ---------- 5. CIERRE: obsidiana limpia, nombre monumental, CTA recto y clic táctil
    cierre(sec, e) {
      ponerTemaMarco("oscuro", e.inicio);

      agregarReticula(sec);
      const centro = nodo("div", "cierre-centro", sec);

      const nom = construirNombreMonumental(centro, V ? 0.92 : 0.84);
      tl.set(nom, { yPercent: 110 }, 0);
      tl.to(nom, { yPercent: 0, duration: 0.46, ease: "expo.out" }, e.inicio + 0.04);

      const regla = nodo("div", "cierre-regla", centro);
      tl.set(regla, { scaleX: 0 }, 0);
      tl.to(regla, { scaleX: 1, duration: 0.4, ease: "expo.out" }, e.inicio + 0.14);

      e.frases.forEach((f) => {
        const nf = construirFrase(f, centro, { tamOverride: Math.min(V ? 56 : 58, Math.max(40, Math.round(f.tam * 0.72))) });
        tl.set(nf, { opacity: 0, y: 20 }, 0);
        tl.to(nf, { opacity: 1, y: 0, duration: 0.36, ease: "expo.out" }, Math.min(f.inicio, e.inicio + 0.28));
      });

      if (D.app.enlace) {
        const ctaWrap = nodo("div", "cierre-cta-wrap", centro);
        const cta = nodo("div", "cierre-cta", ctaWrap);
        nodo("span", "cierre-cta-url", cta, D.app.enlace);
        nodo("span", "cierre-cta-flecha", cta, "↗");
        const onda = nodo("i", "cierre-onda", ctaWrap);

        // Sincronizado con el efecto "aparece" de trailer.py (e.inicio + 0.9)
        const tBtn = e.inicio + 0.88;
        tl.set(cta, { clipPath: "inset(0% 100% 0% 0%)", opacity: 0 }, 0);
        tl.to(cta, { clipPath: "inset(0% 0% 0% 0%)", opacity: 1, duration: 0.38, ease: "expo.out" }, tBtn);
        tl.set(onda, { opacity: 0, scale: 1 }, 0);

        // Sincronizado con el efecto "clic" de trailer.py (e.inicio + D.clic_cierre)
        const tClic = e.inicio + (D.clic_cierre || 2.6);
        if (D.clic_cierre && tClic < e.inicio + e.dur - 0.32) {
          const cur = nodo("div", "cierre-cursor", ctaWrap);
          cur.innerHTML =
            '<svg viewBox="0 0 24 24" width="58" height="58"><path d="M4.5 2.5l14.5 8.2-6.3 1.7-2.8 6.9z" fill="#f4f1ea" stroke="#0b0b0d" stroke-width="1.5" stroke-linejoin="round"/></svg>';
          tl.set(cur, { opacity: 0, x: 220, y: 180, scale: 1 }, 0);
          tl.to(cur, { opacity: 1, duration: 0.18 }, tClic - 0.68);
          tl.to(cur, { x: 0, y: 0, duration: 0.62, ease: "power3.inOut" }, tClic - 0.68);
          tl.to(cur, { scale: 0.84, duration: 0.07, yoyo: true, repeat: 1 }, tClic);
          tl.to(cta, { scale: 0.955, duration: 0.08, yoyo: true, repeat: 1 }, tClic);
          tl.fromTo(
            onda,
            { opacity: 0.85, scale: 1 },
            { opacity: 0, scale: 1.24, duration: 0.45, ease: "power2.out", immediateRender: false },
            tClic
          );
        }
      }

      if (D.app.autor) {
        const a = nodo("div", "cierre-autor", sec, D.app.autor);
        tl.set(a, { opacity: 0 }, 0);
        tl.to(a, { opacity: 0.55, duration: 0.4 }, e.inicio + 1.1);
      }
    },

    // ---------- 6. TEXTO LIBRE
    texto(sec, e) {
      ponerTemaMarco("oscuro", e.inicio);
      agregarReticula(sec);
      const b = nodo("div", "texto-bloque", sec);
      e.frases.forEach((f) => {
        const nf = construirFrase(f, b);
        tl.set(nf, { opacity: 0, y: 24 }, 0);
        tl.to(nf, { opacity: 1, y: 0, duration: 0.34, ease: "expo.out" }, f.inicio);
      });
    },
  };

  // Geometría del visor de producto (aprovecha al máximo el lienzo editorial)
  function geometriaVisor(c) {
    const barra = c.marco === "movil" || c.marco === "ninguno" ? 0 : 32;
    if (c.marco === "movil") {
      const vw = V ? 440 : 360;
      const vh = Math.round(vw * 2.02);
      const w = vw + 24;
      const h = vh + 24;
      return V
        ? { vw, vh, w, h, x: Math.round((1080 - w) / 2), y: 540 }
        : { vw, vh, w, h, x: Math.round(1236 - w / 2), y: Math.round((1080 - h) / 2) };
    }
    if (V) {
      const vw = 948;
      const vh = 960;
      return { vw, vh, w: vw, h: vh + barra, x: 66, y: 560 };
    }
    // Horizontal 1920x1080: área derecha de 620 a 1836 -> ancho 1216 px, alto 874 px (ratio ~1.39, ideal para 4:3 y 16:10!)
    const vw = 1212;
    const vh = 842;
    return { vw, vh, w: vw, h: vh + barra, x: 624, y: Math.round(64 + (964 - (vh + barra)) / 2) };
  }

  // Construir todas las escenas
  const secciones = document.querySelectorAll("#escenario > .escena");
  D.escenas.forEach((e, i) => {
    (escenas[e.tipo] || escenas.texto)(secciones[i], e);
  });

  // Transiciones con cortina arquitectónica + golpe óptico SOLO al empezar cada escena
  const cortina = document.getElementById("cortina");
  tl.set(cortina, { opacity: 0, yPercent: 102 }, 0);

  D.escenas.forEach((e, i) => {
    if (!i) return;
    const colorCortina =
      e.tipo === "giro"
        ? D.colores.acento || "#1456f5"
        : e.tipo === "producto"
        ? D.colores.acento || "#1456f5"
        : D.colores.fondo || "#0b0b0d";

    // Barrido ultrarrápido centrado en e.inicio (en el giro desaparece justo en e.inicio porque el fondo ya es acento)
    const tIn = Math.max(0.05, e.inicio - 0.09);
    tl.set(cortina, { backgroundColor: colorCortina, opacity: 1, yPercent: 102 }, tIn);
    tl.to(cortina, { yPercent: 0, duration: 0.09, ease: "power3.in" }, tIn);
    if (e.tipo === "giro") {
      tl.set(cortina, { opacity: 0, yPercent: 102 }, e.inicio);
    } else {
      tl.to(cortina, { yPercent: -102, duration: 0.13, ease: "expo.out" }, e.inicio);
      tl.set(cortina, { opacity: 0, yPercent: 102 }, e.inicio + 0.14);
    }

    // Golpe de cámara contenido SOLO al iniciar la escena (más firme en el giro)
    const s = e.tipo === "giro" ? 1.038 : 1.018;
    tl.fromTo(
      "#escenario",
      { scale: s },
      { scale: 1, duration: e.tipo === "giro" ? 0.42 : 0.3, ease: "expo.out", immediateRender: false },
      e.inicio
    );
  });

  tl.set({}, {}, D.total);

  window.__timelines = window.__timelines || {};
  window.__timelines["main"] = tl;
  tl.seek(0);

  // Encuadres limpios: HyperFrames no saca ningún fotograma hasta que esta promesa se
  // cumple. Nunca falla: si una captura no se puede leer, se queda quieta.
  const encuadresListos = Promise.all(trabajosEncuadre.map((t) => t())).then(
    () => {
      try {
        const t = tl.time();
        tl.seek(D.total, true);
        tl.seek(t, true);
      } catch (err) {}
    },
    () => {}
  );
  window.__hf = window.__hf || {};
  window.__hf.buildReady = window.__hf.buildReady || {};
  window.__hf.buildReady["neon-encuadre"] = encuadresListos;
})();
