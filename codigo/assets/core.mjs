// Render compartido: lo usa el servidor (api/render.js) para escribir el HTML
// y el navegador (assets/app.mjs) para refiltrar y reordenar sin recargar.

export const SITE = "https://www.mejorcompracba.com";
export const WA = "5493512356366";
export const TEL = "+54 9 351 235-6366";
export const TIPOS = { depto: "Departamentos", casa: "Casas", terreno: "Terrenos" };
export const TIPO_SLUG = { depto: "departamentos", casa: "casas", terreno: "terrenos" };
export const SLUG_TIPO = { departamentos: "depto", casas: "casa", terrenos: "terreno" };
export const BARRIOS = ["Nueva Córdoba", "General Paz", "Centro", "Güemes", "Alberdi", "Alto Alberdi", "Cofico", "Alta Córdoba", "Manantiales", "Docta"];

export const WA_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.6-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 0 0 1.8-1.2 2.2 2.2 0 0 0 .1-1.2c-.1-.1-.3-.2-.5-.3Z"/></svg>';
export const CK = '<svg class="ck" viewBox="18 30 30 22" fill="none" aria-hidden="true"><path d="M22 40 L29.5 47.5 L43 34" stroke="currentColor" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg>';

export const esc = (s) => String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
export const fmtUSD = (n) => n == null ? "—" : "USD " + Math.round(n).toLocaleString("es-AR");
export const fmtNum = (n) => n == null ? "—" : Math.round(n).toLocaleString("es-AR");
export const fmtPct = (n, d = 1) => n == null || !isFinite(n) ? "—" : n.toLocaleString("es-AR", { minimumFractionDigits: d, maximumFractionDigits: d }) + "%";
export const slugify = (s) => String(s).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

export const esBarrio = (b) => BARRIOS.includes(b);
export const barrioPath = (b) => "/" + slugify(b);
export const tipoPath = (b, t) => barrioPath(b) + "/" + TIPO_SLUG[t];
export const barrioDeSlug = (s) => BARRIOS.find((b) => slugify(b) === s) || null;

const dormTxt = (n) => n + " dormitorio" + (n === 1 ? "" : "s");
// "Departamento 2 dormitorios en Nueva Córdoba": se usa en H1, títulos y alt.
export function tipoNombre(p) {
  if (p.tipo === "depto") return p.dorm === 0 ? "Monoambiente" : "Departamento" + (p.dorm ? " " + dormTxt(p.dorm) : "");
  if (p.tipo === "casa") return "Casa" + (p.dorm ? " " + dormTxt(p.dorm) : "");
  return "Terreno" + (p.m2 ? " de " + fmtNum(p.m2) + " m²" : "");
}
export const nombreProp = (p) => tipoNombre(p) + " en " + p.barrio;
export function propPath(p) {
  const t = p.tipo === "depto" ? (p.dorm === 0 ? "monoambiente" : "departamento" + (p.dorm ? "-" + p.dorm + "-dorm" : ""))
    : p.tipo === "casa" ? "casa" + (p.dorm ? "-" + p.dorm + "-dorm" : "") : "terreno" + (p.m2 ? "-" + Math.round(p.m2) + "-m2" : "");
  return "/propiedad/" + t + "-" + slugify(p.barrio) + "-" + p.id;
}
export const propURL = (p) => SITE + propPath(p);

export const rentaDe = (p, alq, ctx) => (!alq || !ctx.tc || !p.precio) ? null : (alq * 12 / ctx.tc) / p.precio * 100;
export const renta = (p, ctx) => rentaDe(p, p.alquilerARS, ctx);
// Renta neta estimada: descuenta 1 mes de vacancia por año y 8% de administración. No descuenta impuestos
// (dependen de la valuación fiscal) ni expensas ordinarias (normalmente las paga el inquilino).
export const VACANCIA = 1 / 12, ADMIN = 0.08, FACTOR_NETO = 1 - VACANCIA - ADMIN;
export const netaDe = (p, alq, ctx) => { const r = rentaDe(p, alq, ctx); return r == null ? null : r * FACTOR_NETO; };
export const neta = (p, ctx) => netaDe(p, p.alquilerARS, ctx);
// Renta neta sobre la inversión total: precio + 7% de gastos de compra (escritura, comisión y sellos).
export const GASTOS_COMPRA = 0.07;
export const netaTotal = (p, ctx) => { const r = neta(p, ctx); return r == null ? null : r / (1 + GASTOS_COMPRA); };
export const recupero = (p, ctx) => { const r = netaTotal(p, ctx); return r && r > 0 ? 100 / r : null; };
export const recuperoTxt = (p, ctx) => { const a = recupero(p, ctx); return a == null ? "—" : "≈ " + Math.round(a) + " años"; };
// Historia del aviso: cuánto bajó desde que lo publiqué y hace cuántos días.
export const bajoPct = (p) => p.precioInicial && p.precio && p.precioInicial > p.precio ? (p.precio / p.precioInicial - 1) * 100 : null;
export const diasPublicada = (p, ctx) => { const f = p.fechaPrimeraVez || p.alta; if (!f || !ctx.hoyISO) return null; return Math.max(0, Math.round((Date.parse(ctx.hoyISO) - Date.parse(f)) / 864e5)); };
export const diasTxt = (n) => n == null ? "" : n === 0 ? "hoy" : n === 1 ? "hace 1 día" : `hace ${n} días`;
export const m2Calc = (p) => p.m2Calculo || p.m2;
export function invHTML(p, ctx) {
  if (p.tipo === "terreno" || neta(p, ctx) == null) return "";
  return `<div class="ref inv">Renta neta s/ inversión total <b>${fmtPct(netaTotal(p, ctx))}</b> · recupero estimado <b>${recuperoTxt(p, ctx)}</b></div>`;
}
export const DOC_TXT = { escritura: "Con escritura", boleto: "Boleto", posesion: "Posesión" };
export const ENERGIA_TXT = { gas: "Gas natural", electrico: "Todo eléctrico" };
export const WARN_TXT = "Dato a confirmar";
export const WARN_TIP = "Hay un dato del aviso que conviene confirmar antes de ofertar. Te lo confirmo por WhatsApp.";
export const chipsHTML = (p, ctx, lista) => (esNueva(p, ctx) ? '<span class="chip new">Nueva</span>' : "") +
  (bajoPct(p) != null && bajoPct(p) <= -1 ? `<span class="chip down">Bajó ${Math.abs(Math.round(bajoPct(p)))}%</span>` : "") + (p.alquilada || p.alquilerReal ? '<span class="chip rent">Alquilada</span>' : "") + (p.revisar && !lista ? `<span class="chip warn" title="${WARN_TIP}">${WARN_TXT}</span>` : "") +
  (p.antiguedad === 0 ? '<span class="chip old">A estrenar</span>' : p.antiguedad >= 40 ? `<span class="chip old">${p.antiguedad} años</span>` : "") + extraChips(p);
