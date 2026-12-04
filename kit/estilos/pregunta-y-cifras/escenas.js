// Estilo pregunta-y-cifras. Este archivo tiene dos partes:
//  1. window.PreguntaYCifras.piezas(tl, …): las piezas con las que se dibuja el estilo (titular con la
//     etiqueta resaltada, cifras que caen, recortes de interfaz, anillo, subrayado, pegatina, cursor con
//     clics, el giro de la etiqueta a la luz y la tele que se apaga). Con ellas está hecha la preview del kit
//     (el tráiler de la web de tráilers, con voz y una historia). Cómo usarlas: ESTILO.md, «Las piezas».
//  2. El tráiler que sale de trailer.json con trailer.py (gancho, respuestas y cierre), más abajo.
// Su css está en estilo.css: el de la parte 1 va todo bajo la clase .historia (en #root).

// ================================================================ 1. las piezas del estilo
window.PreguntaYCifras = {
  // tl: la línea de tiempo de GSAP (en pausa). tele: el contenedor de las escenas.
  // img: { "ruta": { w, h } } con la medida de cada imagen, para recortarla.
  piezas(tl, { tele, img = {} }) {
    const $ = (tag, cls, padre, txt) => {
      const n = document.createElement(tag);
      if (cls) n.className = cls;
      if (txt != null) n.textContent = txt;
      if (padre) padre.appendChild(n);
      return n;
    };
    const css = (n, o) => { for (const [k, v] of Object.entries(o)) n.style[k] = typeof v === "number" ? v + "px" : v; return n; };

    // una escena: un fondo ("rojo", "noche" o "crema") que se ve de t0 a t1
    function escena(clase, t0, t1) {
      const e = $("div", "escena " + clase, tele);
      const d = $("div", "dentro", e);
      tl.set(e, { visibility: "visible" }, t0);
      if (t1 != null) tl.set(e, { visibility: "hidden" }, t1);
      return d;
    }
    // el golpe de imagen: solo al empezar cada escena, con el golpe de la música
    const golpe = (d, t) => tl.fromTo(d, { scale: 1.05 }, { scale: 1, duration: 0.34, ease: "power3.out", immediateRender: t === 0 }, t);

    // titular: líneas; lo que va entre [corchetes] es la etiqueta resaltada
    function titular(padre, lineas, { x = 100, y = 90, size = 130, clara = false } = {}) {
      const n = css($("div", "tit", padre), { left: x, top: y, fontSize: size });
      const ls = lineas.map((l) => {
        const s = $("span", "l", n);
        s._res = [];
        if (n.children.length > 1 && l.includes("[")) s.classList.add("cr");
        l.split(/(\[[^\]]+\])/).forEach((p) => {
          if (!p) return;
          if (p.startsWith("[")) s._res.push($("span", "res" + (clara ? " clara" : ""), s, p.slice(1, -1)));
          else s.appendChild(document.createTextNode(p));
        });
        return s;
      });
      return { n, ls };
    }
    const entra = (el, t, dy = 46) =>
      tl.fromTo(el, { y: dy, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.22, ease: "power3.out" }, t);
    // la etiqueta entra de golpe y se queda torcida
    const slam = (el, t, rot = -2.5) =>
      tl.fromTo(el, { autoAlpha: 0, scale: 1.16, rotation: 2.5, x: -34 }, { autoAlpha: 1, scale: 1, rotation: rot, x: 0, duration: 0.2, ease: "back.out(2)" }, t);
    const fuera = (el, t, d = 0.14) => tl.to(el, { autoAlpha: 0, duration: d, ease: "power1.in" }, t);

    // un trozo de una imagen real: crop = [x, y, ancho, alto] en px de la imagen; se enseña a w px de ancho.
    // extra: otras capturas del mismo sitio (el estado después de un clic), apiladas y transparentes
    function pieza(padre, src, crop, { x, y, w, radio = 26, extra = [] }) {
      const s = w / crop[2], h = crop[3] * s;
      const p = css($("div", "pieza", padre), { left: x, top: y, width: w, height: h, borderRadius: radio });
      const pon = (fuente) => {
        const J = img[fuente];
        return css($("img", null, p), { width: J.w * s, height: J.h * s, left: -crop[0] * s, top: -crop[1] * s });
      };
      const im = pon(src); im.src = src;
      p._otras = extra.map((f) => { const o = pon(f); o.src = f; o.style.opacity = 0; return o; });
      Object.assign(p, { _s: s, _crop: crop, _x: x, _y: y, _w: w, _h: h });
      return p;
    }
    // dónde cae en pantalla un punto de la imagen original de una pieza
    const punto = (p, ix, iy) => [p._x + (ix - p._crop[0]) * p._s, p._y + (iy - p._crop[1]) * p._s];
    // una imagen recortada (con transparencia), sin tarjeta
    function suelta(padre, src, { x, y, h }) {
      const I = img[src];
      const im = css($("img", "suelta", padre), { left: x, top: y, height: h, width: (I.w * h) / I.h });
      im.src = src;
      return im;
    }
    // una cifra que cae, como en la referencia: 110 px, con giro, back.out
    function cifra(padre, texto, { x, y, size = 56, rot = 3, t, clase = "" }) {
      const c = css($("div", "chip " + clase, padre, texto), { left: x, top: y, fontSize: size });
      tl.fromTo(c, { y: -120, rotation: rot * 3, autoAlpha: 0 }, { y: 0, rotation: rot, autoAlpha: 1, duration: 0.34, ease: "back.out(1.8)" }, t);
      return c;
    }
    function anillo(padre, x, y, w, h, t, hasta) {
      const a = css($("div", "anillo", padre), { left: x - 14, top: y - 12, width: w + 28, height: h + 24 });
      tl.fromTo(a, { autoAlpha: 0, scale: 1.25 }, { autoAlpha: 1, scale: 1, duration: 0.2, ease: "back.out(2.2)" }, t);
      if (hasta) fuera(a, hasta);
      return a;
    }
    // el cursor: una sola flecha que va de un clic al siguiente; cada clic cae en el centro de la caja medida.
    // clics: [{ t, p: [x, y], cambia: [imágenes que se ven desde el clic] }]; desde: { t, p }
    const FLECHA = '<svg viewBox="0 0 24 24" width="78" height="78"><path d="M4 2 L4 19.2 L8.6 15.1 L11.6 22 L14.6 20.7 L11.7 14 L17.6 14 Z" fill="#fff" stroke="#111" stroke-width="1.5" stroke-linejoin="round"/></svg>';
    function recorrido(padre, clics, desde) {
      const c = $("div", "cursor", padre);
      c.innerHTML = FLECHA;
      const tip = (p) => ({ x: p[0] - 13, y: p[1] - 6.5 });
      tl.set(c, { autoAlpha: 0, ...tip(desde.p) }, 0);
      tl.set(c, { autoAlpha: 1 }, desde.t);
      let prev = desde.t;
      clics.forEach((k) => {
        const ir = Math.min(0.34, Math.max(0.16, k.t - prev - 0.1));
        tl.to(c, { ...tip(k.p), duration: ir, ease: "power3.inOut" }, k.t - 0.05 - ir);
        tl.to(c, { scale: 0.84, duration: 0.05, ease: "power1.out", transformOrigin: "17% 8%" }, k.t - 0.02);
        tl.to(c, { scale: 1, duration: 0.1, ease: "power1.out" }, k.t + 0.04);
        const o = css($("div", "onda", padre), { left: k.p[0], top: k.p[1] });
        tl.set(o, { autoAlpha: 0 }, 0);
        tl.fromTo(o, { scale: 0.3, autoAlpha: 0.95 }, { scale: 1.5, autoAlpha: 0, duration: 0.42, ease: "power2.out", immediateRender: false }, k.t);
        if (k.cambia) k.cambia.forEach((f) => tl.set(f, { opacity: 1 }, k.t));
        prev = k.t;
      });
      return c;
    }
    // el giro: la etiqueta clara (crema) de la última frase oscura se abre hasta llenar la pantalla, y esa es la luz.
    // luz: el segundo en que entra (el pico de la música); otras: lo demás del titular, que se va
    function giroALaLuz(lab, otras, luz) {
      tl.to(lab, { color: "rgba(20,18,16,0)", duration: 0.05, ease: "none" }, luz - 0.1);
      tl.to(lab, { scale: 16, rotation: 0, duration: 0.1, ease: "power3.in", transformOrigin: "45% 50%" }, luz - 0.1);
      tl.to(otras, { autoAlpha: 0, duration: 0.08 }, luz - 0.08);
    }
    // crt-off: la imagen se aplasta en una raya, la raya en un punto, y negro (con el sonido crt-off en t)
    function apagarTele(T, pt, t, fin) {
      tl.fromTo(T, { scaleY: 1, filter: "brightness(1)" }, { scaleY: 0.008, filter: "brightness(2.6)", duration: 0.16, ease: "power2.in", immediateRender: false }, t);
      tl.to(T, { scaleX: 0, duration: 0.16, ease: "power2.in" }, t + 0.17);
      tl.set(pt, { autoAlpha: 1, scale: 1 }, t + 0.3);
      tl.to(pt, { scale: 0.15, autoAlpha: 0, duration: fin - 0.12 - (t + 0.34), ease: "power2.in" }, t + 0.34);
    }
    return { $, css, escena, golpe, titular, entra, slam, fuera, pieza, punto, suelta, cifra, anillo, recorrido, giroALaLuz, apagarTele };
  },
};

