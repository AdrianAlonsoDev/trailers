#!/bin/bash
# Renderiza el tráiler y le pone la canción.
#
# Uso (desde la carpeta del proyecto):
#   bash herramientas/sonido.sh <cancion.mp3> <segundo_desde> [salida.mp4]
#
#   <cancion.mp3>    tu canción (mp3, wav, m4a...). No va en el repositorio.
#   <segundo_desde>  el segundo de la canción que cae en el primer fotograma del vídeo: su primer bombo,
#                    o el bombo desde el que la quieres cortar. En la canción de la muestra es 0.045.
#   [salida.mp4]     dónde se guarda. Por defecto, renders/trailer.mp4.
#
# Qué hace, por orden:
#   1. Renderiza el vídeo sin sonido a escala 1.5 (1920 × 1080) en out/trailer-sin-sonido.mp4.
#   2. Corta la canción desde <segundo_desde> con la duración exacta del vídeo y la apaga al final (1,2 s de fundido).
#   3. La deja a -14 LUFS con el pico por debajo de -2 dBTP, en dos pasadas de loudnorm (mide y después ajusta).
#   4. La junta con el vídeo: aac a 256k y +faststart. Sin -shortest, que se comía fotogramas del final.
#
# Si solo cambias la canción o el segundo y el vídeo ya está renderizado, sáltate el paso 1:
#   SIN_RENDER=1 bash herramientas/sonido.sh <cancion.mp3> <segundo_desde>
#
# Si has añadido otra composición (por ejemplo la vertical de ESTILO.md), dile cuál:
#   COMPOSICION=TrailerVertical bash herramientas/sonido.sh <cancion.mp3> <segundo_desde> renders/trailer-vertical.mp4
set -euo pipefail

FUNDIDO=1.2 # segundos de fundido de salida

falla() { echo "sonido.sh: $*" >&2; exit 1; }
uso() { echo "uso: bash herramientas/sonido.sh <cancion.mp3> <segundo_desde> [salida.mp4]" >&2; }

command -v ffmpeg >/dev/null 2>&1 || falla "falta ffmpeg. instálalo (en mac: brew install ffmpeg) y vuelve a probar."
command -v ffprobe >/dev/null 2>&1 || falla "falta ffprobe (viene con ffmpeg). instala ffmpeg y vuelve a probar."

if [ $# -lt 1 ]; then uso; falla "falta la canción."; fi
CANCION="$1"
[ -f "$CANCION" ] || { uso; falla "no encuentro la canción: $CANCION"; }
if [ $# -lt 2 ]; then uso; falla "falta el segundo desde el que se corta la canción (por ejemplo 0.045)."; fi
DESDE="${2/,/.}"
[[ "$DESDE" =~ ^[0-9]+([.][0-9]+)?$ ]] || { uso; falla "el segundo tiene que ser un número (por ejemplo 0.045 o 12.5), no \"$2\"."; }
SALIDA="${3:-}"

# Las rutas que llegan son relativas a donde estás; el resto del script trabaja desde la carpeta del proyecto.
absoluta() { case "$1" in /*) echo "$1" ;; *) echo "$PWD/$1" ;; esac; }
CANCION="$(absoluta "$CANCION")"
[ -n "$SALIDA" ] && SALIDA="$(absoluta "$SALIDA")"
cd "$(dirname "$0")/.."
[ -n "$SALIDA" ] || SALIDA="renders/trailer.mp4"

COMP="${COMPOSICION:-Trailer}"
VIDEO="out/$(echo "$COMP" | tr '[:upper:]' '[:lower:]')-sin-sonido.mp4"
mkdir -p out "$(dirname "$SALIDA")"

# 1. el vídeo, sin sonido
if [ "${SIN_RENDER:-}" = "1" ]; then
  [ -f "$VIDEO" ] || falla "SIN_RENDER=1, pero no existe $VIDEO. quita SIN_RENDER para renderizarlo."
  echo "· uso el vídeo que ya estaba: $VIDEO"
else
  [ -d node_modules ] || falla "falta node_modules. haz antes: npm install"
  echo "· renderizo el vídeo sin sonido (escala 1.5)..."
  npx remotion render src/index.ts "$COMP" "$VIDEO" --scale=1.5 --muted
fi

# 2. la canción, cortada a la duración del vídeo y con el final apagado
DUR="$(ffprobe -v error -select_streams v:0 -show_entries format=duration -of default=nw=1:nk=1 "$VIDEO")"
[ -n "$DUR" ] || falla "no he podido leer la duración de $VIDEO."
LARGO="$(ffprobe -v error -show_entries format=duration -of default=nw=1:nk=1 "$CANCION")"
[ -n "$LARGO" ] || falla "no he podido leer la canción: $CANCION"
awk -v d="$DESDE" -v v="$DUR" -v l="$LARGO" 'BEGIN { exit !(d + v <= l + 0.05) }' ||
  falla "la canción se acaba antes que el vídeo: dura $LARGO s y hacen falta $DESDE + $DUR s. córtala desde antes o usa otra."
FIN="$(awk -v v="$DUR" -v f="$FUNDIDO" 'BEGIN { printf "%.3f", v - f }')"
CORTE="out/musica-cortada.wav"
echo "· corto la canción desde el segundo $DESDE ($DUR s)..."
ffmpeg -nostdin -y -loglevel error -ss "$DESDE" -i "$CANCION" -t "$DUR" -vn \
  -af "aformat=sample_rates=48000:channel_layouts=stereo,afade=t=out:st=${FIN}:d=${FUNDIDO},apad" -t "$DUR" -c:a pcm_s24le "$CORTE"

# 3. a -14 LUFS con el pico por debajo de -2 dBTP: primero se mide, después se ajusta
echo "· la dejo a -14 LUFS (pico -2 dBTP)..."
MED="$(ffmpeg -nostdin -hide_banner -nostats -i "$CORTE" -af "loudnorm=I=-14:TP=-2:LRA=11:print_format=json" -f null - 2>&1 | sed -n '/^{/,/^}/p')"
campo() { echo "$MED" | sed -n "s/.*\"$1\" *: *\"\([^\"]*\)\".*/\1/p"; }
[ -n "$(campo input_i)" ] || falla "loudnorm no ha podido medir la canción."
FINAL="out/musica-14lufs.wav"
ffmpeg -nostdin -y -loglevel error -i "$CORTE" \
  -af "loudnorm=I=-14:TP=-2:LRA=11:measured_I=$(campo input_i):measured_TP=$(campo input_tp):measured_LRA=$(campo input_lra):measured_thresh=$(campo input_thresh):offset=$(campo target_offset):linear=true,aresample=48000" \
  -t "$DUR" -c:a pcm_s24le "$FINAL"

# 4. se junta con el vídeo (sin -shortest)
echo "· junto vídeo y canción..."
ffmpeg -nostdin -y -loglevel error -i "$VIDEO" -i "$FINAL" -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -movflags +faststart "$SALIDA"
echo "listo: $SALIDA"