export const warnHTML = (p) => p.revisar ? `<p class="alert"><b>${WARN_TXT}:</b> ${esc(p.revisar)}. <span class="k">Te lo confirmo por WhatsApp antes de que visites.</span></p>` : "";
const extraChips = (p) => (DOC_TXT[p.documentacion] ? `<span class="chip old">${DOC_TXT[p.documentacion]}</span>` : "") + (ENERGIA_TXT[p.energia] ? `<span class="chip old">${ENERGIA_TXT[p.energia]}</span>` : "") + (p.amoblada === true ? '<span class="chip old">Amoblada</span>' : "");
export const descuento = (p) => (!p.usdm2 || !p.mediana) ? null : (p.usdm2 / p.mediana - 1) * 100;
export const discTxt = (d) => d == null ? "—" : (d > 0 ? "+" : "−") + Math.abs(Math.round(d)) + "%";
const refShort = (p) => (p.refTexto || "su zona") + (p.mediana ? ` · USD ${Math.round(p.mediana).toLocaleString("es-AR")}/m²` : "");
const esNueva = (p, ctx) => ctx.hoyISO && p.alta === ctx.hoyISO;

export const waGeneral = () => `https://wa.me/${WA}?text=${encodeURIComponent("Hola Martín, vi tu página de oportunidades en Córdoba y me gustaría consultarte.")}`;
export const waBarrio = (b) => `https://wa.me/${WA}?text=${encodeURIComponent(`Hola Martín, vi tu página de oportunidades en ${b} y me gustaría que me avises cuando entre una.`)}`;
export const waRefac = () => `https://wa.me/${WA}?text=${encodeURIComponent("Hola Martín, busco una propiedad para refaccionar en Córdoba. ¿Me avisás cuando entre una?")}`;
export const waProp = (p) => `https://wa.me/${WA}?text=${encodeURIComponent(`Hola Martín, me interesa esta oportunidad: ${p.titulo} (${p.barrio}) – ${fmtUSD(p.precio)}. Código ${p.id.toUpperCase()}.\n${propURL(p)}`)}`;

// ---------- Mi consulta: varias propiedades en un solo mensaje ----------
export const MAX_CONSULTA = 10;
const COPY_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/></svg>';
export { COPY_SVG };
export const codigo = (p) => String(p.id).toUpperCase();
// Botón para sumar la propiedad a "Mi consulta" (se muestra solo cuando el JavaScript está activo).
export const pickBtn = (p, compact) => `<button type="button" class="pick${compact ? " pick-c" : ""}" data-pick="${esc(p.id)}" data-t="${esc(p.titulo)}" data-b="${esc(p.barrio)}" data-p="${p.precio ?? ""}" data-u="${esc(propPath(p))}" aria-pressed="false" aria-label="Agregar ${esc(codigo(p))} a mi consulta"><span class="pk-add" aria-hidden="true">${compact ? "+" : "+ Agregar a mi consulta"}</span><span class="pk-ok" aria-hidden="true">${compact ? "✓" : "✓ Agregada"}</span></button>`;
// Código BM con un toque para copiar.
export const codeBtn = (p) => `<button type="button" class="code-btn" data-copycode="${esc(codigo(p))}" aria-label="Copiar código ${esc(codigo(p))}"><span class="cb-k">Código</span><b class="cb-v">${esc(codigo(p))}</b>${COPY_SVG}</button>`;
// Mensaje único con todas las elegidas. Si queda muy largo, acorta títulos pero mantiene código y link.
export function waConsulta(list) {
  const corta = (s, n) => !n || s.length <= n ? s : s.slice(0, n - 1).trimEnd() + "…";
  let txt = "";
  for (const n of [0, 60, 40, 24]) {
    txt = `Hola Martín, me ${list.length === 1 ? "interesa esta oportunidad" : "interesan estas oportunidades"}:\n` +
      list.map((x, i) => `${i + 1}) ${String(x.id).toUpperCase()} · ${corta(x.t || "", n)} (${x.b || ""}) – ${x.p ? fmtUSD(Number(x.p)) : "precio a consultar"} – ${SITE}${x.u || ""}`).join("\n");
    if (encodeURIComponent(txt).length < 3800) break;
  }
  return `https://wa.me/${WA}?text=${encodeURIComponent(txt)}`;
}

// Alerta: tipo, varios barrios, dormitorios (0-3, 3 = "3 o más") y presupuesto mínimo/máximo.
// El mensaje termina con una línea #ALERTA que el panel de Martín lee para cargar la alerta sin tipear.
// Acepta también el formato viejo ({ barrio, presupuesto }).
export function alertaCriterio(o = {}) {
  const tipo = TIPOS[o.tipo] ? o.tipo : null;
  const barrios = [...new Set((o.barrios || (o.barrio ? [o.barrio] : [])).filter(Boolean))];
  const dorms = tipo === "terreno" ? [] : [...new Set((o.dorms || []).map(Number).filter((n) => [0, 1, 2, 3].includes(n)))].sort((a, b) => a - b);
  let min = Number(o.min) > 0 ? Math.round(Number(o.min)) : null, max = Number(o.max || o.presupuesto) > 0 ? Math.round(Number(o.max || o.presupuesto)) : null;
  if (min && max && min > max) [min, max] = [max, min];
  return { tipo, barrios, dorms, min, max };
}
export const alertaCodigo = (c) => `#ALERTA tipo=${c.tipo || ""};barrios=${c.barrios.join(",")};dorms=${c.dorms.join(",")};min=${c.min || ""};max=${c.max || ""}`;
const DORM_AL = { 0: "monoambiente", 1: "1 dormitorio", 2: "2 dormitorios", 3: "3 o más dormitorios" };
const listaO = (a, y) => a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + ` ${y} ` + a[a.length - 1];
export function waAlerta(o = {}) {
  const c = alertaCriterio(o);
  const que = (c.tipo ? TIPOS[c.tipo].toLowerCase() : "propiedades") + (c.dorms.length ? ` (${listaO(c.dorms.map((d) => DORM_AL[d]), "o")})` : "");
  const donde = c.barrios.length ? " en " + listaO(c.barrios, "o") : " en Córdoba Capital";
  const precio = c.min && c.max ? `, de ${fmtUSD(c.min)} a ${fmtUSD(c.max)}` : c.max ? `, hasta ${fmtUSD(c.max)}` : c.min ? `, desde ${fmtUSD(c.min)}` : "";
  const txt = `Hola Martín, quiero que me avises cuando entre una oportunidad: ${que}${donde}${precio}. Acepto que me contactes por WhatsApp con oportunidades y puedo pedir la baja cuando quiera.\n\n${alertaCodigo(c)}`;
  return `https://wa.me/${WA}?text=${encodeURIComponent(txt)}`;
}

