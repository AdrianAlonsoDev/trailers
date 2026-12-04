#!/usr/bin/env python3
"""Monta, mezcla y renderiza un tráiler a partir de su trailer.json.

Uso:
  python3 trailer.py montar  [carpeta]   comprueba el guion y prepara el vídeo en carpeta/.trailer/
  python3 trailer.py ver     [carpeta]   lo mismo y abre la vista previa de HyperFrames
  python3 trailer.py render  [carpeta]   lo mismo y renderiza el MP4 en carpeta/renders/
  python3 trailer.py frases  [carpeta]   las frases con su segundo y su tiempo máximo (JSON)
  python3 trailer.py fotos   [carpeta]   saca fotogramas del último render para revisarlo

Opciones: --vertical o --horizontal (cambia el formato del archivo), --borrador (render rápido),
--sin-sonido (no mezcla audio).

La carpeta es la que tiene el trailer.json. Si no se dice, se usa la carpeta actual si tiene
uno, y si no, la de este script. Solo usa la biblioteca estándar de Python, ffmpeg y npx.

Un estilo de estilos/<nombre>/ trae escenas.js y estilo.css, y puede traer además:
  base.html      su propia página (si no, la de motor/)
  fuentes/       sus fuentes (si no, las de la plantilla)
  recursos/      imágenes o svg propios, que se copian a .trailer/recursos/
  momentos.py    con preparar(plan): coloca en el tiempo lo suyo y puede devolver "momentos"
                 (sus efectos), "silencios" y otros datos; con TIPOS, las escenas que espera
  sonido.py      con mezclar(carpeta, plan, salida, kit): su propia mezcla entera; o con
                 momentos(plan): sus efectos, que sustituyen a los de la plantilla
Lo que un trailer.json traiga de más en una escena, una frase o una captura llega al estilo de
tres maneras a la vez: suelto en el objeto, dentro de "datos" y dentro de "extra".
"""
import argparse
import importlib.util
import json
import re
import shutil
import subprocess
import sys
import unicodedata
from pathlib import Path

AQUI = Path(__file__).resolve().parent
HYPERFRAMES = "hyperframes@0.9.72"
GSAP = "https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"
FORMATOS = {"horizontal": (1920, 1080), "vertical": (1080, 1920)}
COLORES = {
    "fondo": "#0e0e10",  # gancho, problema y cierre
    "texto": "#f4f3ef",
    "acento": "#ff5a36",  # la promesa, el giro y el enlace
    "sobre_acento": "#0e0e10",  # el texto encima del acento
    "claro": "#f1f0ec",  # el fondo de la escena del producto
    "tinta": "#141414",  # el texto encima del claro
}
# segundos por defecto de cada tipo de escena (el producto suma los de sus capturas)
SEGUNDOS = {"gancho": 4.5, "problema": 7.0, "giro": 3.5, "cierre": 5.0}
# dónde empieza la primera frase de cada escena y cuánto se deja entre frases
PRIMERA = {"gancho": 0.12, "problema": 0.35, "giro": 0.55, "cierre": 0.6}
PAUSA = {"gancho": 0.2, "problema": 0.3, "giro": 0.3, "cierre": 0.3}
PROMESA_ANTES_DE = 4.0
CLIC_CIERRE = 2.6  # segundo del cierre en el que el cursor pulsa el enlace
MAXIMO_COMPETICION = 90.0
VOZ_EXT = (".wav", ".mp3", ".m4a", ".aac", ".ogg", ".webm", ".flac")
AUDIO_EXT = (".mp3", ".wav", ".m4a", ".aac", ".ogg", ".flac")
# efectos: nombre del archivo en sonido/efectos/, segundo del golpe dentro del archivo y volumen.
# Los segundos del golpe son los de los efectos de Mixkit que propone el README. No hay efecto al
# cambiar de escena: ese cambio lo marca la música.
EFECTOS = {
    "golpe": {"pico": 0.62, "volumen": 0.8},  # al llegar el giro y el cierre
    "aparece": {"pico": 0.04, "volumen": 0.5},  # cada tarjeta del problema y el enlace
    "clic": {"pico": 0.04, "volumen": 0.6},  # el cursor pulsa el enlace del cierre
}
# campos que usa la propia plantilla; el resto pasa al estilo
PROPIOS_ESCENA_DATOS = ("tipo", "segundos", "pulsos", "frases", "capturas")
PROPIOS_ESCENA_EXTRA = ("tipo", "segundos", "frases", "capturas")
PROPIOS_CAPTURA = ("archivo", "segundos", "frase", "marco", "foco", "desplazar")
PROPIOS_FRASE = ("id", "texto", "en", "promesa", "tam")

# los momentos.py y sonido.py de los estilos no dejan __pycache__ dentro del kit
sys.dont_write_bytecode = True


class Fallo(Exception):
    pass


# ---------------------------------------------------------------- utilidades


def ffprobe(path, entries):
    out = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", entries, "-of", "json", str(path)],
        capture_output=True, text=True, stdin=subprocess.DEVNULL,
    )
    if out.returncode:
        raise Fallo(f"ffprobe no puede leer {path}")
    return json.loads(out.stdout)


def duracion(path):
    return float(ffprobe(path, "format=duration")["format"]["duration"])


def medidas(path):
    s = ffprobe(path, "stream=width,height")["streams"][0]
    return int(s["width"]), int(s["height"])


def buscar(carpeta, base, exts):
    """El primer archivo carpeta/base.<ext> que exista, o None."""
    for e in exts:
        p = carpeta / f"{base}{e}"
        if p.exists():
            return p
    return None


