#!/usr/bin/env python3
"""Genera la voz del tráiler con una voz sintética (edge-tts): un archivo por frase en <carpeta>/voz/<id>.mp3.

Uso, desde la carpeta del kit:
  python3 plantilla/voz_sintetica.py mi-app
  python3 plantilla/voz_sintetica.py mi-app --voz es-ES-XimenaNeural --velocidad +15%
  python3 plantilla/voz_sintetica.py mi-app --solo 03,04      # rehace solo esas frases
  python3 plantilla/voz_sintetica.py --voces                  # las voces en español que hay

Hace falta edge-tts (pip install edge-tts, mejor en un entorno virtual) y ffmpeg. Además de edge-tts,
solo usa la biblioteca estándar. edge-tts manda el texto al servicio de voz de Microsoft Edge, así que
necesita internet.

Qué hace:
  1. lee las frases con `trailer.py frases`: su id, su texto y el tiempo que le cabe a cada una;
  2. genera cada frase con la voz elegida, le quita el silencio de delante y de detrás y las deja todas
     al mismo volumen (como procesar_tomas.py hace con tu voz grabada);
  3. vuelve a mirar los tiempos: con voz, cada frase dura lo que dura su audio y las siguientes se
     mueven. si una no cabe, la vuelve a generar más rápida (como mucho 15 puntos más que la
     velocidad elegida) y repite hasta tres veces;
  4. te dice qué frase sigue sin caber y los avisos y errores de trailer.py.

Se configura en trailer.json (todo opcional; lo que pases por la línea de órdenes manda):
  "voz_sintetica": {
    "voz": "es-ES-AlvaroNeural",
    "velocidad": "+15%",
    "tono": "+0Hz",
    "giro_dice_el_nombre": true,
    "dice": {"11": "el enlace está en mi perfil."}
  }
"dice" cambia lo que se oye en una frase (por su id) sin cambiar lo que se lee en pantalla: sirve para
enlaces, siglas o nombres que la voz lee mal. En el giro la pantalla enseña la frase y después el nombre
de la app; con "giro_dice_el_nombre" (sí por defecto) la voz dice también el nombre.
"""
import argparse
import asyncio
import json
import re
import shutil
import subprocess
import sys
import time
from pathlib import Path

AQUI = Path(__file__).resolve().parent
VOZ = "es-ES-AlvaroNeural"
VELOCIDAD = "+15%"
TONO = "+0Hz"
MAS_RAPIDA = 15  # puntos de velocidad que se pueden sumar a una frase que no cabe
TOPE = 40  # velocidad máxima, en %
# las extensiones que trailer.py busca antes que .mp3: si hay una, tapa a la voz nueva
ANTES_QUE_MP3 = (".wav",)
# limpieza: corta graves, comprime suave y deja todas a -18 LUFS (como procesar_tomas.py, sin quitar ruido)
LIMPIEZA = ",".join([
    "highpass=f=70",
    "acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120:makeup=1.5",
    "loudnorm=I=-18:TP=-2:LRA=7",
])
# quita el silencio de delante (deja 40 ms) y el de detrás (deja 150 ms)
RECORTE = ",".join([
    "silenceremove=start_periods=1:start_threshold=-42dB:start_silence=0.04",
    "areverse",
    "silenceremove=start_periods=1:start_threshold=-42dB:start_silence=0.15",
    "areverse",
])


class Fallo(Exception):
    pass


def buscar_trailer(arg):
    for p in ([Path(arg)] if arg else []) + [AQUI / "trailer.py", AQUI / "plantilla" / "trailer.py", AQUI.parent / "plantilla" / "trailer.py"]:
        if p.exists():
            return p.resolve()
    raise Fallo("no encuentro trailer.py: pon este archivo en plantilla/ o di dónde está con --trailer")


def frases(trailer, carpeta):
    r = subprocess.run([sys.executable, str(trailer), "frases", str(carpeta)], capture_output=True, text=True)
    if r.returncode:
        raise Fallo("trailer.py no ha podido leer el guion:\n" + (r.stderr or r.stdout)[-1500:])
    return json.loads(r.stdout)