export function stats(items) {
  const ds = items.map(descuento).filter((d) => d != null && d < 0);
  return {
    total: items.length,
    verif: items.filter((p) => p.verificada).length,
    desc: ds.length ? "−" + Math.round(Math.abs(ds.reduce((a, b) => a + b, 0) / ds.length)) + "%" : "—",
  };
}

// Texto sin tildes ni mayúsculas, para buscar.
export const norm = (s) => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
export const PAGE = 12;
export const DORM_TXT = { 0: "Monoambiente", 1: "1 dormitorio", 2: "2 dormitorios", 3: "3 o más dormitorios" };
export const INGRESOS = [1, 7, 15, 30];
export const INGRESO_TXT = { 1: "Ingresaron hoy", 7: "Ingresaron en los últimos 7 días", 15: "Ingresaron en los últimos 15 días", 30: "Ingresaron en los últimos 30 días" };
export const HASTA = [40000, 60000, 80000, 100000, 150000, 200000, 300000];
export const HASTA_M2 = [600, 800, 1000, 1200, 1500, 2000];
export const fmtM2 = (v) => "USD " + fmtNum(v) + "/m²";

// ---------- Buscador en lenguaje natural ----------
// Interpreta lo que escribe el cliente ("2 dormitorios en Nueva Córdoba hasta 90 mil con renta") con reglas fijas,
// en el navegador y en el servidor, sin llamar a ninguna API. Lo que no entiende lo busca como código o calle.
const NUMS = { un: 1, uno: 1, una: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6 };
const N1 = "(\\d|un|uno|una|dos|tres|cuatro|cinco|seis)";
const DORMW = "(dormitorios?|dorms?\\.?|habitaciones?|hab\\.?|cuartos?|piezas?|ambientes?|amb\\.?)";
const CUR = "(?:usd|u\\$s|us\\$|u\\$d|uss|dolares|dolar|dls|\\$)";
const NUM = "(\\d{1,3}(?:[.,]\\d{3})+|\\d+(?:[.,]\\d+)?)";
const MULT = "(mil|k|lucas|millones|millon)";
const NO_DORM = "(?!\\s*(?:dorm|hab|amb|cuarto|pieza|m2|mts|metros|m²))";
const AMT = `(?:${CUR}\\s*)?${NUM}\\s*${MULT}?\\b${NO_DORM}(?:\\s*${CUR})?`;
const BARRIO_RX = [
  ["alto\\s+alberdi", "Alto Alberdi"], ["alta\\s+(?:cordoba|cba)", "Alta Córdoba"],
  ["(?:nueva|nva\\.?)\\s*(?:cordoba|cba)", "Nueva Córdoba"], ["(?:general|gral\\.?)\\s*paz", "General Paz"],
  ["micro\\s*centro|centro", "Centro"], ["guemes", "Güemes"], ["alberdi", "Alberdi"], ["cofico", "Cofico"],
  ["manantiales", "Manantiales"], ["docta", "Docta"],
];
const PALABRAS_VACIAS = new Set(("busco buscando quiero queria necesito estoy me nos interesa interesan gustaria tienen tenes hay algo alguna algun " +
  "un una unos unas el la los las lo de del en por para con sin y o a al que cerca zona barrio barrios cordoba cba capital ciudad " +
  "propiedad propiedades inmueble inmuebles opcion opciones oportunidad oportunidades venta vendo comprar compra invertir inversion inversor " +
  "precio presupuesto plata usd dolares dolar mil maximo minimo hasta desde mas menos ideal tipo bueno buena barato barata economico economica " +
  "lindo linda nuevo nueva grande chico chica dormitorio dormitorios ambiente ambientes muy bien ver si renta rentabilidad alquilar alquiler rentar verificada verificadas verificado verificados m2 mts metros metro cuadrados").split(" "));
const TIPO_TXT = { depto: "Departamento", casa: "Casa", terreno: "Terreno" };
const DORM_CHIP = { 0: "Monoambiente", 1: "1 dormitorio", 2: "2 dormitorios", 3: "3 o más dormitorios" };

function monto(n, mult, enPrecio = true) {
  let s = String(n);
  if (/^\d{1,3}([.,]\d{3})+$/.test(s)) s = s.replace(/[.,]/g, ""); else s = s.replace(",", ".");
  let v = Number(s);
  if (!isFinite(v)) return null;
  if (mult === "millon" || mult === "millones") v *= 1e6;
  else if (mult) v *= 1000;
  else if (enPrecio && v < 1000) v *= 1000;
  return Math.round(v);
}
const dormsLabel = (ds) => {
  if (ds.length === 1) return DORM_CHIP[ds[0]];
  const hastaTres = ds[ds.length - 1] === 3 && ds.every((d, i) => i === 0 || d === ds[i - 1] + 1);
  if (hastaTres) return ds[0] === 0 ? "Cualquier cantidad de dormitorios" : `${ds[0]} o más dormitorios`;
  return ds.map((d) => d === 0 ? "monoambiente" : String(d)).join(" o ").replace(/^m/, "M") + (ds.some((d) => d > 0) ? " dormitorios" : "");
};
const nDorm = (x) => NUMS[x] ?? Number(x);
const dormDe = (n, palabra) => Math.max(0, Math.min(3, /^amb/.test(palabra) ? n - 1 : n));