def palabras(texto):
    """Parte el texto en palabras. *así* marca palabras en el color de acento; \\n parte la línea.

    Cada palabra es {"s": [[trozo, acento], ...]}, para que «*portátil*.» siga siendo una sola
    palabra con el punto pegado; un salto de línea es {"br": true}.
    """
    out, acento = [], False
    for j, linea in enumerate(texto.split("\n")):
        if j:
            out.append({"br": True})
        for w in linea.split():
            trozos = []
            for i, t in enumerate(w.split("*")):
                if i:
                    acento = not acento
                if t:
                    trozos.append([t, acento])
            if trozos:
                out.append({"s": trozos})
    return out


def limpio(texto):
    return re.sub(r"\s+", " ", texto.replace("*", "")).strip()


def estimar(texto):
    """Segundos que se tarda en decir (o leer) una frase, sin voz grabada."""
    n = len(limpio(texto).split())
    return round(max(0.7, n / 3.6 + 0.2), 2)


def tam_texto(texto, ancho, maximo, minimo):
    """Tamaño de letra para que la frase quepa en unas tres líneas del ancho dado."""
    chars = max(1, len(limpio(texto)))
    lineas = 1 if chars <= 14 else 2 if chars <= 40 else 3
    t = ancho * lineas / (chars * 0.5)
    return int(max(minimo, min(maximo, t)))


def ffmpeg(cmd, que, intentos=3, espera=90):
    """Lanza ffmpeg sin leer de la terminal. Con muchas entradas a veces se queda colgado (al 100 %
    de CPU sin avanzar): se corta a los 90 s y se repite hasta tres veces."""
    cmd = [cmd[0], "-nostdin", *cmd[1:]]
    for intento in range(intentos):
        try:
            return subprocess.run(cmd, capture_output=True, text=True, stdin=subprocess.DEVNULL, timeout=espera)
        except subprocess.TimeoutExpired:
            if intento == intentos - 1:
                raise Fallo(f"ffmpeg se ha quedado colgado {que} {intentos} veces seguidas")


# ---------------------------------------------------------------- el estilo


def buscar_estilo(carpeta, est):
    """La carpeta del estilo (la que tiene escenas.js), o None."""
    if not est:
        return None
    for c in (carpeta / est, AQUI.parent / "estilos" / est, AQUI.parent / "estilos" / est / "motor"):
        if (c / "escenas.js").exists():
            return c
    return None


def modulo(carpeta_del_estilo, nombre):
    """Carga el momentos.py o el sonido.py del estilo, si lo trae."""
    if not carpeta_del_estilo or not (carpeta_del_estilo / nombre).exists():
        return None
    f = carpeta_del_estilo / nombre
    clave = re.sub(r"[^a-z0-9]", "_", f"{carpeta_del_estilo.name}_{f.stem}".lower())
    spec = importlib.util.spec_from_file_location(f"estilo_{clave}", f)
    m = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(m)
    return m


# ---------------------------------------------------------------- el guion


def carpeta_de(arg):
    if arg:
        c = Path(arg).resolve()
    elif (Path.cwd() / "trailer.json").exists():
        c = Path.cwd()
    else:
        c = AQUI
    if not (c / "trailer.json").exists():
        raise Fallo(f"no hay trailer.json en {c}")
    return c