def huecos(trailer, carpeta):
    """Con voz sintética las frases suelen durar menos que lo calculado para leerlas: si el gancho o el
    problema se quedan en silencio más de 0,8 s al final, propone sus segundos (sin tocar trailer.json)."""
    import importlib.util
    spec = importlib.util.spec_from_file_location("trailer", trailer)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    plan = mod.cargar(carpeta)[0]
    out = []
    for k, e in enumerate(plan["escenas"]):
        if e["tipo"] not in ("gancho", "problema") or not e["frases"] or not all(f["voz"] for f in e["frases"]):
            continue
        ult = e["frases"][-1]
        hueco = e["inicio"] + e["dur"] - (ult["inicio"] + ult["dur"])
        if hueco > 0.8:
            out.append(f"hueco: la escena {k + 1} ({e['tipo']}) se queda {hueco:.1f} s callada al final; "
                       f"con esta voz le bastan \"segundos\": {round(ult['inicio'] + ult['dur'] - e['inicio'] + 0.5, 1)}")
    return out


def pct(v):
    m = re.fullmatch(r"([+-]?\d+)%", v.strip())
    if not m:
        raise Fallo(f"la velocidad «{v}» no vale: usa algo como +15% o -5%")
    return int(m.group(1))


def para_decir(texto):
    """El texto de pantalla, listo para la voz: sin *marcas* ni saltos y con mayúscula al empezar."""
    t = re.sub(r"\s+", " ", texto.replace("*", "").replace("\n", " ")).strip()
    return t[:1].upper() + t[1:]


def ffmpeg(*args):
    r = subprocess.run(["ffmpeg", "-y", "-v", "error", *args], capture_output=True, text=True)
    if r.returncode:
        raise Fallo("ffmpeg ha fallado:\n" + r.stderr[-800:])


def duracion(p):
    r = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(p)],
                       capture_output=True, text=True)
    return float(r.stdout.strip() or 0)


async def _sintetizar(texto, voz, velocidad, tono, destino):
    import edge_tts
    await edge_tts.Communicate(texto, voz, rate=velocidad, pitch=tono).save(str(destino))


def sintetizar(texto, voz, velocidad, tono, destino):
    """Genera el audio en bruto con edge-tts (el módulo o, si no está, la orden edge-tts). Reintenta 3 veces."""
    err = "sin audio"
    for intento in range(3):
        try:
            try:
                import edge_tts  # noqa: F401
            except ImportError:
                exe = shutil.which("edge-tts")
                if not exe:
                    raise Fallo("falta edge-tts: instálalo con `python3 -m venv .venv && .venv/bin/pip install edge-tts`"
                                " y ejecuta este script con .venv/bin/python")
                r = subprocess.run([exe, "--voice", voz, f"--rate={velocidad}", f"--pitch={tono}", "--text", texto,
                                    "--write-media", str(destino)], capture_output=True, text=True)
                if r.returncode:
                    raise RuntimeError(r.stderr[-400:])
            else:
                asyncio.run(_sintetizar(texto, voz, velocidad, tono, destino))
            if destino.exists() and destino.stat().st_size > 0:
                return
        except Fallo:
            raise
        except Exception as e:  # el servicio a veces corta la conexión: se espera y se reintenta
            err = str(e)[:300]
        time.sleep(1.5 * (intento + 1))
    raise Fallo(f"edge-tts no ha podido generar «{texto}» con la voz {voz}: {err}")