export function interpretarBusqueda(texto) {
  const orig = String(texto || "").normalize("NFC");
  const t0 = norm(orig);
  let t = t0;
  const r = { tipo: null, barrios: [], dorms: [], precioMin: null, precioMax: null, soloRenta: false, soloRefac: false, soloAmob: false, soloVerif: false, m2Max: null, codigo: null, palabras: [], texto: "", partes: [] };
  // Cada regla marca lo que entendió (y lo borra del texto, para que no se interprete dos veces).
  const regla = (rx, fn) => {
    const re = new RegExp(rx, "g");
    t = t.replace(re, (...m) => {
      const off = m[m.length - 2], full = m[0];
      const pt = fn(m.slice(1, -2));
      if (pt === false) return full;
      if (pt) r.partes.push({ ...pt, rangos: [...(pt.k === "precio" ? r._prevPrecio || [] : []), [off, off + full.length]] });
      return " ".repeat(full.length);
    });
  };
  const fmtM = (v) => "USD " + v.toLocaleString("es-AR");
  const setPrecio = (min, max) => {
    if (min && max && min > max) [min, max] = [max, min];
    r.precioMin = min || null; r.precioMax = max || null;
    r._prevPrecio = r.partes.filter((p) => p.k === "precio").flatMap((p) => p.rangos);
    r.partes = r.partes.filter((p) => p.k !== "precio");
    return { k: "precio", label: min && max ? `${fmtM(min)} a ${fmtM(max)}` : max ? `Hasta ${fmtM(max)}` : `Desde ${fmtM(min)}` };
  };
  regla("\\bbm[-\\s]?([0-9a-f]{6})\\b", ([c]) => { r.codigo = c; return { k: "codigo", label: "BM-" + c.toUpperCase() }; });
  // Precio por m²: "hasta 1000 el m2", "menos de 1200 usd/m2", "m2 a menos de 1000".
  const M2W = "(?:m2|m²|mt2|mts2|metros?\\s+cuadrados?|metro)";
  const NUMM2 = "(\\d{1,2}[.,]\\d{3}|\\d{3,5})";
  const setM2 = (v) => { if (!(v >= 100 && v <= 20000)) return false; r.m2Max = v; r.partes = r.partes.filter((p) => p.k !== "m2"); return { k: "m2", label: "Hasta " + fmtM2(v) }; };
  regla(`\\b(?:(?:hasta|menos\\s+de|maximo|max\\.?|no\\s+mas\\s+de|debajo\\s+de|por\\s+debajo\\s+de|a)\\s+)?(?:${CUR}\\s*)?${NUMM2}\\s*(?:${CUR}\\s*)?(?:/|x|el|por(?:\\s+el)?|cada)\\s*${M2W}\\b`, ([a]) => setM2(monto(a, null, false)));
  regla(`\\b(?:precio\\s+(?:del?|por)\\s+)?${M2W}\\s+(?:a\\s+|de\\s+|en\\s+)?(?:hasta|menos\\s+de|maximo|max\\.?|debajo\\s+de)\\s+(?:${CUR}\\s*)?${NUMM2}(?:\\s*${CUR})?`, ([a]) => setM2(monto(a, null, false)));
  regla(`\\bentre\\s+${AMT}\\s+(?:y|a)\\s+${AMT}`, ([a, ma, b, mb]) => setPrecio(monto(a, ma || mb), monto(b, mb)));
  regla(`\\b(?:de|desde)\\s+${AMT}\\s+(?:a|hasta)\\s+${AMT}`, ([a, ma, b, mb]) => setPrecio(monto(a, ma || mb), monto(b, mb)));
  regla(`\\b(?:hasta|menos\\s+de|maximo|max\\.?|no\\s+mas\\s+de|tope(?:\\s+de)?|por\\s+debajo\\s+de|debajo\\s+de|a\\s+lo\\s+sumo|presupuesto(?:\\s+de)?(?:\\s+hasta)?|con)\\s+${AMT}`,
    ([a, m]) => setPrecio(r.precioMin, monto(a, m)));
  regla(`\\b(?:desde|mas\\s+de|minimo|min\\.?|a\\s+partir\\s+de|arriba\\s+de|por\\s+encima\\s+de)\\s+${AMT}`, ([a, m]) => setPrecio(monto(a, m), r.precioMax));
  // Montos sueltos: "90 mil", "usd 90000", "90.000 dólares" o un número grande se toman como presupuesto máximo.
  regla(`(?:${CUR}\\s*${NUM}\\s*${MULT}?\\b|\\b${NUM}\\s*${MULT}\\b(?:\\s*${CUR})?|\\b${NUM}\\s*${CUR})${NO_DORM}`, ([a1, m1, a2, m2, a3]) =>
    setPrecio(r.precioMin, a1 ? monto(a1, m1) : a2 ? monto(a2, m2) : monto(a3, null)));
  regla(`\\b(\\d{2}(?:[.,]\\d{3})+|\\d{5,7})\\b${NO_DORM}`, ([a]) => { const v = monto(a, null, false); return v >= 15000 ? setPrecio(r.precioMin, v) : false; });
  const addDorms = (ds, label) => { r.dorms = [...new Set([...r.dorms, ...ds])].sort(); return { k: "dorms", label }; };
  regla(`\\b${N1}\\s*(?:o|a|y|-|/)\\s*${N1}\\s*${DORMW}`, ([a, b, w]) => {
    let x = dormDe(nDorm(a), w), y = dormDe(nDorm(b), w); if (x > y) [x, y] = [y, x];
    const ds = []; for (let i = x; i <= y; i++) ds.push(i);
    return addDorms(ds, dormsLabel(ds));
  });
  regla(`\\b${N1}\\s*(?:\\+|o\\s+mas|y\\s+mas|o\\s+más)\\s*${DORMW}|\\b${N1}\\s*${DORMW}\\s*(?:o\\s+mas|y\\s+mas|\\+)`, ([a, w, a2, w2]) => {
    const x = dormDe(nDorm(a || a2), w || w2); const ds = []; for (let i = x; i <= 3; i++) ds.push(i);
    return addDorms(ds, x >= 3 ? DORM_CHIP[3] : `${x} o más dormitorios`);
  });
  regla(`\\b${N1}\\s*${DORMW}(?=\\s|$|[.,;])`, ([a, w]) => { const d = dormDe(nDorm(a), w); return addDorms([d], DORM_CHIP[d]); });
  regla("\\b(?:monoambientes?|monoamb|mono)\\b", () => addDorms([0], DORM_CHIP[0]));
  regla("\\b(?:departamentos?|departamentitos?|deptos?|dptos?|dto|depas?)\\b", () => { r.tipo = "depto"; return { k: "tipo", label: TIPO_TXT.depto }; });
  regla("\\b(?:casas?|casitas?|chalets?)\\b", () => { r.tipo = "casa"; return { k: "tipo", label: TIPO_TXT.casa }; });
  regla("\\b(?:terrenos?|lotes?)\\b", () => { r.tipo = "terreno"; return { k: "tipo", label: TIPO_TXT.terreno }; });
  for (const [rx, b] of BARRIO_RX) regla(`\\b(?:${rx})\\b`, () => { if (r.barrios.includes(b)) return null; r.barrios.push(b); return { k: "barrio", label: b }; });
  regla("\\b(?:(?:vendid[oa]s?\\s+)?alquilad[oa]s?|con\\s+renta(?:\\s+activa)?|renta\\s+activa|rentando|con\\s+inquilin[oa]s?|inquilin[oa]\\s+incluid[oa]|con\\s+contrato(?:\\s+vigente)?)\\b",
    () => { if (r.soloRenta) return null; r.soloRenta = true; return { k: "renta", label: "Con renta activa" }; });
  regla("\\b(?:(?:a|para)\\s+(?:refaccionar|reciclar|remodelar|renovar|reformar|arreglar)|refaccionar|reciclar|remodelar)\\b",
    () => { if (r.soloRefac) return null; r.soloRefac = true; return { k: "refac", label: "Para refaccionar" }; });
  regla("\\b(?:amoblad[oa]s?|amueblad[oa]s?|con\\s+muebles)\\b", () => { if (r.soloAmob) return null; r.soloAmob = true; return { k: "amob", label: "Amobladas" }; });
  // Lo que queda: palabras para buscar en la calle, el barrio o la descripción.
  const re = /[a-z0-9ñ]+/g; let m; const resto = [];
  while ((m = re.exec(t))) { const w = m[0]; if (PALABRAS_VACIAS.has(w) || (w.length < 2 && !/\d/.test(w))) continue; resto.push([w, m.index]); }
  if (!r.codigo && !r.partes.length && resto.length === 1 && /^[0-9a-f]{6}$/.test(resto[0][0]) && /\d/.test(resto[0][0]) && /[a-f]/.test(resto[0][0])) {
    r.codigo = resto[0][0]; r.partes.push({ k: "codigo", label: "BM-" + r.codigo.toUpperCase(), rangos: [[resto[0][1], resto[0][1] + 6]] }); resto.length = 0;
  }
  r.palabras = resto.map(([w]) => w);
  r.texto = r.palabras.join(" ");
  delete r._prevPrecio;
  r.partes.sort((a, b) => a.rangos[0][0] - b.rangos[0][0]);
  if (resto.length) r.partes.push({ k: "texto", label: `“${r.texto}”`, rangos: resto.map(([w, i]) => [i, i + w.length]) });
  return r;
}

