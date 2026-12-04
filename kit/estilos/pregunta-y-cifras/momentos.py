"""Estilo pregunta-y-cifras: pone en el tiempo cada cosa que pasa y su efecto de sonido.

trailer.py llama a preparar(plan) antes de comprobar el guion. Todo cae en el pulso de la
canción ("bpm" en "sonido" de trailer.json), así que la imagen y el sonido salen de los mismos
números: escenas.js lee los tiempos de aquí y no calcula ninguno.

Escenas que entiende:
- gancho: frases[0] es la pregunta (está entera en el fotograma 0), frases[1] la parte
  resaltada; "cifras" son las cantidades que caen.
- respuesta: frases[0] el titular, frases[1] lo resaltado; capturas con "rol" principal,
  fila o estado, y "clic" (dónde pulsa el cursor).
- cierre: el nombre, frases[0] lo resaltado y el enlace.
"""


# las escenas que tiene que tener un tráiler de este estilo (trailer.py avisa si falta alguna)
TIPOS = ("gancho", "respuesta", "cierre")


def palabras(f):
    return len(f["texto"].replace("*", " ").replace("\\n", " ").split())


def preparar(plan):
    s = plan.get("sonido", {})
    bpm = float(s.get("bpm") or 120)
    P = 60.0 / bpm  # un pulso
    momentos, silencios, avisos = [], [], []
    escenas = plan["escenas"]

    def frase_en(f, t):
        f["inicio"] = round(t, 3)
        f["en"] = round(t - e["inicio"], 3)
        f["fijo"] = True

    for i, e in enumerate(escenas):
        t0, fin = e["inicio"], e["inicio"] + e["dur"]
        d = e.setdefault("datos", {})
        T = e["t"] = {"inicio": t0, "fin": fin, "pulso": P}
        fs = e["frases"]
        tipo = e["tipo"]
        hueco = float(d.get("silencio_antes") or 0)
        # efectos: ningún efecto al cambiar de escena; ese cambio lo marca la música.
        # El corte lo marca el golpe; antes de la respuesta, el silencio es silencio de verdad.

        if tipo == "gancho":
            golpe = t0 + float(d.get("resaltado_en_pulsos", 1.5)) * P
            if fs:
                frase_en(fs[0], t0)
            if len(fs) > 1:
                frase_en(fs[1], golpe)
                momentos.append(["golpe", golpe, {"volumen": 0.9}])
            cifras = d.get("cifras", [])
            quietas = min(int(d.get("cifras_quietas", 3)), len(cifras))
            caen = len(cifras) - quietas
            desde, hasta = t0 + P / 8, golpe - P / 6
            paso = (hasta - desde) / max(1, caen - 1) if caen > 1 else 0
            T["cifras"] = [t0] * quietas + [round(desde + k * paso, 3) for k in range(caen)]
            for k, tc in enumerate(T["cifras"][quietas:]):
                if k % 2 == 0:
                    momentos.append(["aparece", tc, {"volumen": 0.22}])
            T["golpe"] = golpe
            T["apagar_cifras"] = golpe + 0.1
            # el rótulo sobre las cifras apagadas ("13 pagos"), medio pulso después del golpe
            if d.get("titulo_cifras"):
                T["titulo_cifras"] = round(golpe + P / 2, 3)
                momentos.append(["aparece", T["titulo_cifras"], {"volumen": 0.4}])

        elif tipo == "respuesta":
            res = t0 + float(d.get("resaltado_en_pulsos", 1)) * P
            if fs:
                frase_en(fs[0], t0)
            if len(fs) > 1:
                frase_en(fs[1], res)
                momentos.append(["aparece", res, {"volumen": 0.75}])
            if d.get("golpe_al_entrar"):
                momentos.append(["golpe", t0, {"volumen": 0.95, "pico": 0.5, "desde": 0.48} if hueco else {"volumen": 0.85}])
            T["resaltado"] = res
            filas = estados = 0
            for c in e["capturas"]:
                cd = c.get("datos", {})
                rol = cd.get("rol", "principal")
                if "pulso" in cd:
                    tc = t0 + float(cd["pulso"]) * P
                elif rol == "fila":
                    tc = t0 + (2 + 0.5 * filas) * P
                elif rol == "estado":
                    tc = t0 + (3 + 2 * estados) * P if estados else t0
                else:
                    tc = t0
                if rol == "fila":
                    filas += 1
                    momentos.append(["aparece", tc, {"volumen": 0.45}])
                if rol == "estado":
                    if estados:
                        momentos.append(["clic", tc, {"volumen": 0.55}])
                    estados += 1
                c["en_t"] = round(tc, 3)
            if d.get("clic"):
                tc = t0 + float(d["clic"].get("pulso", 6)) * P
                T["clic"] = round(tc, 3)
                momentos.append(["clic", tc, {"volumen": 0.7}])

        elif tipo == "cierre":
            T["nombre"] = t0
            momentos.append(["golpe", t0, {"volumen": 0.8}])
            res = t0 + float(d.get("resaltado_en_pulsos", 1)) * P
            if fs:
                frase_en(fs[0], res)
                momentos.append(["aparece", res, {"volumen": 0.6}])
            T["enlace"] = round(t0 + float(d.get("enlace_en_pulsos", 1.5)) * P, 3)
            if T["enlace"] > t0 + 0.01:  # si sale con el nombre, ya suena el golpe
                momentos.append(["aparece", T["enlace"], {"volumen": 0.5}])
            # el cursor sobre el enlace solo si se pide: si no pulsa nada que cambie, sobra
            if d.get("clic_enlace"):
                T["clic"] = round(t0 + 3.5 * P, 3)
                if T["clic"] < fin - 0.3:
                    momentos.append(["clic", T["clic"], {"volumen": 0.7}])

        # un silencio corto antes de la escena que responde: ahí la música se calla y entra el golpe
        sig = escenas[i + 1] if i + 1 < len(escenas) else None
        if sig and sig.get("datos", {}).get("silencio_antes"):
            hueco = float(sig["datos"]["silencio_antes"])
            silencios.append([round(fin - hueco, 3), round(fin, 3)])

        # cada texto, el tiempo justo: máx(1,5 s; 1 s + 0,3 s por palabra) hasta que acaba su escena
        for f in fs:
            visto = fin - f["inicio"]
            hace_falta = max(1.5, 1.0 + 0.3 * palabras(f))
            if visto + 0.05 < hace_falta:
                avisos.append(f"«{f['texto']}» se ve {visto:.2f} s y necesita {hace_falta:.2f} s")

    for a in avisos:
        print("⚠ estilo: " + a)
    return {"momentos": momentos, "silencios": silencios, "pulso": P}
