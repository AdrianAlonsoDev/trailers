#!/usr/bin/env python3
"""Autoprompter: una web local para grabar la voz del tráiler frase a frase.

Lee las frases del trailer.json de la carpeta que le digas, te enseña una cada vez, graba,
te avisa si la toma no cabe en el tiempo de su escena y guarda la que elijas.

Uso, desde la carpeta del kit:
  python3 grabar-voz/servidor.py mi-app             y abre http://localhost:8765
  PORT=8800 python3 grabar-voz/servidor.py ejemplos/demo

Las tomas se guardan en <carpeta>/voz/tomas/ y las elegidas en voz/tomas/elegidas.json.
Después, procesar_tomas.py las limpia y deja voz/<id>.wav, que es lo que usa el tráiler.
Solo escucha en 127.0.0.1: no se ve desde otros ordenadores.
"""
import importlib.util
import json
import os
import re
import sys
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, urlparse

AQUI = Path(__file__).resolve().parent
PLANTILLA = AQUI.parent / "plantilla"
ID = re.compile(r"^[A-Za-z0-9_-]{1,24}$")

spec = importlib.util.spec_from_file_location("trailer", PLANTILLA / "trailer.py")
trailer = importlib.util.module_from_spec(spec)
spec.loader.exec_module(trailer)

CARPETA = Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else PLANTILLA
if not (CARPETA / "trailer.json").exists():
    sys.exit(f"no hay trailer.json en {CARPETA}")
TOMAS = CARPETA / "voz" / "tomas"
TOMAS.mkdir(parents=True, exist_ok=True)
ELEGIDAS = TOMAS / "elegidas.json"


def elegidas():
    return json.loads(ELEGIDAS.read_text()) if ELEGIDAS.exists() else {}


def frases():
    plan, todas, avisos, errores = trailer.cargar(CARPETA)
    return {
        "app": plan["app"].get("nombre", ""),
        "carpeta": os.path.relpath(CARPETA, AQUI.parent),
        "frases": [{k: f[k] for k in ("id", "texto", "inicio", "max", "tipo")} for f in todas],
        "elegidas": elegidas(),
    }


class Web(SimpleHTTPRequestHandler):
    def __init__(self, *a, **k):
        super().__init__(*a, directory=str(AQUI), **k)

    def log_message(self, *a):
        pass

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def _json(self, obj, code=200):
        body = json.dumps(obj, ensure_ascii=False).encode()
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        u = urlparse(self.path)
        if u.path in ("/", "/index.html"):
            self.path = "/grabar.html"
            return super().do_GET()
        if u.path == "/api/frases":
            try:
                return self._json(frases())
            except trailer.Fallo as e:
                return self._json({"error": str(e)}, 400)
        if u.path.startswith("/fuentes/"):
            f = PLANTILLA / "fuentes" / Path(u.path).name
            if f.exists():
                data = f.read_bytes()
                self.send_response(200)
                self.send_header("Content-Type", "font/woff2")
                self.send_header("Content-Length", str(len(data)))
                self.end_headers()
                return self.wfile.write(data)
        if u.path == "/grabar.html":
            return super().do_GET()
        return self._json({"error": "ruta"}, 404)

    def do_POST(self):
        u = urlparse(self.path)
        q = {k: v[0] for k, v in parse_qs(u.query).items()}
        fid = q.get("id", "")
        if not ID.match(fid):
            return self._json({"error": "id"}, 400)
        if u.path == "/api/toma":
            data = self.rfile.read(int(self.headers.get("Content-Length", 0)))
            n = 1 + len(list(TOMAS.glob(f"{fid}-*.webm")))
            (TOMAS / f"{fid}-{n}.webm").write_bytes(data)
            return self._json({"id": fid, "toma": n})
        if u.path == "/api/elegir":
            e = elegidas()
            e[fid] = int(q.get("toma", 0))
            ELEGIDAS.write_text(json.dumps(e, indent=1))
            return self._json(e)
        return self._json({"error": "ruta"}, 404)


if __name__ == "__main__":
    port = int(os.environ.get("PORT", 8765))
    print(f"Grabar la voz de {CARPETA.name}: http://localhost:{port}", flush=True)
    ThreadingHTTPServer(("127.0.0.1", port), Web).serve_forever()
