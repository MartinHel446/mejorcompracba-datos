import hashlib, json, os, re, subprocess, sys
from datetime import date

# Reglas de publicación (nov. 2026): solo 10 barrios, vencimiento a 45 días y dudosas al panel. Sin tope en el sitio (desde el 02/12/2026).
BARRIOS_SITIO = ["Nueva Córdoba", "General Paz", "Centro", "Güemes", "Alberdi", "Alto Alberdi", "Cofico", "Alta Córdoba", "Manantiales", "Docta"]
DIAS_VENCE = 45
TOPE = None           # None = sin tope: entran todas las que cumplen
DESC_DUDOSO = -50      # descuento más fuerte que esto: a revisar
RENTA_DUDOSA = 15      # renta bruta estimada mayor a esto: a revisar
NETO = 0.8367
ZONA_R = 350           # radio en metros del círculo de zona aproximada

INTERNOS = {"url","fuente","activa","motivoBaja","fechaBaja","verificadaEl","camposManuales","editadoEl","bajaManual","reactivadaManual","amobladaFuente","forzarSitio","dudaM2","m2Fuente","lat","lng","geoFuente","precioInicial","fechaPrimeraVez","m2Calculo"}
def codigo(i): return "bm-" + hashlib.sha1(i.encode("utf-8")).hexdigest()[:6]
def cuadra(m):
    n = int(m.group(2)); return f"{m.group(1)} " + ("primera cuadra" if n < 100 else f"al {n // 100 * 100}")
def titulo_publico(t):
    p = t.split(" · ", 1); c = re.sub(r"^(.*\D)\s(?:al\s)?(\d{2,5})$", cuadra, p[0].strip()); return " · ".join([c] + p[1:])
def publico(p):
    q = {k: v for k, v in p.items() if k not in INTERNOS and v is not None and (v is not False or k == "verificada")}
    q["id"] = codigo(p["id"]); q["titulo"] = titulo_publico(p["titulo"]); q["verificada"] = bool(p.get("verificada")); return q
def zona(p, centros):
    """Zona aproximada para el mapa: punto desplazado entre 120 y 250 m al azar (fijo por propiedad), nunca la dirección."""
    import math
    if isinstance(p.get("lat"), (int, float)) and isinstance(p.get("lng"), (int, float)):
        h = hashlib.sha1(("zona-" + p["id"]).encode("utf-8")).digest()
        ang = h[0] / 255 * 2 * math.pi; dist = 120 + h[1] / 255 * 130
        lat = p["lat"] + dist * math.cos(ang) / 111320; lng = p["lng"] + dist * math.sin(ang) / (111320 * math.cos(math.radians(p["lat"])))
        return {"lat": round(lat, 4), "lng": round(lng, 4), "r": ZONA_R}
    c = centros.get(p.get("barrio"))
    return {"lat": round(c[0], 4), "lng": round(c[1], 4), "r": 900} if c else None
CLAVE_ENLACES = os.path.join(os.path.dirname(os.path.abspath(__file__)), "clave-enlaces.pub.pem")
def cifrar_enlace(url):
    """Cifra el link del aviso con la clave pública del repo (RSA-OAEP SHA-256). Solo la función del sitio,
    con la clave privada guardada en Vercel, lo puede leer, y lo entrega después de que la persona deja sus datos."""
    if not url or not os.path.exists(CLAVE_ENLACES): return None
    try:
        r = subprocess.run(["openssl", "pkeyutl", "-encrypt", "-pubin", "-inkey", CLAVE_ENLACES, "-pkeyopt", "rsa_padding_mode:oaep",
                            "-pkeyopt", "rsa_oaep_md:sha256", "-pkeyopt", "rsa_mgf1_md:sha256"], input=url.encode("utf-8"), capture_output=True, check=True)
        return r.stdout.hex()  # hex: no puede formar "http" ni nombres de portales
    except Exception:
        return None
def publico_ext(p, centros):
    q = publico(p)
    e = cifrar_enlace((p.get("url") or "").split("#")[0])
    if e: q["enlace"] = e
    if p.get("m2Calculo") and p.get("m2Calculo") != p.get("m2"): q["m2Calculo"] = p["m2Calculo"]
    if p.get("precioInicial") and p.get("precio") and p["precioInicial"] > p["precio"]: q["precioInicial"] = p["precioInicial"]
    if p.get("fechaPrimeraVez") and p.get("fechaPrimeraVez") != p.get("alta"): q["fechaPrimeraVez"] = p["fechaPrimeraVez"]
    z = zona(p, centros)
    if z: q["zona"] = z
    return q