// Saca de la búsqueda la parte i (al tocar la cruz de un chip) y devuelve el texto que queda.
export function quitarParte(q, i) {
  const s = String(q || "").normalize("NFC"), b = interpretarBusqueda(s), pt = b.partes[i];
  if (!pt) return s;
  const base = s.length === norm(s).length ? s : norm(s);
  const chars = [...base.split("")];
  for (const [a, z] of pt.rangos) for (let k = a; k < z; k++) chars[k] = " ";
  return chars.join("").replace(/\s+([,.;])/g, "$1").replace(/\s+/g, " ")
    .replace(/\b(en|con|de|y|o|a)\s+(?=(en|con|de|y|o|a|hasta|desde|entre|menos|mas|más)\b)/gi, "")
    .replace(/^\s*(en|con|de|y|o|a)\b/i, "").replace(/\b(en|con|de|y|o|a|hasta|desde)\s*$/i, "").replace(/\s+/g, " ").trim();
}

const hayDe = (p) => norm([p.titulo, p.barrio, p.id, tipoNombre(p), p.resumen].join(" "));
const tienePalabra = (hay, w) => new RegExp("(^|[^a-z0-9])" + w.replace(/[^a-z0-9ñ]/g, "")).test(hay);

// Aplica la búsqueda a una lista. Las palabras que no aparecen en ninguna propiedad se ignoran
// (salvo que sea lo único que se escribió: ahí no hay resultados, como antes).
// Palabras de cada búsqueda que no aparecen en ninguna propiedad (para mostrarlas en el chip).
const IGNORADAS = new Map();
export function aplicarBusqueda(list, b, todas) {
  const conocidas = b.palabras.filter((w) => (todas || list).some((p) => tienePalabra(hayDe(p), w)));
  if (IGNORADAS.size > 50) IGNORADAS.clear();
  IGNORADAS.set(b.palabras.join(" "), { conocidas, ignoradas: b.palabras.filter((w) => !conocidas.includes(w)) });
  const soloTexto = !b.partes.some((p) => p.k !== "texto");
  if (soloTexto && b.palabras.length && !conocidas.length) return [];
  return list.filter((p) => {
    if (b.codigo) return p.id === "bm-" + b.codigo;
    if (b.tipo && p.tipo !== b.tipo) return false;
    if (b.barrios.length && !b.barrios.includes(p.barrio)) return false;
    if (b.dorms.length && (p.tipo === "terreno" || p.dorm == null || !b.dorms.includes(Math.min(Number(p.dorm), 3)))) return false;
    if (b.precioMax && !(p.precio != null && p.precio <= b.precioMax)) return false;
    if (b.precioMin && !(p.precio != null && p.precio >= b.precioMin)) return false;
    if (b.m2Max && !(p.usdm2 != null && p.usdm2 <= b.m2Max)) return false;
    if (b.soloRenta && !(p.alquilada || p.alquilerReal)) return false;
    if (b.soloRefac && p.refaccionar !== true) return false;
    if (b.soloAmob && p.amoblada !== true) return false;
    if (b.soloVerif && !p.verificada) return false;
    if (conocidas.length) { const h = hayDe(p); if (!conocidas.every((w) => tienePalabra(h, w))) return false; }
    return true;
  });
}

