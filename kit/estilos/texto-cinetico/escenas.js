// Estilo «texto-cinético» del kit de tráilers.
// Fondo claro con cuadrícula, frases que entran palabra a palabra al compás de la canción, la app en
// ángulo como en un lienzo de diseño (caja de selección con tiradores y su medida, cursor que pulsa)
// y rótulos técnicos en las esquinas. Todo cuelga de una línea de tiempo de GSAP en pausa que
// HyperFrames recorre fotograma a fotograma: nada de azar, ni de medir el DOM, ni de callbacks.
//
// Lee window.TRAILER (lo escribe trailer.py desde trailer.json). Campos propios de este estilo, todos
// opcionales: "ritmo": {"bpm"} (las entradas caen en corcheas de ese tempo), "categoria" (la ceja del
// gancho), "rotulo" (esquina de arriba), "textura" (imagen que rellena las palabras de acento de una
// frase "grande"); en la escena, "capitulo"; en la frase, "visibles" y "grande"; en la captura,
// "estados", "acciones", "caja", "zoom", "capitulo" y "ancho". ESTILO.md lo explica.
(() => {
  const D = window.TRAILER;
  const V = D.formato === "vertical";
  const W = V ? 1080 : 1920;
  const H = V ? 1920 : 1080;
  const G = D.golpe || 0.5; // un golpe (negra) de la canción, en segundos
  const guion = D.guion || {};
  const root = document.getElementById("root");
  // los grises del lienzo salen del color del texto, para que valga en fondo claro y oscuro
  const mezcla = (p) => `color-mix(in srgb, ${D.colores.texto} ${p}%, ${D.colores.fondo})`;
  const C = Object.assign(
    { rejilla: mezcla(6), borde: mezcla(11), "borde-fuerte": mezcla(20), rotulos: mezcla(55), seleccion: D.colores.acento },
    D.colores,
  );
  for (const [k, v] of Object.entries(C)) {
    root.style.setProperty(`--${k}`, v);
    document.documentElement.style.setProperty(`--${k}`, v);
  }
  if (guion.textura) root.style.setProperty("--textura", `url("${guion.textura}")`);
  // escenas con "oscuro": true: el lienzo pasa a gris muy oscuro (lo malo de la historia) y vuelve al claro
  const paleta = (fondo, texto) => ({
    "--fondo": fondo, "--texto": texto, "--rejilla": `color-mix(in srgb, ${texto} 6%, ${fondo})`, "--borde": `color-mix(in srgb, ${texto} 11%, ${fondo})`,
    "--borde-fuerte": `color-mix(in srgb, ${texto} 20%, ${fondo})`, "--rotulos": `color-mix(in srgb, ${texto} 55%, ${fondo})`,
  });
  const noche = Object.assign({ fondo: "#0e0e10", texto: "#f2f0eb" }, guion.oscuro || {});
  const luzColor = C.fondo;
  const tl = gsap.timeline({ paused: true });
  const fin = D.total;

  // dónde va cada cosa, según el formato
  const L = V
    ? { x0: 80, ancho: 920, tam: 92, tamGrande: 200, tamSola: 300, ySola: 1000, ceja: 330, texto: 400, centroApp: [540, 1300], foco: [540, 1260], mascara: null, arriba: 210 }
    : { x0: 120, ancho: 980, tam: 104, tamGrande: 310, tamSola: 440, ySola: 600, ceja: 330, texto: 390, centroApp: [1400, 560], foco: [1340, 560], mascara: [660, 980], arriba: 150 };

  const nodo = (tag, cls, padre, texto) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (texto != null) n.textContent = texto;
    if (padre) padre.appendChild(n);
    return n;
  };
  const lienzo = nodo("div", "", root);
  lienzo.id = "lienzo";
  const hud = nodo("div", "", root);
  hud.id = "hud";

  // ---------------------------------------------------------------- frases
  // cada palabra en su máscara (.w) con su interior (.wi), que es lo que se mueve. Las palabras con
  // *acento* van en una etiqueta de color con tiradores; en una frase grande, rellenas de la textura.
  const cabe = (texto, ancho, max, lineasMax = 3) => {
    const partes = texto.replace(/\*/g, "").split("\n");
    for (let t = max; t > 40; t -= 4) {
      const cw = t * (max > 160 ? 0.56 : 0.52);
      let lineas = 0;
      for (const p of partes) {
        let l = 1, ac = 0;
        for (const w of p.split(/\s+/).filter(Boolean)) {
          const lw = (w.length + 1) * cw;
          if (lw - cw > ancho) return null; // ni una palabra cabe: sigue bajando
          if (ac + lw > ancho + cw) { l += 1; ac = lw; } else ac += lw;
        }
        lineas += l;
      }
      if (lineas <= Math.max(lineasMax, partes.length)) return t;
    }
    return 40;
  };
  const frase = (f, padre, { tam, grande = false, ancho = L.ancho, x = L.x0, y = L.texto, lineas = grande ? 2 : 3, tiradores = true, centro = false } = {}) => {
    tam = f.tam_fijo || (function () {
      for (let t = tam; t > 40; t -= 4) {
        const r = cabe(f.texto, ancho, t, lineas);
        if (r) return r;
      }
      return 40;
    })();
    const n = nodo("div", `frase${grande ? " grande" : ""}`, padre);
    Object.assign(n.style, { left: `${x}px`, top: `${y}px`, width: `${ancho}px`, fontSize: `${tam}px`, textAlign: centro ? "center" : "left" });
    const ws = [];
    let abierta = null; // la etiqueta en curso: las palabras de acento seguidas comparten una
    let k = -1; // índice de la palabra (sin contar saltos de línea), para "tiempos"
    f.palabras.forEach((p, i) => {
      if (!p.br) k += 1;
      if (p.br) {
        abierta = null;
        return n.appendChild(document.createElement("br"));
      }
      const acento = p.s.some(([, a]) => a);
      const pastilla = acento && !grande;
      if (pastilla && abierta) {
        abierta.appendChild(document.createTextNode(" " + p.s.map((x) => x[0]).join("")));
        return;
      }
      if (i && !f.palabras[i - 1].br) n.appendChild(document.createTextNode(" "));
      const w = nodo("span", `w${pastilla ? " pastilla" : ""}`, n);
      const wi = nodo("span", "wi", w);
      p.s.forEach(([t, a]) => {
        if (a && !pastilla) nodo("span", `a${grande && guion.textura ? " tex" : ""}`, wi, t);
        else wi.appendChild(document.createTextNode(t));
      });
      abierta = pastilla ? wi : null;
      if (pastilla && tiradores) {
        // los cuatro tiradores de la etiqueta, en sus esquinas
        for (const [l, t] of [[0, 0], [1, 0], [0, 1], [1, 1]]) {
          const h = nodo("i", "tirador", w);
          Object.assign(h.style, { left: `calc(${l * 100}% - 7px)`, top: `calc(${t * 100}% - 7px)` });
        }
      }
      w._k = k;
      ws.push(w);
    });
    return { n, ws };
  };
  // las palabras caen en corcheas (o semicorcheas si la frase es grande); las "visibles" ya están en el fotograma 0
  const decir = ({ ws }, f, { desde = f.inicio, grande = false } = {}) => {
    const paso = grande ? G / 4 : G / 2;
    const vis = Math.min(ws.length, f.visibles || 0);
    ws.forEach((w, i) => {
      const wi = w.querySelector(".wi");
      // con "tiempos" (segundos desde el inicio de la frase, uno por palabra) cada palabra cae cuando la dice la voz
      const at = f.tiempos ? f.inicio + (f.tiempos[w._k] != null ? f.tiempos[w._k] : f.tiempos[f.tiempos.length - 1]) : desde + (vis ? i - vis + 1 : i) * paso;
      if (i < vis) {
        // ya está en el fotograma 0; con "eco", da un pequeño salto cuando la voz la dice
        if (f.eco && f.tiempos) tl.fromTo(wi, { scale: 1.07 }, { scale: 1, duration: 0.32, ease: "expo.out", transformOrigin: "0% 100%", immediateRender: false }, at);
        return;
      }
      if (w.classList.contains("pastilla")) {
        // la etiqueta se dibuja de izquierda a derecha y sus tiradores aparecen al final
        tl.set(wi, { clipPath: "inset(0% 100% 0% 0%)" }, 0);
        tl.to(wi, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.24, ease: "power3.out" }, at);
        const hs = w.querySelectorAll(".tirador");
        tl.set(hs, { scale: 0 }, 0);
        tl.to(hs, { scale: 1, duration: 0.25, ease: "back.out(3)", stagger: 0.03 }, at + 0.14);
      } else {
        tl.set(wi, { yPercent: 112 }, 0);
        tl.to(wi, { yPercent: 0, duration: grande ? 0.3 : 0.26, ease: "power3.out" }, at);
        if (grande) tl.fromTo(wi, { scale: 1.12 }, { scale: 1, duration: 0.5, ease: "expo.out", transformOrigin: "0% 100%", immediateRender: false }, at);
      }
    });
    return f.tiempos ? f.inicio + f.tiempos[f.tiempos.length - 1] : desde + Math.max(0, ws.length - vis) * paso;
  };
  // las palabras se van hacia arriba, por su máscara
  const callar = ({ ws }, at) => {
    const desde = at - 0.3 - 0.02 * ws.length;
    ws.forEach((w, i) => {
      const wi = w.querySelector(".wi");
      if (w.classList.contains("pastilla")) {
        // la etiqueta se borra de izquierda a derecha y sus tiradores se van antes
        tl.to(w.querySelectorAll(".tirador"), { scale: 0, duration: 0.12 }, desde + 0.02 * i - 0.05);
        tl.set(w.querySelectorAll(".tirador"), { scale: 0 }, at + 0.01); // por si la etiqueta aún se estaba dibujando
        tl.to(wi, { clipPath: "inset(0% 0% 0% 100%)", opacity: 0, duration: 0.28, ease: "power3.in" }, desde + 0.02 * i);
      } else {
        tl.to(wi, { yPercent: -115, duration: 0.3, ease: "power3.in" }, desde + 0.02 * i);
      }
    });
  };

  // ---------------------------------------------------------------- la app en ángulo
  // una captura como un plano en 3D. Sus capas (tiradores, cursor) se dibujan en px de la captura y
  // --k compensa la escala para que se vean siempre del mismo grosor.
  const ANGULO = { rotationX: 5, rotationY: -10, rotationZ: 1.2 };
  const ENTRA = { rotationX: 34, rotationY: -30, rotationZ: 8 };
  const plano = (c, padre, escala, { mascara = true } = {}) => {
    const cam = nodo("div", "camara", padre);
    if (L.mascara && mascara) {
      const [a, b] = L.mascara;
      const m = `linear-gradient(90deg, transparent 0 ${a}px, #000 ${b}px)`;
      cam.style.webkitMaskImage = m;
      cam.style.maskImage = m;
    }
    const p = nodo("div", "plano", cam);
    const w = c.w || 1600;
    const h = c.h || 1000;
    Object.assign(p.style, { width: `${w}px`, height: `${h}px` });
    p.style.setProperty("--k", (1 / escala).toFixed(3));
    p.style.setProperty("--k2", `${(1.5 / escala).toFixed(2)}px`);
    const cara = nodo("div", "cara", p);
    Object.assign(cara.style, { width: `${w}px`, height: `${h}px` });
    const imgs = [];
    for (const src of [c.archivo, ...(c.estados || [])]) {
      if (!src) continue;
      const img = nodo("img", "", cara);
      img.src = src;
      img.alt = "";
      Object.assign(img.style, { width: `${w}px`, height: `${h}px` });
      imgs.push(img);
    }
    imgs.slice(1).forEach((img) => tl.set(img, { opacity: 0 }, 0));
    for (const [l, t] of [[0, 0], [1, 0], [0, 1], [1, 1]]) {
      const e = nodo("i", "esq", p); // las marcas cuadradas de las esquinas, por fuera del marco
      Object.assign(e.style, { left: l ? `${w}px` : "calc(var(--k) * -11px)", top: t ? `${h}px` : "calc(var(--k) * -11px)" });
    }
    return { cam, p, w, h, imgs };
  };
  // posición del plano para que el punto (px, py) de la captura quede en (sx, sy) de la pantalla
  const encuadre = (P, px, py, sx, sy, s) => ({ x: sx - P.w / 2 - (px - P.w / 2) * s, y: sy - P.h / 2 - (py - P.h / 2) * s, scale: s });
  const zoomDe = (c, caja) => c.zoom || Math.max(0.5, Math.min(0.75, (V ? 900 : 1000) / caja[2]));

  // el cursor y su onda, dentro del plano
  const cursor = (P) => {
    const cur = nodo("div", "cursor", P.p);
    cur.innerHTML = '<svg viewBox="0 0 24 24" width="100%" height="100%"><path d="M5 3l14 8-6.2 1.6L10 19z" fill="#111" stroke="#fff" stroke-width="1.5" stroke-linejoin="round"/></svg>';
    const svg = cur.querySelector("svg");
    svg.style.width = svg.style.height = `calc(var(--k) * 50px)`;
    const onda = nodo("i", "onda", P.p);
    Object.assign(onda.style, { width: `calc(var(--k) * 90px)`, height: `calc(var(--k) * 90px)`, margin: `calc(var(--k) * -45px) 0 0 calc(var(--k) * -45px)`, borderWidth: `calc(var(--k) * 3px)` });
    tl.set(onda, { opacity: 0 }, 0);
    return { cur, onda };
  };

  // la caja de selección, con sus tiradores y su medida en px reales de la app (la captura va a 2x)
  const seleccion = (P, visible0 = false) => {
    const s = nodo("div", "sel", P.p);
    for (const [l, t] of [[0, 0], [1, 0], [0, 1], [1, 1]]) {
      const h = nodo("i", "tirador", s);
      Object.assign(h.style, { left: `calc(${l * 100}% - var(--k) * 7.5px)`, top: `calc(${t * 100}% - var(--k) * 7.5px)` });
    }
    tl.set(s, { opacity: visible0 ? 1 : 0 }, 0);
    return s;
  };
  const caja2css = (b) => ({ left: b[0], top: b[1], width: b[2], height: b[3] });

  // ---------------------------------------------------------------- rótulos de las esquinas
  const rot = (txt, pos) => {
    const r = nodo("div", "rot", hud, txt);
    Object.assign(r.style, pos);
    return r;
  };
  for (const [x, y] of [[52, 52], [W - 61, 52], [52, H - 61], [W - 61, H - 61]]) {
    const m = nodo("i", "marca", hud);
    Object.assign(m.style, { left: `${x}px`, top: `${y}px` });
  }
  rot(guion.rotulo || `${D.app.nombre || ""} / tráiler 01`, { left: "92px", top: "48px" });
  // el reloj: cada cifra es una tira de 0 a 9 que baja a saltos (sin callbacks, se puede rebobinar)
  const reloj = rot("", { right: "92px", top: "48px" });
  reloj.classList.add("reloj");
  const cifra = (periodo) => {
    const d = nodo("span", "dig", reloj);
    const t = nodo("span", "tira", d);
    for (let i = 0; i <= 10; i++) nodo("span", "", t, String(i % 10));
    // a saltos de una cifra: suelo de 10·p (el "steps(10)" de esta versión de GSAP redondea y adelantaba la cifra)
    const saltos = (q) => Math.floor(q * 10 + 1e-6) / 10;
    tl.to(t, { yPercent: (-100 * 10) / 11, duration: periodo, ease: saltos, repeat: Math.ceil(fin / periodo) }, 0);
  };
  nodo("span", "", reloj, "T+");
  cifra(100);
  cifra(10);
  nodo("span", "", reloj, ".");
  cifra(1);
  cifra(0.1);
  nodo("span", "", reloj, "s");
  rot(`${W}×${H} · 30 FPS${D.ritmo && D.ritmo.bpm ? ` · ${D.ritmo.bpm} BPM` : ""}`, { right: "92px", bottom: "48px" });
  const linea = nodo("div", "linea", hud);
  if (V) linea.style.bottom = "90px";
  const avance = nodo("i", "avance", linea);
  tl.fromTo(avance, { scaleX: 0 }, { scaleX: 1, duration: fin, ease: "none", immediateRender: true }, 0);
  // el capítulo de abajo a la izquierda: uno por escena (o por captura), cambia en seco
  const capitulos = nodo("div", "rot", hud);
  Object.assign(capitulos.style, { left: "92px", bottom: "48px", height: "1em" });
  const listaCap = [];
  const capitulo = (texto, desde, hasta) => {
    const u = listaCap[listaCap.length - 1];
    if (u && u.texto === texto) u.hasta = hasta;
    else listaCap.push({ texto, desde, hasta });
  };
  const ponerCapitulos = () =>
    listaCap.forEach((k, i) => {
      const c = nodo("span", "cap", capitulos, `${String(i + 1).padStart(2, "0")} — ${k.texto}`);
      if (k.desde > 0.01) {
        tl.set(c, { opacity: 0 }, 0);
        tl.set(c, { opacity: 1 }, k.desde);
      }
      if (k.hasta < fin - 0.01) tl.set(c, { opacity: 0 }, k.hasta);
    });

  // ---------------------------------------------------------------- escenas
  const escenas = {
    // gancho: la frase ya está empezada en el fotograma 0 y la app al lado, en ángulo. Un cursor la usa
    // (cada "accion" a su golpe) y la frase "grande" (la promesa) cae con el golpe de la canción.
    gancho(e, capa) {
      const fs = e.frases.filter((f) => !f.grande);
      const grandes = e.frases.filter((f) => f.grande);
      const golpeGrande = grandes.length ? grandes[0].inicio : null;
      let ceja = null;
      if (guion.categoria) {
        ceja = nodo("div", "ceja", capa);
        nodo("i", "", ceja);
        nodo("span", "", ceja, guion.categoria);
        Object.assign(ceja.style, { left: `${L.x0}px`, top: `${L.ceja}px` });
      }
      let y = L.texto;
      const normales = fs.map((f) => {
        const fr = frase(f, capa, { tam: L.tam, y });
        fr.alto = L.tam * 1.02 * (1 + (f.texto.match(/\n/g) || []).length);
        y += fr.alto + L.tam * 0.35;
        decir(fr, f);
        return fr;
      });
      // la app al lado, ya colocada en el fotograma 0, casi quieta para que se pueda comparar lo que cambia
      const c = e.capturas[0];
      let P = null;
      if (c) {
        const s = (c.ancho || (V ? 640 : 600)) / (c.w || 860);
        P = plano(c, capa, s);
        const [cx, cy] = V ? [540, 1260] : [1460, 560];
        tl.set(P.p, { x: cx - P.w / 2, y: cy - P.h / 2, scale: s, transformOrigin: "50% 50%", rotationX: 6, rotationY: -16, rotationZ: 1.8 }, 0);
        const quieto = golpeGrande || e.inicio + e.dur;
        tl.to(P.p, { rotationY: -12, rotationX: 4, duration: quieto - e.inicio, ease: "sine.inOut" }, e.inicio);
        // "enfoque": la cámara se acerca a una zona de la tarjeta (x, y en px de la captura) y vuelve con zoom 1
        const enf = (c.enfoque || []).map((k) => ({ ...k, t: e.inicio + k.golpe * G }));
        let zAntes = 1;
        enf.forEach((k) => {
          const z = k.zoom || 1;
          const dest = z === 1 ? { x: cx - P.w / 2, y: cy - P.h / 2, scale: s } : encuadre(P, k.x, k.y, cx, cy, s * z);
          const dur = k.dur != null ? k.dur * G : z > zAntes ? G / 2 : G;
          tl.to(P.p, { ...dest, duration: dur, ease: "power3.inOut" }, k.t);
          k.fin = k.t + dur;
          zAntes = z;
        });
        const zoomEn = (t) => enf.filter((k) => k.t <= t).reduce((z, k) => k.zoom || 1, 1);
        const acc = c.acciones || [];
        const sel = acc.some((a) => a.caja) ? seleccion(P) : null;
        // las acciones con x e y son pulsaciones del cursor; las que solo traen "caja" solo mueven la caja
        const pulsa = acc.filter((a) => a.x != null);
        let cur = null;
        let onda = null;
        let antes = 0;
        if (pulsa.length) {
          ({ cur, onda } = cursor(P));
          const t0 = e.inicio + pulsa[0].golpe * G;
          tl.set(cur, { x: P.w * 0.9, y: P.h * 1.05, opacity: 0 }, 0);
          tl.to(cur, { opacity: 1, duration: 0.15 }, t0 - 1.6 * G);
          antes = t0 - 1.6 * G;
        }
        let cajaPuesta = null;
        acc.forEach((a) => {
          const t = e.inicio + a.golpe * G;
          if (a.x != null) {
            tl.to(cur, { x: a.x, y: a.y, duration: Math.max(0.3, t - 0.06 - antes), ease: "power3.inOut" }, antes);
            tl.to(cur, { scale: 0.82, duration: 0.07, yoyo: true, repeat: 1, transformOrigin: "0 0" }, t - 0.02);
            tl.set(onda, { x: a.x, y: a.y }, t);
            tl.fromTo(onda, { opacity: 0.9, scale: 0.4 }, { opacity: 0, scale: 1.5, duration: 0.5, ease: "power2.out", immediateRender: false }, t);
            antes = t + 0.12;
          }
          if (a.estado != null && P.imgs[a.estado]) {
            P.imgs.forEach((img, k) => tl.set(img, { opacity: k === a.estado || k === 0 ? 1 : 0 }, t));
            const zf = zoomEn(t);
            tl.fromTo(P.p, { scale: s * zf * 1.025 }, { scale: s * zf, duration: 0.35, ease: "expo.out", immediateRender: false }, t);
          }
          // la caja de selección señala lo que va a cambiar (en px de la captura); si ya está ahí, da un pulso
          if (a.caja && sel) {
            const misma = cajaPuesta && cajaPuesta.join() === a.caja.join();
            if (misma) {
              tl.fromTo(sel, { scale: 1.05 }, { scale: 1, duration: 0.1, ease: "power2.out", transformOrigin: "50% 50%", immediateRender: false }, t);
            } else {
              const ms = nodo("div", "medida", sel, `${Math.round(a.caja[2] / 2)} × ${Math.round(a.caja[3] / 2)}`);
              tl.set(sel, caja2css(a.caja), t - 0.06);
              tl.fromTo(sel, { opacity: 0, scale: 1.08, transformOrigin: "50% 50%" }, { opacity: 1, scale: 1, duration: 0.3, ease: "expo.out", immediateRender: false }, t - 0.06);
              tl.set(ms, { opacity: 0 }, 0);
              tl.set(ms, { opacity: 1 }, t + 0.06);
            }
            cajaPuesta = a.caja;
          }
        });
        if (golpeGrande) {
          // el golpe empuja la app fuera de la pantalla
          if (sel) tl.to(sel, { opacity: 0, duration: 0.1 }, golpeGrande - 0.06);
          tl.to(P.p, { x: `+=${V ? 0 : 1200}`, y: `+=${V ? 900 : 160}`, rotationY: -48, rotationZ: 10, opacity: 0, duration: 0.36, ease: "power2.in" }, golpeGrande - 0.04);
        }
      }
      if (golpeGrande) {
        // lo anterior sube y se hace pequeño, como un antetítulo, y la promesa ocupa la pantalla
        if (ceja) tl.to(ceja, { opacity: 0, duration: 0.2 }, golpeGrande - 0.1);
        let yArriba = L.arriba;
        normales.forEach((fr) => {
          tl.to(fr.n, { y: yArriba - parseFloat(fr.n.style.top), scale: 0.5, transformOrigin: "0% 0%", duration: 0.5, ease: "expo.out" }, golpeGrande);
          yArriba += fr.alto * 0.5 + 6;
        });
        grandes.forEach((f) => {
          // una o dos palabras sin salto de línea: centradas y enormes; si no, en dos líneas a la izquierda
          const sola = !/\n/.test(f.texto) && f.palabras.filter((p) => !p.br).length <= 2;
          const tamG = sola ? L.tamSola : L.tamGrande;
          const op = sola ? { tam: tamG, grande: true, x: 0, ancho: W, centro: true, lineas: 1, y: L.ySola - tamG * 0.42 } : { tam: tamG, grande: true, y: V ? 560 : 318, ancho: W - 2 * L.x0 };
          const fr = frase(f, capa, op);
          decir(fr, f, { grande: true });
          callar(fr, e.inicio + e.dur + 0.12);
          // el golpe: durante una corchea, la pantalla entera es la textura (o el acento) con la frase en blanco;
          // en la corchea siguiente se invierte y la textura queda dentro de las letras
          const flash = nodo("div", "destello", capa);
          const copia = fr.n.cloneNode(true);
          copia.classList.add("en-destello");
          flash.appendChild(copia);
          copia.querySelectorAll(".wi").forEach((wi) => (wi.style.transform = "none"));
          tl.set(flash, { opacity: 0 }, 0);
          tl.set(flash, { opacity: 1 }, f.inicio);
          const dura = guion.destello != null ? guion.destello * G : G;
          tl.fromTo(copia, { scale: 1.06 }, { scale: 1, duration: dura, ease: "power2.out", transformOrigin: "50% 50%", immediateRender: false }, f.inicio);
          tl.set(flash, { opacity: 0 }, f.inicio + dura);
        });
      }
      normales.forEach((fr) => callar(fr, e.inicio + e.dur + 0.05));
      if (P && !golpeGrande) tl.to(P.p, { opacity: 0, x: "-=300", duration: 0.4, ease: "power3.in" }, e.inicio + e.dur - 0.4);
      capitulo(e.capitulo || "el gancho", e.inicio, e.inicio + e.dur);
    },

    // producto: cada captura con su frase. Las capturas seguidas del mismo archivo comparten el plano:
    // la cámara se mueve y la caja de selección salta al elemento ("caja", en px de la captura).
    producto(e, capa) {
      const grupos = [];
      e.capturas.forEach((c) => {
        const g = grupos[grupos.length - 1];
        if (g && g.archivo === c.archivo) g.caps.push(c);
        else grupos.push({ archivo: c.archivo, caps: [c] });
      });
      grupos.forEach((g) => {
        const c0 = g.caps[0];
        const desde = c0.inicio;
        const last = g.caps[g.caps.length - 1];
        const hasta = last.inicio + last.dur;
        // los estados de todo el grupo (otras pantallas a las que se llega con un clic) van en el mismo plano
        const estados = [];
        g.caps.forEach((c) => (c.estados || []).forEach((x) => estados.includes(x) || estados.push(x)));
        const vista = (c) => c.mira || c.caja;
        const primera = g.caps.find((c) => vista(c));
        const s0 = primera ? zoomDe(primera, vista(primera)) : (V ? 920 : 1180) / (c0.w || 1600);
        const P = plano({ ...c0, estados }, capa, s0);
        const [fx, fy] = L.foco;
        // de dónde a dónde mira la cámara en cada momento ("mira" o, si no hay, la "caja")
        const tomas = g.caps.map((c) => {
          const b = vista(c);
          if (b) return encuadre(P, b[0] + b[2] / 2, b[1] + b[3] / 2, fx, fy, zoomDe(c, b));
          return encuadre(P, P.w / 2, P.h / 2, L.centroApp[0], L.centroApp[1], s0);
        });
        // entra en ángulo desde abajo a la derecha y se asienta casi de frente, para que se lea
        tl.set(P.p, { ...tomas[0], transformOrigin: "50% 50%", ...ENTRA, x: tomas[0].x + (V ? 0 : 420), y: tomas[0].y + 520, opacity: 0 }, 0);
        tl.to(P.p, { ...ANGULO, x: tomas[0].x, y: tomas[0].y, opacity: 1, duration: 0.95, ease: "expo.out" }, desde - 0.08);
        tl.to(P.p, { rotationY: ANGULO.rotationY + 2, rotationX: ANGULO.rotationX - 1, duration: hasta - desde, ease: "sine.inOut" }, desde + 0.9);
        const sel = g.caps.some((c) => c.caja) ? seleccion(P) : null;
        const medidas = [];
        let haySel = false;
        // la caja salta (6 fotogramas) y llega justo en el momento t, con su medida
        const saltar = (b, t) => {
          if (!sel) return;
          const ms = nodo("div", "medida", sel, `${Math.round(b[2] / 2)} × ${Math.round(b[3] / 2)}`);
          tl.set(ms, { opacity: 0 }, 0);
          medidas.forEach((m) => tl.set(m, { opacity: 0 }, t - 0.2));
          tl.set(ms, { opacity: 1 }, t);
          medidas.push(ms);
          if (!haySel) {
            tl.set(sel, caja2css(b), 0);
            tl.fromTo(sel, { opacity: 0, scale: 1.08, transformOrigin: "50% 50%" }, { opacity: 1, scale: 1, duration: 0.3, ease: "expo.out", immediateRender: false }, t - 0.1);
            haySel = true;
          } else {
            tl.to(sel, { ...caja2css(b), duration: 0.2, ease: "power3.inOut" }, t - 0.2);
          }
        };
        let cur = null;
        let y = V ? 260 : 300;
        const lineas = [];
        g.caps.forEach((c, k) => {
          const f = c.frase;
          const t = f ? f.inicio : c.inicio + G / 2;
          const acc = c.acciones || [];
          const clic = acc.find((a) => a.estado != null);
          // un clic que cambia de pantalla: el cursor llega, pulsa, la pantalla cambia y la cámara corta al elemento
          acc.forEach((a, j) => {
            if (!cur) {
              cur = cursor(P);
              tl.set(cur.cur, { opacity: 0 }, 0);
            }
            const ta = c.inicio + (a.golpe || 0) * G;
            const sale = ta - 1.6 * G;
            if (!j) tl.set(cur.cur, { x: a.x + 260, y: a.y + 420 }, 0);
            tl.to(cur.cur, { opacity: 1, duration: 0.15 }, sale);
            tl.to(cur.cur, { x: a.x, y: a.y, duration: 1.6 * G - 0.06, ease: "power3.inOut" }, sale);
            tl.to(cur.cur, { scale: 0.82, duration: 0.07, yoyo: true, repeat: 1, transformOrigin: "0 0" }, ta - 0.02);
            tl.set(cur.onda, { x: a.x, y: a.y }, ta);
            tl.fromTo(cur.onda, { opacity: 0.9, scale: 0.4 }, { opacity: 0, scale: 1.5, duration: 0.5, ease: "power2.out", immediateRender: false }, ta);
            if (a.estado != null && P.imgs[a.estado]) {
              P.imgs.forEach((img, i) => tl.set(img, { opacity: i === a.estado || i === 0 ? 1 : 0 }, ta + 0.04));
              tl.set(cur.cur, { opacity: 0 }, ta + 0.04);
            }
          });
          if (k) {
            if (clic) tl.to(P.p, { x: tomas[k].x, y: tomas[k].y, scale: tomas[k].scale, duration: 0.5, ease: "expo.out" }, c.inicio + clic.golpe * G + 0.04);
            else tl.to(P.p, { x: tomas[k].x, y: tomas[k].y, scale: tomas[k].scale, duration: 0.6, ease: "expo.inOut" }, t - 0.5);
          }
          if (c.caja) saltar(c.caja, clic ? Math.max(t, c.inicio + clic.golpe * G + 0.24) : t);
          (c.saltos || []).forEach((sx) => {
            const ts = c.inicio + sx.golpe * G;
            // con "mira", la cámara acompaña a la caja hasta ese elemento
            if (sx.mira) {
              const b = sx.mira;
              const tm = encuadre(P, b[0] + b[2] / 2, b[1] + b[3] / 2, fx, fy, zoomDe(c, b));
              if (sx.corte) {
                // corte seco: la caja se queda quieta en pantalla y lo de dentro cambia (como una marca que rueda)
                tl.set(P.p, { x: tm.x, y: tm.y, scale: tm.scale }, ts);
                if (sel) {
                  tl.set(sel, caja2css(sx.caja), ts);
                  tl.fromTo(sel, { scale: 1.04 }, { scale: 1, duration: 0.12, ease: "power2.out", transformOrigin: "50% 50%", immediateRender: false }, ts);
                  const ms = nodo("div", "medida", sel, `${Math.round(sx.caja[2] / 2)} × ${Math.round(sx.caja[3] / 2)}`);
                  tl.set(ms, { opacity: 0 }, 0);
                  medidas.forEach((m) => tl.set(m, { opacity: 0 }, ts));
                  tl.set(ms, { opacity: 1 }, ts);
                  medidas.push(ms);
                }
                return;
              }
              tl.to(P.p, { x: tm.x, y: tm.y, scale: tm.scale, duration: 0.6, ease: "expo.inOut" }, ts - 0.5);
            }
            saltar(sx.caja, ts);
          });
          if (f) {
            const tamF = V ? L.tam : 92;
            const fr = frase(f, capa, { tam: tamF, y, ancho: V ? L.ancho : 760, tiradores: !c.caja });
            decir(fr, f);
            lineas.forEach((l) => tl.to(l.n, { opacity: 0.18, duration: 0.2 }, t));
            if (clic && lineas.length) {
              // pantalla nueva: lo anterior se va en 0,1 s y la frase sube al sitio de la primera
              const tc = c.inicio + clic.golpe * G;
              lineas.forEach((l) => tl.to(l.n, { opacity: 0, duration: 0.1 }, tc));
              fr.sube = { a: lineas[0], t: tc };
            }
            lineas.push(fr);
            y += tamF * 1.02 * (1 + (f.texto.match(/\n/g) || []).length) + 34;
          }
          capitulo(c.capitulo || e.capitulo || "la app", c.inicio, c.inicio + c.dur);
        });
        // todo se va justo antes de lo siguiente
        lineas.forEach((l) => callar(l, hasta + 0.05));
        if (sel) tl.to(sel, { opacity: 0, duration: 0.2 }, hasta - 0.3);
        tl.to(P.p, { x: `-=${V ? 0 : 900}`, y: `-=${V ? 900 : 260}`, rotationY: ANGULO.rotationY + 32, rotationZ: -6, opacity: 0, duration: 0.5, ease: "power3.in" }, hasta - 0.45);
        // centrar las frases en vertical según cuántas haya
        if (!V && lineas.length) {
          const alto = y - 34 - 300;
          const dy = Math.round((H - alto) / 2 - 300);
          lineas.forEach((l) => (l.n.style.top = `${parseFloat(l.n.style.top) + dy}px`));
        }
        lineas.forEach((l) => {
          if (l.sube) tl.to(l.n, { y: parseFloat(l.sube.a.n.style.top) - parseFloat(l.n.style.top), duration: 0.4, ease: "expo.out" }, l.sube.t);
        });
      });
    },

    // lienzo: una escena libre, toda en segundos desde su inicio. "planos" son imágenes (capturas,
    // tarjetas de tweets, un recorte) colocadas en el lienzo, cada una con sus "tomas" (a qué zona mira
    // la cámara y con qué zoom), su caja de selección ("sel") y sus "clics" (el cursor pulsa en x, y y la
    // imagen pasa a la de "estados" que diga). Las frases llevan "pos" y, si hay voz, "tiempos".
    lienzo(e, capa) {
      const t0 = e.inicio;
      const t1 = e.inicio + e.dur;
      const abs = (x, def) => (x == null ? def : t0 + x);
      (e.planos || []).forEach((pd) => {
        const tomas = pd.tomas && pd.tomas.length ? pd.tomas : [{ en: 0 }];
        const zoom0 = tomas[0].zoom || 1;
        const P = plano({ archivo: pd.archivo, estados: pd.estados || [], w: pd.w, h: pd.h }, capa, pd.escala_capas || zoom0, { mascara: pd.mascara !== false });
        if (pd.suelto) P.p.classList.add("suelto");
        if (pd.z != null) P.cam.style.zIndex = pd.z;
        const pose = (tm) => {
          const f = tm.foco || pd.foco || L.foco;
          const b = tm.caja || [0, 0, P.w, P.h];
          return encuadre(P, b[0] + b[2] / 2, b[1] + b[3] / 2, f[0], f[1], tm.zoom || zoom0);
        };
        const ang = pd.angulo ? { rotationX: pd.angulo[0], rotationY: pd.angulo[1], rotationZ: pd.angulo[2] } : ANGULO;
        const en = abs(pd.en, t0);
        const sale = abs(pd.sale, t1);
        const p0 = pose(tomas[0]);
        const entra = pd.entra || "angulo";
        // un solo "set" por elemento en el segundo 0: dos seguidos se deshacen al volver al principio
        const ini = { ...p0, ...ang, transformOrigin: "50% 50%", opacity: entra === "ya" || entra === "dibuja" ? 1 : 0 };
        if (entra === "angulo") Object.assign(ini, ENTRA, { x: p0.x + 420, y: p0.y + 520 });
        if (entra === "dibuja") ini.clipPath = "inset(-5% 100% -5% -5%)";
        // "recorte" en una toma: solo se ve esa zona de la imagen (como un marco recortado en el lienzo)
        const inset = (r) => (r ? `inset(${r[1]}px ${P.w - r[0] - r[2]}px ${P.h - r[1] - r[3]}px ${r[0]}px)` : "inset(0px 0px 0px 0px)");
        const conRecorte = tomas.some((tm) => tm.recorte);
        if (conRecorte && entra !== "dibuja") ini.clipPath = inset(tomas[0].recorte);
        tl.set(P.p, ini, 0);
        if (entra === "angulo") {
          // entra en ángulo desde abajo a la derecha y se asienta
          tl.to(P.p, { ...ang, x: p0.x, y: p0.y, opacity: 1, duration: 0.95, ease: "expo.out" }, en - 0.08);
        } else if (entra === "dibuja") {
          // se dibuja de izquierda a derecha, como una etiqueta
          tl.to(P.p, { clipPath: "inset(-5% -5% -5% -5%)", duration: 0.3, ease: "power3.out" }, en);
        } else if (entra === "pop") {
          tl.fromTo(P.p, { opacity: 0, scale: p0.scale * 1.08 }, { opacity: 1, scale: p0.scale, duration: 0.35, ease: "expo.out", immediateRender: false }, en);
        } else if (entra === "corte") {
          tl.set(P.p, { opacity: 1 }, en);
        } // "ya": está desde el fotograma 0
        if (pd.deriva !== false) tl.to(P.p, { rotationY: ang.rotationY + 2, rotationX: ang.rotationX - 1, duration: Math.max(0.5, sale - en), ease: "sine.inOut" }, en + 0.9);
        tomas.slice(1).forEach((tm) => {
          const at = abs(tm.en);
          const dest = pose(tm);
          if (conRecorte) dest.clipPath = inset(tm.recorte);
          if (tm.corte) tl.set(P.p, dest, at);
          else tl.to(P.p, { ...dest, duration: tm.dur || 0.6, ease: tm.ease || "expo.inOut" }, at);
          if (tm.opacidad != null) tl.to(P.p, { opacity: tm.opacidad, duration: 0.3 }, at);
        });
        // la caja de selección: aparece, salta (0,2 s) o da un pulso si ya está ahí; con su medida
        const S = pd.sel && pd.sel.length ? seleccion(P, pd.sel[0].en <= 0.001) : null;
        let puesta = null;
        const medidas = [];
        (pd.sel || []).forEach((sd) => {
          const at = abs(sd.en);
          const ms = nodo("div", "medida", S, sd.medida || `${Math.round(sd.caja[2] / 2)} × ${Math.round(sd.caja[3] / 2)}`);
          tl.set(ms, { opacity: at <= 0.001 ? 1 : 0 }, 0);
          medidas.forEach((m) => tl.set(m, { opacity: 0 }, at));
          if (at > 0.001) tl.set(ms, { opacity: 1 }, at);
          medidas.push(ms);
          if (!puesta) {
            tl.set(S, caja2css(sd.caja), 0);
            if (at > 0.001) tl.fromTo(S, { opacity: 0, scale: 1.08, transformOrigin: "50% 50%" }, { opacity: 1, scale: 1, duration: 0.3, ease: "expo.out", immediateRender: false }, at);
          } else if (puesta.join() === sd.caja.join()) {
            tl.fromTo(S, { scale: 1.05 }, { scale: 1, duration: 0.14, ease: "power2.out", transformOrigin: "50% 50%", immediateRender: false }, at);
          } else {
            tl.to(S, { ...caja2css(sd.caja), duration: 0.2, ease: "power3.inOut" }, at - 0.2);
          }
          puesta = sd.caja;
        });
        // el cursor: llega, pulsa justo en (x, y) y en ese mismo fotograma la imagen pasa a su estado
        let K = null;
        (pd.clics || []).forEach((cd) => {
          if (!K) {
            K = cursor(P);
            tl.set(K.cur, { opacity: 0 }, 0);
          }
          const at = abs(cd.en);
          const de = cd.desde || [cd.x + 150, cd.y + 230];
          const va = Math.max(en + 0.02, at - (cd.viaje || 0.5));
          tl.set(K.cur, { x: de[0], y: de[1] }, va - 0.001);
          tl.to(K.cur, { opacity: 1, duration: 0.08 }, va);
          tl.to(K.cur, { x: cd.x, y: cd.y, duration: Math.max(0.12, at - 0.03 - va), ease: "power3.out" }, va);
          tl.to(K.cur, { scale: 0.82, duration: 0.07, yoyo: true, repeat: 1, transformOrigin: "0 0" }, at - 0.02);
          tl.set(K.onda, { x: cd.x, y: cd.y }, at);
          tl.fromTo(K.onda, { opacity: 0.9, scale: 0.4 }, { opacity: 0, scale: 1.5, duration: 0.5, ease: "power2.out", immediateRender: false }, at);
          if (cd.estado != null && P.imgs[cd.estado]) P.imgs.forEach((img, i) => tl.set(img, { opacity: i === cd.estado || i === 0 ? 1 : 0 }, at));
        });
        // "cambios": la imagen pasa a otro de sus estados sin que nadie pulse (un reloj que corre, por ejemplo)
        (pd.cambios || []).forEach((cd) => P.imgs.forEach((img, i) => tl.set(img, { opacity: i === cd.estado || i === 0 ? 1 : 0 }, abs(cd.en))));
        // sale: volando hacia arriba a la derecha, o en seco
        if (S) tl.to(S, { opacity: 0, duration: 0.15 }, sale - 0.3);
        if ((pd.salida || "vuela") === "corte") tl.set(P.p, { opacity: 0 }, sale);
        // (hacia la derecha: la frase está a la izquierda y no se le pasa por encima)
        else tl.to(P.p, { x: `+=${V ? 0 : 820}`, y: `-=${V ? 900 : 240}`, rotationY: ang.rotationY - 24, rotationZ: 6, opacity: 0, duration: 0.5, ease: "power3.in" }, sale - 0.45);
      });
      const frs = [];
      (e.frases || []).forEach((f) => {
        if (f.oculta) return; // solo pone su voz: lo que dice ya está en pantalla (una etiqueta de la app, por ejemplo)
        const p = f.pos || {};
        const fr = frase(f, capa, { tam: p.tam || 92, grande: !!f.grande, x: p.x != null ? p.x : L.x0, y: p.y != null ? p.y : 300, ancho: p.ancho || 800, lineas: p.lineas || 5, centro: !!p.centro, tiradores: f.tiradores !== false });
        decir(fr, f, { grande: !!f.grande });
        frs.push(fr);
        if (f.atenua != null) tl.to(fr.n, { opacity: 0.22, duration: 0.25 }, abs(f.atenua));
        if (f.corta) tl.set(fr.n, { opacity: 0 }, abs(f.sale, t1));
        else callar(fr, abs(f.sale, t1 + 0.05));
      });
      // "luz": una caja de selección rodea la frase y, al llegar el momento, se llena de luz y se estira hasta ocupar la pantalla
      if (e.luz) {
        const lz = e.luz;
        const b = lz.desde;
        const llena = abs(lz.llena);
        // va en la capa, debajo de la frase: al llenarse de luz, la frase sigue encima y pasa a tinta oscura
        const caja = nodo("div", "luz", capa);
        capa.insertBefore(caja, capa.firstChild);
        caja.style.zIndex = 0;
        const relleno = nodo("i", "relleno", caja);
        relleno.style.background = luzColor;
        for (const [l, t] of [[0, 0], [1, 0], [0, 1], [1, 1]]) {
          const h = nodo("i", "tirador", caja);
          Object.assign(h.style, { left: `calc(${l * 100}% - 8px)`, top: `calc(${t * 100}% - 8px)` });
        }
        const m1 = nodo("div", "medida", caja, `${b[2]} × ${b[3]}`);
        const m2 = nodo("div", "medida", caja, `${W} × ${H}`);
        tl.set(caja, { left: b[0], top: b[1], width: b[2], height: b[3], opacity: 0 }, 0);
        tl.set([relleno, m2], { opacity: 0 }, 0);
        tl.fromTo(caja, { opacity: 0, scale: 1.06, transformOrigin: "50% 50%" }, { opacity: 1, scale: 1, duration: 0.25, ease: "expo.out", immediateRender: false }, abs(lz.en));
        const dura = lz.dura || 0.26;
        tl.set(relleno, { opacity: 1 }, llena - dura);
        tl.set(m1, { opacity: 0 }, llena - dura);
        tl.set(m2, { opacity: 1 }, llena - dura);
        frs.forEach((fr) => tl.set(fr.n, { color: C.texto }, llena - dura));
        tl.to(caja, { left: 0, top: 0, width: W, height: H, duration: dura, ease: "power3.in" }, llena - dura);
        tl.set(caja, { opacity: 0 }, llena + 0.04);
      }
      capitulo(e.capitulo || "", e.inicio, e.inicio + e.dur);
    },

    // problema (o cualquier escena de texto): las frases se apilan; la anterior se apaga
    problema(e, capa) {
      let y = 0;
      const lineas = e.frases.map((f) => {
        const fr = frase(f, capa, { tam: L.tam, y: 0, ancho: W - 2 * L.x0 });
        fr.y = y;
        y += L.tam * 1.02 * (1 + (f.texto.match(/\n/g) || []).length) + 30;
        return fr;
      });
      const dy = (H - (y - 30)) / 2;
      lineas.forEach((fr, i) => {
        fr.n.style.top = `${fr.y + dy}px`;
        const f = e.frases[i];
        decir(fr, f);
        lineas.slice(0, i).forEach((l) => tl.to(l.n, { opacity: 0.2, duration: 0.3 }, f.inicio));
        callar(fr, e.inicio + e.dur + 0.05);
      });
      capitulo(e.capitulo || "el problema", e.inicio, e.inicio + e.dur);
    },

    // giro: una frase grande, rellena de la textura en sus palabras de acento
    giro(e, capa) {
      e.frases.forEach((f) => {
        const fr = frase(f, capa, { tam: L.tamGrande * 0.8, grande: true, y: V ? 640 : 340, ancho: W - 2 * L.x0 });
        decir(fr, f, { grande: true });
        callar(fr, e.inicio + e.dur + 0.1);
      });
      capitulo(e.capitulo || "el giro", e.inicio, e.inicio + e.dur);
    },

    // cierre: la firma (logo y nombre), la frase y el enlace que se escribe solo en un campo
    cierre(e, capa) {
      const t0 = e.inicio;
      const tamN = guion.tam_firma || Math.min(V ? 170 : 200, Math.round((W - 240) / (0.56 * (D.app.nombre || "").length + (D.app.logo ? 1.1 : 0))));
      const firma = nodo("div", "firma", capa);
      Object.assign(firma.style, { fontSize: `${tamN}px`, left: "50%", top: `${guion.y_firma || (V ? 620 : 250)}px` });
      tl.set(firma, { xPercent: -50 }, 0);
      const fm = nodo("span", "w", firma);
      Object.assign(fm.style, { display: "inline-flex", alignItems: "center", gap: "0.22em", overflow: "hidden", padding: "0.06em 0.04em 0.14em" });
      const fmi = nodo("span", "wi", fm);
      Object.assign(fmi.style, { display: "inline-flex", alignItems: "center", gap: "0.2em" });
      if (D.app.logo) {
        const img = nodo("img", "", fmi);
        img.src = D.app.logo;
        img.alt = "";
      }
      nodo("span", "", fmi, D.app.nombre);
      tl.set(fmi, { yPercent: 112 }, 0);
      tl.to(fmi, { yPercent: 0, duration: 0.6, ease: "expo.out" }, t0 + 0.02);
      e.frases.forEach((f) => {
        const fr = frase(f, capa, { tam: V ? 72 : 76, y: V ? 860 : 500, x: 0, ancho: W });
        fr.n.style.textAlign = "center";
        decir(fr, f);
      });
      if (D.app.enlace) {
        const txt = D.app.enlace;
        const tam = guion.tam_enlace || (V ? 40 : 58); // "tam_enlace": más grande si se tiene que leer en el móvil
        const ancho = Math.min(W - 120, Math.round(txt.length * tam * 0.6 + tam * 4.6));
        const campo = nodo("div", "campo", capa);
        Object.assign(campo.style, { left: `${(W - ancho) / 2}px`, top: `${guion.y_enlace || (V ? 1040 : 660)}px`, width: `${ancho}px`, height: `${tam * 2.5}px`, fontSize: `${tam}px`, paddingLeft: `${tam * 0.9}px` });
        for (const [l, t] of [[0, 0], [1, 0], [0, 1], [1, 1]]) {
          const q = nodo("i", "esq", campo);
          Object.assign(q.style, { left: `${l ? ancho - 7 : -7}px`, top: `${t ? tam * 2.5 - 7 : -7}px` });
        }
        // lo que va antes de la primera barra (el dominio) ya está escrito; el resto se teclea
        const { desde, paso, pre } = tecleo(e, txt);
        const cs = [...txt].map((ch) => nodo("span", "c", campo, ch));
        const caret = nodo("i", "caret", campo);
        const ir = nodo("div", "ir", campo);
        ir.innerHTML = '<svg viewBox="0 0 24 24" width="46%" height="46%" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="square"><path d="M5 12h13M13 6l6 6-6 6"/></svg>';
        const aparece = t0 + G;
        tl.set(campo, { clipPath: "inset(0% 100% 0% 0%)" }, 0);
        tl.to(campo, { clipPath: "inset(-2% -2% -2% -2%)", duration: 0.4, ease: "expo.out" }, aparece);
        // las letras que faltan no ocupan sitio, así el cursor de texto va pegado a la última
        cs.forEach((ch, i) => {
          if (i < pre) return;
          tl.set(ch, { display: "none" }, 0);
          tl.set(ch, { display: "inline" }, desde + (i - pre) * paso);
        });
        // el cursor de texto parpadea a negras
        for (let t = aparece; t < e.inicio + e.dur; t += G) {
          tl.set(caret, { opacity: 1 }, t);
          if (t < desde || t > desde + (cs.length - pre) * paso) tl.set(caret, { opacity: 0 }, t + G / 2);
        }
        const fin = desde + (cs.length - pre) * paso + 0.12;
        tl.fromTo(ir, { backgroundColor: C.texto }, { backgroundColor: C.acento, duration: 0.15, immediateRender: false }, fin);
        tl.fromTo(ir, { scale: 0.9 }, { scale: 1, duration: 0.4, ease: "back.out(3)", immediateRender: false }, fin);
      }
      capitulo(e.capitulo || "enlace", e.inicio, e.inicio + e.dur + 1);
      if (e.apagar != null) apagar(e.inicio + e.apagar);
    },
  };
  escenas.texto = escenas.problema;
  // la tele vieja que se apaga: la imagen se aplasta en una raya blanca, luego en un punto, y negro
  function apagar(t) {
    const negro = nodo("div", "negro", root);
    root.insertBefore(negro, root.firstChild);
    const punto = nodo("i", "punto", root);
    tl.set([negro, punto], { opacity: 0 }, 0);
    tl.set(negro, { opacity: 1 }, t);
    // el papel se aplasta con la imagen (si no, el fondo se vuelve negro de golpe)
    tl.set(lienzo, { backgroundColor: C.fondo }, t);
    tl.to([lienzo, hud], { scaleY: 0.006, duration: 0.15, ease: "power3.in", transformOrigin: "50% 50%" }, t);
    // el brillo sube desde 1: desde "none", GSAP empezaba en brightness(0) y salía un fotograma negro
    tl.fromTo([lienzo, hud], { filter: "brightness(1)" }, { filter: "brightness(5)", duration: 0.15, ease: "power3.in", immediateRender: false }, t);
    tl.to([lienzo, hud], { scaleX: 0.002, duration: 0.18, ease: "power3.in" }, t + 0.15);
    tl.set([lienzo, hud], { opacity: 0 }, t + 0.34);
    tl.set(punto, { opacity: 1, scale: 1 }, t + 0.33);
    tl.to(punto, { scale: 0.2, opacity: 0, duration: 0.45, ease: "power2.in" }, t + 0.36);
  }
  // cuándo se teclea el enlace del cierre (sonido.py usa la misma regla para las teclas)
  function tecleo(e, txt) {
    const barra = txt.indexOf("/");
    const pre = barra > 0 && barra < txt.length - 1 ? barra + 1 : 0;
    const desde = e.inicio + 1.5 * G;
    const paso = Math.min(0.025, (2 * G) / Math.max(1, txt.length - pre));
    return { desde, paso, pre };
  }

  D.escenas.forEach((e) => {
    const capa = nodo("div", "capa", lienzo);
    Object.assign(capa.style, { position: "absolute", inset: "0" });
    (escenas[e.vista] || escenas[e.tipo] || escenas.texto)(e, capa);
  });
  if (D.escenas.some((e) => e.oscuro != null)) {
    D.escenas.forEach((e) => tl.set(root, e.oscuro ? paleta(noche.fondo, noche.texto) : paleta(C.fondo, C.texto), e.inicio));
  }

  ponerCapitulos();
  // el golpe de imagen: solo al empezar cada escena y en la frase grande
  D.escenas.forEach((e, i) => {
    if (i && e.golpe !== false) tl.fromTo(lienzo, { scale: 1.014 }, { scale: 1, duration: 0.4, ease: "power2.out", immediateRender: false }, e.inicio);
    e.frases.filter((f) => f.grande).forEach((f) => {
      tl.fromTo(lienzo, { scale: 1.035 }, { scale: 1, duration: 0.55, ease: "expo.out", immediateRender: false }, f.inicio);
    });
  });
  tl.set({}, {}, D.total);

  window.__timelines = window.__timelines || {};
  window.__timelines["main"] = tl;
  // recorrerla entera y volver: así cada estado inicial queda puesto ya en el fotograma 0
  tl.seek(D.total, false);
  tl.seek(0, false);
})();
