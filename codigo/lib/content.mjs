// Textos de las páginas de barrio y de las preguntas frecuentes.
// Las cifras NO están escritas acá: salen en vivo de data.json (referencias y propiedades activas),
// así que se actualizan solas cuando cambian las medianas o las oportunidades.
import { TIPOS, esc, fmtNum, fmtPct, descuento, neta, stats } from "../assets/core.mjs";

// Descripción de cada barrio (sin cifras). Editá libremente estos párrafos.
export const BARRIO_TXT = {
  "Nueva Córdoba": "Nueva Córdoba es el barrio universitario por excelencia de la ciudad: está pegado al centro, junto al Parque Sarmiento y a pocas cuadras de la Ciudad Universitaria. Concentra la mayor oferta de monoambientes y departamentos de uno y dos dormitorios en edificios en altura, con una demanda de alquiler que se renueva cada año con estudiantes y jóvenes profesionales. Por eso es el barrio que más buscan los inversores que quieren alquilar rápido, aunque también es uno de los que tienen el metro cuadrado más caro de Córdoba Capital: comprar por debajo del precio del barrio es la forma de mejorar una rentabilidad que, al precio promedio, es moderada.",
  "General Paz": "General Paz es uno de los barrios tradicionales de Córdoba, a pocas cuadras del centro hacia el este. Combina casas antiguas con edificios nuevos y tiene una vida de barrio muy marcada, con bares, cafés y comercios sobre sus calles principales. En los últimos años sumó muchos desarrollos de departamentos y atrae a parejas jóvenes y profesionales que quieren vivir cerca del centro, y a inversores que apuestan a la valorización de la zona. Como su metro cuadrado está entre los más altos de la ciudad, las oportunidades por debajo del precio del barrio son las que mejor equilibran valor de reventa y renta.",
  "Centro": "El Centro es el corazón comercial y administrativo de Córdoba: oficinas, comercios, transporte a toda la ciudad y una enorme cantidad de edificios de departamentos, muchos con varias décadas. Esa antigüedad hace que el metro cuadrado sea más accesible que en los barrios vecinos, mientras la demanda de alquiler se mantiene firme por la cercanía a todo: estudiantes, trabajadores y personas que viven solas. Suele estar entre los barrios con mejor rentabilidad bruta de la ciudad, a cambio de revisar con más cuidado el estado del edificio, las expensas y los gastos de mantenimiento antes de ofertar.",
  "Alberdi": "Alberdi es uno de los barrios más tradicionales de Córdoba, al oeste del centro, con fuerte presencia de estudiantes por su cercanía al Hospital de Clínicas y a las facultades del centro. Mezcla casas antiguas, edificios de departamentos y terrenos que hoy se usan para nuevos desarrollos. Sus precios por metro cuadrado son más bajos que los de Nueva Córdoba o General Paz y su demanda de alquiler es sostenida, lo que lo vuelve una buena opción para quien busca renta con un monto de entrada más bajo, o un terreno para desarrollar cerca del centro.",
  "Alta Córdoba": "Alta Córdoba es un barrio tradicional del norte de la ciudad, de calles tranquilas, casas con historia y cada vez más edificios de departamentos. Está bien conectado con el centro y tiene vida comercial propia. Lo eligen familias y personas que buscan más metros por el mismo presupuesto que en los barrios centrales, y también inversores que buscan precios de entrada más bajos con una demanda de alquiler estable.",
  "Cofico": "Cofico es un barrio residencial chico y tranquilo, cerca de Alta Córdoba y General Paz y a pocos minutos del centro. Tiene casas tradicionales y edificios de departamentos de escala baja, con un ambiente de barrio que lo distingue de las zonas más densas. Atrae a quienes quieren estar cerca del centro sin vivir en el medio del movimiento, y a inversores que buscan departamentos con una buena relación entre precio y ubicación. Por su tamaño, la oferta es acotada: cuando aparece una propiedad por debajo del precio del barrio, suele convenir verla rápido.",
  "Güemes": "Güemes, al lado de Nueva Córdoba, es uno de los barrios con más identidad de la ciudad: ferias, galerías, anticuarios, gastronomía y vida nocturna. Combina casas antiguas recicladas con edificios nuevos. Su metro cuadrado suele ser más bajo que el de Nueva Córdoba, con una demanda de alquiler parecida por la cercanía al centro y a la zona universitaria, lo que lo hace atractivo para inversores que buscan departamentos chicos para alquilar.",
  "Observatorio": "Observatorio es un barrio residencial cercano a Güemes que toma su nombre del Observatorio Astronómico de Córdoba. Predominan las casas y los terrenos, con algunos edificios de departamentos, y un ambiente más tranquilo que el de los barrios vecinos. Atrae a quienes buscan una casa cerca del centro y a inversores y desarrolladores interesados en terrenos para construir. Al estar cerca del centro y de la zona universitaria, también tiene demanda de alquiler de departamentos chicos y de casas para compartir. Antes de comprar un terreno conviene revisar qué permite construir la normativa municipal en ese lote, porque eso define cuánto vale realmente.",
  "Providencia": "Providencia es un barrio residencial de escala baja cercano al centro, con casas y edificios de departamentos. Sus precios por metro cuadrado están entre los más accesibles de los barrios cercanos al centro, y por eso suele aparecer entre las zonas con mejor rentabilidad bruta para quien compra para alquilar. Es una opción para inversores que priorizan el precio de compra y la renta por sobre el barrio de moda. La oferta suele ser de departamentos de uno y dos dormitorios en edificios de pocos pisos y de casas para reciclar. Como en todo barrio con precios bajos, conviene revisar el estado del edificio, las expensas y la demanda real de alquiler de la zona antes de ofertar.",
  "San Martín": "San Martín es un barrio tradicional del norte de Córdoba, con muchas casas en lote propio y una oferta de departamentos que fue creciendo. Sus precios por metro cuadrado están entre los más bajos de los barrios que se relevan en este sitio, lo que permite entrar con montos más chicos. Es una opción para inversores que priorizan el precio de compra y para quienes buscan casas para reciclar o terrenos para construir.",
  "Docta": "Docta es una urbanización nueva y planificada de Córdoba Capital, con lotes, casas y edificios de departamentos, espacios verdes y servicios dentro del mismo desarrollo. Por ser una zona en crecimiento, sus precios todavía están por debajo de los de los barrios consolidados. La buscan familias que quieren su primera casa y inversores que apuestan a la valorización de una zona que se sigue construyendo. Al comprar en una urbanización en desarrollo conviene mirar qué etapas ya están terminadas, qué servicios funcionan hoy y cuánto falta para completar accesos y equipamiento, porque eso pesa en el precio de reventa y en la demanda de alquiler.",
  "Alto Alberdi": "Alto Alberdi es un barrio residencial al oeste del centro, a continuación de Alberdi, con calles más tranquilas, casas en lote propio y edificios de pocos pisos. Está bien conectado con el centro por las avenidas Colón y Duarte Quirós, y comparte con Alberdi la cercanía a hospitales, facultades y comercios. Sus precios por metro cuadrado suelen estar por debajo de los barrios centrales, por eso lo buscan familias que quieren más metros por el mismo presupuesto y inversores que comparan casas y departamentos chicos para alquilar. Como en todo barrio con mucha construcción antigua, conviene revisar el estado de la propiedad y la documentación antes de ofertar.",
  "Manantiales": "Manantiales es una urbanización planificada de Córdoba Capital que se desarrolla por etapas, con lotes para casas, barrios cerrados y edificios de departamentos. Gran parte de la oferta son terrenos, por eso la buscan quienes quieren construir su casa y los inversores que compran lotes con la idea de que la zona se siga consolidando. Al evaluar un lote conviene confirmar en qué etapa está, si tiene todos los servicios y qué permite construir el reglamento del barrio, porque eso define cuánto vale realmente. Los departamentos y casas de la zona los buscan sobre todo familias jóvenes que priorizan espacios verdes y tranquilidad. Comprar un lote por debajo del precio de la zona le da margen tanto a quien construye para vender o alquilar como a quien lo guarda como reserva de valor.",
};

