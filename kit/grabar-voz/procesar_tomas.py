#!/usr/bin/env python3
"""Convierte las tomas elegidas en el autoprompter en la voz del tráiler.

Para cada frase con una toma elegida (voz/tomas/elegidas.json):
  1. la limpia: corta graves, quita algo de ruido, le da un poco de presencia, la comprime
     suave y deja todas las frases al mismo volumen;
  2. le quita el silencio del principio y del final, para que empiece en la primera palabra;
  3. si se pasa del tiempo de su escena, la acelera un poco (como mucho un 8 %);
  4. la guarda en voz/<id>.wav, que es lo que usa trailer.py.

Uso, desde la carpeta del kit: python3 grabar-voz/procesar_tomas.py mi-app   (la carpeta del trailer.json)
Solo usa la biblioteca estándar de Python y ffmpeg.
"""
import importlib.util
import json
import subprocess
import sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent
spec = importlib.util.spec_from_file_location("trailer", AQUI.parent / "plantilla" / "trailer.py")
trailer = importlib.util.module_from_spec(spec)
spec.loader.exec_module(trailer)

LIMPIEZA = ",".join([
    "highpass=f=80",
    "afftdn=nr=10:nf=-45",
    "equalizer=f=250:t=q:w=1.2:g=-2",
    "equalizer=f=3500:t=q:w=1.0:g=2.5",
    "acompressor=threshold=-20dB:ratio=3:attack=8:release=120:makeup=2",
    "loudnorm=I=-18:TP=-2:LRA=7",
])
# quita el silencio de delante (deja 40 ms) y el de detrás (deja 150 ms)
RECORTE = ",".join([
    "silenceremove=start_periods=1:start_threshold=-42dB:start_silence=0.04",
    "areverse",
    "silenceremove=start_periods=1:start_threshold=-42dB:start_silence=0.15",
    "areverse",
])


def ffmpeg(*args):
    r = subprocess.run(["ffmpeg", "-y", "-v", "error", *args], capture_output=True, text=True)
    if r.returncode:
        sys.exit(r.stderr[-800:])


def main():
    carpeta = Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else AQUI.parent / "plantilla"
    tomas = carpeta / "voz" / "tomas"
    elegidas = json.loads((tomas / "elegidas.json").read_text()) if (tomas / "elegidas.json").exists() else {}
    if not elegidas:
        sys.exit(f"no hay tomas elegidas en {tomas}: grábalas primero con servidor.py")
    _, todas, _, _ = trailer.cargar(carpeta)
    frases = {f["id"]: f for f in todas}
    for fid, n in elegidas.items():
        if fid not in frases:
            print(f"{fid}: ya no está en trailer.json, me la salto")
            continue
        src = tomas / f"{fid}-{n}.webm"
        dest = carpeta / "voz" / f"{fid}.wav"
        tmp = carpeta / "voz" / f"_{fid}.wav"
        ffmpeg("-i", str(src), "-af", f"{LIMPIEZA},{RECORTE}", "-ac", "1", "-ar", "48000", str(tmp))
        dur = trailer.duracion(tmp)
        if dur < 0.1:
            tmp.unlink()
            print(f"{fid}: en la toma {n} no se oye voz")
            continue
        maximo = frases[fid]["max"]
        tempo = min(1.08, dur / maximo) if dur > maximo else 1.0
        filtros = [f"atempo={tempo:.3f}"] if tempo > 1 else []
        final = dur / tempo
        filtros += ["afade=t=in:d=0.01", f"afade=t=out:st={max(0, final - 0.01):.3f}:d=0.01"]
        ffmpeg("-i", str(tmp), "-af", ",".join(filtros), "-c:a", "pcm_s16le", str(dest))
        tmp.unlink()
        aviso = "  ⚠ sigue sin caber: alarga su escena o grábala más rápida" if final > maximo + 0.05 else ""
        acel = f", acelerada un {round((tempo - 1) * 100)} %" if tempo > 1 else ""
        print(f"{fid:>4}  toma {n}  dura {final:.2f} s (máx {maximo} s{acel}){aviso}")
    print(f"listo. desde la carpeta del kit: python3 plantilla/trailer.py render {carpeta}")


if __name__ == "__main__":
    main()