def cargar(carpeta, formato=None):
    """Lee trailer.json y calcula cuándo empieza cada escena y cada frase."""
    try:
        cfg = json.loads((carpeta / "trailer.json").read_text())
    except json.JSONDecodeError as e:
        raise Fallo(f"trailer.json no es un JSON válido: {e}")
    avisos, errores = [], []
    app = {"nombre": "", "enlace": "", "autor": "", "logo": None}
    app.update(cfg.get("app", {}))
    formato = formato or cfg.get("formato", "horizontal")
    if formato not in FORMATOS:
        raise Fallo(f"formato «{formato}» no existe: usa horizontal o vertical")
    W, H = FORMATOS[formato]
    colores = dict(COLORES, **cfg.get("colores", {}))
    # ritmo opcional: con "ritmo": {"bpm": 130} se puede escribir en golpes de la canción en vez de en
    # segundos ("golpes" en una escena o captura, "golpe" en una frase), y el estilo puede cuadrar al compás
    ritmo = cfg.get("ritmo") or {}
    golpe = 60.0 / float(ritmo["bpm"]) if ritmo.get("bpm") else None
    # o, con "sonido": {"bpm": 129}, una escena puede durar "pulsos" en vez de "segundos"
    bpm = float(cfg.get("sonido", {}).get("bpm") or 0)

    def seg(d, clave_s, clave_g, defecto=None):
        if golpe and clave_g in d:
            return round(float(d[clave_g]) * golpe, 3)
        return float(d[clave_s]) if clave_s in d else defecto

    vozdir = carpeta / "voz"
    ancho_txt = 1500 if formato == "horizontal" else 900

    t = 0.0
    n = 0
    escenas = []
    todas = []

    def frase(f, inicio_escena, cursor, tipo, ancho, maximo, minimo):
        nonlocal n
        if isinstance(f, str):
            f = {"texto": f}
        n += 1
        fid = str(f.get("id") or f"{n:02d}")
        texto = f.get("texto", "")
        voz = buscar(vozdir, fid, VOZ_EXT) if vozdir.exists() else None
        dur = round(duracion(voz), 2) if voz else estimar(texto)
        en = seg(f, "en", "golpe", cursor)
        out = {
            "id": fid,
            "texto": texto,
            "palabras": palabras(texto),
            "en": round(en, 2),
            "inicio": round(inicio_escena + en, 2),
            "dur": dur,
            "voz": str(voz.relative_to(carpeta)) if voz else None,
            "promesa": bool(f.get("promesa")),
            "fijo": "en" in f or (golpe is not None and "golpe" in f),
            "tam": int(f.get("tam") or tam_texto(texto, ancho, maximo, minimo)),
            "tipo": tipo,
            "extra": {k: v for k, v in f.items() if k not in PROPIOS_FRASE},
        }
        for k, v in f.items():  # lo que el guion traiga de más lo recibe el estilo tal cual
            out.setdefault(k, v)
        todas.append(out)
        return out

    def captura(c, inicio, dur, producto):
        cap = {
            "archivo": c.get("archivo"),
            "inicio": round(inicio, 3),
            "dur": dur,
            "marco": c.get("marco", "navegador"),
            "foco": c.get("foco"),
            "desplazar": c.get("desplazar", True),
            "w": None,
            "h": None,
        }
        fuera = PROPIOS_CAPTURA if producto else ("archivo",)
        cap["datos"] = {x: v for x, v in c.items() if x not in fuera}
        cap["extra"] = dict(cap["datos"])
        for k, v in c.items():  # los campos de más de la captura pasan al estilo
            if k != "frase":
                cap.setdefault(k, v)
        p = carpeta / cap["archivo"] if cap["archivo"] else None
        if p and p.exists():
            cap["w"], cap["h"] = medidas(p)
        else:
            avisos.append(f"falta la captura {cap['archivo']}: sale un hueco en su lugar")
            cap["archivo"] = None
        return cap

    for k, e in enumerate(cfg.get("escenas", [])):
        tipo = e.get("tipo", "texto")
        esc = {"tipo": tipo, "inicio": round(t, 3), "frases": [], "capturas": [], "n": k,
               "datos": {c: v for c, v in e.items() if c not in PROPIOS_ESCENA_DATOS},
               "extra": {c: v for c, v in e.items() if c not in PROPIOS_ESCENA_EXTRA}}
        for kk, v in e.items():  # los campos de más de la escena pasan al estilo
            if kk not in ("frases", "capturas"):
                esc.setdefault(kk, v)
        if bpm and "pulsos" in e:  # la escena dura un número de pulsos de la música
            e = dict(e, segundos=float(e["pulsos"]) * 60 / bpm)
        if tipo == "producto":
            ct = 0.0
            for c in e.get("capturas", []):
                seg_c = seg(c, "segundos", "golpes", 4.0)
                cap = captura(c, t + ct, seg_c, True)
                if c.get("frase"):
                    ancho = 500 if formato == "horizontal" else 900
                    cap["frase"] = frase(c["frase"], t + ct, 0.3, tipo, ancho, 80 if formato == "horizontal" else 92, 44)
                    fin = cap["frase"]["en"] + cap["frase"]["dur"]
                    if cap["frase"]["voz"] and fin > seg_c - 0.2:
                        avisos.append(f"frase {cap['frase']['id']}: dura {cap['frase']['dur']} s y su captura {seg_c} s; dale más segundos a la captura")
                esc["capturas"].append(cap)
                ct += seg_c
            dur = round(ct, 3) if ct else seg(e, "segundos", "golpes", 4.0)
            if not e.get("capturas"):
                avisos.append("la escena del producto no tiene capturas")
        else:
            dur = seg(e, "segundos", "golpes", SEGUNDOS.get(tipo, 4.0))
            # una escena que no es el producto también puede llevar capturas, cada una desde su "en" (o "golpe")
            for c in e.get("capturas", []):
                en_c = seg(c, "en", "golpe", 0.0)
                esc["capturas"].append(captura(c, t + en_c, seg(c, "segundos", "golpes", dur - en_c), False))
            cursor = PRIMERA.get(tipo, 0.3)
            for f in e.get("frases", []):
                if tipo == "problema":
                    ff = frase(f, t, cursor, tipo, 1250, 92, 48)
                elif tipo == "gancho":
                    ff = frase(f, t, cursor, tipo, ancho_txt, 170 if formato == "horizontal" else 150, 70)
                else:
                    ff = frase(f, t, cursor, tipo, ancho_txt, 84, 48)
                esc["frases"].append(ff)
                cursor = ff["en"] + ff["dur"] + PAUSA.get(tipo, 0.3)
                if ff["en"] + (ff["dur"] if ff["voz"] else 0.6 * ff["dur"]) > dur + 0.01:
                    avisos.append(f"frase {ff['id']} ({tipo}): acaba en el segundo {ff['en'] + ff['dur']:.1f} de una escena de {dur} s; alarga la escena o acorta la frase")
        esc["dur"] = round(dur, 3)
        escenas.append(esc)
        t += dur

    total = round(t, 3)
    if not escenas:
        raise Fallo("trailer.json no tiene escenas")

    # un estilo puede traer momentos.py: coloca en el tiempo lo suyo (y sus efectos) antes de comprobar nada
    extra = {}
    mod = modulo(buscar_estilo(carpeta, cfg.get("estilo")), "momentos.py")
    if mod and hasattr(mod, "preparar"):
        extra = mod.preparar({"formato": formato, "W": W, "H": H, "total": total, "app": app,
                              "colores": colores, "escenas": escenas, "sonido": cfg.get("sonido", {})}) or {}

    # lo aprendido con Quilla, comprobado aquí
    tipos = [e["tipo"] for e in escenas]
    # las escenas que espera la plantilla, o las que diga el estilo (TIPOS en su momentos.py)
    for falta in getattr(mod, "TIPOS", ("gancho", "problema", "giro", "producto", "cierre")):
        if falta not in tipos:
            avisos.append(f"no hay escena de tipo «{falta}»")
    gancho = next((e for e in escenas if e["tipo"] == "gancho"), None)
    if gancho:
        fr = gancho["frases"]
        promesas = [f for f in todas if f["promesa"]]  # la promesa puede ir en el gancho o en otra escena
        if not promesas:
            avisos.append("ninguna frase lleva \"promesa\": true; la promesa tiene que sonar antes del segundo 4")
        for p in promesas:
            if p["inicio"] >= PROMESA_ANTES_DE:
                errores.append(f"la promesa (frase {p['id']}) empieza en el segundo {p['inicio']}: tiene que empezar antes del {PROMESA_ANTES_DE:.0f}")
        if fr and fr[0]["inicio"] > 0.5:
            avisos.append(f"la primera frase empieza en el segundo {fr[0]['inicio']}: el vídeo tiene que arrancar ya")
        if len(fr) > 1:
            hueco = fr[1]["inicio"] - (fr[0]["inicio"] + fr[0]["dur"])
            if hueco > 0.6:
                avisos.append(f"hay {hueco:.1f} s de hueco tras la primera frase: ahí se pierde gente, acércalas")
    if total > MAXIMO_COMPETICION:
        avisos.append(f"dura {total} s: la competición admite como mucho {MAXIMO_COMPETICION:.0f}")

    # tiempo máximo de cada frase: hasta la siguiente o hasta el final de su escena
    for e in escenas:
        fin = e["inicio"] + e["dur"]
        if e["tipo"] == "producto":
            for c in e["capturas"]:
                if c.get("frase"):
                    c["frase"]["max"] = round(c["inicio"] + c["dur"] - c["frase"]["inicio"] - 0.2, 2)
        else:
            fs = e["frases"]
            pausa = PAUSA.get(e["tipo"], 0.3)
            for i, f in enumerate(fs):
                sig = fs[i + 1] if i + 1 < len(fs) else None
                if sig and sig["fijo"]:
                    hasta = sig["inicio"]
                else:  # las siguientes se mueven solas: tienen que caber todas antes del final
                    hasta = fin - sum(x["dur"] + pausa for x in fs[i + 1:])
                    prom = next((j for j in range(i + 1, len(fs)) if fs[j]["promesa"]), None)
                    if e["tipo"] == "gancho" and prom is not None and not fs[prom]["fijo"]:
                        antes = sum(x["dur"] + pausa for x in fs[i + 1:prom]) + pausa
                        hasta = min(hasta, PROMESA_ANTES_DE - 0.1 - antes)
                f["max"] = round(max(0.5, hasta - f["inicio"] - 0.1), 2)
    for f in todas:
        if f["voz"] and f["dur"] > f["max"] + 0.05:
            avisos.append(f"la voz de la frase {f['id']} dura {f['dur']} s y le caben {f['max']} s")

    logo = app.get("logo")
    if logo and not (carpeta / logo).exists():
        avisos.append(f"falta el logo {logo}")
        app["logo"] = None
    ancho_nombre = 1700 if formato == "horizontal" else 960
    app["tam"] = tam_texto(app.get("nombre", ""), ancho_nombre, 230 if formato == "horizontal" else 170, 80)

    return {
        "formato": formato, "W": W, "H": H, "total": total,
        "app": app, "colores": colores, "escenas": escenas,
        "sonido": cfg.get("sonido", {}), "estilo": cfg.get("estilo"),
        "opciones": cfg.get("opciones", {}),  # lo que un estilo pida aparte (fondo, lema...)
        "clic_cierre": CLIC_CIERRE, "ritmo": ritmo, "golpe": golpe,
        # el resto de campos de primer nivel del guion, para los estilos que los usen
        "guion": {k: v for k, v in cfg.items() if k not in ("escenas", "app", "colores", "sonido")},
        **extra,
    }, todas, avisos, errores