// ================================================================ 2. el tráiler desde trailer.json
// Estilo pregunta-y-cifras: una pregunta enorme, cifras que caen y la app que responde.
// Todos los tiempos vienen de momentos.py (en window.TRAILER): aquí solo se dibuja y se anima.
// Una línea de tiempo de GSAP en pausa que HyperFrames recorre fotograma a fotograma; nada de azar.
(() => {
  const D = window.TRAILER;
  if (!D) return; // sin trailer.json (la preview usa solo las piezas de arriba)
  const V = D.formato === "vertical";
  const W = D.W, H = D.H;
  const P = D.pulso || 0.5;
  const root = document.getElementById("root");
  const colores = Object.assign({ luz: "rgba(90,169,255,0.16)", pastilla: "#123068", sobre_claro: "#111111" }, D.colores);
  for (const [k, v] of Object.entries(colores)) {
    root.style.setProperty(`--${k}`, v);
    document.documentElement.style.setProperty(`--${k}`, v);
  }
  const tl = gsap.timeline({ paused: true });
  const capa = document.getElementById("capa");

  // ---------------------------------------------------------------- utilidades
  const nodo = (tag, cls, padre, texto) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (texto != null) n.textContent = texto;
    if (padre) padre.appendChild(n);
    return n;
  };
  // texto con *acento* y saltos de línea
  const pintar = (n, texto) => {
    texto.split("\n").forEach((linea, i) => {
      if (i) n.appendChild(document.createElement("br"));
      linea.split("*").forEach((t, j) => {
        if (!t) return;
        if (j % 2) nodo("span", "a", n, t);
        else n.appendChild(document.createTextNode(t));
      });
    });
    return n;
  };
  const limpio = (t) => t.replace(/\*/g, "");
  const lineaMasLarga = (t) => Math.max(...limpio(t).split("\n").map((l) => l.length));
  // tamaño para que la línea más larga quepa en el ancho (Geist 900 en mayúsculas mide ~0,66 em por letra)
  const tam = (t, ancho, maximo, em = 0.66) => Math.round(Math.min(maximo, ancho / (lineaMasLarga(t) * em)));
  const lineas = (t) => limpio(t).split("\n").length;

  // márgenes: el texto siempre arranca en el mismo sitio, arriba a la izquierda
  const M = V ? { x: 80, y: 170, ancho: 920 } : { x: 120, y: 120, ancho: 1680 };

  // el titular (frase 0) y la etiqueta resaltada (frase 1) de una escena.
  // La etiqueta es un subrayado de rotulador: una caja por línea, del color de acento, torcida.
  function texto(sec, e, { ancho, maxTitular, maxResaltado, anchoResaltado, margen = 0.45 } = {}) {
    const caja = nodo("div", "texto", sec);
    Object.assign(caja.style, { left: `${M.x}px`, top: `${M.y}px` });
    const [f0, f1] = e.frases;
    const d = e.datos || {};
    ancho = ancho || M.ancho;
    let size0 = 0, size1 = 0, t0 = null, t1 = null;
    if (f0) {
      size0 = d.tam_titular || tam(f0.texto, ancho, maxTitular || 140);
      t0 = pintar(nodo("div", "titular", caja), f0.texto);
      t0.style.fontSize = `${size0}px`;
    }
    if (f1) {
      size1 = d.tam_resaltado || tam(f1.texto, anchoResaltado || ancho, maxResaltado || Math.round((size0 || 120) * 0.85), 0.68);
      t1 = nodo("div", "resaltado", caja);
      pintar(nodo("span", "r", t1), f1.texto);
      Object.assign(t1.style, { fontSize: `${size1}px`, marginTop: `${Math.round(size1 * margen)}px` });
      // entra grande y torcida y se asienta: el golpe de la escena
      tl.set(t1, { opacity: 0 }, 0);
      t1.style.transformOrigin = "0% 0%";
      tl.set(t1, { opacity: 1 }, f1.inicio);
      tl.fromTo(t1, { scale: 1.12, rotation: 3, x: -40 },
        { scale: 1, rotation: -2.5, x: 0, duration: 0.2, ease: "back.out(2)", immediateRender: false }, f1.inicio);
    }
    const alto = (f0 ? lineas(f0.texto) * size0 * 0.9 : 0) + (f1 ? lineas(f1.texto) * size1 * 1.2 + size1 * margen : 0);
    return { caja, t0, t1, size0, size1, alto };
  }

  // una tarjeta con un recorte real de la app
  function tarjeta(sec, c, caja) {
    const t = nodo("div", "tarjeta", sec);
    Object.assign(t.style, { left: `${caja.x}px`, top: `${caja.y}px`, width: `${caja.w}px`, height: `${caja.h}px` });
    if (c.archivo) {
      const img = nodo("img", "", t);
      img.src = c.archivo;
      img.alt = "";
    }
    if (c.datos && c.datos.sin_marco) {
      t.style.borderRadius = "0";
      t.style.boxShadow = "0 40px 90px rgba(0,0,0,.5)";
    }
    return t;
  }
  const ratio = (c) => (c.w && c.h ? c.h / c.w : 0.5);

  // una pieza de una captura: solo el trozo p = [x, y, ancho, alto] (fracciones), a todo el ancho de la tarjeta
  function pieza(sec, c, q) {
    const t = nodo("div", "tarjeta", sec);
    Object.assign(t.style, { left: `${q.x}px`, top: `${q.y}px`, width: `${q.w}px`, height: `${q.h}px` });
    const img = nodo("img", "", t);
    img.src = c.archivo;
    img.alt = "";
    const iw = q.w / q.p[2], ih = iw * (c.h / c.w);
    Object.assign(img.style, { inset: "auto", left: `${-q.p[0] * iw}px`, top: `${-q.p[1] * ih}px`, width: `${iw}px`, height: `${ih}px`, objectFit: "fill" });
    return t;
  }

  // el golpe de imagen va solo al empezar cada escena (lo que pidió Adrián: no más)
  const golpeImagen = (t, fuerza = 1.025) =>
    tl.fromTo("#escenario", { scale: fuerza }, { scale: 1, duration: 0.38, ease: "power2.out", immediateRender: false }, t);

  // el logo y el nombre de la app (app.logo es una imagen; app.logo_svg, el svg tal cual)
  function marcaApp(padre) {
    const marca = nodo("div", "marca", padre);
    if (D.app.logo) {
      const img = nodo("img", "", marca);
      img.src = D.app.logo;
      img.alt = "";
      img.style.height = "0.9em";
    } else if (D.app.logo_svg) {
      marca.insertAdjacentHTML("beforeend", D.app.logo_svg);
    }
    nodo("span", "", marca, D.app.nombre);
    return marca;
  }

  // un cursor que pulsa varios sitios seguidos: llega a cada uno justo en su tiempo
  function recorrido(padre, toques, pulsado) {
    const cur = nodo("div", "cursor", padre);
    cur.innerHTML = '<svg viewBox="0 0 24 24" width="74" height="74"><path d="M5 3l14 8-6.2 1.6L10 19z" fill="#fff" stroke="#000" stroke-width="1.4" stroke-linejoin="round"/></svg>';
    const p0 = toques[0];
    Object.assign(cur.style, { left: "0px", top: "0px" });
    const pos = (q) => ({ x: q.x - 14, y: q.y - 8 });
    tl.set(cur, { opacity: 0, ...pos({ x: p0.x + 260, y: p0.y + 220 }) }, 0);
    tl.to(cur, { opacity: 1, duration: 0.15 }, p0.t - 0.6);
    let antes = p0.t - 0.6;
    toques.forEach((q) => {
      const ir = Math.min(0.5, Math.max(0.25, q.t - antes - 0.1));
      tl.to(cur, { opacity: 1, duration: 0.1 }, q.t - ir);
      tl.to(cur, { ...pos(q), duration: ir, ease: "power3.inOut" }, q.t - ir);
      tl.to(cur, { scale: 0.82, duration: 0.07, yoyo: true, repeat: 1 }, q.t);
      // se aparta para que se vea lo que ha cambiado
      tl.to(cur, { x: q.x - 14 + 140, y: q.y - 8 + 50, duration: 0.15, ease: "power2.out" }, q.t + 0.16);
      tl.to(cur, { opacity: 0, duration: 0.2 }, q.t + 0.3);
      const onda = nodo("i", "onda", padre);
      Object.assign(onda.style, { left: `${q.x}px`, top: `${q.y}px` });
      tl.set(onda, { opacity: 0 }, 0);
      tl.fromTo(onda, { opacity: 0.9, scale: 0.3 }, { opacity: 0, scale: 1.4, duration: 0.5, ease: "power2.out", immediateRender: false }, q.t);
      if (q.boton && pulsado) tl.to(pulsado, { scale: 0.985, duration: 0.07, yoyo: true, repeat: 1 }, q.t);
      antes = q.t;
    });
  }

  // ---------------------------------------------------------------- las escenas
  const cifrasDOM = [];
  const rotuloCifras = [];
  const escenas = {
    // ---------- la pregunta: el titular ya está en el fotograma 0; caen las cifras; golpea la etiqueta
    gancho(sec, e) {
      // en horizontal el texto va a la izquierda y las cifras tienen su columna a la derecha (no se pisan);
      // en vertical, como la referencia: el texto arriba y las cifras debajo
      const { t0 } = texto(sec, e, V ? { maxTitular: 150 } : { ancho: 1110, maxTitular: 150, anchoResaltado: 1060, maxResaltado: 150, margen: 0.5 });
      // el titular asienta en 0,25 s pero está entero desde el primer fotograma
      if (t0) tl.fromTo(t0, { scale: 1.03 }, { scale: 1, duration: 0.5, ease: "power2.out", transformOrigin: "0% 0%", immediateRender: false }, e.inicio);
      const cifras = (e.datos && e.datos.cifras) || [];
      const sitios = V ? SITIOS_V : SITIOS_H;
      const fs = V ? 52 : 46;
      cifras.forEach((txt, k) => {
        const s = sitios[k % sitios.length];
        const n = nodo("div", "cifra", capa, txt);
        n.style.fontSize = `${fs}px`;
        Object.assign(n.style, { left: `${s[0]}px`, top: `${s[1]}px` });
        cifrasDOM.push({ n, s });
        const at = e.t.cifras[k];
        if (at <= e.inicio + 0.001) {
          tl.set(n, { opacity: 1, y: 0, rotation: s[2] }, 0);
        } else {
          tl.set(n, { opacity: 0 }, 0);
          tl.fromTo(n, { opacity: 0, y: -110, rotation: s[2] * 3 },
            { opacity: 1, y: 0, rotation: s[2], duration: 0.34, ease: "back.out(1.8)", immediateRender: false }, at);
        }
      });
      // cuando golpea la pregunta, las cifras se apagan y se desenfocan: pasan a ser fondo
      tl.to(cifrasDOM.map((c) => c.n), { opacity: 0.45, filter: "blur(2px)", duration: 0.3, ease: "power2.out" }, e.t.apagar_cifras);
      // un rótulo dice qué son: "13 pagos" (se va cuando las cifras vuelan al panel)
      if (e.datos.titulo_cifras && e.t.titulo_cifras) {
        const r = nodo("div", "rotulo-cifras", capa);
        nodo("span", "", r, e.datos.titulo_cifras);
        Object.assign(r.style, V ? { left: "0px", right: "0px", top: "1180px", fontSize: "60px" } : { left: "1280px", width: "590px", top: "450px", fontSize: "64px" });
        tl.set(r, { opacity: 0 }, 0);
        tl.fromTo(r, { opacity: 0, scale: 1.2 }, { opacity: 1, scale: 1, duration: 0.25, ease: "back.out(2)", immediateRender: false }, e.t.titulo_cifras);
        rotuloCifras.push(r);
      }
    },

    // ---------- la respuesta: titular, etiqueta y la app entrando por piezas
    respuesta(sec, e) {
      const d = e.datos || {};
      const caps = e.capturas;
      const principal = caps.filter((c) => (c.datos.rol || "principal") === "principal");
      const filas = caps.filter((c) => c.datos.rol === "fila");
      const estados = caps.filter((c) => c.datos.rol === "estado");
      const hueco = V ? 16 : 18;
      const cajas = []; // { c, x, y, w, h, tipo }
      // la marca firma la respuesta (como el logo de la referencia al llegar la respuesta)
      if (d.marca) {
        const m = nodo("div", "marca-mini", sec);
        marcaApp(m);
        if (typeof d.marca === "string") {
          const lema = nodo("div", "lema", m, d.marca);
          // en vertical va abajo, en una línea y alineado a la izquierda
          if (V) Object.assign(lema.style, { whiteSpace: "nowrap", fontSize: "0.42em", textAlign: "left" });
        }
        Object.assign(m.style, V ? { left: `${M.x}px`, bottom: "70px", fontSize: "84px", alignItems: "flex-start" } : { right: "120px", top: `${M.y - 4}px`, fontSize: "96px" });
        // la marca está entera en el golpe (a los 3 s ya se lee qué es)
        tl.set(m, { opacity: 0 }, 0);
        tl.set(m, { opacity: 1 }, e.inicio);
        tl.fromTo(m, { y: -20 }, { y: 0, duration: 0.3, ease: "back.out(2)", immediateRender: false }, e.inicio);
      }

      if (d.disposicion === "panel") {
        // el texto arriba, a todo lo ancho; debajo, la pieza principal a la izquierda y las filas a la derecha
        const tx = texto(sec, e, { ancho: V ? 920 : 1500, maxTitular: V ? 112 : 112 });
        const banda = V ? { y: M.y + tx.alto + 70, h: 1920 - (M.y + tx.alto + 70) - 100 } : { y: M.y + tx.alto + 60, h: 1080 - (M.y + tx.alto + 60) - 50 };
        // en horizontal la cifra va a la derecha, donde estaban las cifras de la pregunta (se funden en su sitio),
        // y las filas a la izquierda, bajo la etiqueta
        const pw = V ? 920 : 840, fw = V ? 920 : d.rotulo_filas ? 680 : 820;
        const altoFilas = filas.reduce((s2, c) => s2 + Math.round(fw * ratio(c)) + hueco, -hueco);
        // en horizontal las filas empiezan bajo el titular (la etiqueta es corta y queda a su izquierda)
        // y la pieza principal acaba a la misma altura que ellas
        const filasY = V ? 0 : Math.min(banda.y + (d.rotulo_filas ? 80 : 0), 1080 - 60 - altoFilas);
        const arriba = M.y + tx.size0 * 0.9 * lineas(e.frases[0].texto) + 40;
        principal.forEach((c) => {
          const h = Math.round(pw * ratio(c));
          const yh = Math.max(arriba, (arriba + filasY + altoFilas) / 2 - h / 2);
          cajas.push({ c, w: pw, h, x: V ? M.x : 1800 - pw, y: V ? banda.y : yh, tipo: "principal" });
        });
        let y = V ? (cajas.length ? cajas[0].y + cajas[0].h + 40 : banda.y) : filasY;
        // un rótulo dice qué son las filas ("3 pendientes"), como "13 pagos" en la pregunta
        if (d.rotulo_filas && filas.length) {
          const r = nodo("div", "rotulo-cifras", sec);
          nodo("span", "", r, d.rotulo_filas);
          const yr = V ? y : filasY - 84;
          Object.assign(r.style, { left: `${M.x}px`, top: `${yr}px`, fontSize: V ? "44px" : "48px", textAlign: "left", zIndex: 4 });
          if (V) y += 84;
          tl.set(r, { opacity: 0 }, 0);
          tl.fromTo(r, { opacity: 0, scale: 1.2 }, { opacity: 1, scale: 1, duration: 0.25, ease: "back.out(2)", transformOrigin: "0% 50%", immediateRender: false }, filas[0].en_t);
        }
        filas.forEach((c) => {
          const h = Math.round(fw * ratio(c));
          cajas.push({ c, w: fw, h, x: M.x, y, tipo: "fila" });
          y += h + hueco;
        });
      } else {
        // columna: el texto a la izquierda y la app a la derecha (en vertical, debajo)
        const anchoTexto = V ? 920 : 840;
        const tx = texto(sec, e, { ancho: anchoTexto, maxTitular: V ? 130 : 136, anchoResaltado: V ? 920 : 860 });
        const area = V ? { x: 80, y: M.y + tx.alto + 70, w: 920, h: 1920 - (M.y + tx.alto + 70) - 110 } : { x: 990, y: 70, w: 860, h: 940 };
        let alto = 0;
        const lista = [...principal, ...(estados.length ? [estados[0]] : []), ...filas];
        // "piezas": de la pantalla se enseñan solo los trozos que cambian, uno debajo de otro y más grandes
        const piezas = d.piezas && estados.length ? d.piezas : null;
        const medidas = lista.map((c) => {
          if (piezas && c === estados[0]) {
            const W = Math.min(area.w, d.ancho_piezas || 820);
            const ps = piezas.map((p) => ({ p, w: W, h: Math.round((W * (p[3] * c.h)) / (p[2] * c.w)) }));
            const h = ps.reduce((s2, q) => s2 + q.h, 0) + Math.round(hueco * 1.4) * (ps.length - 1);
            alto += h + hueco;
            return { c, w: W, h, ps };
          }
          let w = area.w, h = Math.round(w * ratio(c));
          if (h > area.h) { h = area.h; w = Math.round(h / ratio(c)); }
          alto += h + hueco;
          return { c, w, h };
        });
        let y = area.y + Math.max(0, (area.h - alto + hueco) / 2);
        medidas.forEach((m) => {
          const tipo = m.c.datos.rol || "principal";
          cajas.push({ ...m, x: area.x + (area.w - m.w) / 2, y, tipo });
          y += m.h + hueco;
        });
      }

      cajas.forEach((k) => {
        if (k.tipo === "estado") {
          // la misma pantalla en varios estados reales: se cambia de uno a otro en el pulso
          if (k.ps) {
            let yy = k.y;
            k.ps.forEach((q) => { q.x = k.x; q.y = yy; yy += q.h + Math.round(hueco * 1.4); });
          }
          // de fracciones de la captura a la pantalla (con piezas, dentro de la pieza que lo contiene)
          const piezaDe = (fx, fy) => k.ps && (k.ps.find((q) => fx >= q.p[0] - 1e-3 && fx <= q.p[0] + q.p[2] + 1e-3 && fy >= q.p[1] - 1e-3 && fy <= q.p[1] + q.p[3] + 1e-3) || k.ps[0]);
          const aPantalla = (fx, fy, q = piezaDe(fx, fy)) => q
            ? { x: q.x + ((fx - q.p[0]) / q.p[2]) * q.w, y: q.y + ((fy - q.p[1]) / q.p[3]) * q.h }
            : { x: k.x + fx * k.w, y: k.y + fy * k.h };
          const rect = (z) => {
            const q = piezaDe(z[0] + z[2] / 2, z[1] + z[3] / 2);
            const a = aPantalla(z[0], z[1], q), b = aPantalla(z[0] + z[2], z[1] + z[3], q);
            return { x: a.x, y: a.y, w: b.x - a.x, h: b.y - a.y };
          };
          const ts = estados.map((c) => (k.ps ? k.ps.map((q) => pieza(sec, c, q)) : [tarjeta(sec, c, k)]));
          ts.forEach((g, j) => {
            tl.set(g, { opacity: j === 0 ? 1 : 0 }, 0);
            if (j) {
              tl.set(g, { opacity: 1 }, estados[j].en_t);
              tl.set(ts[j - 1], { opacity: 0 }, estados[j].en_t + 0.04);
            }
          });
          if (k.ps) {
            tl.fromTo(ts.flat(), { y: 20 }, { y: 0, duration: 0.18, ease: "power2.out", immediateRender: false }, estados[0].en_t);
          } else {
            tl.fromTo(ts.flat(), { y: 170, rotation: 3, scale: 0.92 }, { y: 0, rotation: 0, scale: 1, duration: 0.6, ease: "expo.out", immediateRender: false }, estados[0].en_t);
          }
          // un anillo marca lo que cambia (fracciones de la captura: [x, y, ancho, alto])
          if (d.cambia) {
            const z = rect(d.cambia);
            const an = nodo("div", "anillo", sec);
            Object.assign(an.style, { left: `${z.x - 10}px`, top: `${z.y - 10}px`, width: `${z.w + 20}px`, height: `${z.h + 20}px` });
            tl.set(an, { opacity: 0 }, 0);
            estados.slice(1).forEach((c) => {
              tl.fromTo(an, { opacity: 1, scale: 1.1 }, { opacity: 1, scale: 1, duration: 0.25, ease: "back.out(2)", immediateRender: false }, c.en_t);
              tl.to(an, { opacity: 0, duration: 0.2 }, c.en_t + 0.3);
            });
            if (e.t.clic) tl.to(an, { opacity: 0, duration: 0.15 }, e.t.clic - 0.6);
          }
          // el cursor pulsa lo que cambia el precio justo cuando cambia, y al final el botón (fracciones de la captura)
          const toques = estados.slice(1).filter((c) => c.datos.toca).map((c) => ({ x: c.datos.toca[0], y: c.datos.toca[1], t: c.en_t }));
          estados.slice(1).filter((c) => c.datos.campo).forEach((c) => {
            const z = rect(c.datos.campo);
            const m = nodo("div", "anillo", sec);
            Object.assign(m.style, { left: `${z.x - 8}px`, top: `${z.y - 8}px`, width: `${z.w + 16}px`, height: `${z.h + 16}px` });
            tl.set(m, { opacity: 0 }, 0);
            tl.fromTo(m, { opacity: 1, scale: 1.06 }, { opacity: 1, scale: 1, duration: 0.2, ease: "back.out(2)", immediateRender: false }, c.en_t);
            tl.to(m, { opacity: 0, duration: 0.15 }, c.en_t + 0.45);
          });
          if (d.clic && e.t.clic) toques.push({ x: d.clic.x, y: d.clic.y, t: e.t.clic, boton: true });
          if (toques.length) recorrido(sec, toques.map((q) => ({ ...q, ...aPantalla(q.x, q.y) })), ts.flat());
          return;
        }
        const t = tarjeta(sec, k.c, k);
        const at = k.c.en_t;
        if (k.tipo === "fila") {
          tl.set(t, { opacity: 0 }, 0);
          tl.fromTo(t, { opacity: 0, y: 80, scale: 0.95 }, { opacity: 1, y: 0, scale: 1, duration: 0.4, ease: "back.out(1.6)", immediateRender: false }, at);
          return;
        }
        // las cifras de la pregunta vuelan hasta aquí en el silencio y se funden: eran esta suma
        if (d.cifras_al_panel && cifrasDOM.length) {
          const dx = k.x + k.w * 0.62, dy = k.y + k.h * 0.52;
          const hueco = Math.max(0.12, d.silencio_antes || 0.22);
          const desde = e.inicio - hueco;
          if (rotuloCifras.length) tl.to(rotuloCifras, { opacity: 0, duration: 0.08 }, desde);
          cifrasDOM.forEach(({ n, s }) => {
            const w = n.offsetWidth || 260, h = n.offsetHeight || 80;
            tl.to(n, { opacity: 1, filter: "blur(0px)", duration: 0.06 }, desde);
            tl.to(n, { x: dx - s[0] - w / 2, y: dy - s[1] - h / 2, scale: 0.35, rotation: 0, duration: hueco, ease: "sine.inOut" }, desde);
            tl.set(n, { opacity: 0 }, e.inicio);
          });
          // la cifra de la app está entera en el golpe y late una vez
          tl.set(t, { opacity: 0 }, 0);
          tl.set(t, { opacity: 1 }, at);
          tl.fromTo(t, { scale: 0.9 }, { scale: 1, duration: 0.36, ease: "back.out(2.4)", immediateRender: false }, at);
        } else {
          tl.fromTo(t, { y: 170, rotation: -3, scale: 0.9 }, { y: 0, rotation: 0, scale: 1, duration: 0.55, ease: "expo.out", immediateRender: false }, at);
        }
      });
    },

    // ---------- el cierre: logo y nombre, la etiqueta, el enlace y un cursor que lo pulsa
    cierre(sec, e) {
      const b = nodo("div", "cierre-bloque", sec);
      const marca = marcaApp(b);
      marca.style.fontSize = `${V ? 190 : 210}px`;
      // el cierre está entero en el golpe: el nombre sale ya opaco y se asienta
      tl.set(marca, { opacity: 0 }, 0);
      tl.set(marca, { opacity: 1 }, e.t.nombre);
      tl.fromTo(marca, { scale: 1.18 }, { scale: 1, duration: 0.4, ease: "back.out(1.8)", immediateRender: false }, e.t.nombre);
      const f = e.frases[0];
      if (f) {
        const r = nodo("div", "resaltado", b);
        pintar(nodo("span", "r", r), f.texto);
        Object.assign(r.style, { fontSize: `${V ? 104 : 112}px`, marginTop: "34px", transformOrigin: "50% 50%" });
        tl.set(r, { opacity: 0 }, 0);
        if (f.inicio <= e.inicio + 0.01) {
          // con el golpe: la banda ya está puesta, solo se asienta
          tl.set(r, { opacity: 1, rotation: -2.5 }, f.inicio);
          tl.fromTo(r, { scale: 1.12 }, { scale: 1, duration: 0.3, ease: "back.out(2)", immediateRender: false }, f.inicio);
        } else {
          tl.fromTo(r, { opacity: 0, scale: 1.35, rotation: -9 }, { opacity: 1, scale: 1, rotation: -2.5, duration: 0.32, ease: "back.out(2.2)", immediateRender: false }, f.inicio);
        }
      }
      if (D.app.enlace) {
        const en = nodo("div", "enlace", b, D.app.enlace);
        Object.assign(en.style, { fontSize: `${V ? 40 : 64}px`, marginTop: "54px" });
        tl.set(en, { opacity: 0 }, 0);
        // el enlace sale entero de golpe (ya opaco) y se asienta
        tl.set(en, { opacity: 1 }, e.t.enlace);
        tl.fromTo(en, { y: 18, scale: 0.94 }, { y: 0, scale: 1, duration: 0.35, ease: "back.out(2)", immediateRender: false }, e.t.enlace);
        if (e.t.clic && e.t.clic < e.inicio + e.dur - 0.3) {
          const cur = nodo("div", "cursor", en);
          cur.innerHTML = '<svg viewBox="0 0 24 24" width="74" height="74"><path d="M5 3l14 8-6.2 1.6L10 19z" fill="#fff" stroke="#000" stroke-width="1.4" stroke-linejoin="round"/></svg>';
          Object.assign(cur.style, { left: "62%", top: "48%" });
          const onda = nodo("i", "onda", en);
          Object.assign(onda.style, { left: "64%", top: "58%" });
          tl.set(cur, { opacity: 0, x: 260, y: 160 }, 0);
          tl.to(cur, { opacity: 1, duration: 0.15 }, e.t.clic - 0.55);
          tl.to(cur, { x: 0, y: 0, duration: 0.5, ease: "power3.inOut" }, e.t.clic - 0.55);
          tl.to(cur, { scale: 0.82, duration: 0.07, yoyo: true, repeat: 1 }, e.t.clic);
          tl.to(en, { scale: 0.96, duration: 0.07, yoyo: true, repeat: 1 }, e.t.clic);
          tl.set(onda, { opacity: 0 }, 0);
          tl.fromTo(onda, { opacity: 0.9, scale: 0.3 }, { opacity: 0, scale: 1.5, duration: 0.5, ease: "power2.out", immediateRender: false }, e.t.clic);
        }
      }
      if (D.app.autor) {
        const a = nodo("div", "autor", sec, D.app.autor);
        Object.assign(a.style, V ? { left: "0", right: "0", bottom: "120px", textAlign: "center" } : { left: "0", right: "0", bottom: "70px", textAlign: "center" });
      }
    },
  };

  // sitios de las cifras: [x, y, giro]. Las tres primeras ya están en el fotograma 0 (la miniatura).
  // en horizontal: dos columnas en zigzag a la derecha, de arriba abajo, como una cuenta que no se acaba
  const SITIOS_H = Array.from({ length: 14 }, (_, k) => [
    (k % 2 ? 1585 : 1285) + [0, 14, -8, 10][k % 4],
    108 + k * 66,
    [-3, 2, -2, 3, 2, -3, -2][k % 7],
  ]);
  const SITIOS_V = [
    [90, 760, -4], [560, 820, 3], [300, 940, 2],
    [640, 1000, -3], [120, 1080, 4], [480, 1150, -2], [700, 1260, 3], [140, 1300, -4],
    [420, 1400, 2], [660, 1500, -3], [130, 1540, 2], [450, 1640, -2], [700, 1720, 3],
    [180, 1760, 2],
  ];

  const secciones = document.querySelectorAll("#escenario > .escena");
  D.escenas.forEach((e, i) => {
    (escenas[e.tipo] || escenas.respuesta)(secciones[i], e);
    if (i) golpeImagen(e.inicio, e.tipo === "cierre" ? 1.04 : 1.025);
  });
  tl.set({}, {}, D.total);

  window.__timelines = window.__timelines || {};
  window.__timelines["main"] = tl;
  tl.seek(0);
})();
