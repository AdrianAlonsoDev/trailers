// Estilo «oscuridad a luz» del kit de tráilers.
// Lo malo, a oscuras y en rojo: el logo de la app en rojo late detrás de una frase enorme, con
// fallos de señal, y la promesa se cuela a mitad del gancho en un par de destellos de luz. Una mano
// tapa la cámara, un instante de negro, y al quitarla entra la luz con la app de verdad. Al final el
// rojo vuelve a pelear dos veces y la imagen se apaga como una tele vieja.
// Todo sale de window.TRAILER (lo escribe trailer.py) y va en una línea de tiempo de GSAP en pausa que
// HyperFrames recorre fotograma a fotograma: nada de azar ni de medir el DOM.
(() => {
  const D = window.TRAILER;
  const V = D.formato === "vertical";
  const W = D.W;
  const H = D.H;
  const O = D.opciones || {};
  const C = D.colores || {};
  const root = document.getElementById("root");
  // ¿la luz es clara (papel, crema)? Entonces su texto va en tinta, no en blanco
  const claro = (hex) => {
    const m = /^#?([0-9a-f]{6})$/i.exec(hex || "");
    if (!m) return false;
    const n = parseInt(m[1], 16);
    const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => {
      v /= 255;
      return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.5;
  };
  const luzClara = !O.fondo_luz && claro(C.luz);
  const colores = {
    oscuro: C.oscuro || "#050505",
    rojo: C.rojo || "#ff2a2a",
    "rojo-claro": C["rojo-claro"] || "#ff4a4a",
    luz: C.luz || "#1f7bea", // la parte buena: no hereda el acento, que puede ser rojo
    "luz-2": C["luz-2"] || (luzClara ? C.luz : "#0b4bb0"),
    texto: C.texto || "#f4f3ef",
    tinta: C.tinta || "#111111",
  };
  for (const [k, v] of Object.entries(colores)) {
    root.style.setProperty(`--${k}`, v);
    document.documentElement.style.setProperty(`--${k}`, v);
  }
  if (luzClara) root.classList.add("luz-clara");
  const tl = gsap.timeline({ paused: true });
  const FPS = 30;

  const nodo = (tag, cls, padre, texto) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (texto != null) n.textContent = texto;
    if (padre) padre.appendChild(n);
    return n;
  };
  // una frase en líneas (.ln) de palabras (.w); *así* va en la clase "a"
  const lineas = (f) => {
    const out = [[]];
    (f.palabras || []).forEach((p) => (p.br ? out.push([]) : out[out.length - 1].push(p)));
    return out.filter((l) => l.length);
  };
  const pintar = (padre, ls, cls = "") => {
    const n = nodo("div", cls, padre);
    ls.forEach((l) => {
      const ln = nodo("span", "ln", n);
      l.forEach((p, i) => {
        if (i) ln.appendChild(document.createTextNode(" "));
        const w = nodo("span", "w", ln);
        p.s.forEach(([t, a]) => (a ? nodo("span", "a", w, t) : w.appendChild(document.createTextNode(t))));
      });
    });
    return n;
  };
  // texto suelto con *acento* (para los textos que añade un cambio)
  const palabrasDe = (texto) => {
    let acento = false;
    return texto.split(/\s+/).filter(Boolean).map((w) => ({
      s: w.split("*").map((t, i) => {
        if (i) acento = !acento;
        return [t, acento];
      }).filter(([t]) => t),
    }));
  };

  // ---------------------------------------------------------------- las escenas y el compás
  const E = D.escenas;
  const gancho = E.find((e) => e.tipo === "gancho") || E[0];
  const giro = E.find((e) => e.tipo === "giro");
  const productos = E.filter((e) => e.tipo === "producto");
  const cierre = E.find((e) => e.tipo === "cierre");
  const finGancho = gancho.inicio + gancho.dur;
  const R = giro ? giro.inicio + giro.dur : finGancho; // la luz: la mano se aparta
  const TOCA = giro ? giro.inicio : Math.max(0.6, R - 0.45); // la mano llega a la cámara
  const PULSO = 60 / ((D.sonido && D.sonido.bpm) || 129);
  // los golpes de la canción, contados hacia atrás desde la luz (el drop cae justo en R)
  const golpes = [];
  for (let t = R - PULSO; t > 0.05; t -= PULSO) golpes.unshift(+t.toFixed(3));
  const capturas = productos.flatMap((e) => e.capturas.map((c) => ({ ...c, escena: e })));
  const promesa = [...E.flatMap((e) => e.frases), ...capturas.map((c) => c.frase).filter(Boolean)].find((f) => f.promesa);

  // ---------------------------------------------------------------- las capas
  const escenario = document.getElementById("escenario");
  const tv = nodo("div", "", escenario);
  tv.id = "tv";
  const mundo = nodo("div", "", tv);
  mundo.id = "mundo";
  const capa = (id) => {
    const n = nodo("div", "capa", mundo);
    n.id = id;
    return n;
  };
  const luz = capa("luz");
  const app = capa("app");
  const fin = capa("cierre");
  const oscuro = capa("oscuro");
  const destello = capa("destello");
  const fx = capa("fx");
  const negro = capa("negro");
  const manoCapa = capa("mano");
  const blanco = capa("blanco");
  const tvBlanco = nodo("div", "", tv);
  tvBlanco.id = "tv-blanco";
  const tvLinea = nodo("div", "", escenario);
  tvLinea.id = "tv-linea";
  const tvPunto = nodo("div", "", escenario);
  tvPunto.id = "tv-punto";

  // el logo de la app como máscara: en rojo es su gemelo malo; en blanco, el bueno
  const gemelo = (padre, cls = "") => {
    const g = nodo("div", `gemelo ${cls}`, padre);
    if (D.app.logo) {
      g.style.webkitMaskImage = `url("${D.app.logo}")`;
      g.style.maskImage = `url("${D.app.logo}")`;
    } else g.classList.add("sin-logo");
    return g;
  };
  const fondo = (padre) => {
    const f = nodo("div", "fondo", padre);
    if (O.fondo_luz) {
      const img = nodo("img", "", f);
      img.src = O.fondo_luz;
      img.alt = "";
    }
    nodo("div", "grano", padre);
    return f;
  };
  const cabecera = (padre, izq, der) => {
    const c = nodo("div", "cabecera", padre);
    const a = nodo("span", "", c);
    nodo("i", "", a);
    a.appendChild(document.createTextNode(izq || ""));
    nodo("span", "", c, der || "");
    return c;
  };

  // ---------------------------------------------------------------- fallos de señal
  let semilla = 11;
  const azar = () => (semilla = (semilla * 16807) % 2147483647) / 2147483647;
  const barras = [170, 395, 560, 702, 880].map((y, i) => {
    const b = nodo("div", "barra", fx);
    b.style.top = `${(y / 1080) * H}px`;
    b.style.height = `${[10, 22, 6, 16, 8][i]}px`;
    return b;
  });
  const barrido = nodo("div", "barrido", fx);
  nodo("div", "grano", fx).style.opacity = 0.32;
  const vineta = nodo("div", "vineta", fx);
  const pulso = nodo("div", "pulso", fx);
  // unos fotogramas de señal rota: las barras saltan, los cortes se mueven y lo demás tiembla
  const fallo = (t, n = 5, cortes = [], tiembla = []) => {
    for (let k = 0; k < n; k++) {
      const at = t + k / FPS;
      barras.forEach((b) => tl.set(b, { opacity: azar() > 0.45 ? 0.85 : 0, x: (azar() - 0.5) * 260, scaleY: 0.4 + azar() * 2.6 }, at));
      cortes.forEach((s) => tl.set(s, { opacity: azar() > 0.35 ? 1 : 0, x: (azar() - 0.5) * 70 }, at));
      tiembla.forEach((s) => tl.set(s, { x: (azar() - 0.5) * 44 }, at));
    }
    const fin = t + n / FPS;
    tl.set(barras, { opacity: 0, x: 0, scaleY: 1 }, fin);
    cortes.forEach((s) => tl.set(s, { opacity: 0, x: 0 }, fin));
    tiembla.forEach((s) => tl.set(s, { x: 0 }, fin));
  };

  // ---------------------------------------------------------------- 1. lo oscuro
  cabecera(oscuro, D.app.autor || "", O.lema || "");
  const L = V ? { x: W / 2, y: 1260, s: 520 } : { x: 1560, y: 560, s: 400 };
  const latido = nodo("div", "", oscuro);
  latido.id = "latido";
  Object.assign(latido.style, { left: `${L.x - L.s / 2}px`, top: `${L.y - L.s / 2}px`, width: `${L.s}px`, height: `${L.s}px` });
  nodo("div", "halo", latido);
  const gemeloRojo = gemelo(latido);

  const tamGancho = Math.min(V ? 136 : 168, ...gancho.frases.map((f) => f.tam_estilo || 999));
  const bloque = nodo("div", "texto-oscuro", oscuro);
  bloque.style.fontSize = `${tamGancho}px`;
  const lineasGancho = gancho.frases.map((f) => lineas(f));
  const nLineas = lineasGancho.reduce((a, l) => a + l.length, 0);
  bloque.style.top = `${(V ? 560 : H / 2 + 10) - (nLineas * tamGancho * 0.96) / 2}px`;
  if (V) bloque.style.left = "80px";
  const frasesGancho = gancho.frases.map((f, i) => pintar(bloque, lineasGancho[i]));
  const caret = nodo("span", "caret", frasesGancho[0].lastChild);
  tl.to(caret, { opacity: 0, duration: 0.01, repeat: 5, yoyo: true, repeatDelay: 0.22 }, 0.15);
  // los cortes rojos de la primera frase, para los fallos de señal
  const nl0 = lineasGancho[0].length;
  const ult = nl0 > 1 ? (100 * (nl0 - 1)) / nl0 : 0; // dónde empieza la última línea, en %
  const tajos = (nl0 > 1 ? [[ult + 6, 18], [ult + 24, 2]] : [[14, 70], [58, 26]]).map(([a, b]) => {
    const t = pintar(oscuro, lineasGancho[0], "tajo texto-oscuro");
    Object.assign(t.style, { fontSize: `${tamGancho}px`, top: bloque.style.top, left: bloque.style.left || "110px", clipPath: `inset(${a}% 0 ${b}% 0)` });
    return t;
  });

  // la primera frase ya está en el fotograma 0; las demás entran rompiendo la señal
  gancho.frases.forEach((f, i) => {
    if (!i) return;
    const n = frasesGancho[i];
    tl.set(n, { opacity: 0 }, 0);
    fallo(f.inicio - 0.06, 4, tajos, [bloque]);
    tl.set(n, { opacity: 1, x: 22 }, f.inicio);
    tl.set(n, { x: -12 }, f.inicio + 1 / FPS);
    tl.set(n, { x: 0 }, f.inicio + 2 / FPS);
    tl.set(caret, { opacity: 0 }, f.inicio); // el cursor se queda en la primera frase y se apaga
  });

  // si el guion trae escenas «problema», se dicen a oscuras, cada una en lugar de lo anterior
  let previo = bloque;
  E.filter((e) => e.tipo === "problema" && e.frases.length).forEach((pe) => {
    const lsP = pe.frases.map((f) => lineas(f));
    const nP = lsP.reduce((a, l) => a + l.length, 0);
    const tamP = Math.min(V ? 112 : 128, ...pe.frases.map((f) => f.tam_estilo || 999));
    const blk = nodo("div", "texto-oscuro", oscuro);
    Object.assign(blk.style, { fontSize: `${tamP}px`, top: `${(V ? 560 : H / 2 + 10) - (nP * tamP * 0.96) / 2}px` });
    if (V) blk.style.left = "80px";
    const nodos = pe.frases.map((f, i) => pintar(blk, lsP[i]));
    tl.set(blk, { opacity: 0 }, 0);
    fallo(pe.inicio - 0.06, 4, [], [previo]);
    tl.set(previo, { opacity: 0 }, pe.inicio);
    tl.set(blk, { opacity: 1 }, pe.inicio);
    pe.frases.forEach((f, i) => {
      tl.set(nodos[i], { opacity: 0 }, 0);
      if (i) fallo(f.inicio - 0.06, 3);
      tl.set(nodos[i], { opacity: 1, x: 22 }, f.inicio);
      tl.set(nodos[i], { x: -12 }, f.inicio + 1 / FPS);
      tl.set(nodos[i], { x: 0 }, f.inicio + 2 / FPS);
    });
    previo = blk;
  });

  // el logo rojo respira despacio con la canción. Sin golpes dentro de la escena: el golpe de imagen
  // solo va al empezar cada escena (regla del kit, 4/12)
  tl.fromTo(latido, { opacity: 0.7, scale: 0.97 }, { opacity: 1, scale: 1, duration: 0.5, ease: "power2.out" }, 0);
  tl.set(gemeloRojo, { opacity: 0.5 }, 0); // apagado: la frase manda hasta la ira
  const late = (t, s, brillo) => {
    tl.fromTo(latido, { scale: s }, { scale: 1, duration: 0.42, ease: "power2.out", immediateRender: false }, t);
    tl.fromTo(pulso, { opacity: brillo }, { opacity: 0, duration: 0.5, ease: "power2.out", immediateRender: false }, t);
  };
  const ira = TOCA - 0.95; // el rojo se acerca antes de la mano
  for (let t = PULSO; t < ira - 2 * PULSO; t += 4 * PULSO) {
    tl.fromTo(latido, { scale: 1 }, { scale: 1.04, duration: 2 * PULSO, ease: "sine.inOut", immediateRender: false }, t);
    tl.to(latido, { scale: 1, duration: 2 * PULSO, ease: "sine.inOut" }, t + 2 * PULSO);
  }

  // los destellos: la luz y la promesa se cuelan unos fotogramas
  fondo(destello);
  cabecera(destello, D.app.nombre || "", D.app.autor || "");
  const promesaTam = V ? 112 : 128;
  if (promesa) {
    const lp = lineas(promesa).slice(0, 3);
    const p = pintar(destello, lp, "texto-luz");
    Object.assign(p.style, { fontSize: `${promesaTam}px`, left: V ? "80px" : "110px", top: V ? "380px" : `${H / 2 - (lp.length * promesaTam * 0.98) / 2}px`, width: V ? "920px" : "940px" });
  }
  const primera = capturas[0];
  let cajaDestello = null;
  if (primera && primera.archivo) {
    // "destello_foco": [x, y, ancho, alto] de la primera captura (0-1) en primer plano; si no, entera
    const [zx, zy, zw, zh] = gancho.destello_foco || [0, 0, 1, 1];
    const mw = V ? 700 : 760;
    const iw = mw / zw;
    const ih = (iw * primera.h) / primera.w;
    const mh = ih * zh;
    const caja = nodo("div", "", destello);
    cajaDestello = { caja, mini: null, mw, mh, foco: gancho.destello_foco || null };
    Object.assign(caja.style, { position: "absolute", overflow: "hidden", width: `${mw}px`, height: `${mh}px`, left: V ? `${(W - mw) / 2}px` : "1060px", top: V ? "900px" : `${(H - mh) / 2}px`, borderRadius: "16px", boxShadow: "0 30px 90px rgba(8,40,110,.35)" });
    const mini = nodo("img", "", caja);
    mini.src = primera.archivo;
    mini.alt = "";
    Object.assign(mini.style, { position: "absolute", width: `${iw}px`, height: `${ih}px`, left: `${-zx * iw}px`, top: `${-zy * ih}px` });
    cajaDestello.mini = mini;
  }
  const destellos = gancho.destellos || [[0.57 * gancho.dur, 0.57 * gancho.dur + 0.2]];
  destellos.forEach(([a, b]) => {
    const on = gancho.inicio + a;
    const off = gancho.inicio + b;
    // la palabra que duele se desgarra: una tira se desplaza 24 px durante 0,12 s
    const des = on - 0.16;
    tl.set(tajos[0], { opacity: 1, x: 24 }, des);
    tl.set(tajos[1], { opacity: 1, x: -14 }, des + 1 / FPS);
    tl.set(tajos, { opacity: 0, x: 0 }, des + 0.12);
    tl.set(bloque, { x: 6 }, des);
    tl.set(bloque, { x: 0 }, des + 0.12);
    fallo(on - 2 / FPS, 2);
    tl.set(destello, { opacity: 1, x: 16 }, on);
    tl.set(destello, { x: -10 }, on + 1 / FPS);
    tl.set(destello, { x: 0 }, on + 2 / FPS);
    tl.set(destello, { opacity: 0 }, off);
    tl.set(bloque, { x: -18 }, off);
    tl.set(bloque, { x: 12 }, off + 1 / FPS);
    tl.set(bloque, { x: 0 }, off + 2 / FPS);
    fallo(off, 3);
  });

  // la ira: el logo rojo crece con tres latidos y la señal se rompe
  tl.to(latido, { scale: 1.22, duration: TOCA - ira, ease: "power2.in" }, ira);
  tl.to(gemeloRojo, { filter: "blur(3px)", opacity: 0.95, duration: TOCA - ira, ease: "power2.in" }, ira);
  fallo(TOCA - 0.42, 5, [], [latido, bloque]);

  // la mano entra y tapa la cámara: una silueta de mano (palma, cuatro dedos y pulgar) a contraluz del rojo,
  // que sube desde abajo a la derecha, se desenfoca al acercarse y lo tapa todo
  const palma = nodo("div", "", manoCapa);
  palma.innerHTML = `<svg viewBox="0 0 1000 1400" width="1000" height="1400" xmlns="http://www.w3.org/2000/svg">
    <defs><linearGradient id="piel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#140806"/><stop offset=".55" stop-color="#0a0403"/><stop offset="1" stop-color="#040202"/></linearGradient></defs>
    <g fill="url(#piel)">
      <rect x="262" y="214" width="118" height="560" rx="59" transform="rotate(-7 321 760)"/>
      <rect x="398" y="124" width="124" height="640" rx="62"/>
      <rect x="540" y="172" width="118" height="600" rx="59" transform="rotate(6 599 760)"/>
      <rect x="676" y="330" width="102" height="460" rx="51" transform="rotate(15 727 780)"/>
      <rect x="228" y="600" width="126" height="440" rx="63" transform="rotate(-32 291 1000)"/>
      <path d="M262 700 Q262 640 330 640 L700 640 Q770 640 772 720 L776 980 Q776 1130 690 1190 L690 1400 L330 1400 L330 1190 Q262 1120 258 980 Z"/>
    </g></svg>`;
  palma.id = "palma";
  const PX = W / 2, PY = H / 2 + 60; // donde queda el centro de la palma al tapar
  tl.set(palma, { x: W * 0.72, y: H * 1.23, scale: 0.85, rotation: -18, filter: "drop-shadow(0 0 26px rgba(255,70,40,.75)) blur(3px)" }, 0);
  // fuera de cuadro hasta que entra (si no, las puntas de los dedos asoman abajo durante el gancho)
  tl.set(palma, { opacity: 0 }, 0);
  tl.set(palma, { opacity: 1 }, TOCA - 0.4);
  tl.set(palma, { opacity: 0 }, R + 0.3);
  tl.to(palma, { x: PX, y: PY, scale: 4.4, rotation: -5, filter: "drop-shadow(0 0 40px rgba(255,70,40,.6)) blur(26px)", duration: 0.4, ease: "power2.in" }, TOCA - 0.4); // tarde y rápida: el gancho se lee hasta el final
  tl.set(negro, { opacity: 1 }, TOCA);
  tl.set([oscuro, fx], { opacity: 0 }, TOCA);
  tl.to(palma, { x: PX - 20, y: PY + 12, duration: Math.max(0.06, R - 0.08 - TOCA), ease: "none" }, TOCA);
  // en lo negro, si el giro lleva frase, se dice bajito
  if (giro && giro.frases.length) {
    // encima de la palma (que tapa la cámara), no debajo
    const g = pintar(manoCapa, lineas(giro.frases[0]), "texto-luz");
    Object.assign(g.style, { fontSize: "60px", left: "0", right: "0", textAlign: "center", top: `${H / 2 - 30}px`, fontWeight: 400, textShadow: "none" });
    tl.set(g, { opacity: 0 }, 0);
    tl.to(g, { opacity: 1, duration: 0.15 }, giro.frases[0].inicio);
    tl.set(g, { opacity: 0 }, R - 0.04);
  }

  // ---------------------------------------------------------------- 2. la luz
  // la mano se aparta en el drop: su borde descubre la luz en unos 9 fotogramas
  tl.to(palma, { x: -2300, y: H * 1.16, rotation: -26, scale: 4.0, duration: 0.32, ease: "none" }, R - 0.08);
  tl.set(negro, { opacity: 0 }, R);
  tl.fromTo(blanco, { opacity: 0.12 }, { opacity: 0, duration: 0.2, ease: "power2.out", immediateRender: false }, R);
  tl.set([luz, app], { opacity: 0 }, 0);
  tl.set([luz, app], { opacity: 1 }, R);
  const fondoLuz = fondo(luz);
  nodo("div", "velo", luz);
  cabecera(luz, [D.app.nombre, O.lema].filter(Boolean).join(" · "), D.app.autor || "");
  // un solo zum lento y continuo del fondo de la luz al final: sin saltos entre escenas
  tl.fromTo(fondoLuz, { scale: 1.14 }, { scale: 1.0, duration: Math.max(0.5, D.total - R), ease: "none", immediateRender: false }, R);
  tl.set(fondoLuz, { scale: 1.14 }, 0);

  // dónde va cada captura y su frase
  // cuántos caracteres tiene la línea más larga, para que la frase quepa sin partirse sola
  const largo = (l) => l.reduce((a, p) => a + p.s.map((x) => x[0]).join("").length, 0) + l.length - 1;
  const sitio = (c, ls) => {
    const r = c.w && c.h ? c.w / c.h : 1.6;
    const chars = Math.max(6, ...ls.map(largo));
    const ajusta = (ancho, max) => Math.round(Math.min(max, ancho / (chars * 0.52)));
    if (V) {
      const tam = ajusta(920, 110);
      const fin = 230 + ls.length * tam * 0.98 + 60;
      let w = 960;
      let h = Math.min(1060, w / r);
      const y = Math.max(fin, 1820 - h);
      if (y + h > 1840) [h, w] = [1840 - y, (1840 - y) * r];
      return { x: (W - w) / 2, y, w, h, texto: { left: 80, top: 230, width: 920, tam } };
    }
    if (r < 1.35) {
      // vertical o casi cuadrada: frase a la izquierda, ventana grande a la derecha
      let h = 830;
      let w = h * r;
      if (w > 900) [w, h] = [900, 900 / r];
      return { x: 1820 - w, y: (H - h) / 2 + 26, w, h, texto: { left: 110, top: null, width: 760, tam: ajusta(760, 112) } };
    }
    // horizontal: frase arriba a la izquierda y la ventana enorme debajo, a la derecha
    const tam = ajusta(1400, 92);
    const fin = 118 + ls.length * tam * 0.98 + 40;
    let w = 1300;
    let h = w / r;
    let y = H - h - 40;
    if (y < fin) [h, y] = [H - 40 - fin, fin];
    w = Math.min(w, h * r);
    h = w / r;
    return { x: 1840 - w, y, w, h, texto: { left: 110, top: 118, width: 1400, tam } };
  };

  // la cámara sobre un rectángulo de la captura (fracciones): zum y desplazamiento, sin salirse
  const encuadre = (g, foco) => {
    const [fx_, fy, fw, fh] = foco;
    const s = Math.min(2.6, Math.max(1, Math.min(1 / fw, 1 / fh)));
    const cx = (fx_ + fw / 2) * g.w;
    const cy = (fy + fh / 2) * g.h;
    const x = Math.min(0, Math.max(g.w - s * g.w, g.w / 2 - s * cx));
    const y = Math.min(0, Math.max(g.h - s * g.h, g.h / 2 - s * cy));
    return { s, x, y, cx, cy };
  };
  // el dato del destello va donde la luz lo enseñará (si la primera captura empieza sobre él)
  if (cajaDestello && cajaDestello.foco && primera) {
    const ls0 = primera.frase ? lineas(primera.frase) : [];
    const ex0 = (primera.cambios || []).filter((m) => m.texto).map((m) => palabrasDe(m.texto));
    const g0 = sitio(primera, [...ls0, ...ex0]);
    const e0 = encuadre(g0, cajaDestello.foco);
    const px = g0.x + e0.cx * e0.s + e0.x;
    const py = g0.y + e0.cy * e0.s + e0.y;
    // la imagen del destello, a la misma escala que la de la luz: el dato no cambia de tamaño
    const [zx, zy, zw, zh] = cajaDestello.foco;
    const iw = g0.w * e0.s;
    const ih = (iw * primera.h) / primera.w;
    const mw = Math.min(W - 80, iw * zw);
    const mh = ih * zh;
    const left = px - mw / 2;
    Object.assign(cajaDestello.caja.style, { left: `${left}px`, top: `${py - mh / 2}px`, width: `${mw}px`, height: `${mh}px` });
    Object.assign(cajaDestello.mini.style, { width: `${iw}px`, height: `${ih}px`, left: `${-(zx + zw / 2) * iw + mw / 2}px`, top: `${-zy * ih}px` });
  }

  let anterior = null;
  capturas.forEach((c, k) => {
    const cambios = (c.cambios || []).slice().sort((a, b) => a.en - b.en);
    const ls = c.frase ? lineas(c.frase) : [];
    const extra = cambios.filter((m) => m.texto).map((m) => palabrasDe(m.texto));
    const g = sitio(c, [...ls, ...extra]);
    const pad = 10;
    const v = nodo("div", "ventana", app);
    Object.assign(v.style, { left: `${g.x - pad}px`, top: `${g.y - pad}px`, width: `${g.w + 2 * pad}px`, height: `${g.h + 2 * pad}px` });
    const vista = nodo("div", "vista", v);
    const imgs = [];
    const poner = (archivo, cls = "") => {
      const img = nodo("img", cls, vista);
      img.src = archivo;
      img.alt = "";
      Object.assign(img.style, { width: `${g.w}px`, height: `${g.h}px` });
      imgs.push(img);
      return img;
    };
    if (c.archivo) poner(c.archivo);
    const estados = cambios.map((m) => (m.archivo ? poner(m.archivo, "estado") : null));

    // la frase
    const tx = nodo("div", "texto-luz", app);
    const tam = (c.frase && c.frase.tam_estilo) || g.texto.tam;
    const total = ls.length + extra.length;
    Object.assign(tx.style, { fontSize: `${tam}px`, left: `${g.texto.left}px`, width: `${g.texto.width}px`, top: `${g.texto.top != null ? g.texto.top : H / 2 - (total * tam * 0.98) / 2 + 20}px` });
    const base = pintar(tx, ls);
    const anadidos = extra.map((l) => pintar(tx, [l]));
    const t0 = k === 0 ? R : c.inicio;
    const decir = (n, at, rapido = false) => {
      const ws = [...n.querySelectorAll(".w")];
      ws.forEach((w, i) => {
        tl.set(w, { opacity: 0, y: rapido ? 18 : 40 }, 0);
        tl.to(w, { opacity: 1, y: 0, duration: rapido ? 0.22 : 0.4, ease: "expo.out" }, at + i * (rapido ? 0.02 : 0.05));
      });
    };
    // con la luz, la frase llega ya casi entera: a los 3 s tiene que leerse
    decir(base, c.frase ? Math.max(t0 + (k === 0 ? 0 : 0.06), c.frase.inicio) : t0, k === 0);

    // entra la ventana (la primera, con la luz) y sale cuando llega la siguiente
    if (k === 0) {
      // con la luz la ventana ya está ahí, opaca, y se asienta: lo primero que se ve es el dato
      tl.set(v, { opacity: 0, transformPerspective: 2400 }, 0);
      tl.set(v, { opacity: 1 }, t0);
      tl.fromTo(v, { y: 24 }, { y: 0, duration: 0.7, ease: "expo.out", immediateRender: false }, t0); // sin escala: el dato no cambia de tamaño
    } else {
      tl.set(v, { opacity: 0, y: 120, scale: 0.96, rotationX: 8, transformPerspective: 2400 }, 0);
      tl.to(v, { y: 0, scale: 1, rotationX: 0, duration: 0.9, ease: "expo.out" }, t0 - 0.12);
      tl.to(v, { opacity: 1, duration: 0.16, ease: "power1.out" }, t0 - 0.12);
    }
    const sale = k + 1 < capturas.length ? capturas[k + 1].inicio : cierre ? cierre.inicio : D.total;
    tl.to(v, { opacity: 0, y: -90, scale: 0.97, duration: 0.2, ease: "power2.in" }, sale - 0.2);
    tl.to(tx, { opacity: 0, y: -30, duration: 0.18, ease: "power2.in" }, sale - 0.18);

    // la cámara: zum a "foco" si lo hay; si no, un empuje muy lento
    // lo que se ilumina al cambiar va dentro de la vista y se mueve con la cámara
    const brillos = cambios.map((m) => {
      if (!m.marca) return null;
      const [bx, by, bw, bh] = m.marca;
      const b = nodo("div", "brillo", vista);
      const l = bx * g.w - 8;
      const t = by * g.h - 8;
      Object.assign(b.style, { left: `${l}px`, top: `${t}px`, width: `${bw * g.w + 16}px`, height: `${bh * g.h + 16}px`, transformOrigin: `${-l}px ${-t}px` });
      imgs.push(b);
      return b;
    });
    const camaras = [];
    const camara = (foco, at, dur = 0.9) => {
      const { s, x, y } = encuadre(g, foco);
      tl.to(imgs, { x, y, scale: s, duration: dur, ease: "power3.inOut" }, at);
      camaras.push({ hasta: at + dur, s, x, y });
      return { s, x, y };
    };
    // dónde se ve en la ventana un punto de la captura, con la cámara como esté en ese momento
    const enPantalla = (px, py, t) => {
      const k = camaras.filter((q) => q.hasta <= t + 0.01).pop() || { s: 1, x: 0, y: 0 };
      return [px * g.w * k.s + k.x + pad, py * g.h * k.s + k.y + pad];
    };
    if (c.foco) camara(c.foco, t0 + 0.55, 1.1);
    else if (!cambios.some((m) => m.foco)) tl.fromTo(imgs, { scale: 1 }, { scale: 1.035, duration: sale - t0, ease: "none", immediateRender: false }, t0);

    // los cambios: un cursor pulsa, la app cambia de estado, se ilumina lo que cambia y sale el texto
    const conClic = cambios.filter((m) => m.clic);
    let cur = null;
    if (conClic.length) {
      cur = nodo("div", "cursor", v);
      cur.innerHTML = '<svg viewBox="0 0 24 24" width="64" height="64"><path d="M3 2l17 9.5-7.4 1.6L9 21z" fill="#111" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg>';
      tl.set(cur, { opacity: 0, x: g.w * 0.92 + pad, y: g.h * 1.05 + pad }, 0);
      tl.to(cur, { opacity: 1, duration: 0.2 }, t0 + 0.4);
    }
    let ai = 0;
    cambios.forEach((m, i) => {
      const at = c.inicio + m.en;
      if (m.clic) {
        const [qx, qy] = enPantalla(m.clic[0], m.clic[1], at);
        tl.to(cur, { x: qx, y: qy, duration: 0.55, ease: "power3.inOut" }, at - 0.6);
        tl.to(cur, { scale: 0.82, duration: 0.07, yoyo: true, repeat: 1 }, at - 0.04);
        const onda = nodo("div", "onda", v);
        Object.assign(onda.style, { left: `${qx}px`, top: `${qy}px` });
        tl.fromTo(onda, { opacity: 0.9, scale: 0.4 }, { opacity: 0, scale: 1.5, duration: 0.55, ease: "power2.out", immediateRender: false }, at);
        tl.set(onda, { opacity: 0 }, 0);
      }
      if (estados[i]) {
        tl.to(estados[i], { opacity: 1, duration: 0.06 }, at);
        tl.fromTo(v, { scale: 1.012 }, { scale: 1, duration: 0.3, ease: "power2.out", immediateRender: false }, at);
      }
      if (brillos[i]) {
        tl.fromTo(brillos[i], { opacity: 0 }, { opacity: 1, duration: 0.2, ease: "power2.out", immediateRender: false }, at + 0.02);
        tl.to(brillos[i], { opacity: 0, duration: 0.4 }, at + 1.1);
      }
      if (m.foco) camara(m.foco, at, m.duracion || 0.9);
      if (m.texto) decir(anadidos[ai++], at);
    });
    if (cur) tl.to(cur, { opacity: 0, duration: 0.2 }, sale - 0.35);
    anterior = v;
  });

  // ---------------------------------------------------------------- 3. el cierre
  if (cierre) {
    tl.set(fin, { opacity: 0 }, 0);
    tl.set(fin, { opacity: 1 }, cierre.inicio);
    const fr = nodo("div", "fondo-rojo", fin);
    const b = nodo("div", "bloque", fin);
    const sello = nodo("div", "sello", b);
    // el nombre en una línea: 210 px si cabe, más pequeño si es largo
    const tamNombre = Math.round(Math.min(V ? 190 : 210, (V ? 880 : 1500) / (Math.max(6, (D.app.nombre || "").length) * 0.5)));
    sello.style.fontSize = `${tamNombre}px`;
    if (D.app.logo) gemelo(nodo("div", "marca", sello), "luz");
    nodo("span", "", sello, D.app.nombre || "");
    const frasesCierre = cierre.frases.map((f) => pintar(b, lineas(f), "cierre-frase"));
    const enlace = D.app.enlace ? nodo("div", "enlace", b, D.app.enlace) : null;
    tl.fromTo(sello, { opacity: 0, y: 70 }, { opacity: 1, y: 0, duration: 0.7, ease: "expo.out", immediateRender: false }, cierre.inicio + 0.02);
    tl.set(sello, { opacity: 0 }, 0);
    frasesCierre.forEach((n, i) => {
      tl.set(n, { opacity: 0 }, 0);
      tl.fromTo(n, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.5, ease: "expo.out", immediateRender: false }, Math.max(cierre.frases[i].inicio, cierre.inicio + 0.3));
    });
    if (enlace) {
      tl.set(enlace, { opacity: 0 }, 0);
      tl.fromTo(enlace, { opacity: 0, scale: 0.86 }, { opacity: 1, scale: 1, duration: 0.5, ease: "back.out(2)", immediateRender: false }, cierre.inicio + 0.18);
    }
    // el rojo vuelve a pelear: cada salto, tres fotogramas de señal rota y el otro modo
    const fx2 = nodo("div", "capa", fin);
    const barras2 = [210, 470, 640, 905].map((y, i) => {
      const n = nodo("div", "barra", fx2);
      n.style.top = `${(y / 1080) * H}px`;
      n.style.height = `${[12, 24, 8, 16][i]}px`;
      return n;
    });
    const barrido2 = nodo("div", "barrido", fx2);
    nodo("div", "vineta", fx2);
    tl.set(fx2, { opacity: 0 }, 0);
    const saltos = cierre.rojo || [
      [2 * PULSO, 2 * PULSO + 0.2],
      [4 * PULSO, 4 * PULSO + 3 / FPS],
    ];
    const salto = (at, rojo) => {
      for (let k = 0; k < 3; k++) {
        const t = at - 0.1 + k / FPS;
        barras2.forEach((n) => tl.set(n, { opacity: azar() > 0.4 ? 0.85 : 0, x: (azar() - 0.5) * 260, scaleY: 0.4 + azar() * 2.6 }, t));
        tl.set(b, { x: (azar() - 0.5) * 40 }, t);
      }
      tl.set(fx2, { opacity: 1 }, at - 0.1);
      tl.set(barras2, { opacity: 0, x: 0, scaleY: 1 }, at);
      tl.set(b, { x: 0 }, at);
      tl.set(fin, { attr: { class: rojo ? "capa rojo" : "capa" } }, at);
      tl.set(fx2, { opacity: rojo ? 1 : 0 }, at);
    };
    saltos.forEach(([a, z]) => {
      salto(cierre.inicio + a, true);
      salto(cierre.inicio + z, false);
    });
    // la tele vieja se apaga: la imagen se pliega en una línea, la línea en un punto rojo
    const apaga = cierre.inicio + cierre.dur - (cierre.apagar || 0.68);
    tl.to(tvBlanco, { opacity: 1, duration: 0.16, ease: "power2.in" }, apaga);
    tl.to(tv, { scaleY: 0.004, duration: 0.2, ease: "power4.in" }, apaga);
    tl.set(tv, { opacity: 0 }, apaga + 0.2);
    tl.set(tvLinea, { opacity: 1 }, apaga + 0.2);
    tl.fromTo(tvLinea, { scaleX: 1 }, { scaleX: 0.006, duration: 0.2, ease: "power3.in", immediateRender: false }, apaga + 0.2);
    tl.set(tvLinea, { opacity: 0 }, apaga + 0.4);
    tl.fromTo(tvPunto, { opacity: 1, scale: 1 }, { opacity: 0, scale: 0.4, duration: 0.28, ease: "power2.in", immediateRender: false }, apaga + 0.4);
  }

  // el golpe de imagen, solo al empezar cada escena de la luz (más fuerte en la luz)
  [R, ...capturas.slice(1).map((c) => c.inicio), ...(cierre ? [cierre.inicio] : [])].forEach((t, i) => {
    tl.fromTo(mundo, { scale: i ? 1.022 : 1.06 }, { scale: 1, duration: i ? 0.4 : 0.6, ease: "power2.out", immediateRender: false }, t);
  });
  tl.set({}, {}, D.total);

  window.__timelines = window.__timelines || {};
  window.__timelines["main"] = tl;
  tl.seek(0);
})();