const MESES = ["ene.", "feb.", "mar.", "abr.", "may.", "jun.", "jul.", "ago.", "sept.", "oct.", "nov.", "dic."];
export const mesAnio = (iso) => { if (!iso) return ""; const [y, m] = iso.split("-"); return MESES[Number(m) - 1] + " " + y; };
const usd = (n) => "USD " + fmtNum(n);
const pct = (n) => fmtPct(n);
const lista = (xs) => xs.length <= 1 ? xs.join("") : xs.slice(0, -1).join(", ") + " y " + xs[xs.length - 1];

// Cifras del barrio disponibles en las referencias.
export function refsBarrio(b, ref) {
  const md = (ref.mudafyDeptos || {})[b] || {}, rx = (ref.roomix || {})[b] || {};
  return {
    deptos: md.barrio || null, mono: md["1amb"] || null, un: md["2amb"] || null, dos: md["3amb"] || null,
    deptosRoomix: rx.dep || null, casas: rx.casa || (ref.mudafyCasas || {})[b] || null,
    casasFuente: rx.casa ? "Roomix" : "Mudafy", terrenos: (ref.mudafyTerrenos || {})[b] || null,
    alq: rx.alq || null, renta: (ref.zonapropRentaBarrio || {})[b] || null,
    rentaFuente: ((ref.zonapropRentaBarrio || {})._fuente || "Índice Zonaprop").replace("Zonaprop Index Córdoba", "Índice Zonaprop Córdoba"),
    mes: mesAnio(ref.fecha),
  };
}