# ---------------------------------------------------------------- el sonido


def ruta_sonido(carpeta, nombre, exts):
    """Busca un sonido en carpeta/sonido/ y, si no está, en la carpeta sonido/ de la plantilla."""
    for base in (carpeta / "sonido", AQUI / "sonido"):
        p = buscar(base, nombre, exts)
        if p:
            return p
    return None


def momento(m):
    """Un efecto puesto a mano, en cualquiera de sus formas: (rol, segundo), (rol, segundo, volumen),
    (rol, segundo, {"volumen": …, "pico": …, "desde": …}) o {"rol": …, "en": …}."""
    if isinstance(m, dict):
        return m["rol"], float(m["en"]), {k: m[k] for k in ("volumen", "pico", "desde", "archivo") if k in m}
    rol, at = m[0], float(m[1])
    if len(m) > 2 and isinstance(m[2], dict):
        return rol, at, dict(m[2])
    if len(m) > 2 and m[2] is not None:
        return rol, at, {"volumen": m[2]}
    return rol, at, {}


def mezclar(carpeta, plan, salida, estilo=None):
    """Mezcla música, efectos y voz con ffmpeg. Devuelve lo que se ha usado, o None si no hay nada."""
    T = plan["total"]
    cfg = plan["sonido"]
    entradas, cadenas, pistas, usado = [], [], [], []
    faltan = set()

    def entrada(path, extra=()):
        entradas.extend([*extra, "-i", str(path)])
        return entradas.count("-i") - 1

    # voz: un archivo por frase, puesto en su segundo
    voces = []
    for e in plan["escenas"]:
        fs = list(e["frases"]) + [c["frase"] for c in e["capturas"] if c.get("frase")]
        for f in fs:
            if f["voz"]:
                k = entrada(carpeta / f["voz"])
                ms = int(f["inicio"] * 1000)
                cadenas.append(f"[{k}:a]aformat=sample_rates=48000:channel_layouts=stereo,adelay={ms}:all=1,volume=1.0[v{k}]")
                pistas.append(f"[v{k}]")
                voces.append((f["inicio"], f["inicio"] + f["dur"]))
    if voces:
        usado.append(f"voz ({len(voces)} frases)")

    # música: una sola canción, apagada hasta el giro y abierta al llegar, que baja bajo la voz
    if cfg.get("musica"):  # se busca junto al trailer.json y, si no está, en la plantilla
        musica = next((c / cfg["musica"] for c in (carpeta, AQUI) if (c / cfg["musica"]).exists()), None)
    else:
        musica = ruta_sonido(carpeta, "musica", AUDIO_EXT)
    if not musica:
        faltan.add("música")
    giro = next((e["inicio"] for e in plan["escenas"] if e["tipo"] == "giro"), None)
    if musica:
        desde = float(cfg.get("musica_desde", 0))
        k = entrada(musica, ("-ss", f"{desde}"))
        g = float(cfg.get("volumen_musica", 0.4))
        duck = float(cfg.get("bajar_bajo_la_voz", 0.65))
        base = f"[{k}:a]aformat=sample_rates=48000:channel_layouts=stereo,apad,atrim=0:{T},asetpts=N/SR/TB"
        if giro is not None and cfg.get("filtrar_hasta_el_giro", True):
            r = f"clip((t-{giro - 0.1:.2f})/0.2\\,0\\,1)"
            if cfg.get("sin_filtro_hasta"):  # el gancho puede sonar limpio y apagarse al entrar lo oscuro
                a0 = float(cfg["sin_filtro_hasta"])
                r = f"max({r}\\,clip(({a0:.2f}-t)/0.12\\,0\\,1))"
            fd = float(cfg.get("filtrar_desde", 0))
            if fd > 0:  # antes de este segundo la canción suena limpia (la promesa) y después se apaga
                r = f"max({r}\\,1-clip((t-{fd - 0.05:.2f})/0.1\\,0\\,1))"
            antes = "1.3"
            if cfg.get("volumen_antes_del_giro_db"):  # el arranque, más bajo si se pide
                antes = f"{1.3 * 10 ** (float(cfg['volumen_antes_del_giro_db']) / 20):.3f}"
            cadenas.append(f"{base},asplit=2[mA{k}][mB{k}]")
            cadenas.append(f"[mA{k}]lowpass=f=700,lowpass=f=700,asetnsamples=n=256,volume=volume='{antes}*(1-{r})':eval=frame[mlo{k}]")
            cadenas.append(f"[mB{k}]asetnsamples=n=256,volume=volume='{r}':eval=frame[mhi{k}]")
            cadenas.append(f"[mlo{k}][mhi{k}]amix=inputs=2:normalize=0[m0{k}]")
        else:
            cadenas.append(f"{base}[m0{k}]")
        # el silencio antes del momento clave, pegado al giro o en un sitio fijo
        m0 = f"m0{k}"
        sil_giro = float(cfg.get("silencio_antes_del_giro", 0))
        hondo = float(cfg.get("silencio_profundidad", 0.85))
        hueco_en = cfg.get("silencio_en")  # [desde, hasta]
        tramo = None
        if hueco_en:
            a0, b0 = float(hueco_en[0]), float(hueco_en[1])
            tramo = f"clip(min(({b0:.2f}-t)/0.04\\,(t-{a0:.2f})/0.12)\\,0\\,1)"
        elif giro is not None and sil_giro > 0:
            tramo = f"clip(min(({giro:.2f}-t)/0.04\\,(t-{giro - sil_giro:.2f})/0.12)\\,0\\,1)"
        if tramo:
            cadenas.append(f"[m0{k}]asetnsamples=n=256,volume=volume='1-{hondo}*{tramo}':eval=frame[ms{k}]")
            m0 = f"ms{k}"
        d = "0"
        for a, b in voces:  # una rampa por frase: baja 0,15 s antes y sube 0,3 s después
            tri = f"clip(min((t-{a - 0.15:.2f})/0.15\\,({b + 0.3:.2f}-t)/0.3)\\,0\\,1)"
            d = tri if d == "0" else f"max({d}\\,{tri})"
        factores = ""
        pico = float(cfg.get("pico_del_giro", 0))
        if giro is not None and pico > 0:  # en el giro la música no se aparta de la voz y sube: es el pico
            ventana = f"clip(min((t-{giro - 0.05:.2f})/0.05\\,({giro + pico:.2f}-t)/0.6)\\,0\\,1)"
            if d != "0":
                d = f"({d})*(1-{ventana})"
            sube = 10 ** (float(cfg.get("pico_db", 4)) / 20)
            factores += f"*(1+{sube - 1:.3f}*{ventana})"
        h = "0"  # "huecos": [[segundo, duración], ...], la música casi callada antes de un golpe
        for a, dh in cfg.get("huecos", []):
            a, b = float(a), float(a) + float(dh)
            tra = f"clip(min((t-{a:.2f})/0.06\\,({b:.2f}-t)/0.04)\\,0\\,1)"
            h = tra if h == "0" else f"max({h}\\,{tra})"
        if h != "0":
            factores += f"*(1-0.88*{h})"
        for a, b in cfg.get("silencios", []):  # "silencios": [[desde, hasta], ...] en el guion
            dentro = f"clip(min((t-{a - 0.05:.3f})/0.05\\,({b + 0.03:.3f}-t)/0.03)\\,0\\,1)"
            factores += f"*(1-0.88*{dentro})"
        sil = "0"  # silencios que pide el estilo (momentos.py): la música cae justo antes de un golpe
        for a, b in plan.get("silencios", []):
            tri = f"clip(min((t-{a - 0.04:.3f})/0.04\\,({b:.3f}-t)/0.02)\\,0\\,1)"
            sil = tri if sil == "0" else f"max({sil}\\,{tri})"
        if sil != "0":
            factores += f"*(1-{float(cfg.get('hueco', 0.85))}*{sil})"
        cadenas.append(
            f"[{m0}]asetnsamples=n=256,volume=volume='{g}*(1-{duck}*{d}){factores}':eval=frame,"
            f"afade=t=in:st=0:d=0.03,afade=t=out:st={max(0, T - 1.2):.2f}:d=1.2[mus]"
        )
        pistas.append("[mus]")
        usado.append(f"música ({musica.name})")

    # efectos: solo cuando pasa algo. un estilo puede ponerlos todos él (sonido.py o momentos.py)
    efectos = dict(EFECTOS)
    for rol, extra in cfg.get("efectos", {}).items():
        efectos[rol] = dict(efectos.get(rol, {"pico": 0.0, "volumen": 0.5}), **extra)
    mod = modulo(estilo, "sonido.py")
    propios = mod.momentos(plan) if mod and hasattr(mod, "momentos") else None
    momentos = []
    if propios is not None:
        momentos = [momento(m) for m in propios]
    elif "momentos" in plan:
        momentos = [momento(m) for m in plan["momentos"]]
    elif cfg.get("efectos_automaticos", True) is not False:
        for e in plan["escenas"]:
            if isinstance(e.get("efectos"), list):
                # la escena dice sus efectos: [[rol, segundo dentro de la escena], ...]; sustituyen a los de su tipo
                momentos += [(rol, e["inicio"] + float(s), {}) for rol, s in e["efectos"]]
                continue
            if e["tipo"] in ("giro", "cierre"):
                momentos.append(("golpe", e["inicio"], {}))
            if e["tipo"] == "problema":
                momentos += [("aparece", f["inicio"], {}) for f in e["frases"]]
            if e["tipo"] == "cierre":
                momentos.append(("aparece", e["inicio"] + 0.9, {}))
                if plan["app"].get("enlace") and CLIC_CIERRE < e["dur"] - 0.4:
                    momentos.append(("clic", e["inicio"] + CLIC_CIERRE, {}))
    if isinstance(cfg.get("momentos"), list):  # efectos puestos a mano en el guion, en segundos del vídeo
        momentos += [momento(m) for m in cfg["momentos"]]
    puestos = 0
    for rol, at, propio in momentos:
        conf = dict(efectos.get(rol, {"pico": 0.0, "volumen": 0.5}), **propio)
        p = carpeta / conf["archivo"] if conf.get("archivo") else None
        p = p if p and p.exists() else ruta_sonido(carpeta, f"efectos/{rol}", AUDIO_EXT)
        if not p:
            faltan.add(rol)
            continue
        # "desde": el efecto empieza en ese segundo del archivo (p. ej. un golpe sin su subida)
        desde = float(conf.get("desde", 0))
        ss = at - (float(conf.get("pico", 0)) - desde)
        salto = desde + max(0.0, -ss)
        extra = ("-ss", f"{salto:.3f}") if salto > 0 else ()
        k = entrada(p, extra)
        ms = int(max(0, ss) * 1000)
        entra = ",afade=t=in:d=0.006" if desde else ""
        cadenas.append(f"[{k}:a]aformat=sample_rates=48000:channel_layouts=stereo{entra},adelay={ms}:all=1,volume={conf.get('volumen', 0.5)}[e{k}]")
        pistas.append(f"[e{k}]")
        puestos += 1
    if puestos:
        usado.append(f"efectos ({puestos})")

    if not pistas:
        return None, faltan
    salida.parent.mkdir(parents=True, exist_ok=True)
    mezcla = "".join(pistas) + f"amix=inputs={len(pistas)}:normalize=0:duration=longest" if len(pistas) > 1 else pistas[0] + "anull"
    # todo el arranque (voz, música y efectos) más bajo que el resto, para que el giro crezca
    bajo = float(cfg.get("mezcla_antes_del_giro_db", 0))
    if bajo and giro:
        lin = 10 ** (bajo / 20)
        mezcla += f",asetnsamples=n=256,volume=volume='{lin:.3f}+(1-{lin:.3f})*clip((t-{giro - 0.04:.2f})/0.04\\,0\\,1)':eval=frame"
    cadenas.append(f"{mezcla},apad,atrim=0:{T}[out]")
    crudo = salida.with_name("mezcla-cruda.wav")
    cmd = ["ffmpeg", "-y", "-v", "error", *entradas, "-filter_complex", ";".join(cadenas),
           "-map", "[out]", "-t", f"{T}", "-ac", "2", "-ar", "48000", "-c:a", "pcm_f32le", str(crudo)]
    r = ffmpeg(cmd, "mezclando el sonido")
    if r.returncode:
        raise Fallo("ffmpeg no ha podido mezclar el sonido:\n" + r.stderr[-1500:])
    # volumen final: se mide la mezcla y se sube o se baja entera hasta -14 LUFS, sin aplastarla
    r = ffmpeg(["ffmpeg", "-nostats", "-i", str(crudo), "-af", "ebur128", "-f", "null", "-"], "midiendo el volumen")
    m = re.findall(r"I:\s+(-?[\d.]+) LUFS", r.stderr)
    gan = -14.0 - float(m[-1]) if m and float(m[-1]) > -70 else 0.0
    # los silencios del estilo se cierran también en el máster, después del limitador: ni colas ni bordes
    mudo = "".join(f",volume=volume='1-clip(min((t-{a:.3f})/0.015\\,({b - 0.012:.3f}-t)/0.012)\\,0\\,1)':eval=frame"
                   for a, b in plan.get("silencios", []))
    mudo = (",asetnsamples=n=128" + mudo) if mudo else ""  # el volumen se evalúa por trozos de 2,7 ms
    r = ffmpeg(["ffmpeg", "-y", "-v", "error", "-i", str(crudo), "-af",
                f"volume={gan:.2f}dB,alimiter=limit=0.89:level=false{mudo}", "-c:a", "pcm_s16le", str(salida)],
               "ajustando el volumen")
    crudo.unlink()
    if r.returncode:
        raise Fallo("ffmpeg no ha podido ajustar el volumen:\n" + r.stderr[-1500:])
    return usado, faltan


