"""Efectos del estilo «texto-cinético». trailer.py llama a momentos(plan) si el estilo trae este archivo.

Devuelve (efecto, segundo, volumen) con las mismas reglas que escenas.js, para que cada sonido caiga
en el fotograma de su acción:
  - ningún efecto al cambiar de escena: los cambios de escena
    suenan con la música y, si el guion lo pide, con un golpe
  - golpe: al empezar cada escena "lienzo" (salvo "golpe": false) y la frase "grande" (la promesa)
  - aparece: cada plano de un lienzo con "sonido": "aparece"
  - crt-off: la tele vieja que se apaga en el cierre ("apagar")
  - clic (+ seleccion si cambia de estado): cada "accion" del cursor en una captura del gancho
  - golpe: la frase "grande" (la promesa), que cae con el golpe de la canción
  - seleccion: cada vez que la caja de selección salta a un elemento ("caja")
  - aparece: cada frase de una escena de texto y el campo del enlace en el cierre
  - tecla: el enlace que se escribe solo en el cierre, una tecla cada dos letras
"""


def momentos(plan):
    G = plan.get("golpe") or 0.5
    out = []
    archivo_antes = None
    for i, e in enumerate(plan["escenas"]):
        if e.get("vista") == "lienzo" or e["tipo"] == "lienzo":
            t0 = e["inicio"]
            if e.get("golpe") is not False:
                out.append(("golpe", t0, e.get("volumen_golpe", 0.8)))
            for pd in e.get("planos", []):
                if pd.get("sonido"):
                    out.append((pd["sonido"], t0 + pd.get("en", 0), 0.55))
                for c in pd.get("clics", []):
                    out.append(("clic", t0 + c["en"], 0.7))
            continue
        if e.get("golpe") is True:  # cualquier otra escena puede pedir su golpe al empezar
            out.append(("golpe", e["inicio"], 0.8))
        if e["tipo"] == "gancho":
            for c in e["capturas"]:
                puesta = None
                for a in c.get("acciones", []):
                    t = e["inicio"] + a["golpe"] * G
                    if a.get("x") is not None:
                        out.append(("clic", t, 0.75))
                    # la caja llega a un sitio nuevo (o da un pulso si ya estaba ahí)
                    if a.get("caja"):
                        out.append(("seleccion", t, 0.5 if a.get("caja") != puesta else 0.3))
                        puesta = a.get("caja")
                    elif a.get("estado") is not None:
                        out.append(("seleccion", t + 0.06, 0.45))
        for f in e["frases"]:
            if f.get("grande"):
                out.append(("golpe", f["inicio"], 0.85))
            elif e["tipo"] in ("problema", "texto"):
                out.append(("aparece", f["inicio"], 0.4))
        if e["tipo"] == "producto":
            for c in e["capturas"]:
                archivo_antes = c.get("archivo")
                clic = None
                for a in c.get("acciones", []):
                    t = c["inicio"] + a.get("golpe", 0) * G
                    out.append(("clic", t, 0.75))
                    if a.get("estado") is not None:
                        clic = t
                if c.get("caja") and c.get("frase"):
                    t = c["frase"]["inicio"]
                    if clic is not None:
                        t = max(t, clic + 0.24)
                    out.append(("seleccion", t, 0.6))
                for s in c.get("saltos", []):
                    out.append(("seleccion", c["inicio"] + s["golpe"] * G, 0.5))
        if e["tipo"] == "cierre" and plan["app"].get("enlace"):
            txt = plan["app"]["enlace"]
            out.append(("aparece", e["inicio"] + G, 0.45))
            # lo de antes de la primera barra ya está escrito; el resto se teclea (igual que escenas.js)
            barra = txt.find("/")
            pre = barra + 1 if 0 < barra < len(txt) - 1 else 0
            desde = e["inicio"] + 1.5 * G
            paso = min(0.025, (2 * G) / max(1, len(txt) - pre))
            for k in range(0, len(txt) - pre, 2):
                out.append(("tecla", desde + k * paso, 0.28))
            out.append(("clic", desde + (len(txt) - pre) * paso + 0.12, 0.6))
        if e["tipo"] == "cierre" and e.get("apagar") is not None:
            out.append(("crt-off", e["inicio"] + e["apagar"], 0.9))
    # el guion puede limitar los efectos ("efectos_permitidos": ["clic", "aparece", "golpe", "crt-off"])
    permitidos = (plan.get("guion") or {}).get("efectos_permitidos")
    if permitidos:
        out = [m for m in out if m[0] in permitidos]
    return out