// Cuando la búsqueda no da resultados: sugiere aflojar el filtro más restrictivo y ofrece la alerta.
function sugerencias(st, items, ctx) {
  const b = interpretarBusqueda(st.q), out = [];
  b.partes.forEach((pt, i) => {
    const sinEsta = quitarParte(st.q, i);
    if (pt.k === "precio" && b.precioMax) {
      const sinPrecio = filtered(items, { ...st, q: sinEsta }, ctx).filter((p) => p.precio != null && p.precio > b.precioMax && (!b.precioMin || p.precio >= b.precioMin)).sort((x, y) => x.precio - y.precio);
      if (!sinPrecio.length) return;
      const tope = Math.ceil(sinPrecio[Math.min(2, sinPrecio.length - 1)].precio / 5000) * 5000;
      const n = filtered(items, { ...st, q: (sinEsta + " hasta " + tope).trim() }, ctx).length;
      if (n) out.push({ n, q: (sinEsta + " hasta " + tope).trim(), txt: `Hay ${n} si subís el presupuesto a USD ${tope.toLocaleString("es-AR")}` });
      return;
    }
    if (pt.k === "codigo") return;
    const n = filtered(items, { ...st, q: sinEsta || " " }, ctx).length;
    if (n) out.push({ n, q: sinEsta, txt: `Hay ${n} si sacás «${pt.label.replace(/[“”]/g, "")}»` });
  });
  return out.sort((x, y) => y.n - x.n).slice(0, 2);
}

export function filtered(items, st, ctx) {
  // Si se escribe una búsqueda, se busca en todos los tipos (salvo que la búsqueda diga cuál).
  let list = items.filter((p) => st.q || !st.tipo || p.tipo === st.tipo);
  if (st.q) list = aplicarBusqueda(list, interpretarBusqueda(st.q), items);
  if (st.barrio) list = list.filter((p) => p.barrio === st.barrio);
  if (st.hasta) list = list.filter((p) => p.precio != null && p.precio <= st.hasta);
  if (st.m2) list = list.filter((p) => p.usdm2 != null && p.usdm2 <= st.m2);
  if (st.dorm != null && st.dorm !== "" && st.tipo !== "terreno") list = list.filter((p) => p.tipo !== "terreno" && p.dorm != null && (Number(st.dorm) >= 3 ? p.dorm >= 3 : p.dorm === Number(st.dorm)));
  if (st.soloVerif) list = list.filter((p) => p.verificada);
  if (st.soloRenta) list = list.filter((p) => p.alquilada || p.alquilerReal);
  if (st.soloRefac) list = list.filter((p) => p.refaccionar === true);
  if (st.soloAmob) list = list.filter((p) => p.amoblada === true);
  if (st.ingreso) { const hoy = Date.parse((ctx && ctx.hoyISO) || new Date().toISOString().slice(0, 10)); list = list.filter((p) => p.alta && hoy - Date.parse(p.alta) < st.ingreso * 864e5); }
  if (st.rentaMin && st.tipo !== "terreno") list = list.filter((p) => (neta(p, ctx) ?? -1) >= st.rentaMin);
  const orden = st.orden === "renta" && st.tipo === "terreno" ? "desc" : st.orden;
  const key = {
    desc: (p) => descuento(p) ?? 999,
    renta: (p) => -(neta(p, ctx) ?? -999),
    precio: (p) => p.precio ?? 1e12,
    m2: (p) => p.usdm2 ?? 1e12,
    nuevas: (p) => -(Date.parse(p.alta || "2000-01-01")),
  }[orden] || ((p) => descuento(p) ?? 999);
  return list.sort((a, b) => key(a) - key(b) || (descuento(a) ?? 999) - (descuento(b) ?? 999));
}

export function emptyMsg(st, total, items, ctx) {
  if (!total) return "Todavía no hay oportunidades cargadas. La lista se completa cada mañana.";
  if (st.q) {
    const b = interpretarBusqueda(st.q);
    const alerta = `<a class="btn-wa al-q" href="#alerta" data-alq>${WA_SVG}Avisame por WhatsApp cuando entre algo así</a>`;
    if (b.codigo) return `No encontré la propiedad ${esc("BM-" + b.codigo.toUpperCase())}. Puede que ya se haya vendido o dado de baja: escribime con el código y te cuento.`;
    if (!b.partes.some((p) => p.k !== "texto")) return `No encontré nada con “${esc(st.q)}”. Probá con el barrio, la cantidad de dormitorios o el presupuesto (por ejemplo: 2 dormitorios en Nueva Córdoba hasta 90 mil), con el código (BM-1A2B3C) o con el nombre de la calle.<div class="sug">${alerta}</div>`;
    const sug = items ? sugerencias(st, items, ctx) : [];
    return `<b class="sug-t">No hay oportunidades con eso hoy.</b>` +
      (sug.length ? `<div class="sug">${sug.map((x) => `<button type="button" class="f-sug" data-setq="${esc(x.q)}">${esc(x.txt)}</button>`).join("")}</div>` : "") +
      `<div class="sug"><span>Si querés, te aviso cuando entre una:</span>${alerta}</div>`;
  }
  if (st.ingreso) return "No entraron oportunidades en ese período con estos filtros. Probá con un período más largo o con menos filtros.";
  if (st.soloAmob) return `Hoy no hay opciones amobladas con estos filtros. Probá con menos filtros o escribime por WhatsApp y te aviso cuando entre una.`;
  if (st.soloRefac) return `Hoy no hay ${(st.tipo ? TIPOS[st.tipo] : "propiedades").toLowerCase()} para refaccionar con estos filtros. Probá con menos filtros o <a href="${waRefac()}" target="_blank" rel="noopener">escribime por WhatsApp</a> y te aviso cuando entre una.`;
  if (st.soloRenta) return `No hay ${(st.tipo ? TIPOS[st.tipo] : "propiedades").toLowerCase()} con renta activa con estos filtros. Probá en otra pestaña o escribime y te aviso cuando entre una.`;
  return "No hay oportunidades con estos filtros. Probá con otro barrio, un presupuesto más alto o menos filtros.";
}

