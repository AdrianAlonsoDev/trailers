"""La mezcla del estilo «oscuridad a luz». trailer.py la usa en lugar de la suya.

Una sola canción todo el vídeo:
- en lo oscuro suena detrás de un filtro de paso bajo, apagada pero con su ritmo;
- la mano lo cierra hasta casi el silencio (el silencio antes del momento clave);
- la luz cae en el drop de la canción, sin filtro (sonido.drop: el segundo del drop en el archivo);
- en el cierre, cada salto al rojo la vuelve a apagar;
- la tele vieja la corta en seco.

Encima, efectos solo cuando pasa algo: latidos con la ira, fallos de señal al romperse la imagen,
el golpe de la luz, los clics y cambios de la app,
el sello del cierre y la tele que se apaga. Cada efecto es sonido/efectos/<nombre>.<ext> en la
carpeta del tráiler o en la plantilla; el que falta se salta y se avisa.

Solo usa la biblioteca estándar de Python y ffmpeg, como trailer.py.
"""
import json
import re
import subprocess

# nombre del archivo: segundo del golpe dentro del archivo y volumen (los de Mixkit de ESTILO.md).
# efectos: ningún efecto al cambiar de escena; ese cambio lo marca la música.
EFECTOS = {
    "latido": {"pico": 0.08, "volumen": 0.8},  # 498 heartbeat
    "fallo": {"pico": 0.03, "volumen": 0.5},  # 2951 glitch break
    "fallo-corto": {"pico": 0.235, "volumen": 0.38},  # 2595 small glitch
    "estatica": {"pico": 0.17, "volumen": 0.45},  # 1457 glitch static
    "golpe": {"pico": 0.62, "volumen": 0.95, "antes": 0.06},  # 1143 impact: la luz, sin su arranque
    "clic": {"pico": 0.04, "volumen": 0.55},  # 2364 pop click: el cursor pulsa
    "seleccion": {"pico": 0.0, "volumen": 0.8},  # 3124 select: la app cambia
    "aparece": {"pico": 0.04, "volumen": 0.6},  # 2356 pop: aparece el enlace
    "sello": {"pico": 4.32, "volumen": 0.5, "antes": 0.5},  # 2900 logo: el nombre del cierre
    "tele": {"pico": 0.0, "volumen": 0.9},  # la tele que se apaga (receta en ESTILO.md)
}
FPS = 30


def tiempos(plan):
    """Los mismos momentos que usa escenas.js."""
    E = plan["escenas"]
    gancho = next((e for e in E if e["tipo"] == "gancho"), E[0])
    giro = next((e for e in E if e["tipo"] == "giro"), None)
    cierre = next((e for e in E if e["tipo"] == "cierre"), None)
    fin_gancho = gancho["inicio"] + gancho["dur"]
    R = giro["inicio"] + giro["dur"] if giro else fin_gancho
    toca = giro["inicio"] if giro else max(0.6, R - 0.45)
    pulso = 60 / float(plan["sonido"].get("bpm", 129))
    golpes = []
    t = R - pulso
    while t > 0.05:
        golpes.insert(0, round(t, 3))
        t -= pulso
    capturas = [c for e in E if e["tipo"] == "producto" for c in e["capturas"]]
    rojo, apaga = [], None
    if cierre:
        saltos = cierre.get("rojo") or [
            [2 * pulso, 2 * pulso + 0.2],
            [4 * pulso, 4 * pulso + 3 / FPS],
        ]
        rojo = [(cierre["inicio"] + a, cierre["inicio"] + b) for a, b in saltos]
        apaga = cierre["inicio"] + cierre["dur"] - float(cierre.get("apagar", 0.68))
    return {
        "gancho": gancho, "giro": giro, "cierre": cierre, "R": R, "toca": toca, "ira": toca - 0.95,
        "golpes": golpes, "capturas": capturas, "rojo": rojo, "apaga": apaga, "pulso": pulso,
    }


