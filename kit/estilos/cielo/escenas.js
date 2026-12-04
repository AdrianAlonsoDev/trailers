// Estilo "cielo" del kit (a partir del tráiler de Titouan Gillet para Emergent, 3/12/2026).
// Arranque de cine: planos de vídeo oscuros y cálidos, una palabra por plano, que crece, cambia de
// tamaño o se enciende sobre la imagen. Fundido a blanco y corte a un cielo claro con rayos de sol,
// donde la app flota en tarjetas blancas y un cursor con nombre ("tú", "tu cliente") pulsa los botones
// reales. Interludio azul con iconos que orbitan una frase, lienzo blanco partido y cierre con la marca
// sobre azul y después brillando sobre negro.
// Todo sale de window.TRAILER (trailer.json); cada escena y cada captura puede llevar campos propios
// del estilo, que trailer.py deja en "extra". Determinista: nada de azar ni de medir el DOM.
(() => {
  const D = window.TRAILER;
  const tl = gsap.timeline({ paused: true });
  const W = 1920, H = 1080;
  const AZUL = "#1d5fe0";

  const nodo = (tag, cls, padre, texto) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (texto != null) n.textContent = texto;
    if (padre) padre.appendChild(n);
    return n;
  };
  const svg = (padre, html, cls = "") => {
    const d = nodo("div", cls, padre);
    d.innerHTML = html;
    return d.firstElementChild;
  };
  const plano = (f) => f.palabras.filter((p) => !p.br).map((p) => p.s.map((x) => x[0]).join(""));
  // segundos (dentro de la frase) en que se dice cada palabra: los medidos o un reparto parejo
  const tiempos = (f) => {
    const ws = plano(f);
    const m = f.extra && f.extra.palabras_en;
    if (m && m.length === ws.length) return m;
    const paso = (f.dur * 0.85) / Math.max(1, ws.length);
    return ws.map((_, i) => +(i * paso).toFixed(2));
  };

  const MARCA = `<svg viewBox="0 0 24 24" fill="none" stroke-width="2.4" stroke-linecap="round"><circle cx="12" cy="10" r="7" stroke="currentColor"/><path d="M4 20c5 3 11 3 16-2" stroke="var(--quilla, #9cc7ff)"/></svg>`;
  const marca = (padre, tam, y, quilla) => {
    const m = nodo("div", "marca", padre);
    m.style.fontSize = `${tam}px`;
    m.style.top = `${y}px`;
    if (quilla) m.style.setProperty("--quilla", quilla);
    if (!D.app.logo) m.insertAdjacentHTML("beforeend", MARCA);
    else { const i = nodo("img", "", m); i.src = D.app.logo; i.style.height = "0.86em"; }
    nodo("span", "", m, (D.app.nombre || "").toLowerCase());
    return m;
  };

  // ---------- el cursor de colaboración, con su nombre
  const FLECHA = `<svg viewBox="0 0 24 24"><path d="M3 2.5 L20.5 10.2 L12.6 12.6 L9.8 20.6 Z" fill="${AZUL}" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg>`;
  const cursor = (padre, quien, desde, hasta, llega, clic) => {
    const c = nodo("div", "cursor", padre);
    c.insertAdjacentHTML("beforeend", FLECHA);
    nodo("div", "quien", c, quien);
    tl.set(c, { x: desde[0], y: desde[1], opacity: 0 }, 0);
    tl.to(c, { opacity: 1, duration: 0.15 }, llega - 0.75);
    tl.to(c, { x: hasta[0], y: hasta[1], duration: 0.75, ease: "power3.inOut" }, llega - 0.75);
    if (clic != null) {
      tl.to(c, { scale: 0.82, duration: 0.08, ease: "power2.out", transformOrigin: "0% 0%" }, clic);
      tl.to(c, { scale: 1, duration: 0.25, ease: "back.out(3)" }, clic + 0.08);
      const o = nodo("div", "onda", padre);
      tl.set(o, { x: hasta[0], y: hasta[1], scale: 0.3, opacity: 0 }, 0);
      tl.to(o, { scale: 1.5, opacity: 1, duration: 0.08 }, clic);
      tl.to(o, { scale: 2.3, opacity: 0, duration: 0.5, ease: "power2.out" }, clic + 0.08);
    }
    return c;
  };

  // ---------- el cielo: el mismo en todas las escenas de luz, con un acercamiento lento y continuo,
  // para que no haya saltos de fondo al cambiar de escena
  const T0 = D.escenas.find((e) => e.tipo === "giro")?.inicio ?? 0;
  const escalaCielo = (t) => 1.1 - 0.1 * Math.min(1, Math.max(0, (t - T0) / 16));
  const giroRayos = (t) => (t - T0) * 1.6;
  const cielo = (sec, t0, t1) => {
    const c = nodo("div", "cielo", sec);
    const r = nodo("div", "rayos", sec);
    nodo("div", "capa sol", sec);
    nodo("div", "capa bruma", sec);
    tl.fromTo(c, { scale: escalaCielo(t0) }, { scale: escalaCielo(t1), duration: t1 - t0, ease: "none", immediateRender: false }, t0);
    tl.set(c, { scale: escalaCielo(t0) }, 0);
    tl.fromTo(r, { rotation: giroRayos(t0) }, { rotation: giroRayos(t1), duration: t1 - t0, ease: "none", immediateRender: false }, t0);
    tl.set(r, { rotation: giroRayos(t0) }, 0);
    return c;
  };

  // ---------- el grano del arranque, movido a saltos como en el cine
  const grano = (sec, t0, t1) => {
    const g = nodo("div", "capa grano", sec);
    for (let t = t0, k = 0; t < t1; t += 1 / 24, k++) {
      tl.set(g, { backgroundPosition: `${(k * 137) % 384}px ${(k * 251) % 384}px` }, t);
    }
  };

  // texto que entra palabra a palabra, al ritmo en que se dice
  const decir = (padre, f, opts = {}) => {
    const n = nodo("div", "texto-cielo", padre);
    n.style.fontSize = `${opts.tam || 96}px`;
    n.style.top = `${opts.y ?? 430}px`;
    const ws = plano(f);
    const ts = tiempos(f);
    ws.forEach((w, i) => {
      if (i) n.appendChild(document.createTextNode(" "));
      const s = nodo("span", "w", n, w);
      const at = Math.max(opts.desde ?? 0, f.inicio + ts[i]);
      tl.set(s, { opacity: 0, y: 18, filter: "blur(10px)" }, 0);
      tl.to(s, { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.42, ease: "power3.out" }, at);
    });
    return n;
  };

  const escenas = {
    // ---------- el arranque de cine: un plano por palabra
    gancho(sec, e, i) {
      const fin = e.inicio + e.dur;
      const planos = (e.extra.planos || []);
      nodo("div", "capa tinte", sec);
      nodo("div", "capa vineta", sec);
      const textos = nodo("div", "capa", sec);
      grano(sec, e.inicio, fin);
      planos.forEach((p, j) => {
        const t0 = e.inicio + (p.en || 0), t1 = t0 + p.segundos;
        const m = document.getElementById(`m${i}_${j}`);
        if (m) {
          const z = p.acerca ?? 0.07;
          tl.fromTo(m, { scale: 1 + (p.empieza ?? 0.02) }, { scale: 1 + (p.empieza ?? 0.02) + z, duration: p.segundos, ease: "none", immediateRender: false }, t0);
        }
        const fin_p = Math.min(t1, fin);
        const pal = p.palabra;
        if (p.trato === "frase") {
          // la frase entera, pequeña y quieta, como cierre del arranque
          const f = e.frases[0];
          const n = nodo("div", "palabra suelta", textos, pal || plano(f).join(" "));
          n.style.fontSize = `${p.tam || 46}px`;
          n.style.fontWeight = "500";
          tl.set(n, { opacity: 0 }, 0);
          tl.to(n, { opacity: 1, duration: 0.25 }, t0 + 0.05);
          tl.set(n, { opacity: 0 }, fin_p);
          return;
        }
        if (!pal) return;
        if (p.trato === "caja") {
          // grande en su caja blanca y, a mitad del plano, suelta y pequeña
          const a = nodo("div", "palabra caja", textos, pal);
          a.style.fontSize = `${p.tam || 150}px`;
          const b = nodo("div", "palabra suelta", textos, pal);
          b.style.fontSize = `${Math.round((p.tam || 150) * 0.34)}px`;
          const mitad = t0 + p.segundos * 0.55;
          tl.set(a, { opacity: t0 <= 0.001 ? 1 : 0 }, 0);
          tl.set(a, { opacity: 1 }, t0);
          tl.set(a, { opacity: 0 }, mitad);
          tl.set(b, { opacity: 0 }, 0);
          tl.set(b, { opacity: 1 }, mitad);
          tl.set(b, { opacity: 0 }, fin_p);
        } else if (p.trato === "brillo") {
          // encendida sobre la textura del plano, como un letrero de luz
          const a = nodo("div", "palabra brillo", textos, pal);
          a.style.fontSize = `${p.tam || 210}px`;
          tl.set(a, { opacity: 0 }, 0);
          tl.fromTo(a, { opacity: 0, scale: 1.08, filter: "blur(14px)" }, { opacity: 1, scale: 1, filter: "blur(0px)", duration: 0.22, ease: "power2.out", immediateRender: false }, t0);
          tl.to(a, { scale: 0.97, duration: p.segundos - 0.22, ease: "none" }, t0 + 0.22);
          tl.set(a, { opacity: 0 }, fin_p);
        } else if (p.trato === "salto") {
          // cambia de tamaño a golpes: mediana, enorme y en su caja pequeña
          const tam = p.tam || 130;
          const a = nodo("div", "palabra suelta", textos, pal);
          a.style.fontSize = `${tam}px`;
          const b = nodo("div", "palabra suelta", textos, pal);
          b.style.fontSize = `${Math.round(tam * 2.35)}px`;
          b.style.letterSpacing = "-0.04em";
          const c = nodo("div", "palabra caja", textos, pal);
          c.style.fontSize = `${Math.round(tam * 0.38)}px`;
          const s1 = t0 + p.segundos * 0.36, s2 = t0 + p.segundos * 0.72;
          [a, b, c].forEach((x) => tl.set(x, { opacity: 0 }, 0));
          tl.set(a, { opacity: 1 }, t0);
          tl.set(a, { opacity: 0 }, s1);
          tl.set(b, { opacity: 1 }, s1);
          tl.fromTo(b, { scale: 1.06 }, { scale: 1, duration: s2 - s1, ease: "power2.out", immediateRender: false }, s1);
          tl.set(b, { opacity: 0 }, s2);
          tl.set(c, { opacity: 1 }, s2);
          tl.set(c, { opacity: 0 }, fin_p);
        } else if (p.trato === "parpadeo") {
          // la palabra está y, con el parpadeo del plano, desaparece: lo que se pierde
          const a = nodo("div", "palabra suelta", textos, pal);
          a.style.fontSize = `${p.tam || 130}px`;
          const off = t0 + (p.apaga ?? p.segundos * 0.6);
          tl.set(a, { opacity: 0 }, 0);
          tl.fromTo(a, { opacity: 0, scale: 1.04 }, { opacity: 1, scale: 1, duration: 0.12, ease: "power2.out", immediateRender: false }, t0);
          tl.to(a, { opacity: 0, filter: "blur(10px)", scaleY: 0.6, duration: 0.08, ease: "power2.in" }, off);
          tl.set(a, { filter: "blur(0px)", scaleY: 1 }, 0);
        } else if (p.trato === "contorno") {
          const a = nodo("div", "palabra contorno", textos, pal);
          a.style.fontSize = `${p.tam || 420}px`;
          tl.set(a, { opacity: 0 }, 0);
          tl.fromTo(a, { opacity: 0, scale: 1.15 }, { opacity: 1, scale: 1.0, duration: p.segundos, ease: "power2.out", immediateRender: false }, t0);
          tl.set(a, { opacity: 0 }, fin_p);
        }
      });
      // el fundido a blanco que lleva al cielo
      const bl = nodo("div", "capa bloom", sec);
      const b0 = e.extra.blanco_desde ?? e.dur - 0.3;
      tl.set(bl, { opacity: 0 }, 0);
      tl.to(bl, { opacity: 1, duration: e.dur - b0, ease: "power2.in" }, e.inicio + b0);
      planos.forEach((p, j) => {
        const m = document.getElementById(`m${i}_${j}`);
        const t0 = e.inicio + (p.en || 0), t1 = t0 + p.segundos;
        if (m && t1 > e.inicio + b0) tl.to(m, { filter: "contrast(1.0) saturate(0.6) brightness(2.2)", duration: e.dur - b0, ease: "power2.in" }, e.inicio + b0);
      });
    },

    // ---------- el giro: corte a luz, la promesa sobre el cielo, la marca y su pastilla
    giro(sec, e, i) {
      const fin = e.inicio + e.dur;
      cielo(sec, e.inicio, fin);
      const capa = nodo("div", "capa", sec);
      // la promesa, que empezó a decirse en el arranque, se lee aquí entera
      const prev = D.escenas[i - 1];
      const prom = prev && prev.frases.find((f) => f.promesa);
      if (prom) {
        const n = decir(capa, prom, { tam: e.extra.tam_promesa || 112, y: 420, desde: e.inicio + 0.05 });
        const sale = e.extra.marca_en != null ? e.inicio + e.extra.marca_en - 0.2 : e.inicio + 1.4;
        // la promesa no se va: sube y se queda arriba como titular, junto a la marca
        if (e.extra.promesa_sube) tl.to(n, { y: e.extra.promesa_sube, scale: 0.62, duration: 0.6, ease: "power3.inOut" }, sale);
        else tl.to(n, { opacity: 0, y: -30, filter: "blur(12px)", duration: 0.35, ease: "power2.in" }, sale);
      }
      // de blanco a cielo
      const bl = nodo("div", "capa bloom", sec);
      tl.set(bl, { opacity: 1 }, 0);
      tl.to(bl, { opacity: 0, duration: 0.55, ease: "power2.out" }, e.inicio);
      // la marca y la pastilla
      const f = e.frases[0];
      const mEn = e.inicio + (e.extra.marca_en ?? (f ? f.en : 1.5));
      const mk = marca(capa, e.extra.tam_marca || 150, 330, "#d8ecff");
      tl.set(mk, { opacity: 0 }, 0);
      tl.fromTo(mk, { opacity: 0, y: 24, filter: "blur(14px)" }, { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.6, ease: "power3.out", immediateRender: false }, mEn);
      if (e.extra.pastilla) {
        const p = nodo("div", "pastilla", capa, e.extra.pastilla);
        p.style.fontSize = "44px";
        p.style.top = "560px";
        const pEn = e.inicio + (e.extra.pastilla_en ?? 2.2);
        tl.set(p, { opacity: 0 }, 0);
        tl.fromTo(p, { opacity: 0, scale: 0.9, filter: "blur(8px)" }, { opacity: 1, scale: 1, filter: "blur(0px)", duration: 0.45, ease: "back.out(1.6)", immediateRender: false }, pEn);
        const cu = e.extra.cursor;
        if (cu) {
          const clic = e.inicio + cu.clic;
          cursor(capa, cu.quien || "tú", [W + 60, H + 40], [W / 2 + 150, 640], clic - 0.05, clic);
          tl.to(p, { scale: 0.95, duration: 0.08 }, clic);
          tl.to(p, { scale: 1, background: "#eaf2ff", color: AZUL, boxShadow: `0 0 0 6px rgba(29,95,224,0.28), 0 0 44px rgba(29,95,224,0.55)`, duration: 0.35, ease: "back.out(2)" }, clic + 0.08);
        }
      }
      tl.to(capa, { opacity: 0, y: -40, duration: 0.3, ease: "power2.in" }, fin - 0.3);
    },

    // ---------- el producto: tarjetas blancas sobre el cielo, o el lienzo blanco partido
    producto(sec, e) {
      const fin = e.inicio + e.dur;
      const hayCielo = e.capturas.some((c) => (c.extra.vista || "tarjeta") === "tarjeta");
      if (hayCielo) cielo(sec, e.inicio, fin);
      e.capturas.forEach((c) => {
        const capa = nodo("div", "capa", sec);
        // cada momento es un clip propio dentro de la escena: se ve solo en su tramo
        tl.set(capa, { opacity: 0 }, 0);
        tl.set(capa, { opacity: 1 }, c.inicio);
        tl.set(capa, { opacity: 0 }, c.inicio + c.dur);
        if ((c.extra.vista || "tarjeta") === "partida") partida(capa, c);
        else tarjeta(capa, c);
      });
    },

    // ---------- interludio: fondo azul, iconos que orbitan una frase
    interludio(sec, e) {
      const fin = e.inicio + e.dur;
      nodo("div", "capa interludio-fondo", sec);
      const capa = nodo("div", "capa", sec);
      const f = e.frases[0];
      const texto = e.extra.texto;
      const t = nodo("div", "texto-cielo", capa);
      t.style.fontSize = "84px";
      t.style.top = `${H / 2 - 46}px`;
      t.style.textShadow = "0 0 30px rgba(120,180,255,0.35)";
      const ws = texto ? texto.split(" ") : plano(f);
      // si la frase dice más que el texto, cada palabra del texto entra cuando se dice
      const dichas = f ? plano(f).map((w) => w.toLowerCase().replace(/[^\p{L}]/gu, "")) : [];
      const ts = f ? tiempos(f) : [];
      let k = 0;
      ws.forEach((w, j) => {
        if (j) t.appendChild(document.createTextNode(" "));
        const s = nodo("span", "w", t, w);
        const limpio = w.toLowerCase().replace(/[^\p{L}]/gu, "");
        let at = e.inicio + 0.2 + j * 0.15;
        if (f) {
          const idx = dichas.indexOf(limpio, k);
          if (idx >= 0) { at = f.inicio + ts[idx]; k = idx + 1; }
        }
        tl.set(s, { opacity: 0, filter: "blur(10px)" }, 0);
        tl.to(s, { opacity: 1, filter: "blur(0px)", duration: 0.35, ease: "power2.out" }, at);
      });
      const iconos = e.extra.iconos || [];
      const n = iconos.length;
      iconos.forEach((ic, j) => {
        const g = nodo("div", "icono", capa);
        const b = nodo("div", "baldosa", g);
        b.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="url(#gr${j})" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><defs><linearGradient id="gr${j}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4aa3ff"/><stop offset="1" stop-color="#1240b8"/></linearGradient></defs>${ICONOS[ic.icono] || ""}</svg>`;
        nodo("div", "nombre", g, ic.nombre);
        const base = (j / n) * Math.PI * 2 - Math.PI / 2;
        const rx = e.extra.rx || 560, ry = e.extra.ry || 300, vel = e.extra.vel || 0.32;
        const o = { a: 0 };
        const pon = () => {
          const ang = base + o.a;
          gsap.set(g, { x: W / 2 + rx * Math.cos(ang), y: H / 2 + ry * Math.sin(ang) * 1.0 });
        };
        const vuela = ic.destino ? 0.45 : 0;
        const dOrb = e.dur - vuela;
        tl.fromTo(o, { a: 0 }, { a: vel * dOrb, duration: dOrb, ease: "none", onUpdate: pon, immediateRender: false }, e.inicio);
        tl.set(o, { a: 0, onComplete: pon }, 0);
        if (ic.destino) {
          // el icono acaba donde aparece el título del panel en la escena siguiente
          tl.to(g, { x: ic.destino[0], y: ic.destino[1], scale: ic.destino[2] ?? 0.5, duration: vuela, ease: "power3.in" }, e.inicio + dOrb);
          tl.set(g, { scale: 1 }, 0);
        } else if (iconos.some((q) => q.destino)) {
          tl.to(g, { opacity: 0, scale: 0.6, duration: 0.3, ease: "power2.in" }, fin - 0.42);
          tl.set(g, { opacity: 1, scale: 1 }, 0);
        }
        tl.set(b, { scale: 0 }, 0);
        tl.to(b, { scale: 1, duration: 0.5, ease: "back.out(1.8)" }, e.inicio + 0.05 + j * 0.06);
        tl.set(g.querySelector(".nombre"), { opacity: 0 }, 0);
        tl.to(g.querySelector(".nombre"), { opacity: 1, duration: 0.3 }, e.inicio + 0.25 + j * 0.06);
      });
      if (iconos.some((q) => q.destino)) tl.to(t, { opacity: 0, filter: "blur(10px)", duration: 0.3, ease: "power2.in" }, fin - 0.42);
      tl.fromTo(capa, { scale: 1.04 }, { scale: 1, duration: e.dur, ease: "power1.out", immediateRender: false }, e.inicio);
    },

    // ---------- cierre: la marca sobre azul y después brillando sobre negro
    cierre(sec, e) {
      const fin = e.inicio + e.dur;
      const negro = e.inicio + (e.extra.negro_en ?? e.dur * 0.5);
      const azul = nodo("div", "capa cierre-azul", sec);
      const a = nodo("div", "capa", sec);
      const mk = marca(a, 170, 330, "#cfe6ff");
      tl.fromTo(mk, { opacity: 0, y: 20, filter: "blur(12px)" }, { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.55, ease: "power3.out" }, e.inicio + 0.05);
      const f = e.frases[0];
      if (e.extra.pastilla) {
        const p = nodo("div", "pastilla", a, e.extra.pastilla);
        p.style.fontSize = "44px";
        p.style.top = "570px";
        p.style.color = AZUL;
        const ts = f ? tiempos(f) : [0.8];
        const at = f ? f.inicio + (ts[1] ?? 0.6) : e.inicio + 0.8;
        tl.set(p, { opacity: 0 }, 0);
        tl.fromTo(p, { opacity: 0, scale: 0.88 }, { opacity: 1, scale: 1, duration: 0.45, ease: "back.out(1.8)", immediateRender: false }, at);
      }
      const n = nodo("div", "capa cierre-negro", sec);
      const b = nodo("div", "capa", sec);
      const mk2 = marca(b, e.extra.tam_marca_negro || 200, e.extra.marca_negro_y || 380, "#8ec0ff");
      mk2.classList.add("brilla");
      const l = nodo("div", "enlace", b, e.extra.linea || D.app.enlace);
      l.style.fontSize = `${e.extra.tam_linea || 40}px`;
      l.style.top = `${e.extra.linea_y || 640}px`;
      if (e.extra.enlace) {
        // la dirección del repositorio en su propia línea, grande: es a donde tiene que llegar quien acepte el regalo
        const l2 = nodo("div", "enlace", b, e.extra.enlace);
        l2.style.fontSize = `${e.extra.tam_enlace || 72}px`;
        l2.style.top = `${e.extra.enlace_y || 700}px`;
        l2.style.color = "#fff";
        tl.fromTo(l2, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.3, ease: "power2.out", immediateRender: false }, negro + 0.2);
        tl.set(l2, { opacity: 0 }, 0);
      }
      tl.set([n, b], { opacity: 0 }, 0);
      tl.set(n, { opacity: 1 }, negro);
      tl.set(b, { opacity: 1 }, negro);
      tl.fromTo(mk2, { opacity: 0, scale: 1.06, filter: "blur(16px)" }, { opacity: 1, scale: 1, filter: "blur(0px)", duration: 0.7, ease: "power3.out", immediateRender: false }, negro);
      tl.fromTo(l, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.3, ease: "power2.out", immediateRender: false }, negro + 0.15);
      tl.to(mk2, { scale: 1.025, duration: fin - negro, ease: "none" }, negro + 0.7);
    },

    texto(sec, e) {
      cielo(sec, e.inicio, e.inicio + e.dur);
      const capa = nodo("div", "capa", sec);
      e.frases.forEach((f) => decir(capa, f, { tam: 96, y: 440 }));
    },
  };

  // ---------- una tarjeta blanca con la captura, su cursor y, si la hay, una segunda tarjeta
  // campos: escala, centro_y, desplaza_x, rotulo, resalta, cursor, acerca (primer plano del botón),
  // cambia (la misma pantalla después de tocar algo: se funde encima) y segunda
  function tarjeta(capa, c) {
    const x = c.extra;
    const dens = x.densidad || 2;
    const nat = [(c.w || 1200) / dens, (c.h || 800) / dens];
    let esc = x.escala || Math.min(1.6, 1500 / nat[0], 780 / nat[1]);
    const w = nat[0] * esc, h = nat[1] * esc;
    const pad = 18;
    const cx = W / 2 + (x.desplaza_x || 0), cy = (x.centro_y || H / 2 - 10);
    // "mundo": la tarjeta y lo que va pegado a ella; es lo que se acerca en el primer plano
    const mundo = nodo("div", "capa", capa);
    const card = nodo("div", "tarjeta", mundo);
    Object.assign(card.style, { left: `${cx - w / 2 - pad}px`, top: `${cy - h / 2 - pad}px`, width: `${w + 2 * pad}px`, height: `${h + 2 * pad}px` });
    const img = nodo("img", "", card);
    img.src = c.archivo;
    img.alt = "";
    const encima = (carta, archivo, at) => {
      const i2 = nodo("img", "encima", carta);
      i2.src = archivo;
      i2.alt = "";
      tl.set(i2, { opacity: 0 }, 0);
      tl.to(i2, { opacity: 1, duration: 0.12, ease: "none" }, at);
    };
    if (x.cambia) encima(card, x.cambia.archivo, c.inicio + x.cambia.en);
    tl.set(card, { opacity: 0 }, 0);
    tl.fromTo(card, { opacity: 0, y: 70, scale: 0.94, filter: "blur(12px)" }, { opacity: 1, y: 0, scale: 1, filter: "blur(0px)", duration: 0.65, ease: "expo.out", immediateRender: false }, c.inicio + 0.02);
    if (!x.acerca) tl.to(card, { y: -12, duration: c.dur - 0.7, ease: "sine.inOut" }, c.inicio + 0.67);
    // el rótulo: la frase de la captura, en blanco sobre el cielo, al ritmo en que se dice
    let rot = null;
    if (x.rotulo && c.frase) {
      rot = decir(capa, c.frase, { tam: x.tam_rotulo || 64, y: x.rotulo_y ?? 92 });
      rot.classList.add("rotulo");
    }
    // a dónde apunta el cursor (en fracciones de la captura)
    const punto = (fx, fy) => [cx - w / 2 + fx * w, cy - h / 2 + fy * h];
    // el primer plano: la tarjeta se acerca alrededor de lo que importa (precio y botón)
    let zoom = null;
    tl.set(mundo, { transformOrigin: "0px 0px", scale: 1, x: 0, y: 0 }, 0);
    if (x.acerca) {
      const z = x.acerca;
      const p0 = punto(z.fx ?? 0.5, z.fy ?? 0.5);
      zoom = { s: z.a || 2.4, en: c.inicio + z.en };
      zoom.tx = W / 2 - p0[0] * zoom.s;
      zoom.ty = (z.y ?? H / 2) - p0[1] * zoom.s;
      tl.to(mundo, { scale: zoom.s, x: zoom.tx, y: zoom.ty, duration: z.dura || 0.7, ease: "power3.inOut" }, zoom.en);
    }
    const enPantalla = (p, t) => (zoom && t >= zoom.en ? [p[0] * zoom.s + zoom.tx, p[1] * zoom.s + zoom.ty] : p);
    if (x.resalta) {
      const [fx, fy, fw, fh] = x.resalta.caja;
      const aro = nodo("div", "aro", mundo);
      Object.assign(aro.style, { left: `${cx - w / 2 + fx * w}px`, top: `${cy - h / 2 + fy * h}px`, width: `${fw * w}px`, height: `${fh * h}px` });
      if (zoom) aro.style.borderWidth = `${Math.max(2, 6 / zoom.s)}px`;
      const at = c.inicio + x.resalta.en;
      tl.set(aro, { opacity: 0 }, 0);
      tl.fromTo(aro, { opacity: 0, scale: 1.12 }, { opacity: 1, scale: 1, duration: 0.35, ease: "power3.out", immediateRender: false }, at);
      tl.to(aro, { opacity: 0, duration: 0.3 }, at + (x.resalta.dura || 1.0));
    }
    let segunda = null;
    if (x.segunda) {
      const s = x.segunda;
      const sd = s.densidad || 2;
      const sn = [(s.w || 1116) / sd, (s.h || 484) / sd];
      const se = s.escala || 1.15;
      const sw = sn[0] * se, sh = sn[1] * se;
      const at = c.inicio + s.en;
      const sx = W / 2 + (s.desplaza_x ?? 330), sy = s.centro_y ?? cy + 40;
      segunda = nodo("div", "tarjeta", capa);
      Object.assign(segunda.style, { left: `${sx - sw / 2 - pad}px`, top: `${sy - sh / 2 - pad}px`, width: `${sw + 2 * pad}px`, height: `${sh + 2 * pad}px` });
      const i2 = nodo("img", "", segunda);
      i2.src = s.archivo;
      i2.alt = "";
      if (s.cambia) encima(segunda, s.cambia.archivo, c.inicio + s.cambia.en);
      tl.set(segunda, { opacity: 0 }, 0);
      if (s.solo) tl.to(mundo, { opacity: 0, y: "-=60", duration: 0.3, ease: "power2.in" }, at - 0.2);
      else if ((s.aparta ?? -330) !== 0) tl.to(card, { x: s.aparta ?? -330, duration: 0.55, ease: "power3.inOut" }, at - 0.2);
      tl.fromTo(segunda, { opacity: 0, y: 80, scale: 0.9, filter: "blur(12px)" }, { opacity: 1, y: 0, scale: 1, filter: "blur(0px)", duration: 0.6, ease: "back.out(1.3)", immediateRender: false }, at);
      if (s.acerca) {
        // primer plano de una parte de la segunda tarjeta (p. ej. "En vigor"): crece y se coloca en el centro
        const z = s.acerca;
        const ox = pad + (z.fx ?? 0.5) * sw, oy = pad + (z.fy ?? 0.5) * sh;
        const bx = sx - sw / 2 - pad + ox, by = sy - sh / 2 - pad + oy;
        tl.set(segunda, { transformOrigin: `${ox}px ${oy}px` }, 0);
        tl.to(segunda, { scale: z.a || 2.2, x: W / 2 - bx, y: (z.y ?? H / 2) - by, duration: z.dura || 0.55, ease: "power3.inOut" }, c.inicio + z.en);
      }
      if (s.resalta_en != null) {
        let aro;
        if (s.resalta_caja) {
          // un aro sobre una parte de la segunda tarjeta (en fracciones de su captura); va dentro de ella
          aro = nodo("div", "aro", segunda);
          const [fx, fy, fw, fh] = s.resalta_caja;
          Object.assign(aro.style, { left: `${pad + fx * sw}px`, top: `${pad + fy * sh}px`, width: `${fw * sw}px`, height: `${fh * sh}px`, borderWidth: "2px" });
        } else {
          aro = nodo("div", "aro", capa);
          Object.assign(aro.style, { left: `${sx - sw / 2 - pad - 10}px`, top: `${sy - sh / 2 - pad - 10}px`, width: `${sw + 2 * pad + 20}px`, height: `${sh + 2 * pad + 20}px`, borderRadius: "40px" });
        }
        const ra = c.inicio + s.resalta_en;
        tl.set(aro, { opacity: 0 }, 0);
        tl.fromTo(aro, { opacity: 0, scale: 1.06 }, { opacity: 1, scale: 1, duration: 0.35, ease: "power3.out", immediateRender: false }, ra);
        tl.to(aro, { opacity: 0, duration: 0.3 }, ra + (s.resalta_dura || 0.9));
      }
    }
    if (x.cursor) {
      const cu = x.cursor;
      const clic = c.inicio + cu.clic;
      const p = punto(cu.x, cu.y);
      cursor(capa, cu.quien || "tú", cu.desde || [W + 80, H + 60], enPantalla([p[0] + 10 / (zoom ? zoom.s : 1), p[1] + 8 / (zoom ? zoom.s : 1)], clic), clic - 0.05, clic);
      // el botón se hunde un instante
      const hundir = nodo("div", "", mundo);
      const alto = cu.alto ? cu.alto * h : 64;
      Object.assign(hundir.style, { position: "absolute", left: `${p[0] - (cu.ancho || 0.9) * w / 2}px`, top: `${p[1] - alto / 2}px`, width: `${(cu.ancho || 0.9) * w}px`, height: `${alto}px`, borderRadius: "10px", background: "rgba(29,95,224,0.16)" });
      tl.set(hundir, { opacity: 0 }, 0);
      tl.to(hundir, { opacity: 1, duration: 0.06 }, clic);
      tl.to(hundir, { opacity: 0, duration: 0.35 }, clic + 0.12);
      if (segunda && x.segunda.solo) tl.to(capa.querySelector(".cursor"), { opacity: 0, duration: 0.25 }, c.inicio + x.segunda.en - 0.2);
      else if (segunda && !cu.queda) tl.to(capa.querySelector(".cursor"), { opacity: 0, duration: 0.25 }, c.inicio + x.segunda.en + 0.1);
    }
    tl.to([mundo, segunda, rot].filter(Boolean), { opacity: 0, filter: "blur(8px)", duration: 0.28, ease: "power2.in" }, c.inicio + c.dur - 0.28);
  }

  // ---------- el lienzo blanco partido: el cliente a la izquierda, tú a la derecha y la lista en medio
  function partida(capa0, c) {
    const x = c.extra;
    // todo el lienzo va en un "mundo" que puede acercarse a una fila del panel
    const capa = nodo("div", "capa", capa0);
    tl.set(capa, { transformOrigin: "0px 0px", scale: 1, x: 0, y: 0 }, 0);
    nodo("div", "capa lienzo", capa);
    const rayas = [[0, 150, W, 2], [470, 0, 2, H], [790, 0, 2, H]];
    rayas.forEach(([l, t, w, h]) => { const r = nodo("div", "raya", capa); Object.assign(r.style, { left: `${l}px`, top: `${t}px`, width: `${w}px`, height: `${h}px` }); });
    const cab = (texto, l, w) => { const n = nodo("div", "cabecera", capa, texto); Object.assign(n.style, { left: `${l}px`, width: `${w}px` }); return n; };
    const h1 = cab(x.izquierda_titulo || "tu cliente", 0, 470);
    const h2 = cab(x.derecha_titulo || "tú", 790, W - 790);
    // el móvil del cliente
    const mv = nodo("div", "movil", capa);
    const mw = 300, mh = Math.round(mw * (x.izquierda_alto || 2532) / (x.izquierda_ancho || 1170));
    Object.assign(mv.style, { left: `${235 - mw / 2 - 12}px`, top: `${200}px`, width: `${mw + 24}px`, height: `${mh + 24}px` });
    const im = nodo("img", "", mv); im.src = x.izquierda; im.alt = "";
    // la pantalla del equipo
    const nat = [(c.w || 2456) / 2, (c.h || 1700) / 2];
    const pw = 1060, ph = Math.round(pw * nat[1] / nat[0]);
    const pl = 830, pt = 200;
    const pa = nodo("div", "pantalla", capa);
    Object.assign(pa.style, { left: `${pl}px`, top: `${pt}px`, width: `${pw}px`, height: `${ph}px` });
    const ip = nodo("img", "", pa); ip.src = c.archivo; ip.alt = "";
    const t0 = c.inicio;
    [h1, h2].forEach((n, k) => { tl.fromTo(n, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.4, ease: "power3.out", immediateRender: false }, t0 + 0.05 + k * 0.08); tl.set(n, { opacity: 0 }, 0); });
    tl.set([mv, pa], { opacity: 0 }, 0);
    tl.fromTo(mv, { opacity: 0, y: 60 }, { opacity: 1, y: 0, duration: 0.6, ease: "expo.out", immediateRender: false }, t0 + 0.08);
    // la pantalla del equipo ya está al cortar: su título cae donde acabó el icono del interludio
    if (x.pantalla_ya) tl.set(pa, { opacity: 1, y: 0 }, t0);
    else tl.fromTo(pa, { opacity: 0, y: 60 }, { opacity: 1, y: 0, duration: 0.6, ease: "expo.out", immediateRender: false }, t0 + 0.16);
    tl.to([mv, pa], { y: -10, duration: c.dur - 0.8, ease: "sine.inOut" }, t0 + 0.8);
    // la lista que se va marcando, y lo que señala en la pantalla
    (x.lista || []).forEach((it, k) => {
      const row = nodo("div", "punto-lista", capa);
      Object.assign(row.style, { left: "505px", top: `${400 + k * 110}px` });
      const bola = nodo("div", "bola", row);
      const relleno = nodo("i", "", bola);
      bola.insertAdjacentHTML("beforeend", `<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.2 4.2L19 7"/></svg>`);
      const chk = bola.querySelector("svg");
      nodo("span", "", row, it.texto);
      const at = t0 + it.en;
      tl.set(row, { opacity: 0 }, 0);
      tl.fromTo(row, { opacity: 0, x: -14 }, { opacity: 1, x: 0, duration: 0.3, ease: "power2.out", immediateRender: false }, at - 0.25);
      tl.set([relleno, chk], { scale: 0, opacity: 0 }, 0);
      tl.to(relleno, { scale: 1, opacity: 1, duration: 0.3, ease: "back.out(2.4)" }, at);
      tl.to(chk, { scale: 1, opacity: 1, duration: 0.25, ease: "back.out(2)" }, at + 0.08);
      if (it.caja) {
        const [fx, fy, fw, fh] = it.caja;
        const aro = nodo("div", "aro", capa);
        Object.assign(aro.style, { left: `${pl + fx * pw}px`, top: `${pt + fy * ph}px`, width: `${fw * pw}px`, height: `${fh * ph}px` });
        tl.set(aro, { opacity: 0 }, 0);
        tl.fromTo(aro, { opacity: 0, scale: 1.08 }, { opacity: 1, scale: 1, duration: 0.3, ease: "power3.out", immediateRender: false }, at);
        const sig = (x.lista[k + 1] && x.lista[k + 1].en) || c.dur - 0.3;
        if (!(x.acerca && k === x.lista.length - 1)) tl.to(aro, { opacity: 0, duration: 0.2 }, t0 + sig - 0.05);
      }
    });
    if (x.acerca) {
      // al oír lo último de la lista, el lienzo se acerca a esa fila del panel (en fracciones de la captura)
      const z = x.acerca;
      const px = pl + (z.fx ?? 0.5) * pw, py = pt + (z.fy ?? 0.5) * ph;
      const a = z.a || 2.2;
      tl.to(capa, { scale: a, x: W / 2 - px * a, y: (z.y ?? H / 2) - py * a, duration: z.dura || 0.6, ease: "power3.inOut" }, t0 + z.en);
    }
  }

  // iconos de lucide (ISC), los mismos del menú de Quilla
  const ICONOS = {
    pendientes: '<polyline points="22 12 16 12 14 15 10 15 8 12 2 12"/><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/>',
    presupuestos: '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/>',
    polizas: '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/>',
    siniestros: '<path d="M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/><rect width="20" height="14" x="2" y="6" rx="2"/>',
    mensajes: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
    clientes: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    cobrado: '<rect width="20" height="12" x="2" y="6" rx="2"/><circle cx="12" cy="12" r="2"/><path d="M6 12h.01M18 12h.01"/>',
  };


  // ---------- montaje libre: una escena descrita pieza a pieza en "piezas" (segundos absolutos).
  // Lo usa el tráiler de la web de tráilers: planos de cine con su palabra, tarjetas blancas con la
  // interfaz real recortada, el cursor que pulsa justo el centro de lo que se elige y títulos grandes.
  const ENTRA = 0.55;
  function montaje(sec, e, i) {
    const x = e.extra;
    const fin = e.inicio + e.dur;
    sec.style.background = "transparent";
    const planos = x.planos || [];
    if (x.fondo === "cielo") cielo(sec, e.inicio, fin);
    else {
      // negro donde no hay plano; los planos se ven por debajo de la escena
      const n = nodo("div", "capa negro", sec);
      tl.set(n, { opacity: 1 }, 0);
      planos.forEach((p) => {
        const t0 = e.inicio + (p.en || 0);
        tl.set(n, { opacity: 0 }, t0);
        tl.set(n, { opacity: 1 }, t0 + p.segundos);
      });
      planos.forEach((p, j) => {
        const m = document.getElementById(`m${i}_${j}`);
        if (!m) return;
        const t0 = e.inicio + (p.en || 0);
        const z0 = 1 + (p.empieza ?? 0.03), z = p.acerca ?? 0.08;
        if (p.oscuro != null) m.style.filter = `contrast(1.08) saturate(0.85) brightness(${p.oscuro})`;
        tl.fromTo(m, { scale: z0 }, { scale: z0 + z, duration: p.segundos, ease: "none", immediateRender: false }, t0);
      });
      nodo("div", "capa tinte", sec);
      nodo("div", "capa vineta", sec);
      grano(sec, e.inicio, fin);
    }
    const capa = nodo("div", "capa", sec);
    (x.piezas || []).forEach((p) => (PIEZAS[p.tipo] || (() => {}))(capa, p, sec, e, i));
  }

  // un texto grande: entero o palabra a palabra al ritmo de la voz
  function texto(capa, p) {
    const n = nodo("div", `titulo ${p.clase || "pildora"}`, capa);
    const tam = p.tam || 110;
    const lineas = p.lineas || [p.palabras || [{ w: p.texto, en: p.desde }]];
    const tams = lineas.map((_, li) => (p.tams && p.tams[li]) || tam);
    const extra = /caja|oscura|pildora/.test(p.clase || "") ? 0.2 : 0.0;
    const alto = tams.reduce((a, t) => a + t * (1.08 + extra), 0);
    n.style.top = `${Math.round((p.y ?? 540) - alto / 2)}px`;
    if (p.x != null) { n.style.left = `${p.x}px`; n.style.right = "auto"; n.style.alignItems = "flex-start"; n.style.textAlign = "left"; }
    // con fondo propio (caja, píldora) cada línea sale entera al decirse su primera palabra: sin cajas a medio llenar
    const porLineas = !!extra && !p.entero;
    lineas.forEach((ws, li) => {
      const l = nodo("div", "linea", n);
      l.style.fontSize = `${tams[li]}px`;
      if (porLineas) {
        const at = Math.max(p.desde, ws[0].en ?? p.desde);
        tl.set(l, { opacity: at <= 0.001 ? 1 : 0 }, 0);
        if (at > 0.001) tl.fromTo(l, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.18, ease: "power2.out", immediateRender: false }, at);
      }
      ws.forEach((w, k) => {
        if (k) l.appendChild(document.createTextNode(" "));
        const s = nodo("span", "w", l, w.w);
        const at = p.entero || porLineas ? p.desde : Math.max(p.desde, w.en ?? p.desde);
        tl.set(s, { opacity: 0 }, 0);
        if (at <= 0.001) tl.set(s, { opacity: 1 }, 0);
        else tl.fromTo(s, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.16, ease: "power2.out", immediateRender: false }, at);
      });
    });
    // la escena entera se esconde hasta su momento (las cajas y las píldoras tienen fondo propio)
    tl.set(n, { opacity: p.desde <= 0.001 ? 1 : 0 }, 0);
    if (p.desde > 0.001) tl.set(n, { opacity: 1 }, p.desde);
    if (p.entra === "golpe" && p.desde > 0.001) tl.fromTo(n, { scale: 1.06 }, { scale: 1, duration: 0.35, ease: "power2.out", immediateRender: false }, p.desde);
    if (p.hasta != null) tl.set(n, { opacity: 0 }, p.hasta);
    return n;
  }

  // la etiqueta de la web ("NO es un sorteo"), rehecha a su tamaño grande para que no se vea borrosa
  function etiqueta(capa, p) {
    const f = nodo("div", "fila", capa);
    const tam = p.tam || 120;
    f.style.top = `${Math.round((p.y ?? 540) - tam * 0.75)}px`;
    const n = nodo("div", "etiqueta-web", f);
    n.style.fontSize = `${tam}px`;
    nodo("b", "", n, p.marca || "NO");
    nodo("span", "", n, p.texto);
    tl.set(n, { opacity: 0 }, 0);
    tl.fromTo(n, { opacity: 0, scale: 0.9 }, { opacity: 1, scale: 1, duration: 0.2, ease: "back.out(2)", immediateRender: false }, p.desde);
    if (p.hasta != null) tl.set(n, { opacity: 0 }, p.hasta);
  }

  // una imagen real (tarjeta de tweet, la web, el kit) en su tarjeta blanca, con vistas que se cambian
  // (cada una con su recorte), clics, aros y acercamientos. El cursor y los aros van dentro de la vista,
  // así que caen en el mismo píxel de la captura aunque la tarjeta se mueva o se acerque.
  function imagen(capa, p) {
    const vistas = p.vistas;
    const v0 = vistas[0];
    const ancho = p.ancho;
    const alto = Math.round(ancho * v0.recorte[3] / v0.recorte[2]);
    const pad = p.marco === "nada" ? 0 : (p.pad ?? 16);
    const t = nodo("div", p.marco === "nada" ? "suelta-img" : "tarjeta tarjeta-web", capa);
    t.style.width = `${ancho + 2 * pad}px`;
    t.style.height = `${alto + 2 * pad}px`;
    t.style.padding = `${pad}px`;
    t.style.left = `${p.x - ancho / 2 - pad}px`;
    t.style.top = `${p.y - alto / 2 - pad}px`;
    const caja = nodo("div", "ventana", t);
    if (p.redondo) { caja.style.borderRadius = "50%"; t.style.borderRadius = "50%"; }
    caja.style.width = `${ancho}px`;
    caja.style.height = `${alto}px`;
    const vista = nodo("div", "vista", caja);
    const s = (v) => ancho / v.recorte[2];
    const loc = (v, px, py) => [(px - v.recorte[0]) * s(v), (py - v.recorte[1]) * s(v)];
    vistas.forEach((v, k) => {
      const im = nodo("img", "", vista);
      im.src = v.src;
      const k2 = s(v);
      Object.assign(im.style, { position: "absolute", left: `${-v.recorte[0] * k2}px`, top: `${-v.recorte[1] * k2}px`,
        width: `${v.w * k2}px`, height: `${v.h * k2}px`, maxWidth: "none" });
      tl.set(im, { opacity: k === 0 ? 1 : 0 }, 0);
      if (k > 0) tl.set(im, { opacity: 1 }, v.en);
      const sig = vistas[k + 1];
      if (sig && !sig.encima) tl.set(im, { opacity: 0 }, sig.en);
    });
    // aros sobre lo elegido
    (p.aros || []).forEach((a) => {
      const v = vistas[a.vista ?? 0];
      const [l, tp] = loc(v, a.x, a.y);
      const r = nodo("div", "aro", vista);
      Object.assign(r.style, { left: `${l}px`, top: `${tp}px`, width: `${a.w * s(v)}px`, height: `${a.h * s(v)}px`, borderRadius: `${a.radio ?? 22}px` });
      tl.set(r, { opacity: 0 }, 0);
      tl.fromTo(r, { opacity: 0, scale: 1.08 }, { opacity: 1, scale: 1, duration: 0.2, ease: "power2.out", immediateRender: false }, a.en);
      if (a.hasta != null) tl.set(r, { opacity: 0 }, a.hasta);
    });
    // el cursor: llega a cada sitio y pulsa en el centro exacto de la caja
    if (p.clics && p.clics.length) {
      const c = nodo("div", "cursor", vista);
      c.insertAdjacentHTML("beforeend", FLECHA);
      if (p.quien) nodo("div", "quien", c, p.quien);
      const ps = p.clics.map((k) => loc(vistas[k.vista], k.x, k.y));
      tl.set(c, { x: ps[0][0] + 260, y: ps[0][1] + 220, opacity: 0 }, 0);
      p.clics.forEach((k, j) => {
        const [cx, cy] = ps[j];
        const llega = k.llega ?? k.en - 0.35;
        if (j === 0) tl.to(c, { opacity: 1, duration: 0.15 }, llega - 0.4);
        tl.to(c, { x: cx, y: cy, duration: j === 0 ? 0.45 : Math.max(0.12, llega - (p.clics[j - 1].en + 0.05)), ease: "power3.inOut" }, j === 0 ? llega - 0.45 : p.clics[j - 1].en + 0.05);
        tl.to(c, { scale: 0.8, duration: 0.06, ease: "power2.out", transformOrigin: "0% 0%" }, k.en - 0.03);
        tl.to(c, { scale: 1, duration: 0.2, ease: "back.out(3)" }, k.en + 0.03);
        const o = nodo("div", "onda", vista);
        tl.set(o, { x: cx, y: cy, scale: 0.3, opacity: 0 }, 0);
        tl.to(o, { scale: 1.4, opacity: 1, duration: 0.06 }, k.en);
        tl.to(o, { scale: 2.4, opacity: 0, duration: 0.45, ease: "power2.out" }, k.en + 0.06);
      });
      if (p.cursor_hasta != null) tl.set(c, { opacity: 0 }, p.cursor_hasta);
    }
    // acercamientos dentro de la tarjeta: fx, fy en fracciones de la ventana; a = cuánto
    tl.set(vista, { scale: 1, x: 0, y: 0, transformOrigin: "0px 0px" }, 0);
    (p.acerca || []).forEach((z) => {
      const a = z.a || 1;
      const fx = (z.fx ?? 0.5) * ancho, fy = (z.fy ?? 0.5) * alto;
      tl.to(vista, { scale: a, x: ancho / 2 - fx * a, y: alto / 2 - fy * a, duration: z.dura ?? 0.6, ease: z.ease || "power3.inOut" }, z.en);
    });
    // entrada, movimientos y salida de la tarjeta
    tl.set(t, { opacity: 0 }, 0);
    const de = p.entra || "sube";
    if (p.desde <= 0.001) tl.set(t, { opacity: 1 }, 0);
    else if (de === "sube") tl.fromTo(t, { opacity: 1, y: 700 }, { y: 0, duration: ENTRA, ease: "power3.out", immediateRender: false }, p.desde);
    else if (de === "derecha") tl.fromTo(t, { opacity: 1, x: 1300 }, { x: 0, duration: ENTRA, ease: "power3.out", immediateRender: false }, p.desde);
    else if (de === "escala") tl.fromTo(t, { opacity: 0, scale: 0.86 }, { opacity: 1, scale: 1, duration: 0.35, ease: "power3.out", immediateRender: false }, p.desde);
    else tl.set(t, { opacity: 1 }, p.desde);
    // los filtros se animan desde brightness(1): desde "none", GSAP empieza en negro y se ve un parpadeo oscuro
    if ((p.movs || []).some((m) => m.oscurece != null)) tl.set(t, { filter: "brightness(1)" }, 0);
    (p.movs || []).forEach((m) => {
      const v = {};
      ["x", "y", "scale", "rotation", "opacity"].forEach((k) => { if (m[k] != null) v[k] = m[k]; });
      if (m.oscurece != null) v.filter = `brightness(${m.oscurece})`;
      tl.to(t, { ...v, duration: m.dura ?? 0.5, ease: m.ease || "power3.inOut" }, m.en);
    });
    if (p.hasta != null) {
      if (p.sale === "baja") tl.to(t, { y: "+=900", duration: 0.4, ease: "power3.in" }, p.hasta - 0.4);
      else if (p.sale === "sube") tl.to(t, { y: "-=1100", duration: 0.4, ease: "power3.in" }, p.hasta - 0.4);
      tl.set(t, { opacity: 0 }, p.hasta);
    }
  }

  // la tele vieja que se apaga: la imagen se aplasta en una raya, la raya en un punto y el punto se va
  function tele(capa, p) {
    const esc = document.getElementById("escenario");
    const raya = nodo("div", "crt-raya", document.getElementById("root") || capa);
    const t0 = p.en;
    tl.set(raya, { opacity: 0, scaleX: 1, scaleY: 1 }, 0);
    tl.set(esc, { filter: "brightness(1)" }, 0);
    tl.to(esc, { scaleY: 0.006, filter: "brightness(2.6)", duration: 0.13, ease: "power3.in" }, t0);
    tl.set(esc, { opacity: 0 }, t0 + 0.13);
    tl.set(raya, { opacity: 1 }, t0 + 0.13);
    tl.to(raya, { scaleX: 0.004, duration: 0.2, ease: "power3.in" }, t0 + 0.13);
    tl.to(raya, { scaleY: 3, duration: 0.2, ease: "power3.in" }, t0 + 0.13);
    tl.to(raya, { opacity: 0, duration: 0.35, ease: "power2.out" }, t0 + 0.33);
  }

  function blanco(capa, p) {
    const b = nodo("div", "capa bloom", capa);
    tl.set(b, { opacity: 0 }, 0);
    tl.to(b, { opacity: 1, duration: p.hasta - p.desde, ease: "power2.in" }, p.desde);
  }

  function luz(capa, p) {
    const b = nodo("div", "capa luz-calida", capa);
    tl.set(b, { opacity: 0 }, 0);
    tl.to(b, { opacity: 1, duration: 0.3 }, p.desde);
    if (p.hasta != null) tl.set(b, { opacity: 0 }, p.hasta);
  }

  function aclara(capa, p, sec, e, i) {
    // el plano se quema hacia la luz antes del corte al cielo
    const m = document.getElementById(`m${i}_${p.plano}`);
    if (m) tl.to(m, { filter: "contrast(1.0) saturate(0.6) brightness(2.4)", duration: p.hasta - p.desde, ease: "power2.in" }, p.desde);
  }

  const PIEZAS = { texto, etiqueta, imagen, tele, blanco, luz, aclara };

  const secciones = document.querySelectorAll("#escenario > .escena");
  D.escenas.forEach((e, i) => (e.extra.piezas ? montaje : escenas[e.tipo] || escenas.texto)(secciones[i], e, i));

  // golpe de imagen solo al empezar el giro y el cierre
  // (o en los segundos de "golpes", si la escena los trae: el golpe de imagen con la música)
  D.escenas.forEach((e) => {
    if (e.extra.golpes) {
      e.extra.golpes.forEach((g) => {
        if (g > 0.001) tl.fromTo("#escenario", { scale: 1.035 }, { scale: 1, duration: 0.5, ease: "power2.out", immediateRender: false }, g);
      });
      return;
    }
    if (e.tipo !== "giro" && e.tipo !== "cierre") return;
    tl.fromTo("#escenario", { scale: e.tipo === "giro" ? 1.04 : 1.02 }, { scale: 1, duration: 0.6, ease: "power2.out", immediateRender: false }, e.inicio);
  });
  tl.set({}, {}, D.total);

  window.__timelines = window.__timelines || {};
  window.__timelines["main"] = tl;
  tl.seek(0);
})();