# ---------------------------------------------------------------- el vídeo


def carpeta_estilo(carpeta, plan):
    """La carpeta con estilo.css y escenas.js: la de "estilo" en trailer.json o motor/."""
    est = plan.get("estilo")
    if not est:
        return AQUI / "motor"
    c = buscar_estilo(carpeta, est)
    if c:
        return c
    raise Fallo(f"no encuentro el estilo «{est}» (busco escenas.js en {carpeta / est} y en estilos/{est})")


def copiar(carpeta, obra, rel):
    (obra / rel).parent.mkdir(parents=True, exist_ok=True)
    shutil.copy(carpeta / rel, obra / rel)


def montar(carpeta, formato=None, sonido=True):
    plan, todas, avisos, errores = cargar(carpeta, formato)
    if errores:
        raise Fallo("\n".join("✗ " + e for e in errores))
    obra = carpeta / ".trailer"
    obra.mkdir(exist_ok=True)
    estilo = carpeta_estilo(carpeta, plan)

    # lo que HyperFrames necesita dentro de la carpeta del proyecto
    for nombre in ("hyperframes.json", "meta.json"):
        shutil.copy(AQUI / "motor" / nombre, obra / nombre)
    fuentes = estilo / "fuentes" if (estilo / "fuentes").exists() else AQUI / "fuentes"
    shutil.copytree(fuentes, obra / "fuentes", dirs_exist_ok=True)
    # imágenes y svg propios del estilo o de la app (se leen como recursos/<archivo>)
    for origen in (estilo / "recursos", carpeta / "recursos"):
        if origen.is_dir():
            shutil.copytree(origen, obra / "recursos", dirs_exist_ok=True)
    # planos de vídeo y todas las capturas (también las que un estilo usa fuera de "archivo")
    for nombre in ("medios", "capturas"):
        if (carpeta / nombre).is_dir():
            shutil.copytree(carpeta / nombre, obra / nombre, dirs_exist_ok=True)
    for e in plan["escenas"]:
        for c in e["capturas"]:
            for otra in c.get("estados", []) or []:  # otras capturas de la misma pantalla
                if isinstance(otra, str) and (carpeta / otra).is_file():
                    copiar(carpeta, obra, otra)
            if c["archivo"]:
                copiar(carpeta, obra, c["archivo"])
    if plan["app"].get("logo"):
        copiar(carpeta, obra, plan["app"]["logo"])

    # cualquier otro archivo que nombre el guion (fondos, estados de una captura...) va con el vídeo
    def rutas(x):
        if isinstance(x, dict):
            for v in x.values():
                yield from rutas(v)
        elif isinstance(x, list):
            for v in x:
                yield from rutas(v)
        elif isinstance(x, str) and "/" in x and ".." not in x and not x.startswith("/"):
            yield x
    for r in set(rutas({"e": plan["escenas"], "o": plan["opciones"]})):
        if (carpeta / r).is_file():
            copiar(carpeta, obra, r)

    mix = obra / "sonido" / "mezcla.wav"
    if mix.exists():
        mix.unlink()
    usado, faltan = (None, set())
    propia = modulo(estilo, "sonido.py") if sonido else None
    if propia and hasattr(propia, "mezclar"):  # un estilo puede traer su propia mezcla entera
        usado, faltan = propia.mezclar(carpeta, plan, mix, sys.modules[__name__])
    elif sonido:
        usado, faltan = mezclar(carpeta, plan, mix, estilo)
    audio = ""
    if mix.exists():
        audio = f'<audio id="mezcla" src="sonido/mezcla.wav" data-start="0" data-duration="{plan["total"]}" data-volume="1"></audio>'

    secciones = "\n".join(
        f'    <section id="e{i}" class="clip escena {e["tipo"]}" data-start="{e["inicio"]}" data-duration="{e["dur"]}"></section>'
        for i, e in enumerate(plan["escenas"])
    )
    # cada plano de vídeo ("planos" con "video" en una escena) va en el html tal cual, con su tiempo, para
    # que HyperFrames lo encuentre, dentro de un div.marco-plano sin tiempo que el estilo puede mover
    planos = []
    for i, e in enumerate(plan["escenas"]):
        for j, pl in enumerate(e.get("extra", {}).get("planos", []) or []):
            if not isinstance(pl, dict) or not pl.get("video"):
                continue
            if not (carpeta / pl["video"]).exists():
                avisos.append(f"falta el plano {pl['video']}: sale negro en su lugar")
                continue
            ini = round(e["inicio"] + float(pl.get("en", 0)), 3)
            planos.append(
                f'    <div class="marco-plano" id="m{i}_{j}"><video id="p{i}_{j}" class="clip plano" muted playsinline '
                f'data-start="{ini}" data-duration="{float(pl["segundos"])}" data-media-start="{float(pl.get("desde", 0))}" '
                f'src="{pl["video"]}"></video></div>'
            )
    secciones = "\n".join(planos + [secciones])
    base = (estilo / "base.html") if (estilo / "base.html").exists() else AQUI / "motor" / "base.html"
    datos = json.dumps(plan, ensure_ascii=False).replace("</", "<\\/")
    html = base.read_text()
    for k, v in {
        "{{W}}": str(plan["W"]), "{{H}}": str(plan["H"]), "{{TOTAL}}": str(plan["total"]),
        "{{FORMATO}}": plan["formato"], "{{GSAP}}": GSAP, "{{AUDIO}}": audio,
        "{{ESCENAS}}": secciones, "{{DATOS}}": datos,
        "{{CSS}}": (estilo / "estilo.css").read_text(), "{{JS}}": (estilo / "escenas.js").read_text(),
    }.items():
        html = html.replace(k, v)
    (obra / "index.html").write_text(html)

    # el informe
    print(f"{plan['formato']} {plan['W']}×{plan['H']} · {plan['total']} s · estilo {estilo.name}")
    for e in plan["escenas"]:
        fs = list(e["frases"]) + [c["frase"] for c in e["capturas"] if c.get("frase")]
        print(f"  {e['inicio']:6.2f} s  {e['tipo']:<9} {e['dur']:5.2f} s")
        for f in fs:
            voz = "voz" if f["voz"] else "   "
            print(f"           {f['inicio']:6.2f}  {f['id']:>4} {voz}  {limpio(f['texto'])}")
    if sonido:
        print("sonido: " + (", ".join(usado) if usado else "ninguno, el vídeo saldrá mudo"))
        if faltan:
            print("  falta: " + ", ".join(sorted(faltan)) + " (el README dice cuáles bajar y dónde ponerlos)")
    for a in avisos:
        print("⚠ " + a)
    return plan, obra