def baja(p): return {"id": codigo(p["id"]), "barrio": p.get("barrio"), "tipo": p.get("tipo")}

def iso(d): return date.fromisoformat(str(d)[:10])
def descuento(p): return (p["usdm2"] / p["mediana"] - 1) * 100 if p.get("usdm2") and p.get("mediana") else None
def renta_bruta(p, tc): return p["alquilerARS"] * 12 / tc / p["precio"] * 100 if p.get("alquilerARS") and tc and p.get("precio") else None
def protegida(p): return bool(p.get("verificada") or p.get("reactivadaManual") or p.get("forzarSitio") or p.get("camposManuales"))
def fija(p): return bool(p.get("verificada") or p.get("forzarSitio"))
def puntaje(p, tc, hoy):
    d = descuento(p); sd = min(max(-(d or 0), 0), 50) / 50
    rb = renta_bruta(p, tc); sr = min(max(rb * NETO, 0), 10) / 10 if rb is not None else sd
    edad = (hoy - iso(p["alta"])).days if p.get("alta") else DIAS_VENCE
    sn = max(0.0, 1 - edad / DIAS_VENCE)
    return 0.5 * sd + 0.3 * sr + 0.2 * sn

def estados(props, tc, hoy):
    """Devuelve {id: estado}: sitio | espera | revisar | vencida | fuera | baja."""
    est, cand = {}, []
    for p in props:
        if p.get("activa") is False: est[p["id"]] = "baja"; continue
        if p.get("barrio") not in BARRIOS_SITIO: est[p["id"]] = "fuera"; continue
        if not protegida(p):
            if p.get("alta") and (hoy - iso(p["alta"])).days > DIAS_VENCE: est[p["id"]] = "vencida"; continue
            d, rb = descuento(p), renta_bruta(p, tc)
            if (d is not None and d < DESC_DUDOSO) or (rb is not None and rb > RENTA_DUDOSA) or p.get("dudaM2"): est[p["id"]] = "revisar"; continue
        cand.append(p)
    fijas = [p for p in cand if fija(p)]
    resto = sorted([p for p in cand if not fija(p)], key=lambda p: -puntaje(p, tc, hoy))
    lugar = len(resto) if TOPE is None else max(0, TOPE - len(fijas))
    for p in fijas + resto[:lugar]: est[p["id"]] = "sitio"
    for p in resto[lugar:]: est[p["id"]] = "espera"
    return est

if __name__ == "__main__":
    src = json.load(open(sys.argv[1], encoding="utf-8"))
    dd, mm, yy = src["actualizado"].split("/"); hoy = date(int(yy), int(mm), int(dd))
    est = estados(src["propiedades"], src["tipoCambio"], hoy)
    centros = (src.get("referencias") or {}).get("_centrosBarrio") or {}
    props = sorted([publico_ext(p, centros) for p in src["propiedades"] if est[p["id"]] == "sitio"], key=lambda p: p["id"])
    # Todo lo que no está en el sitio va a bajas: así su ficha redirige (a la página del barrio, o a la home si el barrio ya no está).
    bajas = sorted([baja(p) for p in src["propiedades"] if est[p["id"]] != "sitio"], key=lambda p: p["id"])
    ref = {k: v for k, v in (src.get("referencias") or {}).items() if not k.startswith("_")}
    if isinstance(ref.get("roomix"), dict): ref["roomix"] = {k: v for k, v in ref["roomix"].items() if not k.startswith("_")}
    j = lambda o: json.dumps(o, ensure_ascii=False, separators=(",", ":"))
    head = j({"actualizado": src["actualizado"], "tipoCambio": src["tipoCambio"]})[:-1]
    open(sys.argv[2], "w", encoding="utf-8").write(head + ',"referencias":' + j(ref) + ',"bajas":' + j(bajas) + ',"propiedades":[\n' + ",\n".join(j(p) for p in props) + "\n]}\n")
    if len(sys.argv) > 3: json.dump(est, open(sys.argv[3], "w", encoding="utf-8"), ensure_ascii=False, indent=0)
    from collections import Counter
    print(dict(Counter(est.values())))