def generar(carpeta, fid, texto, voz, velocidad, tono):
    vozdir = carpeta / "voz"
    tmp = vozdir / ".tmp"
    tmp.mkdir(parents=True, exist_ok=True)
    bruto = tmp / f"{fid}.mp3"
    try:
        sintetizar(texto, voz, velocidad, tono, bruto)
    except Fallo:
        shutil.rmtree(tmp, ignore_errors=True)
        raise
    limpio = tmp / f"{fid}.wav"
    ffmpeg("-i", str(bruto), "-af", f"{LIMPIEZA},{RECORTE}", "-ac", "1", "-ar", "48000", str(limpio))
    d = duracion(limpio)
    if d < 0.1:
        raise Fallo(f"frase {fid}: el audio ha salido vacío")
    ffmpeg("-i", str(limpio), "-af", f"afade=t=in:d=0.01,afade=t=out:st={max(0, d - 0.03):.3f}:d=0.03",
           "-ac", "1", "-ar", "48000", "-c:a", "libmp3lame", "-b:a", "192k", str(vozdir / f"{fid}.mp3"))
    bruto.unlink()
    limpio.unlink()


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("carpeta", nargs="?", help="la carpeta con el trailer.json")
    ap.add_argument("--voz", help=f"voz de edge-tts (por defecto {VOZ})")
    ap.add_argument("--velocidad", help=f"por ejemplo +15%% (por defecto {VELOCIDAD.replace('%', '%%')})")
    ap.add_argument("--tono", help=f"por ejemplo -2Hz (por defecto {TONO})")
    ap.add_argument("--solo", help="ids de las frases que rehacer, separados por comas")
    ap.add_argument("--todo", action="store_true", help="rehace todas, aunque no hayan cambiado")
    ap.add_argument("--sin-ajustar", action="store_true", help="no acelera las frases que no caben")
    ap.add_argument("--trailer", help="ruta de trailer.py, si este archivo no está en plantilla/")
    ap.add_argument("--voces", action="store_true", help="lista las voces en español de edge-tts y sale")
    a = ap.parse_args()
    try:
        if a.voces:
            exe = shutil.which("edge-tts") or str(Path(sys.executable).parent / "edge-tts")
            r = subprocess.run([exe, "--list-voices"], capture_output=True, text=True)
            print("\n".join(l for l in r.stdout.splitlines() if l.startswith("es-")))
            return 0
        trailer = buscar_trailer(a.trailer)
        carpeta = Path(a.carpeta or ".").resolve()
        if not (carpeta / "trailer.json").exists():
            raise Fallo(f"no hay trailer.json en {carpeta}")
        cfg = json.loads((carpeta / "trailer.json").read_text())
        conf = cfg.get("voz_sintetica", {})
        voz = a.voz or conf.get("voz", VOZ)
        velocidad = a.velocidad or conf.get("velocidad", VELOCIDAD)
        tono = a.tono or conf.get("tono", TONO)
        base = pct(velocidad)
        dice = {str(k): v for k, v in conf.get("dice", {}).items()}
        nombre = cfg.get("app", {}).get("nombre", "")
        vozdir = carpeta / "voz"
        vozdir.mkdir(exist_ok=True)

        plan = frases(trailer, carpeta)
        lista = plan["frases"]
        textos = {}
        for i, f in enumerate(lista):
            t = dice.get(f["id"]) or para_decir(f["texto"])
            ultima_del_giro = f["tipo"] == "giro" and (i + 1 == len(lista) or lista[i + 1]["tipo"] != "giro")
            if ultima_del_giro and nombre and conf.get("giro_dice_el_nombre", True) and f["id"] not in dice:
                t = f"{t.rstrip('.')} {nombre}."
            textos[f["id"]] = t
            if f["id"] not in dice and re.search(r"\w\.\w+/|https?:|@\w", f["texto"]):
                print(f"  ojo, frase {f['id']}: lleva un enlace o un @ que la voz leerá letra a letra; ponle un \"dice\" en trailer.json")

        # lo que ya está hecho con el mismo texto, voz y tono no se rehace
        hechas_p = vozdir / ".sintetica.json"
        hechas = json.loads(hechas_p.read_text()) if hechas_p.exists() else {}
        solo = {x.strip() for x in a.solo.split(",") if x.strip()} if a.solo else None
        velocidades = {}
        for f in lista:
            fid = f["id"]
            previa = hechas.get(fid) or {}
            existe = (vozdir / f"{fid}.mp3").exists()
            mismo = existe and all(previa.get(k) == v for k, v in (("texto", textos[fid]), ("voz", voz), ("tono", tono), ("base", base)))
            rehacer = (fid in solo) if solo is not None else (a.todo or not mismo)
            if existe and not rehacer:
                velocidades[fid] = previa.get("velocidad", base)
                continue
            for ext in ANTES_QUE_MP3:  # una voz anterior en .wav taparía a la nueva: se aparta, no se borra
                viejo = vozdir / f"{fid}{ext}"
                if viejo.exists():
                    (vozdir / "anteriores").mkdir(exist_ok=True)
                    viejo.rename(vozdir / "anteriores" / viejo.name)
                    print(f"  {fid}: había una voz en {viejo.name}; la he movido a voz/anteriores/")
            generar(carpeta, fid, textos[fid], voz, f"{base:+d}%", tono)
            velocidades[fid] = base
            hechas[fid] = {"texto": textos[fid], "voz": voz, "tono": tono, "base": base, "velocidad": base}
            print(f"  {fid}  {textos[fid]}")
        hechas_p.write_text(json.dumps(hechas, ensure_ascii=False, indent=1))

        # con voz, cada frase dura lo que su audio y las siguientes se mueven: se comprueba y se ajusta
        for vuelta in range(4):
            plan = frases(trailer, carpeta)
            largas = [f for f in plan["frases"] if f["voz"] and f["voz"].endswith(".mp3") and f["dur"] > f["max"] + 0.05]
            if not largas or a.sin_ajustar or vuelta == 3:
                break
            for f in largas:
                fid = f["id"]
                actual = velocidades.get(fid, base)
                nueva = round((1 + actual / 100) * f["dur"] / f["max"] * 1.03 * 100 - 100)
                nueva = min(nueva, base + MAS_RAPIDA, TOPE)
                if nueva <= actual:
                    continue
                generar(carpeta, fid, textos[fid], voz, f"{nueva:+d}%", tono)
                velocidades[fid] = nueva
                hechas[fid] = {"texto": textos[fid], "voz": voz, "tono": tono, "base": base, "velocidad": nueva}
                print(f"  {fid}  no cabía ({f['dur']} s de {f['max']} s): rehecha a {nueva:+d}%")
            hechas_p.write_text(json.dumps(hechas, ensure_ascii=False, indent=1))
        shutil.rmtree(vozdir / ".tmp", ignore_errors=True)

        print(f"\nvoz {voz}, velocidad {velocidad}, tono {tono}. total {plan['total']} s")
        print("    id   empieza  dura   cabe  lo que dice")
        quedan = 0
        for f in plan["frases"]:
            if not f["voz"]:
                print(f"  {f['id']:>4}  {f['inicio']:6.2f}     -  {f['max']:5.2f}  sin voz")
                continue
            mal = f["dur"] > f["max"] + 0.05
            quedan += mal
            marca = "  NO CABE: alarga su escena o acorta la frase" if mal else ""
            print(f"  {f['id']:>4}  {f['inicio']:6.2f}  {f['dur']:5.2f}  {f['max']:5.2f}  {textos.get(f['id'], para_decir(f['texto']))}{marca}")
        for x in huecos(trailer, carpeta):
            print(x)
        for x in plan["avisos"]:
            print(f"aviso: {x}")
        for x in plan["errores"]:
            print(f"error: {x}")
        if plan["errores"]:
            return 1
        if quedan:
            print(f"quedan {quedan} frases sin caber: alarga sus escenas, acorta las frases o sube la velocidad")
            return 2
        print(f"listo. ahora: python3 {trailer.relative_to(Path.cwd()) if trailer.is_relative_to(Path.cwd()) else trailer} render {a.carpeta or '.'}")
        return 0
    except Fallo as e:
        print(str(e), file=sys.stderr)
        return 1


if __name__ == "__main__":
    sys.exit(main())