// ---------- Estado de los filtros <-> parámetros de la URL ----------
// Los mismos nombres los lee el servidor (para devolver la página ya filtrada) y el navegador.
export const ORDENES = ["desc", "renta", "precio", "m2", "nuevas"];
export function stateFromParams(q, def, items) {
  const g = (k) => (q && q.get(k)) || "";
  const st = { tipo: def.tipo || null, orden: def.orden || "desc", barrio: "", rentaMin: 0, soloVerif: false, soloRenta: false, soloRefac: false, soloAmob: false, ingreso: null, hasta: null, m2: null, dorm: "", q: "" };
  if (def.tabs && TIPOS[g("tipo")]) st.tipo = g("tipo");
  if (def.barrioSel && g("barrio")) st.barrio = [...new Set(items.map((p) => p.barrio))].find((b) => slugify(b) === g("barrio")) || "";
  if (ORDENES.includes(g("orden"))) st.orden = g("orden");
  if (st.orden === "renta" && st.tipo === "terreno") st.orden = "desc";
  const h = Number(g("hasta")); if (h > 0) st.hasta = h;
  const m2 = Number(g("m2")); if (m2 > 0) st.m2 = m2;
  if (/^[0-3]$/.test(g("dorm"))) st.dorm = g("dorm");
  const r = Number(g("renta")); if ([6, 7, 8].includes(r)) st.rentaMin = r;
  st.soloRenta = g("activa") === "1";
  st.soloRefac = g("refaccionar") === "1";
  st.soloAmob = g("amoblada") === "1";
  const ig = Number(g("ingreso")); if (INGRESOS.includes(ig)) st.ingreso = ig;
  st.q = g("q").slice(0, 120);
  return st;
}
export function paramsFromState(st, def) {
  const o = new URLSearchParams();
  if (st.q) o.set("q", st.q);
  if (def.tabs && st.tipo && st.tipo !== def.tipo) o.set("tipo", st.tipo);
  if (def.barrioSel && st.barrio) o.set("barrio", slugify(st.barrio));
  if (st.hasta) o.set("hasta", String(st.hasta));
  if (st.m2) o.set("m2", String(st.m2));
  if (st.dorm !== "" && st.dorm != null && st.tipo !== "terreno") o.set("dorm", String(st.dorm));
  if (st.rentaMin && st.tipo !== "terreno") o.set("renta", String(st.rentaMin));
  if (st.soloRenta) o.set("activa", "1");
  if (st.soloRefac) o.set("refaccionar", "1");
  if (st.soloAmob) o.set("amoblada", "1");
  if (st.ingreso) o.set("ingreso", String(st.ingreso));
  if (st.soloVerif) o.set("verif", "1");
  if (st.orden && st.orden !== (def.orden || "desc")) o.set("orden", st.orden);
  return o.toString();
}

// Filtros activos como chips que se pueden quitar de a uno.
export function activeFilters(st) {
  const f = [];
  if (st.q) {
    const b = interpretarBusqueda(st.q);
    const ig = IGNORADAS.get(b.palabras.join(" "));
    const lab = (pt) => pt.k !== "texto" || !ig || !ig.ignoradas.length ? pt.label
      : ig.conocidas.length ? `“${ig.conocidas.join(" ")}”` : `“${ig.ignoradas.join(" ")}” (no lo encontré)`;
    if (b.partes.length) b.partes.forEach((pt, i) => f.push(["q:" + i, lab(pt)]));
    else f.push(["q", `“${st.q}”`]);
  }
  if (st.barrio) f.push(["barrio", st.barrio]);
  if (st.hasta) f.push(["hasta", "Hasta " + fmtUSD(st.hasta)]);
  if (st.m2) f.push(["m2", "Hasta " + fmtM2(st.m2)]);
  if (st.dorm !== "" && st.dorm != null && st.tipo !== "terreno") f.push(["dorm", DORM_TXT[st.dorm]]);
  if (st.rentaMin && st.tipo !== "terreno") f.push(["renta", `Renta neta ${st.rentaMin}% o más`]);
  if (st.soloRenta) f.push(["activa", "Con renta activa"]);
  if (st.soloRefac) f.push(["refaccionar", "Para refaccionar"]);
  if (st.soloAmob) f.push(["amoblada", "Amobladas"]);
  if (st.ingreso) f.push(["ingreso", INGRESO_TXT[st.ingreso]]);
  if (st.soloVerif) f.push(["verif", "Verificadas"]);
  return f;
}
export const resultadosTxt = (n) => n === 1 ? "1 resultado" : `${n} resultados`;
export function filterSummary(st, n) {
  const f = activeFilters(st);
  return `<span class="f-count" id="f-count">${resultadosTxt(n)}</span>` +
    f.map(([k, t]) => `<button type="button" class="f-chip" data-unset="${k}" aria-label="Quitar filtro: ${esc(t)}">${esc(t)}<span aria-hidden="true">×</span></button>`).join("") +
    (f.length ? `<button type="button" class="f-clear" data-clear>Limpiar filtros</button>` : "");
}

// Lista paginada: primeras N tarjetas y botón "Ver más".
export function listHTML(list, limit, ctx, emptyHTML, openIds) {
  if (!list.length) return { cards: `<div class="empty">${emptyHTML}</div>`, more: "" };
  const shown = list.slice(0, limit);
  const rest = list.length - shown.length;
  return {
    cards: shown.map((p) => card(p, openIds ? openIds.has(p.id) : false, ctx)).join(""),
    more: rest > 0 ? `<button type="button" class="more-btn" id="more">Ver más <span>(quedan ${rest})</span></button>` : "",
  };
}

export function barrioOptions(items, st) {
  const barrios = [...new Set(items.filter((p) => !st.tipo || p.tipo === st.tipo).map((p) => p.barrio))].sort((a, b) => a.localeCompare(b, "es"));
  return { barrios, html: '<option value="">Todos</option>' + barrios.map((b) => `<option value="${esc(b)}"${b === st.barrio ? " selected" : ""}>${esc(b)}</option>`).join("") };
}

export const topList = (items) => items.filter((p) => p.tipo !== "terreno" && !p.revisar && descuento(p) != null && descuento(p) < 0)
  .sort((a, b) => (b.verificada - a.verificada) || (descuento(a) - descuento(b))).slice(0, 3);

// asLink: en fichas y barrios la tarjeta es un link a la ficha; en la home abre la propiedad en la lista.
export function topCard(p, ctx, asLink) {
  const inner = `
        <div class="big num"><span class="disc-chip">${discTxt(descuento(p))}</span><small>vs. ${p.refZona === "Córdoba Capital" ? "ciudad" : "barrio"}</small></div>
        <div class="t">${esc(p.titulo)}</div>
        <div class="m">${esc(p.barrio)} · ${esc(TIPOS[p.tipo].slice(0, -1))}</div>
        <div class="row num"><div><span>Precio</span>${fmtUSD(p.precio)}</div><div><span>${p.tipo === "terreno" ? "Superficie" : "Renta neta est."}</span>${p.tipo === "terreno" ? fmtNum(p.m2) + " m²" : fmtPct(neta(p, ctx))}</div><div><span>USD/m²</span>${fmtNum(p.usdm2)}</div></div>`;
  const tc = asLink
    ? `<a class="top-card" href="${propPath(p)}" aria-label="${esc(nombreProp(p))}">${inner}\n      </a>`
    : `<button class="top-card" type="button" data-go="${esc(p.id)}">${inner}\n      </button>`;
  return `\n      <div class="tc">${tc}${pickBtn(p, true)}</div>`;
}