function frasePrecios(b, r, solo) {
  const partes = [];
  if ((!solo || solo === "depto") && r.deptos) {
    const amb = [r.mono && `${usd(r.mono)} en monoambientes`, r.un && `${usd(r.un)} en un dormitorio`, r.dos && `${usd(r.dos)} en dos dormitorios`].filter(Boolean);
    partes.push(`la mediana publicada de departamentos es de ${usd(r.deptos)} por m²${amb.length ? ` (${lista(amb)})` : ""}, según el monitor de Mudafy`);
  } else if ((!solo || solo === "depto") && r.deptosRoomix) {
    partes.push(`el m² de departamentos ronda los ${usd(r.deptosRoomix)} (Índice Roomix)`);
  }
  if ((!solo || solo === "casa") && r.casas) partes.push(`las casas se publican en torno a ${usd(r.casas)} por m² (${r.casasFuente})`);
  if ((!solo || solo === "terreno") && r.terrenos) partes.push(`los terrenos, en torno a ${usd(r.terrenos)} por m² (Mudafy)`);
  return partes;
}

function fraseRenta(r) {
  const s = [];
  if (r.alq) s.push(`El alquiler de departamentos se ubica cerca de $${fmtNum(r.alq)} por m² por mes (Roomix)`);
  if (r.renta) s.push(`${s.length ? "y la" : "La"} rentabilidad bruta típica de un departamento es de ${pct(r.renta)} anual (${r.rentaFuente})`);
  return s.length ? s.join(" ") + "." : "";
}

function fraseHoy(b, items, ctx, tipo) {
  const nombre = tipo ? TIPOS[tipo].toLowerCase() : "oportunidades";
  if (!items.length) return `Hoy no hay ${nombre} activas en ${b} por debajo de su referencia. La lista se revisa todos los días antes de las 7:30, así que conviene volver o escribirme para que te avise cuando entre una.`;
  const st = stats(items);
  const rs = items.map((p) => neta(p, ctx)).filter((x) => x != null);
  const rProm = rs.length ? rs.reduce((a, c) => a + c, 0) / rs.length : null;
  const n = items.length;
  return `Hoy hay ${n} ${n === 1 ? (tipo ? TIPOS[tipo].slice(0, -1).toLowerCase() : "oportunidad") : nombre} en ${b} publicada${n === 1 ? "" : "s"} por debajo de su referencia${st.desc !== "—" ? `, con un descuento${n === 1 ? "" : " promedio"} de ${st.desc}` : ""}${rProm && tipo !== "terreno" ? ` y una rentabilidad neta estimada${n === 1 ? "" : " promedio"} de ${pct(rProm)}` : ""}.`;
}

// Intro de la página del barrio (texto propio + cifras vivas). Devuelve HTML.
export function introBarrio(b, ref, items, ctx) {
  const r = refsBarrio(b, ref);
  const precios = frasePrecios(b, r);
  const datos = precios.length
    ? `En ${b}, ${lista(precios)}${r.mes ? `, con datos de ${r.mes}` : ""}. ${fraseRenta(r)}`
    : `Todavía no hay una mediana publicada para ${b}: cuando aparece una propiedad, se compara con la de Córdoba Capital y la ficha lo aclara. ${fraseRenta(r)}`;
  return `<p>${esc(BARRIO_TXT[b] || "")}</p><p>${esc(datos.trim())}</p><p>${esc(fraseHoy(b, items, ctx))}</p>`;
}