def npx(obra, *args):
    cmd = ["npx", "--yes", HYPERFRAMES, *args]
    print("→ " + " ".join(cmd))
    return subprocess.run(cmd, cwd=obra).returncode


def nombre_render(carpeta, plan):
    nombre = unicodedata.normalize("NFKD", plan["app"].get("nombre") or carpeta.name)
    nombre = nombre.encode("ascii", "ignore").decode().lower()
    base = re.sub(r"[^a-z0-9]+", "-", nombre).strip("-")[:40].strip("-") or "trailer"
    return carpeta / "renders" / f"{base}-{plan['formato']}.mp4"


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("orden", choices=["montar", "ver", "render", "frases", "fotos"])
    ap.add_argument("carpeta", nargs="?")
    g = ap.add_mutually_exclusive_group()
    g.add_argument("--vertical", action="store_const", const="vertical", dest="formato")
    g.add_argument("--horizontal", action="store_const", const="horizontal", dest="formato")
    ap.add_argument("--borrador", action="store_true", help="render rápido, con menos calidad")
    ap.add_argument("--sin-sonido", action="store_true")
    ap.add_argument("-o", "--salida", help="ruta del MP4")
    a = ap.parse_args()
    try:
        carpeta = carpeta_de(a.carpeta)
        if a.orden == "frases":
            plan, todas, avisos, errores = cargar(carpeta, a.formato)
            campos = ("id", "texto", "inicio", "dur", "max", "voz", "tipo", "promesa")
            print(json.dumps({"total": plan["total"], "frases": [{k: f.get(k) for k in campos} for f in todas],
                              "avisos": avisos, "errores": errores}, ensure_ascii=False, indent=1))
            return 0
        if a.orden == "fotos":
            plan = cargar(carpeta, a.formato)[0]
            mp4 = Path(a.salida) if a.salida else nombre_render(carpeta, plan)
            if not mp4.exists():
                raise Fallo(f"no hay render en {mp4}")
            dest = mp4.parent / f"fotogramas-{mp4.stem}"
            shutil.rmtree(dest, ignore_errors=True)
            dest.mkdir()
            for e in plan["escenas"]:
                for at in (e["inicio"] + 0.5, e["inicio"] + e["dur"] / 2, e["inicio"] + e["dur"] - 0.2):
                    out = dest / f"{at:06.2f}-{e['tipo']}.jpg"
                    subprocess.run(["ffmpeg", "-nostdin", "-y", "-v", "error", "-ss", f"{at}", "-i", str(mp4),
                                    "-frames:v", "1", "-q:v", "3", str(out)], check=True, stdin=subprocess.DEVNULL)
            print(f"fotogramas en {dest}")
            return 0
        plan, obra = montar(carpeta, a.formato, sonido=not a.sin_sonido)
        if a.orden == "ver":
            return npx(obra, "preview")
        if a.orden == "render":
            mp4 = Path(a.salida).resolve() if a.salida else nombre_render(carpeta, plan)
            mp4.parent.mkdir(parents=True, exist_ok=True)
            args = ["render", "-o", str(mp4)]
            if a.borrador:
                args += ["-q", "draft"]
            rc = npx(obra, *args)
            if rc == 0:
                print(f"listo: {mp4}")
            return rc
        print(f"montado en {obra}")
        return 0
    except Fallo as e:
        print(str(e), file=sys.stderr)
        return 1


if __name__ == "__main__":
    sys.exit(main())
