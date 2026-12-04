"""prepara las muestras de los estilos a partir de los tráileres de la web.

uso: python3 preparar-muestras.py /carpeta/con/los/videos [segundo_del_poster]

busca trailer-web-<id>.mp4 para cada id de estilos.json (prensa-suiza también vale
como trailer-web-neon.mp4) y deja en estilos/<id>/:
- muestra.mp4: h264 a 1280 px de ancho como mucho, con su sonido (aac) y +faststart,
  para que la tarjeta empiece a reproducir antes de bajarlo entero;
- poster.jpg: el fotograma del segundo indicado (0,5 por defecto).
necesita ffmpeg. no toca el original.
"""
import json
import subprocess
import sys
from pathlib import Path

base = Path(__file__).resolve().parent
if len(sys.argv) < 2:
    sys.exit(__doc__)
origen = Path(sys.argv[1]).expanduser()
segundo = sys.argv[2] if len(sys.argv) > 2 else '0.5'
alias = {'prensa-suiza': ['neon']}
estilos = json.loads((base / 'estilos.json').read_text())
hechos, faltan = [], []
for e in estilos:
    i = e['id']
    video = next((origen / f'trailer-web-{n}.mp4' for n in [i, *alias.get(i, [])] if (origen / f'trailer-web-{n}.mp4').exists()), None)
    if not video:
        faltan.append(i)
        continue
    destino = base / 'estilos' / i
    destino.mkdir(parents=True, exist_ok=True)
    muestra, poster = destino / 'muestra.mp4', destino / 'poster.jpg'
    subprocess.run(['ffmpeg', '-nostdin', '-y', '-v', 'error', '-i', str(video),
                    '-vf', "scale='min(1280,iw)':-2", '-c:v', 'libx264', '-preset', 'slow', '-crf', '23',
                    '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart',
                    str(muestra)], check=True)
    subprocess.run(['ffmpeg', '-nostdin', '-y', '-v', 'error', '-ss', segundo, '-i', str(video),
                    '-frames:v', '1', '-vf', "scale='min(1280,iw)':-2", '-q:v', '3', str(poster)], check=True)
    hechos.append(f'{i}: {video.name} → muestra.mp4 {muestra.stat().st_size / 1e6:.1f} MB, poster.jpg {poster.stat().st_size / 1e3:.0f} KB')
print('\n'.join(hechos) or 'no se ha encontrado ningún trailer-web-<id>.mp4')
if faltan:
    print('faltan: ' + ', '.join(faltan) + ' (esas tarjetas siguen con su boceto)')
