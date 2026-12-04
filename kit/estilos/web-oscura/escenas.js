// Estilo web-oscura: un recorrido por la interfaz real de la app sobre fondo oscuro, con un solo
// color de acento. Cada escena es una sección, como si se bajara por una web: el titular con la
// app al lado, cifras que giran hasta su número, la app con la cámara encima, una fila de piezas
// que corre y el cierre con la marca y el enlace. Lee window.TRAILER (lo escribe trailer.py desde
// trailer.json) y lo anima con una línea de tiempo de GSAP en pausa que HyperFrames recorre
// fotograma a fotograma. Todo es determinista: nada de azar ni de medir el DOM.
(() => {
  const D = window.TRAILER;
  const root = document.getElementById("root");
  const colores = Object.assign({ fondo: "#060709", texto: "#f5f5f7", acento: "#5aa9ff", brillo: "#1f7bea" }, D.colores);
  for (const [k, v] of Object.entries(colores)) {
    root.style.setProperty(`--${k}`, v);
    document.documentElement.style.setProperty(`--${k}`, v);
  }
  const W = D.W;
  const H = D.H;
  const tl = gsap.timeline({ paused: true });

  const nodo = (tag, cls, padre, texto) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (texto != null) n.textContent = texto;
    if (padre) padre.appendChild(n);
    return n;
  };
  const efecto = (e, rol) => (Array.isArray(e.efectos) ? e.efectos.find((x) => x[0] === rol) : null);

  // una frase con cada palabra en su <span class="w">; *así* va en el color de acento
  const frase = (f, padre, cls) => {
    const n = nodo("div", cls, padre);
    f.palabras.forEach((p, i) => {
      if (p.br) return n.appendChild(document.createElement("br"));
      if (i && !f.palabras[i - 1].br) n.appendChild(document.createTextNode(" "));
      const w = nodo("span", "w", n);
      p.s.forEach(([t, a]) => (a ? nodo("span", "a", w, t) : w.appendChild(document.createTextNode(t))));
    });
    return n;
  };
  // las palabras salen del desenfoque, una detrás de otra
  const entrar = (n, at, paso = 0.06, dur = 0.5) => {
    const ws = [...n.querySelectorAll(".w")];
    ws.forEach((w, i) => {
      tl.set(w, { opacity: 0, yPercent: 32, filter: "blur(16px)" }, 0);
      tl.to(w, { opacity: 1, yPercent: 0, filter: "blur(0px)", duration: dur, ease: "power3.out" }, at + i * paso);
    });
  };
  // al empezar la escena entra desde abajo; al acabar se va hacia arriba, como al bajar por una web
  const sube = (el, e, { entrada = true, salida = true, y = 130 } = {}) => {
    if (entrada) {
      tl.set(el, { opacity: 0, y, filter: "blur(10px)" }, 0);
      tl.to(el, { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.55, ease: "expo.out" }, e.inicio);
    }
    // "salida": false en la escena = corte seco (lo importante se queda nítido hasta el corte)
    if (salida && e.salida !== false && e.n < D.escenas.length - 1) {
      // salida corta (0,2 s): lo de arriba se va como al bajar por una web, sin comerse la pausa
      tl.to(el, { opacity: 0, y: -y * 1.1, filter: "blur(8px)", duration: 0.2, ease: "power2.in" }, e.inicio + e.dur - 0.2);
    }
  };

  // ---------- una cifra que cuenta: cada dígito es una tira que gira hasta su número
  const cifra = (padre, c, t0) => {
    const n = nodo("div", "cifra", padre);
    Object.assign(n.style, {
      left: `${c.x}px`,
      top: `${c.y}px`,
      width: `${c.w}px`,
      height: `${c.h}px`,
      fontSize: `${c.tam}px`,
      fontWeight: c.peso || 500,
      letterSpacing: `${c.espaciado || 0}px`,
      textAlign: c.alinear || "left",
      color: c.color || "var(--texto)",
      fontFamily: c.fuente === "mono" ? '"Geist Mono", ui-monospace, monospace' : '"Geist", system-ui, sans-serif',
    });
    // "antes": lo que enseña la app antes de tener la cifra (en Quilla, "—"); está en el fotograma 0
    if (c.antes) {
      const a = nodo("div", "cifra", padre, c.antes);
      Object.assign(a.style, { left: n.style.left, top: n.style.top, width: n.style.width, height: n.style.height, fontSize: n.style.fontSize, fontWeight: n.style.fontWeight, color: n.style.color, fontFamily: n.style.fontFamily, textAlign: n.style.textAlign, lineHeight: `${c.h}px` });
      tl.to(a, { opacity: 0, y: -0.3 * c.h, duration: 0.14, ease: "power2.in" }, t0);
    }
    const chars = [...c.texto];
    const nd = chars.filter((ch) => /\d/.test(ch)).length;
    const dur = c.dur || 1;
    let di = 0;
    chars.forEach((ch) => {
      if (/\d/.test(ch)) {
        const col = nodo("span", "col", n);
        const tira = nodo("span", "tira", col);
        const vueltas = 1 + di; // los dígitos de la derecha giran más
        const celdas = [" "];
        for (let v = 0; v < vueltas; v++) for (let d = 0; d < 10; d++) celdas.push(String(d));
        for (let d = 0; d <= Number(ch); d++) celdas.push(String(d));
        celdas.forEach((x) => nodo("span", "", tira, x));
        const fin = -100 * (celdas.length - 1) / celdas.length;
        const d_i = dur * (0.7 + (0.3 * di) / Math.max(1, nd - 1));
        // "quieta": la cifra ya está en su número en el fotograma 0 (sin contar)
        if (c.quieta) tl.set(tira, { yPercent: fin }, 0);
        else {
          tl.set(tira, { yPercent: 0 }, 0);
          tl.to(tira, { yPercent: fin, duration: d_i, ease: "power3.out" }, t0);
          tl.fromTo(tira, { filter: "blur(3px)" }, { filter: "blur(0px)", duration: d_i, ease: "power3.in", immediateRender: false }, t0);
        }
        di++;
      } else {
        const s = nodo("span", "fijo", n, ch === " " ? "\u00a0" : ch);
        if (!c.quieta) {
          tl.set(s, { opacity: 0 }, 0);
          tl.to(s, { opacity: 1, duration: 0.2 }, t0 + dur * 0.35);
        }
      }
    });
    return n;
  };
  // un destello del acento detrás de lo que acaba de llegar
  const destello = (padre, x, y, w, h, at) => {
    const g = nodo("div", "destello", padre);
    Object.assign(g.style, { left: `${x - w * 0.25}px`, top: `${y - h * 0.6}px`, width: `${w * 1.5}px`, height: `${h * 2.2}px` });
    tl.set(g, { opacity: 0 }, 0);
    tl.to(g, { opacity: 0.55, duration: 0.12, ease: "power2.out" }, at);
    tl.to(g, { opacity: 0, duration: 0.9, ease: "power2.out" }, at + 0.12);
  };
  // el cursor entra, pulsa en (x, y) y deja una onda en la caja pulsada
  const CURSOR = '<svg viewBox="0 0 24 24" width="64" height="64"><path d="M5 3l14 8-6.2 1.6L10 19z" fill="#fff" stroke="#000" stroke-width="1.4" stroke-linejoin="round"/></svg>';
  const pulsar = (padre, caja, clic, escala = 1) => {
    const cur = nodo("div", "cursor", padre);
    cur.innerHTML = CURSOR;
    const [bx, by, bw, bh] = caja;
    const x = bx + bw * 0.62;
    const y = by + bh * 0.55;
    Object.assign(cur.style, { left: `${x - 10 * escala}px`, top: `${y - 6 * escala}px`, width: `${64 * escala}px`, height: `${64 * escala}px` });
    cur.firstChild.setAttribute("width", 64 * escala);
    cur.firstChild.setAttribute("height", 64 * escala);
    tl.set(cur, { opacity: 0, x: 300 * escala, y: 220 * escala }, 0);
    tl.to(cur, { opacity: 1, duration: 0.18 }, clic - 0.72);
    tl.to(cur, { x: 0, y: 0, duration: 0.66, ease: "power3.inOut" }, clic - 0.72);
    tl.to(cur, { scale: 0.84, duration: 0.07, yoyo: true, repeat: 1, transformOrigin: "20% 10%" }, clic);
    const onda = nodo("div", "", padre);
    Object.assign(onda.style, { position: "absolute", left: `${bx}px`, top: `${by}px`, width: `${bw}px`, height: `${bh}px`, border: `${3 / escala}px solid var(--acento)`, background: "rgba(90,169,255,0.18)" });
    tl.set(onda, { opacity: 0, scale: 1 }, 0);
    tl.fromTo(onda, { opacity: 1, scale: 1 }, { opacity: 0, scale: 1.25, duration: 0.6, ease: "power2.out", immediateRender: false }, clic);
    return cur;
  };

  // ---------- una pantalla de la app: su captura con las piezas y las cifras encima, en px de la captura
  const pantalla = (padre, p, e) => {
    const el = nodo("div", "pantalla", padre);
    Object.assign(el.style, { width: `${p.w}px`, height: `${p.h}px` });
    const img = nodo("img", "base", el);
    img.src = p.archivo;
    img.alt = "";
    img.setAttribute("data-layout-allow-overflow", "");
    return el;
  };
  const pieza = (padre, q) => {
    const img = nodo("img", "pieza", padre);
    img.src = q.archivo;
    img.alt = "";
    img.setAttribute("data-layout-allow-overflow", "");
    Object.assign(img.style, { left: `${q.x || 0}px`, top: `${q.y || 0}px`, width: `${q.w}px`, height: `${q.h}px` });
    return img;
  };
  // cámara: [segundo, x, y, zoom] = ese punto de la captura queda en el centro de la vista, a ese zoom
  const camara = (el, e, claves, centro) => {
    const pon = ([, x, y, s]) => ({ x: centro[0] - s * x, y: centro[1] - s * y, scale: s });
    tl.set(el, pon(claves[0]), 0);
    for (let i = 1; i < claves.length; i++) {
      const [t0] = claves[i - 1];
      const [t1] = claves[i];
      tl.to(el, { ...pon(claves[i]), duration: Math.max(0.05, t1 - t0), ease: i === 1 && t0 === 0 ? "power2.out" : "power2.inOut" }, e.inicio + t0);
    }
  };

  // la fila como fila de logos: el icono real de la app y el nombre real, grandes. Se queda quieta
  // "quieto" s, corre "recorrido" px y se queda quieta otra vez
  const filaEtiquetas = (sec, e, vista, banda) => {
    const tam = e.tam || 56;
    const ico = e.icono || 72;
    const alto = Math.max(tam * 1.25, ico) + 64;
    const yc = e.banda_y || 560;
    Object.assign(banda.style, { position: "absolute", left: 0, right: 0, top: `${yc - alto / 2}px`, height: `${alto}px`, background: "rgba(255,255,255,0.025)", borderTop: "1px solid rgba(255,255,255,0.07)", borderBottom: "1px solid rgba(255,255,255,0.07)", WebkitMaskImage: `linear-gradient(to right, transparent 0, #000 ${e.borde ?? 12}%, #000 ${100 - (e.borde ?? 12)}%, transparent 100%)`, maskImage: `linear-gradient(to right, transparent 0, #000 ${e.borde ?? 12}%, #000 ${100 - (e.borde ?? 12)}%, transparent 100%)` });
    const fila = nodo("div", "fila etiquetas", banda);
    Object.assign(fila.style, { top: 0, height: `${alto}px`, alignItems: "center", gap: `${e.separacion || 140}px`, whiteSpace: "nowrap" });
    const items = e.etiquetas.map((q) => {
      const it = nodo("div", "etiqueta", fila);
      Object.assign(it.style, { display: "flex", alignItems: "center", gap: `${Math.round(tam * 0.4)}px`, flex: "none" });
      const i = nodo("span", "", it);
      i.innerHTML = q.svg;
      Object.assign(i.style, { width: `${ico}px`, height: `${ico}px`, display: "block", color: "var(--acento)", flex: "none" });
      const sv = i.firstElementChild;
      sv.setAttribute("width", ico);
      sv.setAttribute("height", ico);
      sv.style.display = "block";
      const t = nodo("span", "", it, q.nombre);
      Object.assign(t.style, { fontSize: `${tam}px`, fontWeight: q.peso || 700, letterSpacing: "-0.03em", lineHeight: 1 });
      return it;
    });
    // "quieto": segundos quieta al principio y al final (un número o [principio, final]; el final
    // incluye los 0,3 s de la salida)
    if (e.paradas) {
      // "paradas": [[x, segundos], ...]: la fila se para en x (px del vídeo) esos segundos y pasa a la
      // siguiente en "paso" segundos; sirve para dejar cada nombre centrado el tiempo de leerlo
      // la etiqueta de la parada j está encendida y las demás, a "atenuar"
      const paso = e.paso || 0.45;
      const tenue = e.atenuar ?? 0.28;
      tl.set(fila, { x: e.paradas[0][0] }, 0);
      let t = e.inicio + e.paradas[0][1];
      for (let j = 1; j < e.paradas.length; j++) {
        tl.to(fila, { x: e.paradas[j][0], duration: paso, ease: "power3.inOut" }, t);
        items.forEach((c, i) => tl.to(c, { opacity: i === j ? 1 : tenue, duration: paso, ease: "power2.inOut" }, t));
        // ya parada, solo queda la suya
        items.forEach((c, i) => i !== j && tl.to(c, { opacity: 0, duration: 0.2, ease: "power1.out" }, t + paso));
        t += paso + e.paradas[j][1];
      }
    } else {
      const [q0, q1] = Array.isArray(e.quieto) ? e.quieto : [e.quieto ?? 0.4, e.quieto ?? 0.4];
      const x0 = e.desde ?? 240;
      tl.set(fila, { x: x0 }, 0);
      tl.to(fila, { x: x0 - (e.recorrido || 1000), duration: Math.max(0.3, e.dur - q0 - q1), ease: "power2.inOut" }, e.inicio + q0);
    }
    items.forEach((c, i) => {
      tl.set(c, { opacity: 0, y: 40, filter: "blur(10px)" }, 0);
      tl.to(c, { opacity: e.paradas && i > 0 ? e.atenuar ?? 0.28 : 1, y: 0, filter: "blur(0px)", duration: 0.5, ease: "expo.out" }, e.inicio + 0.04 + i * 0.06);
    });
    sube(vista, e, { entrada: false, y: 150 });
  };

  const escenas = {
    // ---------- gancho: el titular a la izquierda, ya escrito en el fotograma 0, y la app a la derecha
    gancho(sec, e) {
      const [f1, ...resto] = e.frases;
      const tam = e.tam_texto || 108;
      const bloque = nodo("div", "titular", sec);
      // el titular va siempre por encima de las piezas, aunque la cámara las pase por detrás
      Object.assign(bloque.style, { left: `${e.texto_x || 120}px`, top: "50%", fontSize: `${tam}px`, zIndex: 3 });
      // "etiqueta": una línea en mono encima del titular que dice qué es la app (fotograma 0)
      if (e.etiqueta) {
        const et = nodo("div", "sello antetitulo", bloque);
        nodo("i", "", et);
        nodo("span", "", et, e.etiqueta);
      }
      const l1 = frase(f1, bloque, "");
      resto.forEach((f) => {
        const n = frase(f, bloque, "");
        n.style.marginTop = "0.32em";
        entrar(n, f.inicio, 0.07, 0.55);
      });
      tl.set(bloque, { yPercent: -50 }, 0);
      // el fotograma 0 ya está montado: la primera frase solo se asienta
      tl.fromTo(l1, { scale: 1.035, transformOrigin: "0% 50%" }, { scale: 1, duration: 0.9, ease: "expo.out", immediateRender: true }, e.inicio);
      sube(bloque, e, { entrada: false });

      const vista = nodo("div", "vista", sec);
      const cam = nodo("div", "camara", vista);
      // la cámara del gancho: [segundo, x, y, zoom] mueve todo el grupo de piezas (px del vídeo:
      // lo que está en (a, b) pasa a (x + zoom·a, y + zoom·b)); [0, 0, 0, 1] es el plano general
      const grupo = nodo("div", "", cam);
      Object.assign(grupo.style, { position: "absolute", left: 0, top: 0, width: `${W}px`, height: `${H}px`, transformOrigin: "0 0" });
      if (e.camara) {
        const k = e.camara;
        tl.set(grupo, { x: k[0][1], y: k[0][2], scale: k[0][3] }, 0);
        for (let j = 1; j < k.length; j++) {
          tl.to(grupo, { x: k[j][1], y: k[j][2], scale: k[j][3], duration: Math.max(0.05, k[j][0] - k[j - 1][0]), ease: "power2.inOut" }, e.inicio + k[j - 1][0]);
        }
      }
      (e.piezas || []).forEach((q, i) => {
        const [lx, ly, ls] = q.lugar;
        const caja = nodo("div", `pieza ${q.atras ? "" : "flota"}`, grupo);
        // "opacidad": [[segundo, valor], ...] para esconder una pieza mientras la cámara está cerca de otra
        if (q.opacidad) {
          tl.set(caja, { opacity: q.opacidad[0][1] }, 0);
          for (let j = 1; j < q.opacidad.length; j++) tl.to(caja, { opacity: q.opacidad[j][1], duration: Math.max(0.05, q.opacidad[j][0] - q.opacidad[j - 1][0]), ease: "power1.inOut" }, e.inicio + q.opacidad[j - 1][0]);
        }
        Object.assign(caja.style, { left: `${lx}px`, top: `${ly}px`, width: `${q.w}px`, height: `${q.h}px`, transformOrigin: "0 0" });
        const img = nodo("img", "", caja);
        img.src = q.archivo;
        img.alt = "";
        img.setAttribute("data-layout-allow-overflow", "");
        Object.assign(img.style, { width: "100%", height: "100%", display: "block" });
        if (q.atras) img.style.filter = "brightness(0.72)";
        const [gy, gx] = q.giro || [0, 0];
        tl.set(caja, { scale: ls, rotationY: gy, rotationX: gx, transformPerspective: 2400 }, 0);
        // "desplaza": [desde, hasta, dx, dy] en px del plano general, para quitar de en medio una pieza
        // (va en xPercent/yPercent para no pisar la deriva, que usa x/y; las cifras se mueven con ella)
        if (q.desplaza) {
          const [d0, d1, dx, dy] = q.desplaza;
          tl.to(caja, { xPercent: (100 * dx) / q.w, yPercent: (100 * (dy || 0)) / q.h, duration: Math.max(0.05, d1 - d0), ease: "power2.inOut" }, e.inicio + d0);
        }
        // la cámara se mueve despacio todo el rato: nada está quieto
        tl.to(caja, { rotationY: gy * 0.45, rotationX: gx * 0.5, x: -36 - i * 18, y: -10 - i * 14, duration: e.dur, ease: "sine.inOut" }, e.inicio);
        (e.cifras || []).filter((c) => (c.pieza || 0) === i).forEach((c) => {
          const at = e.inicio + (c.en || 0);
          cifra(caja, c, at);
          const llega = c.quieta ? at : at + (c.dur || 1);
          destello(caja, c.x, c.y, c.w, c.h, llega - 0.05);
          tl.to(caja, { scale: ls * 1.035, duration: 0.12, ease: "power2.out" }, llega - 0.08);
          tl.to(caja, { scale: ls, duration: 0.5, ease: "power3.out" }, llega + 0.04);
        });
        const clic = efecto(e, "clic");
        if (e.clic && (e.clic.pieza || 0) === i && clic) pulsar(caja, e.clic.caja, e.inicio + clic[1], 1 / ls);
      });
      sube(vista, e, { entrada: false });
      // sin cámara propia, todo el hero se acerca despacio
      if (!e.camara) tl.fromTo(sec, { scale: 1, transformOrigin: "62% 45%" }, { scale: 1.045, duration: e.dur, ease: "none", immediateRender: true }, e.inicio);
    },

    // ---------- sección: el título arriba y la app con la cámara encima; las piezas entran una a una
    seccion(sec, e) {
      const [f] = e.frases;
      if (f) {
        const t = frase(f, sec, "titulo");
        entrar(t, f.inicio, 0.06, 0.5);
        sube(t, e, { entrada: false, y: 90 });
      }
      const vista = nodo("div", "vista fundida", sec);
      // "mascara": [% arriba transparente, % opaco, % lateral]: dónde se funde la app por arriba, bajo
      // el título, y por los lados
      if (e.mascara) {
        vista.style.setProperty("--m0", `${e.mascara[0]}%`);
        vista.style.setProperty("--m1", `${e.mascara[1]}%`);
        if (e.mascara[2] != null) vista.style.setProperty("--ml", `${e.mascara[2]}%`);
      }
      const cam = nodo("div", "camara", vista);
      const p = e.pantalla;
      const el = pantalla(cam, p, e);
      const centro = e.centro || [W / 2, H * 0.6];
      camara(el, e, e.camara || [[0, p.w / 2, p.h / 2, 1]], centro);
      (e.piezas || []).forEach((q) => {
        const img = pieza(el, q);
        const at = e.inicio + (q.en || 0);
        const desde = q.entra === "derecha" ? { x: 90, y: 0 } : q.entra === "izquierda" ? { x: -90, y: 0 } : q.entra === "fundido" ? { x: 0, y: 0 } : { x: 0, y: 36 };
        tl.set(img, { opacity: 0, ...desde, scale: q.entra === "pop" ? 0.94 : 1 }, 0);
        tl.to(img, { opacity: 1, x: 0, y: 0, scale: 1, duration: 0.45, ease: "expo.out" }, at);
      });
      (e.cifras || []).forEach((c) => {
        const at = e.inicio + (c.en || 0);
        cifra(el, c, at);
        destello(el, c.x, c.y, c.w, c.h, at + (c.dur || 1) - 0.05);
      });
      // "focos": oscurecen una zona de la captura menos un hueco, para que se lea solo lo importante
      // (caja y hueco en px de la captura; color, el del fondo que hay debajo)
      (e.focos || []).forEach((fo) => {
        const [cx, cy, cw, ch] = fo.caja;
        const [hx, hy, hw, hh] = fo.hueco;
        const zona = nodo("div", "", el);
        Object.assign(zona.style, { position: "absolute", left: `${cx}px`, top: `${cy}px`, width: `${cw}px`, height: `${ch}px`, overflow: "hidden", pointerEvents: "none" });
        const hueco = nodo("div", "", zona);
        Object.assign(hueco.style, { position: "absolute", left: `${hx - cx}px`, top: `${hy - cy}px`, width: `${hw}px`, height: `${hh}px`, boxShadow: `0 0 0 4000px ${fo.color || "#060709"}` });
        tl.set(zona, { opacity: 0 }, 0);
        tl.to(zona, { opacity: fo.alfa || 0.75, duration: fo.dur || 0.4, ease: "power2.inOut" }, e.inicio + (fo.en || 0));
      });
      tl.set(cam, { rotationX: 16, transformPerspective: 2600 }, 0);
      tl.to(cam, { rotationX: 0, duration: 0.75, ease: "expo.out" }, e.inicio);
      sube(vista, e, { y: 150 });
    },

    // ---------- fila: el título y una banda con piezas reales que corre, como una fila de logos
    fila(sec, e) {
      const [f] = e.frases;
      if (f) {
        const t = frase(f, sec, "titulo");
        // "titulo_lugar": [x, y] pone el título alineado a la izquierda (otra composición que la sección)
        if (e.titulo_lugar) Object.assign(t.style, { left: `${e.titulo_lugar[0]}px`, top: `${e.titulo_lugar[1]}px`, right: "auto", textAlign: "left" });
        entrar(t, f.inicio, 0.06, 0.5);
        sube(t, e, { entrada: false, y: 90 });
      }
      const vista = nodo("div", "vista", sec);
      const banda = nodo("div", "", vista);
      if (e.etiquetas) return filaEtiquetas(sec, e, vista, banda);
      const s = e.escala || 1.45;
      const piezas = e.piezas || [];
      const gap = 44;
      const altoP = Math.max(...piezas.map((q) => q.h)) * s;
      const yb = e.banda_y || 600 - altoP / 2 + 40;
      Object.assign(banda.style, { position: "absolute", left: 0, right: 0, top: `${yb - 40}px`, height: `${altoP + 80}px`, background: "rgba(255,255,255,0.025)", borderTop: "1px solid rgba(255,255,255,0.07)", borderBottom: "1px solid rgba(255,255,255,0.07)", WebkitMaskImage: "linear-gradient(to right, transparent 0, #000 12%, #000 88%, transparent 100%)", maskImage: "linear-gradient(to right, transparent 0, #000 12%, #000 88%, transparent 100%)" });
      const fila = nodo("div", "fila", banda);
      fila.style.top = "40px";
      fila.style.gap = `${gap}px`;
      const vueltas = 3;
      const cards = [];
      for (let v = 0; v < vueltas; v++)
        piezas.forEach((q) => {
          // una pieza recortada por abajo ("corte": true) se funde en vez de acabar en seco
          const img = nodo("img", q.corte ? "pieza corte" : "pieza flota", fila);
          img.src = q.archivo;
          img.alt = "";
          img.setAttribute("data-layout-allow-overflow", "");
          Object.assign(img.style, { position: "relative", width: `${q.w * s}px`, height: `${q.h * s}px` });
          cards.push(img);
        });
      const periodo = piezas.reduce((a, q) => a + q.w * s + gap, 0);
      // a mitad de escena, la primera vuelta queda centrada
      const anchoVuelta = periodo - gap;
      const x0 = W / 2 - anchoVuelta / 2 - periodo + (e.recorrido || 560) / 2;
      tl.set(fila, { x: x0 }, 0);
      tl.to(fila, { x: x0 - (e.recorrido || 560), duration: e.dur, ease: "none" }, e.inicio);
      cards.forEach((c, i) => {
        tl.set(c, { opacity: 0, y: 70 }, 0);
        tl.to(c, { opacity: 1, y: 0, duration: 0.55, ease: "expo.out" }, e.inicio + 0.08 + (i % piezas.length) * 0.07);
      });
      sube(vista, e, { entrada: false, y: 150 });
    },

    // ---------- giro: la frase sola y grande en el centro, sobre lo oscuro; al final su *acento* pasa del
    // gris al color de acento y crece una luz que da paso a la escena siguiente (la luz)
    giro(sec, e) {
      const n = nodo("div", "titular centro", sec);
      Object.assign(n.style, { top: "50%", fontSize: `${e.tam_texto || 160}px`, zIndex: 3 });
      tl.set(n, { yPercent: -50 }, 0);
      e.frases.forEach((f, k) => {
        if (k) n.appendChild(document.createElement("br"));
        const l = frase(f, n, "linea-giro");
        entrar(l, f.inicio, 0.12, 0.45);
      });
      const fin = e.inicio + e.dur;
      const enciende = Math.max(e.inicio, fin - (e.encender_antes != null ? e.encender_antes : 0.4));
      n.querySelectorAll(".a").forEach((a) => tl.fromTo(a, { color: "#8d939b" }, { color: colores.acento, duration: 0.25, immediateRender: true }, enciende));
      const luz = nodo("div", "destello", sec);
      Object.assign(luz.style, { left: `${W * 0.19}px`, top: `${H * 0.22}px`, width: `${W * 0.62}px`, height: `${H * 0.56}px`, background: `radial-gradient(closest-side, ${colores.brillo}, transparent)` });
      tl.set(luz, { opacity: 0, scale: 0.6 }, 0);
      tl.to(luz, { opacity: 0.9, scale: 1.6, duration: Math.max(0.2, fin - enciende), ease: "power2.in" }, enciende);
    },

    // ---------- cierre: la marca, la etiqueta, el enlace como botón y un cursor que lo pulsa
    cierre(sec, e) {
      const b = nodo("div", "cierre-bloque", sec);
      const marca = nodo("div", "marca", b);
      marca.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke-width="2.4" stroke-linecap="round"><circle class="aro" cx="12" cy="10" r="7"/><path class="quilla" d="M4 20c5 3 11 3 16-2"/></svg>';
      const nombre = nodo("span", "", marca, D.app.nombre);
      const aro = marca.querySelector(".aro");
      const quilla = marca.querySelector(".quilla");
      aro.setAttribute("pathLength", "1");
      quilla.setAttribute("pathLength", "1");
      aro.style.strokeDasharray = "1";
      quilla.style.strokeDasharray = "1";
      // con las puntas redondas, un trazo aún sin dibujar se ve como un punto: cada uno aparece
      // justo cuando empieza a dibujarse, y el aro arranca rápido
      tl.set([aro, quilla], { strokeDashoffset: 1, opacity: 0 }, 0);
      tl.set(aro, { opacity: 1 }, e.inicio);
      tl.to(aro, { strokeDashoffset: 0, duration: 0.55, ease: "power3.out" }, e.inicio);
      tl.set(quilla, { opacity: 1 }, e.inicio + 0.3);
      tl.to(quilla, { strokeDashoffset: 0, duration: 0.45, ease: "power2.out" }, e.inicio + 0.3);
      tl.set(nombre, { opacity: 0, x: -30, filter: "blur(14px)" }, 0);
      tl.to(nombre, { opacity: 1, x: 0, filter: "blur(0px)", duration: 0.6, ease: "expo.out" }, e.inicio + 0.08);
      tl.fromTo(marca, { scale: 1.08 }, { scale: 1, duration: 0.9, ease: "expo.out", immediateRender: false }, e.inicio);
      // la primera frase va bajo la marca (qué es); las demás, en una etiqueta en mono
      e.frases.forEach((f, k) => {
        if (k === 0 && e.frases.length > 1) {
          const l = frase(f, b, "linea");
          entrar(l, f.inicio, 0.05, 0.45);
          return;
        }
        const s = nodo("div", "sello", b);
        nodo("i", "", s);
        nodo("span", "", s, f.palabras.filter((p) => !p.br).map((p) => p.s.map((x) => x[0]).join("")).join(" "));
        if (e.etiqueta_extra) nodo("span", "", s, `· ${e.etiqueta_extra}`);
        tl.set(s, { opacity: 0, y: 14 }, 0);
        tl.to(s, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" }, f.inicio);
      });
      if (D.app.enlace) {
        const bt = nodo("div", "boton", b, `${D.app.enlace}  →`);
        const ap = efecto(e, "aparece");
        tl.set(bt, { opacity: 0, scale: 0.86, y: 20 }, 0);
        tl.to(bt, { opacity: 1, scale: 1, y: 0, duration: 0.5, ease: "back.out(2)" }, e.inicio + (ap ? ap[1] : 0.9));
        const clic = efecto(e, "clic");
        if (clic) {
          const at = e.inicio + clic[1];
          const cur = nodo("div", "cursor", bt);
          cur.innerHTML = CURSOR;
          Object.assign(cur.style, { right: "60px", bottom: "-34px" });
          tl.set(cur, { opacity: 0, x: 260, y: 200 }, 0);
          tl.to(cur, { opacity: 1, duration: 0.2 }, at - 0.75);
          tl.to(cur, { x: 0, y: 0, duration: 0.7, ease: "power3.inOut" }, at - 0.75);
          tl.to(cur, { scale: 0.84, duration: 0.07, yoyo: true, repeat: 1 }, at);
          tl.to(bt, { scale: 0.95, duration: 0.07, yoyo: true, repeat: 1 }, at);
          const onda = nodo("i", "onda", bt);
          tl.set(onda, { opacity: 0 }, 0);
          tl.fromTo(onda, { opacity: 0.9, scale: 1 }, { opacity: 0, scale: 1.18, duration: 0.6, ease: "power2.out", immediateRender: false }, at);
        }
      }
      if (D.app.autor) {
        const a = nodo("div", "autor", sec, D.app.autor);
        tl.set(a, { opacity: 0 }, 0);
        tl.to(a, { opacity: 1, duration: 0.5 }, e.inicio + 1.2);
      }
      tl.set(b, { opacity: 0, y: 130, filter: "blur(10px)" }, 0);
      tl.to(b, { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.5, ease: "expo.out" }, e.inicio);
    },
  };
  escenas.texto = escenas.seccion;

  const secciones = document.querySelectorAll("#escenario > .escena");
  D.escenas.forEach((e, i) => (escenas[e.tipo] || escenas.seccion)(secciones[i], e));

  // el fondo: dos luces del acento que se mueven despacio todo el vídeo (nunca se reinician)
  tl.fromTo("#fondo .uno", { x: 0, y: 0 }, { x: -520, y: 160, duration: D.total, ease: "sine.inOut", immediateRender: true }, 0);
  tl.fromTo("#fondo .dos", { x: 0, y: 0 }, { x: 480, y: -120, duration: D.total, ease: "sine.inOut", immediateRender: true }, 0);
  // y una tercera que se enciende en los momentos clave (las cifras que llegan y el cierre)
  const claves = [];
  D.escenas.forEach((e) => (e.efectos || []).forEach(([rol, s]) => (rol === "golpe" || rol === "aparece") && claves.push(e.inicio + s)));
  claves.forEach((t) => {
    tl.to("#fondo .tres", { opacity: 0.32, duration: 0.1, ease: "power2.out" }, t);
    tl.to("#fondo .tres", { opacity: 0, duration: 0.8, ease: "power2.out" }, t + 0.1);
  });
  // de lo oscuro a la luz: si hay un giro, desde la segunda escena hasta el giro las luces se apagan, entra
  // una viñeta y los acentos van en gris; al acabar el giro vuelve la luz de golpe y la escena siguiente se
  // abre desde una raja horizontal ("oscuro": false en el giro para no hacerlo)
  const ig = D.escenas.findIndex((e) => e.tipo === "giro");
  if (ig > 1 && D.escenas[ig].oscuro !== false) {
    const oscuro = D.escenas[1].inicio;
    const luz = D.escenas[ig].inicio + D.escenas[ig].dur;
    const vin = nodo("div", "vineta", root);
    tl.set(vin, { opacity: 0 }, 0);
    tl.to(vin, { opacity: 1, duration: 0.3 }, oscuro);
    tl.to(vin, { opacity: 0, duration: 0.6, ease: "power2.out" }, luz);
    tl.to(["#fondo .uno", "#fondo .dos"], { opacity: 0.04, duration: 0.3 }, oscuro);
    tl.to("#fondo .uno", { opacity: 0.55, duration: 0.6, ease: "power2.out" }, luz);
    tl.to("#fondo .dos", { opacity: 0.4, duration: 0.6, ease: "power2.out" }, luz);
    tl.to("#fondo .tres", { opacity: 0.9, duration: 0.1, ease: "power2.out" }, luz);
    tl.to("#fondo .tres", { opacity: 0, duration: 1.4, ease: "power2.out" }, luz + 0.1);
    for (let i = 1; i < ig; i++) secciones[i].classList.add("en-lo-oscuro");
    const sig = secciones[ig + 1];
    const v = sig && (sig.querySelector(".vista") || sig);
    if (v) {
      tl.set(v, { clipPath: "inset(49.5% 0% 49.5% 0%)" }, 0);
      tl.fromTo(v, { clipPath: "inset(49.5% 0% 49.5% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.55, ease: "expo.out", immediateRender: false }, luz);
    }
  }
  // la tele vieja que se apaga: "apagar": segundo dentro del cierre. La imagen se aplasta en una raya
  // blanca, luego en un punto, y negro
  const ultima = D.escenas[D.escenas.length - 1];
  if (ultima.tipo === "cierre" && ultima.apagar != null) {
    const ap = ultima.inicio + ultima.apagar;
    const blanco = nodo("div", "tele-blanco", root);
    const punto = nodo("div", "tele-punto", root);
    tl.set(blanco, { opacity: 0 }, 0);
    tl.set(punto, { opacity: 0 }, 0);
    tl.to(blanco, { opacity: 0.85, duration: 0.12, ease: "power2.in" }, ap);
    tl.to(["#fondo", "#escenario", blanco], { scaleY: 0.006, duration: 0.14, ease: "power3.in" }, ap);
    tl.to(["#fondo", "#escenario", blanco], { scaleX: 0, duration: 0.16, ease: "power3.in" }, ap + 0.15);
    tl.set(punto, { opacity: 1, scale: 1 }, ap + 0.27);
    tl.to(punto, { opacity: 0, scale: 0.2, duration: 0.5, ease: "power2.in" }, ap + 0.32);
  }
  // el golpe de imagen va solo al empezar cada escena
  D.escenas.forEach((e, i) => {
    if (!i) return;
    tl.fromTo(secciones[i], { scale: 1.03 }, { scale: 1, duration: 0.45, ease: "power2.out", immediateRender: false }, e.inicio);
  });
  tl.set({}, {}, D.total);

  window.__timelines = window.__timelines || {};
  window.__timelines["main"] = tl;
  tl.seek(0);
})();