def momentos(plan, T):
    """Los efectos: (nombre, segundo del vídeo, volumen extra, corte opcional)."""
    g = T["gancho"]
    m = []
    destellos = g.get("destellos") or [[0.57 * g["dur"], 0.57 * g["dur"] + 0.2]]
    for i, f in enumerate(g["frases"]):
        if i:
            m.append(("fallo", f["inicio"] - 0.04, 1.0, None))
    for e in plan["escenas"]:  # las escenas «problema», a oscuras: un fallo al entrar cada frase
        if e["tipo"] == "problema":
            for f in e["frases"]:
                m.append(("fallo", f["inicio"] - 0.04, 1.0, None))
    for a, b in destellos:
        m.append(("fallo", g["inicio"] + a - 0.16, 0.8, g["inicio"] + a - 0.02))  # el desgarro de la palabra que duele
        m.append(("fallo-corto", g["inicio"] + a, 1.0, None))
        m.append(("fallo-corto", g["inicio"] + b, 0.9, None))
    # la ira: tres latidos cada vez más fuertes, la señal se rompe y llega la mano
    ira = [t for t in T["golpes"] if T["ira"] <= t < T["toca"] - 0.2]
    for i, t in enumerate(ira):
        m.append(("latido", t, 0.7 + 0.15 * i, None))
    m.append(("estatica", T["toca"] - 0.42, 1.0, None))
    m.append(("fallo", T["toca"] - 0.3, 1.0, None))
    # la mano toca: un solo latido sordo, cortado para que quede silencio justo antes de la luz
    m.append(("latido", T["toca"], 1.0, max(T["toca"] + 0.08, min(T["toca"] + 0.12, T["R"] - 0.12))))
    # la luz
    m.append(("golpe", T["R"], 1.0, None))
    for k, c in enumerate(T["capturas"]):
        for cb in c.get("cambios", []):
            at = c["inicio"] + float(cb["en"])
            if cb.get("clic"):
                m.append(("clic", at, 1.0, None))
            if cb.get("archivo") or cb.get("marca"):
                m.append(("seleccion", at + 0.02, 1.0, None))
    # el cierre: el nombre, el enlace, el rojo que pelea y la tele
    c = T["cierre"]
    if c:
        m.append(("sello", c["inicio"] + 0.1, 1.0, T["apaga"]))
        if plan["app"].get("enlace"):
            m.append(("aparece", c["inicio"] + 0.52, 1.0, None))
        for a, b in T["rojo"]:
            m.append(("fallo", a - 0.08, 1.0, None))
            m.append(("fallo-corto", b - 0.06, 0.9, None))
        m.append(("tele", T["apaga"], 1.0, None))
    return m