const TIPO_TXT = {
  depto: (b) => `Departamentos en venta en ${b} cuyo precio por m² está por debajo de la mediana de departamentos del barrio con la misma cantidad de ambientes. Cada uno trae la rentabilidad bruta estimada en alquiler, comparada con la típica de ${b}.`,
  casa: (b) => `Casas en venta en ${b} cuyo precio por m² está por debajo del de las casas publicadas en el barrio. Son oportunidades para vivir, reciclar o alquilar, con una estimación propia del alquiler porque no hay un dato publicado de alquiler de casas por barrio.`,
  terreno: (b) => `Terrenos en venta en ${b} cuyo precio por m² está por debajo del de los terrenos publicados en el barrio. Interesan a quienes quieren construir su casa y a inversores o desarrolladores que buscan lotes por debajo del valor de la zona.`,
};

export function introTipo(b, tipo, ref, items, ctx) {
  const r = refsBarrio(b, ref);
  const precios = frasePrecios(b, r, tipo);
  const datos = precios.length
    ? `Como referencia, en ${b} ${lista(precios)}${r.mes ? `, con datos de ${r.mes}` : ""}.`
    : `No hay una mediana publicada de ${TIPOS[tipo].toLowerCase()} en ${b}: se compara con la de Córdoba Capital y la ficha lo aclara.`;
  const extra = tipo === "depto" ? " " + fraseRenta(r) : "";
  const primera = (BARRIO_TXT[b] || "").split(". ")[0] + ".";
  return `<p>${esc(TIPO_TXT[tipo](b))}</p><p>${esc((datos + extra).trim())}</p><p>${esc(fraseHoy(b, items, ctx, tipo))} ${esc(primera)}</p>`;
}