export function calcHTML(p, ctx) {
  const d = descuento(p), r = renta(p, ctx), rn = neta(p, ctx), terreno = p.tipo === "terreno";
  const alqUSD = p.alquilerARS && ctx.tc ? p.alquilerARS / ctx.tc : null;
  const refTxt = p.refTexto || ((terreno ? "terrenos" : p.tipo === "casa" ? "casas" : "deptos") + " en " + (p.refZona || "su zona"));
  return `Precio <b>${fmtUSD(p.precio)}</b> ÷ ${fmtNum(m2Calc(p))} m²${p.m2Calculo && p.m2Calculo !== p.m2 ? ` <span class="k">(cubierta + 50% de la semicubierta; superficie total ${fmtNum(p.m2)} m²)</span>` : ""} = <b>${fmtUSD(p.usdm2)}/m²</b><br>` +
    `Se compara con ${esc(refTxt)}: <b>${fmtUSD(p.mediana)}/m²</b>${p.refFuente ? ` <span class="k">(${esc(p.refFuente)})</span>` : ""} → <b>${discTxt(d)}</b>` +
    (terreno ? (p.alquilada ? "<br>Tiene renta activa: el monto del contrato te lo confirmo por WhatsApp." : "") : "<br>" + (p.alquilerARS
      ? `Alquiler ${p.alquilerReal ? "actual del contrato" : "estimado"} <b>$${fmtNum(p.alquilerARS)}/mes</b> ≈ ${fmtUSD(alqUSD)}/mes → <b>${fmtPct(r)} bruta anual</b>` +
        (p.rentaBarrio ? ` · típica bruta del barrio ${fmtPct(p.rentaBarrio)} <span class="k">(Zonaprop, mar. 2026)</span>` : "") +
        `<br>Neta estimada: <b>${fmtPct(rn)}</b> <span class="k">(menos 1 mes de vacancia y 8% de administración; no descuenta impuestos)</span>` +
        `<br>Sobre la inversión total (precio + 7% de gastos de compra = ${fmtUSD(p.precio * (1 + GASTOS_COMPRA))}): <b>${fmtPct(netaTotal(p, ctx))}</b> neta · recupero estimado <b>${recuperoTxt(p, ctx)}</b>` +
        (p.alquilerFuente ? `<br><span class="k">Alquiler: ${esc(p.alquilerFuente)}.</span>` : "") +
        (p.alquilada && !p.alquilerReal ? `<br><span class="k">Se vende con inquilino: el monto del contrato te lo confirmo por WhatsApp.</span>` : "")
      : (p.alquilada ? "Se vende con inquilino: el monto del contrato te lo confirmo por WhatsApp." : "Sin estimación de alquiler: depende del proyecto.")));
}

export function simHTML(p, ctx) {
  if (p.tipo === "terreno") return "";
  const r = renta(p, ctx), rn = neta(p, ctx);
  return `
      <div class="sim">
        <label for="sim-${esc(p.id)}">Simulá tu rentabilidad: ¿en cuánto creés que se alquila?</label>
        <div class="in"><span>$</span><input id="sim-${esc(p.id)}" data-sim="${esc(p.id)}" inputmode="numeric" placeholder="${p.alquilerARS ? fmtNum(p.alquilerARS) : "Alquiler mensual"}" aria-describedby="out-${esc(p.id)}"><span>por mes</span></div>
        <div class="out" id="out-${esc(p.id)}">Rentabilidad neta estimada: <b class="num">${fmtPct(rn)}</b> · bruta ${fmtPct(r)}</div>
      </div>`;
}

export function card(p, open, ctx, opts = {}) {
  const d = descuento(p), rn = neta(p, ctx), terreno = p.tipo === "terreno";
  const calc = calcHTML(p, ctx), sim = simHTML(p, ctx);
  return `
<details class="card" id="${esc(p.id)}" data-id="${esc(p.id)}"${open ? " open" : ""}>
  <summary>
    <div class="disc"><span class="v num disc-chip${d != null && d > 0 ? " up" : ""}">${discTxt(d)}</span><span class="l">vs. ${p.refZona === "Córdoba Capital" ? "ciudad" : "barrio"}</span></div>
    <div class="main">
      <div class="title">${esc(p.titulo)}${chipsHTML(p, ctx, true)}</div>
      <div class="meta">${esc(p.barrio)} · ${esc(p.resumen || "")}</div>
      <div class="ref">vs. ${esc(refShort(p))}</div>
      ${invHTML(p, ctx)}
      ${pickBtn(p)}
    </div>
    <div class="nums">
      <span class="k">Precio</span><span class="k">USD/m²</span><span class="k">${terreno ? "Superficie" : "Renta neta est."}</span>
      <span class="val">${fmtUSD(p.precio)}</span><span class="val">${fmtNum(p.usdm2)}</span>
      <span class="val renta">${terreno ? fmtNum(p.m2) + " m²" : fmtPct(rn)}</span>
    </div>
  </summary>
  <div class="detail">
    <div class="det-left">
      ${p.nota ? `<p>${esc(p.nota)}</p>` : ""}
      <div class="calc">${calc}</div>
      ${sim}
      <div class="links">
        ${opts.sinLinkFicha ? "" : `<a href="${propPath(p)}">Ver ficha completa</a>`}
        <button type="button" data-copy="${esc(p.id)}">Copiar link de esta propiedad</button>
        ${codeBtn(p)}<span class="code">Fotos, ubicación exacta y visita por WhatsApp</span>
      </div>
    </div>
    <div class="actions">
      <a class="btn-wa" href="${waProp(p)}" target="_blank" rel="noopener">${WA_SVG} Consultar esta propiedad</a>
      <div class="hint">Te respondo personalmente · ${TEL}</div>
    </div>
  </div>
</details>`;
}