def mezclar(carpeta, plan, salida, kit):
    """Mezcla canción, efectos y voz. Devuelve (lo usado, lo que falta), como la de trailer.py."""
    TT = plan["total"]
    cfg = plan["sonido"]
    T = tiempos(plan)
    R, toca = T["R"], T["toca"]
    apaga = T["apaga"] if T["apaga"] is not None else TT
    entradas, cadenas, pistas, usado = [], [], [], []
    faltan = set()

    def entrada(path, extra=()):
        entradas.extend([*extra, "-i", str(path)])
        return entradas.count("-i") - 1

    # la voz, si la hay, como en trailer.py
    voces = []
    for e in plan["escenas"]:
        fs = list(e["frases"]) + [c["frase"] for c in e["capturas"] if c.get("frase")]
        for f in fs:
            if f.get("voz"):
                k = entrada(carpeta / f["voz"])
                ms = int(f["inicio"] * 1000)
                cadenas.append(f"[{k}:a]aformat=sample_rates=48000:channel_layouts=stereo,adelay={ms}:all=1,volume=1.0[v{k}]")
                pistas.append(f"[v{k}]")
                voces.append((f["inicio"], f["inicio"] + f["dur"]))
    if voces:
        usado.append(f"voz ({len(voces)} frases)")

    # la canción
    musica = None
    if cfg.get("musica"):
        musica = next((c / cfg["musica"] for c in (carpeta, kit.AQUI) if (c / cfg["musica"]).exists()), None)
    else:
        musica = kit.ruta_sonido(carpeta, "musica", kit.AUDIO_EXT)
    if not musica:
        faltan.add("música")
    else:
        drop = float(cfg.get("drop", cfg.get("musica_desde", 0) + R))
        desde = drop - R  # así el drop cae justo cuando se aparta la mano
        extra = ("-ss", f"{desde:.3f}") if desde >= 0 else ()
        k = entrada(musica, extra)
        g = float(cfg.get("volumen_musica", 0.42))
        pre = f"adelay={int(-desde * 1000)}:all=1," if desde < 0 else ""
        base = f"[{k}:a]aformat=sample_rates=48000:channel_layouts=stereo,{pre}apad,atrim=0:{TT},asetpts=N/SR/TB"
        # el filtro de lo oscuro: se abre poco a poco y la mano lo cierra
        cmds = salida.with_name("filtro.cmd")
        salida.parent.mkdir(parents=True, exist_ok=True)
        lineas = []
        t = 0.0
        while t <= R + 0.05:
            if t < T["ira"]:
                f = 1100 + 900 * (t / max(0.1, T["ira"]))
            elif t < toca - 0.45:
                f = 2000 + 1600 * ((t - T["ira"]) / max(0.1, toca - 0.45 - T["ira"]))
            else:
                f = 3600 * (220 / 3600) ** min(1.0, (t - (toca - 0.45)) / 0.5)
            lineas.append(f"{t:.2f} lowpass@a f {f:.0f}, lowpass@b f {f:.0f};")
            t += 0.05
        cmds.write_text("\n".join(lineas) + "\n")
        # volumen de cada copia: la apagada (lo oscuro y los saltos al rojo) y la limpia (la luz)
        rojo = "+".join(f"between(t\\,{a:.3f}\\,{b:.3f})" for a, b in T["rojo"]) or "0"
        oscuro = f"clip(({toca + 0.1:.3f}-t)/0.25\\,0\\,1)*lt(t\\,{R:.3f})"
        apagada = f"1.15*({oscuro})+1.5*clip({rojo}\\,0\\,1)*lt(t\\,{apaga:.3f})"
        limpia = f"clip((t-{R:.3f})/0.02\\,0\\,1)*clip(({apaga + 0.06:.3f}-t)/0.06\\,0\\,1)*(1-clip({rojo}\\,0\\,1))"
        cadenas.append(f"{base},asplit=3[ma{k}][mr{k}][mb{k}]")
        cadenas.append(f"[ma{k}]asendcmd=f='{cmds}',lowpass@a=f=1100,lowpass@b=f=1100,asetnsamples=n=256,volume=volume='{oscuro}*1.15':eval=frame[mo{k}]")
        cadenas.append(f"[mr{k}]lowpass=f=500,lowpass=f=500,asetnsamples=n=256,volume=volume='1.5*clip({rojo}\\,0\\,1)*lt(t\\,{apaga:.3f})':eval=frame[mx{k}]")
        cadenas.append(f"[mb{k}]asetnsamples=n=256,volume=volume='{limpia}':eval=frame[ml{k}]")
        cadenas.append(f"[mo{k}][mx{k}][ml{k}]amix=inputs=3:normalize=0[m0{k}]")
        duck = float(cfg.get("bajar_bajo_la_voz", 0.65))
        d = "0"
        for a, b in voces:
            tri = f"clip(min((t-{a - 0.15:.2f})/0.15\\,({b + 0.3:.2f}-t)/0.3)\\,0\\,1)"
            d = tri if d == "0" else f"max({d}\\,{tri})"
        cadenas.append(f"[m0{k}]asetnsamples=n=256,volume=volume='{g}*(1-{duck}*{d})':eval=frame[mus]")
        pistas.append("[mus]")
        usado.append(f"música ({musica.name}, el drop a los {R:.2f} s)")
        del apagada

    # los efectos
    efectos = {r: dict(v) for r, v in EFECTOS.items()}
    for rol, extra in cfg.get("efectos", {}).items():
        efectos[rol] = dict(efectos.get(rol, {"pico": 0.0, "volumen": 0.5}), **extra)
    puestos = 0
    for rol, at, vol, corte in momentos(plan, T):
        conf = efectos.get(rol, {"pico": 0.0, "volumen": 0.5})
        p = carpeta / conf["archivo"] if conf.get("archivo") else None
        p = p if p and p.exists() else kit.ruta_sonido(carpeta, f"efectos/{rol}", kit.AUDIO_EXT)
        if not p:
            faltan.add(rol)
            continue
        pico = float(conf.get("pico", 0))
        salta = max(0.0, pico - float(conf["antes"])) if conf.get("antes") is not None else 0.0
        ss = at - pico + salta  # segundo del vídeo en el que empieza a sonar
        corta_inicio = salta + (-ss if ss < 0 else 0)
        extra = ("-ss", f"{corta_inicio:.3f}") if corta_inicio > 0 else ()
        k = entrada(p, extra)
        ms = int(max(0, ss) * 1000)
        cad = f"[{k}:a]aformat=sample_rates=48000:channel_layouts=stereo"
        if corte is not None:
            largo = max(0.05, corte - max(0, ss))
            cad += f",atrim=0:{largo:.3f},afade=t=out:st={max(0, largo - 0.04):.3f}:d=0.04"
        cad += f",adelay={ms}:all=1,volume={float(conf.get('volumen', 0.5)) * vol:.3f}[e{k}]"
        cadenas.append(cad)
        pistas.append(f"[e{k}]")
        puestos += 1
    if puestos:
        usado.append(f"efectos ({puestos})")

    if not pistas:
        return None, faltan
    mezcla = "".join(pistas) + f"amix=inputs={len(pistas)}:normalize=0:duration=longest" if len(pistas) > 1 else pistas[0] + "anull"
    cadenas.append(f"{mezcla},apad,atrim=0:{TT}[out]")
    crudo = salida.with_name("mezcla-cruda.wav")
    cmd = ["ffmpeg", "-y", "-v", "error", *entradas, "-filter_complex", ";".join(cadenas),
           "-map", "[out]", "-ac", "2", "-ar", "48000", "-c:a", "pcm_f32le", str(crudo)]
    r = kit.ffmpeg(cmd, "mezclando el sonido")  # -nostdin, 90 s y hasta 3 intentos
    if r.returncode:
        raise kit.Fallo("ffmpeg no ha podido mezclar el sonido:\n" + r.stderr[-1500:])
    # el volumen final: -14 LUFS con el pico real a -3 dBTP. HyperFrames baja el audio entero si al codificarlo
    # pasa de -1 dBTP (con un techo de -1 dBFS lo bajó 1,5 dB y el vídeo quedó a -15,7 LUFS).
    # Un limitador suave y dos pasadas de loudnorm lineal.
    lim = "alimiter=limit=0.6:attack=2:release=60:level=false"
    r = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", str(crudo), "-af",
                        f"{lim},loudnorm=I=-14:TP=-3:LRA=11:print_format=json", "-f", "null", "-"],
                       capture_output=True, text=True)
    try:
        med = json.loads(r.stderr[r.stderr.rfind("{"):r.stderr.rfind("}") + 1])
        af = (f"{lim},loudnorm=I=-14:TP=-3:LRA=11:measured_I={med['input_i']}:measured_TP={med['input_tp']}:"
              f"measured_LRA={med['input_lra']}:measured_thresh={med['input_thresh']}:offset={med['target_offset']}:"
              "linear=true,aresample=48000")
    except (ValueError, KeyError):
        af = f"{lim},loudnorm=I=-14:TP=-3:LRA=11,aresample=48000"
    r = subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", str(crudo), "-af", af, "-ar", "48000",
                        "-c:a", "pcm_s16le", str(salida)],
                       capture_output=True, text=True)
    crudo.unlink()
    if r.returncode:
        raise kit.Fallo("ffmpeg no ha podido ajustar el volumen:\n" + r.stderr[-1500:])
    return usado, faltan