// Preguntas frecuentes con cifras vivas. Devuelve [{q, a (HTML), text}].
export function faqs(ref, items, ctx) {
  const rb = Object.entries(ref.zonapropRentaBarrio || {}).filter(([k, v]) => !k.startsWith("_") && typeof v === "number").sort((a, b) => b[1] - a[1]);
  const fuenteR = ((ref.zonapropRentaBarrio || {})._fuente || "Índice Zonaprop").replace("Zonaprop Index Córdoba", "Índice Zonaprop Córdoba");
  const min = rb.length ? rb[rb.length - 1] : null, max = rb.length ? rb[0] : null;
  const nc = refsBarrio("Nueva Córdoba", ref);
  const ncItems = items.filter((p) => p.barrio === "Nueva Córdoba" && p.tipo === "depto");
  const ncR = ncItems.map((p) => neta(p, ctx)).filter((x) => x != null);
  const ncProm = ncR.length ? ncR.reduce((a, c) => a + c, 0) / ncR.length : null;
  const cap = ((ref.mudafyDeptos || {})["Córdoba Capital"] || {}).barrio;
  const caros = Object.entries(ref.mudafyDeptos || {}).filter(([k]) => k !== "Córdoba Capital").sort((a, b) => (b[1].barrio || 0) - (a[1].barrio || 0));
  const mes = mesAnio(ref.fecha);
  const out = [];
  const add = (q, ps) => out.push({ q, a: ps.map((p) => `<p>${p}</p>`).join(""), text: ps.map((p) => p.replace(/<[^>]+>/g, "")).join(" ") });

  add("¿Conviene comprar un departamento para alquilar en Córdoba?", [
    esc(`Depende sobre todo del precio de compra. ${max && min ? `La rentabilidad bruta típica de un departamento en los barrios relevados va de ${pct(min[1])} en ${min[0]} a ${pct(max[1])} en ${max[0]} (${fuenteR}).` : ""} Comprar por debajo del precio del barrio sube esa rentabilidad sin depender de que suba el alquiler, y deja margen si en el futuro querés vender.`),
    esc("Es rentabilidad bruta: antes de impuestos, expensas a cargo del dueño, vacancia y comisiones. Por eso conviene revisar cada caso con números reales antes de ofertar. Esto no es una recomendación de inversión."),
  ]);
  add("¿Cuánto rinde un departamento en Nueva Córdoba?", [
    esc(`${nc.renta ? `La rentabilidad bruta típica de un departamento en Nueva Córdoba es de ${pct(nc.renta)} anual (${fuenteR}).` : ""} ${nc.alq ? `El alquiler de departamentos ronda los $${fmtNum(nc.alq)} por m² por mes (Roomix).` : ""} ${nc.deptos ? `Al mismo tiempo, el m² publicado de departamentos está en ${usd(nc.deptos)} (Mudafy${mes ? ", " + mes : ""}), uno de los más altos de la ciudad.` : ""}`.trim()),
    `${esc(ncItems.length ? `Las ${ncItems.length} oportunidades de departamentos que hay hoy en Nueva Córdoba, compradas por debajo de ese precio, dan en promedio ${pct(ncProm)} neto estimado, ya descontando vacancia y administración.` : "Hoy no hay oportunidades activas de departamentos en Nueva Córdoba.")} <a href="/nueva-cordoba/departamentos">Ver departamentos en Nueva Córdoba</a>.`,
  ]);
  add("¿Qué barrio de Córdoba tiene mejor rentabilidad?", [
    esc(rb.length ? `Entre los barrios relevados, los de mayor rentabilidad bruta típica para departamentos son ${lista(rb.slice(0, 3).map(([k, v]) => `${k} (${pct(v)})`))}, y los de menor, ${lista(rb.slice(-2).map(([k, v]) => `${k} (${pct(v)})`))}, según el ${fuenteR}.` : "No hay un dato vigente de rentabilidad por barrio."),
    esc("En general, los barrios con metro cuadrado más bajo y buena demanda de alquiler, como el Centro, rinden más; los más caros, como Nueva Córdoba o General Paz, rinden menos pero suelen valorizarse más. Una propiedad comprada por debajo de su barrio puede rendir más que la típica de cualquier zona."),
  ]);
  add("¿Cuánto cuesta el metro cuadrado en Córdoba Capital?", [
    esc(`${cap ? `La mediana publicada de departamentos en Córdoba Capital es de ${usd(cap)} por m² (Mudafy${mes ? ", " + mes : ""}).` : ""} ${caros.length >= 2 ? `Entre los barrios relevados, los más caros son ${caros[0][0]} (${usd(caros[0][1].barrio)}) y ${caros[1][0]} (${usd(caros[1][1].barrio)}), y uno de los más accesibles es ${caros[caros.length - 1][0]} (${usd(caros[caros.length - 1][1].barrio)}).` : ""} Son precios publicados: según Mudafy, las ventas cierran en promedio entre 0% y 4% por debajo.`.trim()),
  ]);
  add("¿Cómo sé si una propiedad está por debajo del precio de mercado?", [
    esc("Se divide el precio por la superficie y se compara ese precio por m² con la mediana de propiedades parecidas en el mismo barrio: departamentos con la misma cantidad de ambientes, casas con casas y terrenos con terrenos. Cuando el aviso informa la superficie cubierta, se usa la cubierta más el 50% de la semicubierta, para que patios y terrazas no inflen el descuento. En este sitio entran las que están 20% o más por debajo, o las que se venden alquiladas con una renta claramente mayor a la típica del barrio."),
  ]);
  add("¿Qué es la renta sobre la inversión total y el recupero?", [
    esc("La renta neta estimada se calcula sobre el precio. Pero para comprar también pagás escritura, comisión inmobiliaria y sellos, que en Córdoba suman alrededor de un 7% del precio. La renta sobre la inversión total divide el alquiler neto por el precio más ese 7%, así ves lo que rinde la plata que realmente ponés."),
    esc("El recupero estimado son los años de alquiler neto que hacen falta para recuperar esa inversión total, sin contar la valorización de la propiedad ni los aumentos del alquiler. Es una estimación: antes de ofertar conviene revisar expensas, impuestos y estado con números reales."),
  ]);
  add("¿Cada cuánto se actualiza la lista y por qué algunas propiedades dejan de aparecer?", [
    esc("La lista se actualiza todos los días a la mañana. Para que sea fácil de recorrer, muestro como máximo 100 oportunidades, en los diez mejores barrios para invertir en Córdoba: Nueva Córdoba, General Paz, Centro, Güemes, Alberdi, Alto Alberdi, Cofico, Alta Córdoba, Manantiales y Docta."),
    esc("Cada propiedad se muestra hasta 45 días desde que la publico, salvo las que verifiqué en persona. Si hay más de 100 que cumplen el criterio, quedan las de mejor combinación de descuento, rentabilidad estimada y novedad. Las que tienen un dato que parece un error de carga (un descuento mayor al 50% o una rentabilidad bruta estimada mayor al 15%) no se publican hasta que las reviso."),
    esc("Que una propiedad deje de aparecer no siempre significa que se vendió: si te interesó alguna, escribime con su código y te cuento cómo sigue."),
  ]);
  add("¿Qué significa «Verificada por Martín»?", [
    esc("Que la revisé en persona: visita, estado, documentación, expensas y condiciones de venta. El resto son oportunidades detectadas en portales que conviene revisar antes de ofertar. Para fotos, ubicación exacta y visitas, escribime por WhatsApp con el código de la propiedad."),
  ]);
  return out;
}
