// Estilo básico del kit: construye cada escena a partir de window.TRAILER (lo escribe trailer.py
// desde trailer.json) y la anima con una línea de tiempo de GSAP en pausa, que HyperFrames recorre
// fotograma a fotograma. Todo es determinista: nada de azar ni de medir el DOM.
(() => {
  const D = window.TRAILER;
  const V = D.formato === "vertical";
  const root = document.getElementById("root");
  for (const [k, v] of Object.entries(D.colores)) {
    root.style.setProperty(`--${k}`, v);
    document.documentElement.style.setProperty(`--${k}`, v);
  }
  const tl = gsap.timeline({ paused: true });

  const nodo = (tag, cls, padre, texto) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (texto != null) n.textContent = texto;
    if (padre) padre.appendChild(n);
    return n;
  };
  // una frase con cada palabra en su <span class="w">; las de *acento* llevan la clase "a"
  const frase = (f, padre, cls = "") => {
    const n = nodo("div", `frase ${cls}`, padre);
    n.style.fontSize = `${f.tam}px`;
    f.palabras.forEach((p, i) => {
      if (p.br) return n.appendChild(document.createElement("br"));
      if (i && !f.palabras[i - 1].br) n.appendChild(document.createTextNode(" "));
      const w = nodo("span", "w", n);
      p.s.forEach(([t, a]) => (a ? nodo("span", "a", w, t) : w.appendChild(document.createTextNode(t))));
    });
    return n;
  };
  const plano = (f) => f.palabras.filter((p) => !p.br).map((p) => p.s.map((x) => x[0]).join("")).join(" ");
  // las palabras entran al ritmo al que se dicen
  const decir = (n, f, desde = f.inicio) => {
    const ws = [...n.querySelectorAll(".w")];
    const paso = Math.min(0.22, Math.max(0.06, (f.dur * 0.8) / Math.max(1, ws.length)));
    ws.forEach((w, i) => {
      tl.set(w, { opacity: 0, yPercent: 45 }, 0);
      tl.to(w, { opacity: 1, yPercent: 0, duration: 0.32, ease: "power3.out" }, desde + i * paso);
    });
  };
  const etiqueta = (sec) => {
    if (D.app.autor) nodo("div", "etiqueta", sec, D.app.autor);
  };
  // el nombre de la app, con su logo si lo hay, saliendo de debajo de una máscara
  const nombre = (padre, escala = 1) => {
    const m = nodo("div", "mascara", padre);
    m.setAttribute("data-layout-allow-overflow", "");
    const n = nodo("div", "nombre", m);
    n.style.fontSize = `${Math.round(D.app.tam * escala)}px`;
    if (D.app.logo) {
      const img = nodo("img", "", n);
      img.src = D.app.logo;
      img.alt = "";
    }
    nodo("span", "", n, D.app.nombre);
    return n;
  };
  const sube = (n, at, dur = 0.7) => {
    tl.set(n, { yPercent: 110 }, 0);
    tl.to(n, { yPercent: 0, duration: dur, ease: "expo.out" }, at);
  };

  const escenas = {
    // ---------- gancho: la primera frase arranca ya; la promesa entra en su etiqueta de color
    gancho(sec, e) {
      etiqueta(sec);
      const b = nodo("div", "bloque", sec);
      const centro = nodo("div", "centro", b);
      e.frases.forEach((f, i) => {
        const n = frase(f, centro, f.promesa ? "promesa" : "");
        if (f.promesa) {
          // la promesa cuelga bajo lo anterior y el bloque sube para dejarla en el centro
          n.style.position = "absolute";
          n.style.top = "100%";
          n.style.marginTop = "0.3em";
          const ancho = (V ? 1080 : 1920) - (V ? 160 : 280);
          n.style.width = "max-content";
          n.style.maxWidth = `${ancho}px`;
          const lineas = Math.ceil((plano(f).length * 0.5 * f.tam) / ancho);
          const alto = lineas * f.tam * 1.02 + f.tam * 0.52;
          tl.to(centro, { y: -alto / 2, duration: 0.45, ease: "expo.out" }, f.inicio);
          tl.set(n, { clipPath: "inset(0% 100% 0% 0%)" }, 0);
          tl.to(n, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.32, ease: "power3.out" }, f.inicio);
          tl.fromTo(n, { scale: 1.06 }, { scale: 1, duration: 0.5, ease: "expo.out", transformOrigin: "0% 50%", immediateRender: false }, f.inicio);
        } else {
          decir(n, f);
        }
        const sig = e.frases[i + 1];
        if (sig) tl.to(n, { opacity: 0.3, duration: 0.3 }, sig.inicio);
      });
    },

    // ---------- problema: cada frase es un aviso que se suma a la pila; al final se van todos
    problema(sec, e) {
      etiqueta(sec);
      const pila = nodo("div", "pila", sec);
      let ts_n = 0;
      const ts = e.frases.map((f) => {
        const t = nodo("div", "tarjeta", pila);
        t.style.fontSize = `${f.tam}px`;
        nodo("i", "punto", t);
        nodo("span", "", t, plano(f));
        const giro = [-1.4, 1.1, -0.7, 1.5, -1.0][ts_n++ % 5]; // cada aviso, un poco torcido
        tl.set(t, { opacity: 0, y: -36, scale: 0.94, rotation: 0 }, 0);
        tl.to(t, { opacity: 1, y: 0, scale: 1, rotation: giro, duration: 0.45, ease: "back.out(1.7)" }, f.inicio);
        return t;
      });
      e.frases.forEach((f, i) => {
        if (i) tl.to(ts.slice(0, i), { opacity: 0.4, duration: 0.3 }, f.inicio);
      });
      const fin = e.inicio + e.dur;
      tl.to(ts, { opacity: 0, y: -50, scale: 0.96, duration: 0.3, ease: "power2.in", stagger: 0.04 }, fin - 0.42);
    },

    // ---------- giro: el acento inunda la pantalla desde el centro, la frase y el nombre
    giro(sec, e) {
      const inunda = nodo("div", "inunda", sec);
      tl.set(inunda, { clipPath: "circle(0% at 50% 55%)" }, 0);
      tl.to(inunda, { clipPath: "circle(80% at 50% 55%)", duration: 0.55, ease: "power3.out" }, e.inicio);
      const b = nodo("div", "bloque", sec);
      e.frases.forEach((f) => decir(frase(f, b), f));
      const ult = e.frases[e.frases.length - 1];
      const at = ult ? Math.min(ult.inicio + ult.dur * 0.55, e.inicio + e.dur - 1.8) : e.inicio + 0.35;
      sube(nombre(b), at);
    },

    // ---------- producto: cada captura en su ventana; si es más alta que la ventana, se desplaza,
    // y si tiene "foco", se acerca a esa zona
    producto(sec, e) {
      nodo("div", "halo", sec);
      etiqueta(sec);
      const N = e.capturas.length;
      e.capturas.forEach((c, k) => {
        const g = geometria(c);
        const v = nodo("div", `ventana ${c.marco}`, sec);
        Object.assign(v.style, { left: `${g.x}px`, top: `${g.y}px`, width: `${g.w}px`, height: `${g.h}px` });
        if (c.marco === "navegador") {
          const barra = nodo("div", "barra", v);
          barra.setAttribute("data-layout-ignore", ""); // la barra del navegador es decorado
          nodo("i", "", barra);
          nodo("i", "", barra);
          nodo("i", "", barra);
          nodo("div", "url", barra, D.app.enlace || "");
        }
        const vista = nodo("div", "vista", v);
        Object.assign(vista.style, { width: `${g.vw}px`, height: `${g.vh}px` });
        if (c.archivo) {
          const img = nodo("img", "", vista);
          img.src = c.archivo;
          img.alt = "";
          img.setAttribute("data-layout-allow-overflow", ""); // se desplaza y se acerca a propósito
          const ih = (g.vw * c.h) / c.w; // alto de la captura a lo ancho de la ventana
          Object.assign(img.style, { width: `${g.vw}px`, height: `${ih}px` });
          const quieto = c.inicio + 0.75;
          const largo = Math.max(0.5, c.dur - 1.3);
          if (c.foco) {
            const [fx, fy, fw, fh] = c.foco;
            const s = Math.min(2.4, Math.max(1, Math.min(g.vw / (fw * g.vw), g.vh / (fh * ih))));
            const cx = (fx + fw / 2) * g.vw;
            const cy = (fy + fh / 2) * ih;
            const tx = Math.min(0, Math.max(g.vw - s * g.vw, g.vw / 2 - s * cx));
            const ty = Math.min(0, Math.max(g.vh - s * ih, g.vh / 2 - s * cy));
            tl.to(img, { x: tx, y: ty, scale: s, duration: Math.min(1.4, largo), ease: "power2.inOut" }, quieto);
          } else if (c.desplazar && ih > g.vh + 4) {
            tl.to(img, { y: g.vh - ih, duration: largo, ease: "sine.inOut" }, quieto);
          } else {
            tl.fromTo(img, { scale: 1 }, { scale: 1.04, duration: c.dur, ease: "none", transformOrigin: "50% 30%", immediateRender: false }, c.inicio);
          }
        } else {
          nodo("div", "falta", vista, "aquí va una captura");
        }
        const ley = nodo("div", "leyenda", sec);
        Object.assign(ley.style, g.leyenda);
        nodo("div", "num", ley, `${String(k + 1).padStart(2, "0")} / ${String(N).padStart(2, "0")}`);
        if (c.frase) frase(c.frase, ley);

        // entra la ventana y su frase; sale cuando llega la siguiente
        const primera = k === 0;
        tl.set(v, { opacity: 0, y: primera ? 160 : 110, scale: primera ? 0.9 : 0.97, rotationX: primera ? 16 : 8, transformPerspective: 2200 }, 0);
        tl.to(v, { opacity: 1, y: 0, scale: 1, rotationX: 0, duration: 0.8, ease: "expo.out" }, c.inicio);
        tl.set(ley, { opacity: 0, y: 34 }, 0);
        tl.to(ley, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" }, c.frase ? c.frase.inicio : c.inicio + 0.15);
        if (k + 1 < N) {
          const sig = e.capturas[k + 1].inicio;
          tl.to(v, { opacity: 0, y: -70, scale: 0.96, duration: 0.4, ease: "power2.in" }, sig - 0.32);
          tl.to(ley, { opacity: 0, y: -24, duration: 0.3, ease: "power2.in" }, sig - 0.3);
        }
      });
    },

    // ---------- cierre: el nombre, la última frase, el enlace y quién lo hace
    cierre(sec, e) {
      const b = nodo("div", "bloque", sec);
      sube(nombre(b, V ? 0.9 : 0.72), e.inicio + 0.05, 0.8);
      e.frases.forEach((f) => decir(frase(f, b), f));
      if (D.app.enlace) {
        const bt = nodo("div", "boton", b, D.app.enlace);
        tl.set(bt, { opacity: 0, scale: 0.85 }, 0);
        tl.to(bt, { opacity: 1, scale: 1, duration: 0.5, ease: "back.out(2)" }, e.inicio + 0.9);
        // un cursor entra y pulsa el enlace (el clic suena en el mismo segundo, lo pone trailer.py)
        const clic = e.inicio + D.clic_cierre;
        if (D.clic_cierre && clic < e.inicio + e.dur - 0.4) {
          bt.style.position = "relative";
          const cur = nodo("div", "cursor", bt);
          cur.innerHTML = '<svg viewBox="0 0 24 24" width="64" height="64"><path d="M5 3l14 8-6.2 1.6L10 19z" fill="#fff" stroke="#000" stroke-width="1.4" stroke-linejoin="round"/></svg>';
          const onda = nodo("i", "onda", bt);
          tl.set(cur, { opacity: 0, x: 260, y: 220 }, 0);
          tl.to(cur, { opacity: 1, duration: 0.2 }, clic - 0.75);
          tl.to(cur, { x: 0, y: 0, duration: 0.7, ease: "power3.inOut" }, clic - 0.75);
          tl.to(cur, { scale: 0.85, duration: 0.08, yoyo: true, repeat: 1 }, clic);
          tl.to(bt, { scale: 0.95, duration: 0.08, yoyo: true, repeat: 1 }, clic);
          tl.set(onda, { opacity: 0, scale: 1 }, 0);
          tl.fromTo(onda, { opacity: 0.7, scale: 1 }, { opacity: 0, scale: 1.35, duration: 0.6, ease: "power2.out", immediateRender: false }, clic);
        }
      }
      if (D.app.autor) {
        const a = nodo("div", "autor", sec, D.app.autor);
        tl.set(a, { opacity: 0 }, 0);
        tl.to(a, { opacity: 0.55, duration: 0.5 }, e.inicio + 1.3);
      }
    },

    // ---------- cualquier otro tipo: sus frases, grandes y centradas
    texto(sec, e) {
      etiqueta(sec);
      const b = nodo("div", "bloque", sec);
      Object.assign(b.style, { position: "absolute", inset: "0 140px", display: "flex", flexDirection: "column", justifyContent: "center", gap: "0.3em" });
      e.frases.forEach((f) => decir(frase(f, b), f));
    },
  };

  // dónde va la ventana de cada captura y su frase, según el formato y el marco
  function geometria(c) {
    const ratio = c.w && c.h ? c.h / c.w : 10 / 16;
    if (c.marco === "movil") {
      const vw = V ? 432 : 336;
      const vh = Math.round(vw * 2.165);
      const w = vw + 28;
      const h = vh + 28;
      return V
        ? { vw, vh, w, h, x: (1080 - w) / 2, y: 150, leyenda: { left: "90px", width: "900px", top: `${150 + h + 50}px`, height: "560px", justifyContent: "flex-start" } }
        : { vw, vh, w, h, x: 1250 - w / 2, y: (1080 - h) / 2, leyenda: { left: "150px", width: "700px", top: "0", bottom: "0" } };
    }
    const barra = c.marco === "navegador" ? 46 : 0;
    if (V) {
      const vw = 960;
      const vh = c.marco === "navegador" ? 600 : Math.min(980, Math.round(vw * ratio));
      const y = Math.max(160, Math.round((1920 - (vh + barra) - 520) / 2));
      return { vw, vh, w: vw, h: vh + barra, x: 60, y, leyenda: { left: "90px", width: "900px", top: `${y + vh + barra + 70}px`, height: "450px", justifyContent: "flex-start" } };
    }
    const vw = 1200;
    const vh = c.marco === "navegador" ? 750 : Math.min(820, Math.round(vw * ratio));
    return { vw, vh, w: vw, h: vh + barra, x: 620, y: (1080 - vh - barra) / 2, leyenda: { left: "110px", width: "450px", top: "0", bottom: "0" } };
  }

  const secciones = document.querySelectorAll("#escenario > .escena");
  D.escenas.forEach((e, i) => (escenas[e.tipo] || escenas.texto)(secciones[i], e));

  // el golpe de imagen va solo al empezar cada escena, más fuerte en el giro
  D.escenas.forEach((e, i) => {
    if (!i) return;
    const s = e.tipo === "giro" ? 1.05 : 1.018;
    tl.fromTo("#escenario", { scale: s }, { scale: 1, duration: e.tipo === "giro" ? 0.6 : 0.4, ease: "power2.out", immediateRender: false }, e.inicio);
  });
  tl.set({}, {}, D.total);

  window.__timelines = window.__timelines || {};
  window.__timelines["main"] = tl;
  tl.seek(0);
})();
