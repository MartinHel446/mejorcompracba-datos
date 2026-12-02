// Renderiza en el servidor todas las páginas HTML y el sitemap a partir de data.json.
// Cada publicación diaria trae un data.json nuevo, así que las páginas quedan al día sin revalidación.
import fs from "node:fs";
import crypto from "node:crypto";
import CSS from "../lib/css.mjs";
import * as C from "../assets/core.mjs";
import { introBarrio, introTipo, faqs, refsBarrio } from "../lib/content.mjs";
// Rentabilidad y precio del m² por barrio: build.sh lo genera a partir de barrios.json del repo de datos.
import BXB from "../lib/barrios-datos.mjs";

const { SITE, TIPOS, TIPO_SLUG, SLUG_TIPO, BARRIOS, esc } = C;
const BRAND = "Mejor Compra Córdoba";
const FOTO = "https://cdn.sanity.io/images/z5lyi2dc/production/481cd7dc8c01023f3571c8de2c4f5cfc9fc6434e-768x1364.jpg";

let DATA = null;
function load() {
  if (!DATA) DATA = JSON.parse(fs.readFileSync(new URL("../data.json", import.meta.url), "utf8"));
  return DATA;
}
function context(d) {
  let hoyISO = null;
  if (d.actualizado) { const [dd, mm, yy] = d.actualizado.split("/"); hoyISO = `${yy}-${mm}-${dd}`; }
  return { tc: d.tipoCambio || null, hoyISO, fecha: d.actualizado || null };
}
const items = (d) => (d.propiedades || []).filter((p) => p.activa !== false);
const json = (o) => JSON.stringify(o).replace(/</g, "\\u003c");
const ld = (o) => `<script type="application/ld+json">${json(o)}</script>`;

const LOGO_SVG = '<svg viewBox="0 0 64 64" fill="none" aria-hidden="true"><path d="M7 31 L32 9 L57 31" stroke="var(--logo-house)" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><path d="M14 27 V55 H50 V27" stroke="var(--logo-house)" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><path d="M22 40 L29.5 47.5 L43 34" stroke="var(--gold-mark)" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg>';

// ---------- Piezas comunes ----------
function nav() {
  return `<nav class="nav" aria-label="Principal">
  <a class="logo" href="/" aria-label="${BRAND}, inicio"><span class="mk">${LOGO_SVG}</span><span class="wm"><b>Mejor Compra</b><span>Córdoba</span></span><span class="tag">Mismo barrio. Mejor precio.</span></a>
  <div class="nav-r"><a class="nav-link" href="/precios-por-barrio">Precios por barrio</a><a class="nav-link" href="/metodologia">Cómo elijo las propiedades</a>
  <a class="btn-wa" id="nav-wa" href="${esc(C.waGeneral())}" target="_blank" rel="noopener">${C.WA_SVG}Hablemos</a></div>
</nav>`;
}

function footer(all) {
  const links = BARRIOS.map((b) => `<a href="${C.barrioPath(b)}">${esc(b)}</a>`).join(" · ");
  return `<footer>
    <div>
      <p><b>${BRAND}</b> detecta propiedades publicadas por debajo de su referencia de barrio y estima su rentabilidad de alquiler. <a href="/metodologia">Ver la metodología completa</a> y la <a href="/precios-por-barrio">rentabilidad y el precio del m² por barrio</a>. ¿Tenés una oportunidad? <a href="/#ofrecer">Ofrecémela</a>.</p>
      <p>Oportunidades por barrio: ${links}.</p>
      <p>Son precios publicados en portales y pueden cambiar. No es una tasación ni una recomendación de inversión.</p>
    </div>
    <div>
      <a class="logo" href="/" aria-label="${BRAND}, inicio"><span class="mk">${LOGO_SVG}</span><span class="wm"><b>Mejor Compra</b><span>Córdoba</span></span></a>
      <p style="margin-top:10px"><b>Martín Helmbrecht</b> · Asesor comercial</p>
      <p>HDH Bienes Raíces · Copina 1336, Of. 3, Jardín Espinosa, Córdoba</p>
      <p class="num">WhatsApp ${C.TEL}</p>
    </div>
  </footer>`;
}

const advisor = () => `<aside class="advisor">
      <div class="ph"><span class="ini" aria-hidden="true">MH</span><img src="${FOTO}?w=300&fit=max&auto=format" alt="Martín Helmbrecht, asesor inmobiliario en Córdoba" width="112" height="148" loading="eager" fetchpriority="high" onerror="this.hidden=true"></div>
      <div>
        <h2>Martín Helmbrecht</h2>
        <div class="role">Asesor comercial · HDH Bienes Raíces</div>
        <p>Te acompaño a analizar cada oportunidad: visita, documentación y números reales antes de decidir.</p>
        <a class="more" href="https://hdhbienesraices.com.ar/equipo/martin-helmbrecht/" target="_blank" rel="noopener">Conocé más sobre mí ↗</a>
      </div>
    </aside>`;

const eyebrow = (ctx, zona) => `<div class="eyebrow"><span class="live">Actualizado <b id="f-fecha">${esc(ctx.fecha || "—")}</b></span><span>${esc(zona || "Córdoba Capital")}</span><span>Dólar MEP <b id="f-tc">${ctx.tc ? "$" + C.fmtNum(ctx.tc) : "—"}</b></span></div>`;

function statsHTML(list, label) {
  const s = C.stats(list);
  return `<div class="stats">
        <div><b id="s-total" class="num">${s.total}</b>${label || "oportunidades"}</div>
        <div><b id="s-desc" class="num">${s.desc}</b>descuento promedio</div>
      </div>`;
}

function crumbs(trail) {
  const li = trail.map((t, i) => i === trail.length - 1 ? `<li><span aria-current="page">${esc(t.name)}</span></li>` : `<li><a href="${t.path}">${esc(t.name)}</a></li>`).join("");
  return `<nav class="crumbs" aria-label="Estás en"><ol>${li}</ol></nav>`;
}
const crumbsLD = (trail) => ({
  "@context": "https://schema.org", "@type": "BreadcrumbList",
  itemListElement: trail.map((t, i) => ({ "@type": "ListItem", position: i + 1, name: t.name, item: SITE + t.path })),
});

const SEARCH_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>';
const FILTER_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 6h16M7 12h10M10 18h4"/></svg>';

function filtersBar({ tabs, barrioSel, all, st, n }) {
  const counts = (k) => all.filter((p) => p.tipo === k).length;
  const tabsHTML = tabs ? `<div class="tabs" role="tablist" aria-label="Tipo de propiedad">
        ${Object.keys(TIPOS).map((k) => `<button class="tab" role="tab" data-tipo="${k}" aria-selected="${!st.q && k === st.tipo}">${TIPOS[k]} <span class="n" id="n-${k}">${counts(k)}</span></button>`).join("\n        ")}
      </div>` : "";
  const terreno = st.tipo === "terreno";
  const opt = (arr, sel) => arr.map(([v, t, hid]) => `<option value="${esc(v)}"${String(v) === String(sel ?? "") ? " selected" : ""}${hid ? " hidden" : ""}>${esc(t)}</option>`).join("");
  const ord = opt([["desc", "Mayor descuento"], ["renta", "Mayor rentabilidad", terreno], ["precio", "Menor precio"], ["m2", "Menor precio/m²"], ["nuevas", "Más nuevas"]], st.orden);
  const hasta = opt([["", "Cualquiera"], ...C.HASTA.map((v) => [v, "USD " + C.fmtNum(v)])], st.hasta || "");
  const hastaM2 = opt([["", "Cualquiera"], ...C.HASTA_M2.map((v) => [v, C.fmtM2(v)])], st.m2 || "");
  const dorm = opt([["", "Todos"], ["0", "Monoambiente"], ["1", "1"], ["2", "2"], ["3", "3 o más"]], st.dorm);
  const rmin = opt([["0", "Cualquiera"], ["6", "6% o más"], ["7", "7% o más"], ["8", "8% o más"]], st.rentaMin);
  const nActive = C.activeFilters(st).length;
  return `<form class="buscador" role="search" method="get" id="buscador">
      <label for="f-q">¿Qué estás buscando?</label>
      <div class="bq-row">${SEARCH_SVG}<input id="f-q" name="q" type="search" placeholder="Ej.: 2 dormitorios en Nueva Córdoba hasta 90 mil" value="${esc(st.q)}" maxlength="120" autocomplete="off" enterkeyhint="search"><button type="submit" class="btn-pri bq-go">Buscar</button></div>
      <p class="bq-hint">Escribilo como se lo dirías a Martín: tipo, barrio, dormitorios, presupuesto, precio por m² («hasta 1000 el m2»), «con renta», «a refaccionar» o «amoblado». También el código (BM-…) o una calle.</p>
    </form>
    <div class="bar">
      ${tabsHTML}
      <div class="f-back" id="f-back" hidden></div>
      <div class="filters" id="f-panel" role="group" aria-label="Filtros">
        <div class="f-head"><b>Filtros</b><button type="button" class="f-x" id="f-x" aria-label="Cerrar filtros">×</button></div>
        <div class="field"><label for="f-orden">Ordenar por</label><select id="f-orden">${ord}</select></div>
        ${barrioSel ? `<div class="field"><label for="f-barrio">Barrio</label><select id="f-barrio">${C.barrioOptions(all, st).html}</select></div>` : ""}
        <div class="field"><label for="f-hasta">Presupuesto hasta</label><select id="f-hasta">${hasta}</select></div>
        <div class="field"><label for="f-m2">Precio por m² hasta</label><select id="f-m2">${hastaM2}</select></div>
        <div class="field" id="field-dorm"${terreno ? " hidden" : ""}><label for="f-dorm">Dormitorios</label><select id="f-dorm">${dorm}</select></div>
        <div class="field" id="field-renta"${terreno ? " hidden" : ""}><label for="f-renta">Renta neta mínima</label><select id="f-renta">${rmin}</select></div>
        <label class="check" for="f-renta-act"><input type="checkbox" id="f-renta-act"${st.soloRenta ? " checked" : ""}> Solo con renta activa</label>
        <div class="f-foot"><button type="button" class="f-clear" data-clear>Limpiar</button><button type="button" class="btn-pri" id="f-done">Ver ${C.resultadosTxt(n)}</button></div>
      </div>
    </div>
<div class="fstick"><button type="button" class="f-open" id="f-open" aria-expanded="false" aria-controls="f-panel">${FILTER_SVG}<span>Filtrar</span><span class="f-n" id="f-n">· ${C.resultadosTxt(n)}</span><span class="f-badge" id="f-badge"${nActive ? "" : " hidden"}>${nActive}</span></button></div>
    <div class="f-sum" id="f-sum" aria-live="polite">${C.filterSummary(st, n)}</div>`;
}

function listBlock(all, st, ctx, empty) {
  const list = C.filtered(all, st, ctx);
  const { cards, more } = C.listHTML(list, C.PAGE, ctx, empty && !C.activeFilters(st).length ? empty : C.emptyMsg(st, all.length, all, ctx));
  return { n: list.length, html: `<div class="list" id="list">${cards}</div>\n    <div class="more-wrap" id="more-wrap">${more}</div>\n    <div class="al-like-wrap"><a class="al-like" id="al-like" href="#alerta">${BELL}Avisame cuando entren propiedades como estas</a></div>` };
}

function barriosPills(all, actual) {
  return BARRIOS.filter((b) => b !== actual).map((b) => {
    const n = all.filter((p) => p.barrio === b).length;
    return `<a class="pill" href="${C.barrioPath(b)}">${esc(b)} <span class="n">${n}</span></a>`;
  }).join("\n      ");
}

function offerSection() {
  const msg = "Hola Martín, soy dueño/a y tengo una propiedad que puede ser una oportunidad para Mejor Compra Córdoba.\n\nTipo (depto/casa/terreno): \nBarrio y dirección aproximada: \nSuperficie total (m²): \nDormitorios: \nPrecio (USD): \n¿Está alquilada? ¿Por cuánto? \nLink del aviso o fotos: ";
  return `<section class="offer" id="ofrecer" aria-labelledby="h-ofr">
    <div>
      <h2 id="h-ofr">¿Tenés una propiedad por debajo del mercado?</h2>
      <p>Si sos dueño, colega o inmobiliaria y tenés una propiedad que es una oportunidad real, mandámela. La analizo con el mismo método que uso para todo el sitio y, si cumple, la publico acá para inversores.</p>
      <ul>
        <li>Está en Córdoba Capital.</li>
        <li>Su precio por m² está <b>30% o más por debajo</b> del de su barrio (20% en Manantiales y Docta), o su renta neta estimada supera el <b>7% anual</b>.</li>
        <li>Tiene la documentación en regla para escriturar.</li>
      </ul>
      <p class="k">No todas entran: primero la analizo y, si hace falta, la visito. Si no califica, te lo digo y te explico por qué.</p>
    </div>
    <div class="offer-box">
      <div class="lbl" id="who-lbl">Soy…</div>
      <div class="who" role="group" aria-labelledby="who-lbl">
        <button type="button" data-who="dueno" aria-pressed="true">Dueño/a</button>
        <button type="button" data-who="colega" aria-pressed="false">Colega</button>
        <button type="button" data-who="inmo" aria-pressed="false">Inmobiliaria</button>
      </div>
      <div class="send">El mensaje ya sale armado para que completes:
        <ul><li>Tipo, barrio y dirección aproximada</li><li>Superficie y dormitorios</li><li>Precio en USD</li><li>Si está alquilada y por cuánto</li><li>Link del aviso o fotos</li></ul>
      </div>
      <a class="btn-wa" id="offer-wa" href="https://wa.me/${C.WA}?text=${encodeURIComponent(msg)}" target="_blank" rel="noopener">${C.WA_SVG}Enviarme la propiedad por WhatsApp</a>
      <div class="send">Te respondo personalmente · ${C.TEL}</div>
    </div>
  </section>`;
}

function alertaBlock(barrio, tipo) {
  const opts = (sel, arr) => arr.map(([v, t]) => `<option value="${esc(v)}"${v === sel ? " selected" : ""}>${esc(t)}</option>`).join("");
  const pill = (name, v, t, on) => `<label class="al-pill"><input type="checkbox" name="${name}" value="${esc(v)}"${on ? " checked" : ""}><span>${esc(t)}</span></label>`;
  return `<section class="alerta" id="alerta" aria-labelledby="h-alerta">
    <div>
      <h2 id="h-alerta">¿No encontraste lo que buscabas?</h2>
      <p>Dejame tu WhatsApp y te aviso cuando entre algo parecido. Elegí qué buscás y se abre WhatsApp con el mensaje armado.</p>
    </div>
    <div class="alerta-box">
      <div class="al-grid">
        <div class="field"><label for="al-tipo">Tipo</label><select id="al-tipo">${opts(tipo || "", [["", "Cualquiera"], ["depto", "Departamento"], ["casa", "Casa"], ["terreno", "Terreno"]])}</select></div>
        <div class="field"><label for="al-min">Presupuesto desde (USD)</label><input id="al-min" inputmode="numeric" placeholder="Opcional"></div>
        <div class="field"><label for="al-max">Presupuesto hasta (USD)</label><input id="al-max" inputmode="numeric" placeholder="Opcional"></div>
      </div>
      <fieldset class="al-fs"><legend>Barrios <span>· podés marcar varios; sin marcar = cualquiera</span></legend><div class="al-pills">${BARRIOS.map((b) => pill("al-b", b, b, b === barrio)).join("")}</div></fieldset>
      <fieldset class="al-fs" id="al-dorms-f"${tipo === "terreno" ? " hidden" : ""}><legend>Dormitorios <span>· sin marcar = cualquiera</span></legend><div class="al-pills">${[[0, "Monoambiente"], [1, "1"], [2, "2"], [3, "3 o más"]].map(([v, t]) => pill("al-d", v, t, false)).join("")}</div></fieldset>
      <label class="check" for="al-ok"><input type="checkbox" id="al-ok"> Acepto que Martín Helmbrecht me contacte por WhatsApp con oportunidades. Puedo pedir la baja cuando quiera.</label>
      <p class="al-err" id="al-err" hidden>Para recibir avisos tenés que aceptar que te contacte por WhatsApp.</p>
      <a class="btn-wa" id="alerta-wa" href="${esc(C.waAlerta({ barrios: barrio ? [barrio] : [], tipo }))}" target="_blank" rel="noopener">${C.WA_SVG}Avisame por WhatsApp</a>
    </div>
  </section>`;
}

// Link desde la ficha: abre el bloque de alertas de su barrio ya completado (mismo tipo, dormitorios y ±15% del precio).
function alertaURL(p) {
  const q = new URLSearchParams({ al: "1", al_t: p.tipo, al_b: p.barrio });
  if (p.tipo !== "terreno" && p.dorm != null) q.set("al_d", String(Math.min(Number(p.dorm), 3)));
  if (p.precio) { q.set("al_min", String(Math.round(p.precio * 0.85 / 1000) * 1000)); q.set("al_max", String(Math.round(p.precio * 1.15 / 1000) * 1000)); }
  return (C.esBarrio(p.barrio) ? C.barrioPath(p.barrio) : "/") + "?" + q.toString() + "#alerta";
}
const BELL = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 8a6 6 0 1 1 12 0c0 7 3 8 3 8H3s3-1 3-8"/><path d="M10.3 21a1.9 1.9 0 0 0 3.4 0"/></svg>';

const noDispNotice = (q, zona) => q.get("no-disponible") ? `<p class="notice">La propiedad que buscabas ya se vendió o se dio de baja. Estas son las oportunidades que hay hoy${zona ? " en " + esc(zona) : ""}.</p>` : "";

function layout({ path, title, desc, ogTitle, ogImage, ogAlt, ogType, robots, jsonld = [], main, data, dock }) {
  const url = SITE + path;
  const img = SITE + (ogImage || "/og/default.png");
  return `<!doctype html>
<html lang="es-AR">
<head>
<script async src="https://www.googletagmanager.com/gtm.js?id=GTM-56VVQZPZ"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
</script>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${esc(url)}">
${robots ? `<meta name="robots" content="${robots}">\n` : ""}<meta property="og:site_name" content="${BRAND}">
<meta property="og:title" content="${esc(ogTitle || title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${esc(url)}">
<meta property="og:image" content="${esc(img)}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(ogAlt || ogTitle || title)}">
<meta property="og:type" content="${ogType || "website"}">
<meta property="og:locale" content="es_AR">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#fbfaf6">
<meta name="color-scheme" content="light">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="icon" href="/favicon.ico" sizes="48x48">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/manifest.webmanifest">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Instrument+Sans:wght@400;500;600&family=Outfit:wght@400;500;700;800&display=swap">
<style>${CSS}</style>
${jsonld.map(ld).join("\n")}
<!-- Meta Pixel Code -->
<script>
!function(f,b,e,v,n,t,s)
{if(f.fbq)return;n=f.fbq=function(){n.callMethod?
n.callMethod.apply(n,arguments):n.queue.push(arguments)};
if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
n.queue=[];t=b.createElement(e);t.async=!0;
t.src=v;s=b.getElementsByTagName(e)[0];
s.parentNode.insertBefore(t,s)}(window, document,'script',
'https://connect.facebook.net/en_US/fbevents.js');
fbq('init', '1471839928198935');
fbq('track', 'PageView');
</script>
<noscript><img height="1" width="1" style="display:none"
src="https://www.facebook.com/tr?id=1471839928198935&ev=PageView&noscript=1"
/></noscript>
<!-- End Meta Pixel Code -->
</head>
<body>

${nav()}

<main class="wrap">
${main}

  ${footer()}
</main>

<div class="dock"><a class="btn-wa" id="dock-wa" href="${esc(dock ? dock.href : C.waGeneral())}" target="_blank" rel="noopener">${C.WA_SVG}${dock ? dock.label : "Escribime por WhatsApp"}</a></div>
<div class="toast" id="toast" hidden></div>
${data ? `<script type="application/json" id="mcc-data">${json(data)}</script>\n<script type="module" src="/assets/app.mjs"></script>` : ""}
</body>
</html>`;
}

// El link cifrado (enlace) solo lo usa el servidor: no viaja en los datos de la página.
const sinEnlace = ({ enlace, ...p }) => p;
const pageData = (ctx, list, page) => ({ tc: ctx.tc, hoyISO: ctx.hoyISO, page, items: list.map(sinEnlace) });

// ---------- Páginas ----------
function home(d, ctx, q) {
  const all = items(d);
  const def = { tabs: true, barrioSel: true, tipo: "depto", orden: "desc" };
  const st = C.stateFromParams(q, def, all);
  const lb = listBlock(all, st, ctx);
  const main = `
  <section class="hero">
    <div>
      ${eyebrow(ctx)}
      <h1>Mismo barrio. <em>Mejor precio.</em></h1>
      <p class="lead">Oportunidades por debajo del precio de su barrio</p>
      <p class="method">Cada mañana reviso los portales en los mejores barrios para invertir en Córdoba y te muestro solo lo que está <em>30% o más por debajo</em> de la mediana de su zona o rinde más de un 7% neto anual en alquiler.</p>
      ${statsHTML(all)}
      <a class="how-link" href="/metodologia">¿Cómo elijo las propiedades y contra qué las comparo? →</a>
    </div>
    ${advisor()}
  </section>

  ${noDispNotice(q)}
  <section aria-labelledby="h-all">
    <div class="section-h"><h2 id="h-all">Todas las oportunidades</h2><p>Tocá una propiedad para ver el detalle y simular tu rentabilidad</p></div>
    ${filtersBar({ tabs: true, barrioSel: true, all, st, n: lb.n })}
    ${lb.html}
  </section>

  ${alertaBlock()}

  <section class="barrios-sec" aria-labelledby="h-bar">
    <div class="section-h"><h2 id="h-bar">Oportunidades por barrio</h2><p>Precio de referencia, rentabilidad típica y lo que hay hoy en cada barrio</p></div>
    <div class="barrios">
      ${barriosPills(all)}
    </div>
  </section>

  ${offerSection()}

  <section class="method-sec" id="metodologia" aria-labelledby="h-met">
    <div class="section-h"><h2 id="h-met">Cómo elijo las propiedades</h2></div>
    <div class="method-teaser">
      <p>Todos los días, antes de las 7:30, reviso los avisos de venta de los 10 mejores barrios para invertir en Córdoba Capital y comparo el precio por m² de cada uno con la mediana de propiedades parecidas del mismo barrio. Solo entran las que están 30% o más por debajo (20% en Manantiales y Docta, urbanizaciones nuevas con precios más parejos), o las que tienen una renta neta estimada mayor al 7% anual.</p>
      <p>La lista arranca ordenada por mayor descuento y podés cambiarla a rentabilidad, precio o más nuevas. La rentabilidad que ves en cada tarjeta es neta estimada: alquiler anual en dólares al MEP del día, menos 1 mes de vacancia y 8% de administración, dividido por el precio.</p>
      <div class="links"><a href="/metodologia">Ver la metodología completa y las fuentes</a><a href="/metodologia#preguntas-frecuentes">Preguntas frecuentes</a></div>
    </div>
  </section>`;
  const org = {
    "@context": "https://schema.org", "@type": "RealEstateAgent", "@id": SITE + "/#organizacion",
    name: BRAND, slogan: "Mismo barrio. Mejor precio.", url: SITE + "/",
    description: "Propiedades en venta en Córdoba Capital por debajo del precio de su barrio, con rentabilidad de alquiler estimada. Selección de Martín Helmbrecht, HDH Bienes Raíces.",
    logo: SITE + "/apple-touch-icon.png", image: SITE + "/og/default.png", telephone: C.TEL,
    address: { "@type": "PostalAddress", streetAddress: "Copina 1336, Of. 3, Jardín Espinosa", addressLocality: "Córdoba", addressRegion: "Córdoba", addressCountry: "AR" },
    areaServed: { "@type": "City", name: "Córdoba Capital", containedInPlace: { "@type": "State", name: "Córdoba, Argentina" } },
    employee: { "@type": "Person", name: "Martín Helmbrecht", jobTitle: "Asesor comercial inmobiliario", telephone: C.TEL, image: FOTO, url: "https://hdhbienesraices.com.ar/equipo/martin-helmbrecht/" },
    parentOrganization: { "@type": "RealEstateAgent", name: "HDH Bienes Raíces", url: "https://hdhbienesraices.com.ar/" },
    contactPoint: { "@type": "ContactPoint", telephone: C.TEL, contactType: "sales", areaServed: "AR", availableLanguage: "es" },
  };
  const site = { "@context": "https://schema.org", "@type": "WebSite", "@id": SITE + "/#sitio", name: BRAND, url: SITE + "/", inLanguage: "es-AR", publisher: { "@id": SITE + "/#organizacion" } };
  return layout({
    path: "/", title: `Propiedades para invertir en Córdoba Capital bajo el precio del barrio | ${BRAND}`,
    desc: `Departamentos, casas y terrenos en venta en Córdoba Capital por debajo del precio de su barrio, con rentabilidad de alquiler estimada. Hoy: ${all.length} oportunidades. Selección de Martín Helmbrecht, actualizada cada mañana.`,
    ogTitle: `${BRAND} · Mismo barrio. Mejor precio.`, ogAlt: `${BRAND}: propiedades en Córdoba Capital por debajo del precio de su barrio`,
    jsonld: [org, site], main, data: pageData(ctx, all, { def, st }),
  });
}

function barrio(d, ctx, b, tipo, q) {
  const all = items(d);
  const delB = all.filter((p) => p.barrio === b);
  const list = tipo ? delB.filter((p) => p.tipo === tipo) : delB;
  const path = tipo ? C.tipoPath(b, tipo) : C.barrioPath(b);
  const trail = [{ name: "Inicio", path: "/" }, { name: b, path: C.barrioPath(b) }];
  if (tipo) trail.push({ name: TIPOS[tipo], path });
  const def = { tabs: false, barrioSel: false, tipo, orden: "desc" };
  const st = C.stateFromParams(q, def, list);
  const tipoLinks = Object.keys(TIPOS).map((k) => {
    const n = delB.filter((p) => p.tipo === k).length;
    if (!n && k !== tipo) return "";
    return `<a class="pill" href="${C.tipoPath(b, k)}"${k === tipo ? ' aria-current="page"' : ""}>${TIPOS[k]} <span class="n">${n}</span></a>`;
  }).filter(Boolean);
  if (tipo) tipoLinks.unshift(`<a class="pill" href="${C.barrioPath(b)}">Todo ${esc(b)} <span class="n">${delB.length}</span></a>`);
  const nombreT = tipo ? TIPOS[tipo] : "Propiedades";
  const h1 = `${nombreT} en venta en ${b} <em>bajo el precio del barrio</em>`;
  const intro = tipo ? introTipo(b, tipo, d.referencias || {}, list, ctx) : introBarrio(b, d.referencias || {}, list, ctx);
  const vacio0 = `Hoy no hay ${tipo ? TIPOS[tipo].toLowerCase() : "oportunidades"} en ${esc(b)} por debajo del precio del barrio. La lista se actualiza cada mañana: <a href="${esc(C.waBarrio(b))}" target="_blank" rel="noopener">escribime y te aviso cuando entre una</a>, o mirá las de otros barrios más abajo.`;
  const lb = listBlock(list, st, ctx, vacio0);
  const main = `
  ${crumbs(trail)}
  <section class="hero page">
    <div>
      ${eyebrow(ctx, b + ", Córdoba Capital")}
      <h1>${h1}</h1>
      <div class="intro">${intro}</div>
      ${statsHTML(list, tipo ? TIPOS[tipo].toLowerCase() + " hoy" : "oportunidades hoy")}
      ${tipoLinks.length ? `<div class="tipo-links">${tipoLinks.join("")}</div>` : ""}
    </div>
    ${advisor()}
  </section>

  ${noDispNotice(q, b)}
  <section aria-labelledby="h-all">
    <div class="section-h"><h2 id="h-all">${tipo ? TIPOS[tipo] : "Oportunidades"} en ${esc(b)}</h2><p>Tocá una propiedad para ver el detalle y simular tu rentabilidad</p></div>
    ${list.length ? filtersBar({ tabs: false, barrioSel: false, all: list, st, n: lb.n }) : ""}
    ${lb.html}
  </section>

  ${alertaBlock(b, tipo)}

  <section class="barrios-sec" aria-labelledby="h-bar">
    <div class="section-h"><h2 id="h-bar">Otros barrios de Córdoba</h2></div>
    <div class="barrios">
      <a class="pill" href="/">Todas las oportunidades <span class="n">${all.length}</span></a>
      ${barriosPills(all, b)}
    </div>
  </section>`;
  const r = refsBarrio(b, d.referencias || {});
  const refTxt = tipo === "terreno" ? (r.terrenos && `m² de terrenos USD ${C.fmtNum(r.terrenos)}`) : tipo === "casa" ? (r.casas && `m² de casas USD ${C.fmtNum(r.casas)}`) : (r.deptos && `m² de deptos USD ${C.fmtNum(r.deptos)}`);
  const desc = `${nombreT} en venta en ${b}, Córdoba, por debajo del precio del barrio${refTxt ? ` (${refTxt})` : ""}${!tipo || tipo === "depto" ? (r.renta ? `, renta típica ${C.fmtPct(r.renta)}` : "") : ""}. Hoy: ${list.length} ${list.length === 1 ? "oportunidad" : "oportunidades"} con descuento y rentabilidad estimada.`;
  const itemList = list.length ? [{ "@context": "https://schema.org", "@type": "ItemList", name: `${nombreT} en ${b} bajo el precio del barrio`, itemListElement: C.filtered(list, { tipo, orden: "desc" }, ctx).map((p, i) => ({ "@type": "ListItem", position: i + 1, url: C.propURL(p), name: C.nombreProp(p) })) }] : [];
  return layout({
    path, title: `${nombreT} en venta en ${b} bajo el precio del barrio | ${BRAND}`, desc,
    robots: tipo && !list.length ? "noindex, follow" : null,
    jsonld: [crumbsLD(trail), ...itemList], main, data: pageData(ctx, list, { def, st }),
  });
}

// Historia del aviso: hace cuánto lo publiqué y si bajó de precio.
function histHTML(p, ctx) {
  const n = C.diasPublicada(p, ctx), b = C.bajoPct(p);
  if (n == null && b == null) return "";
  const partes = [];
  if (n != null) partes.push(`Publicada ${C.diasTxt(n)}`);
  if (b != null && b <= -1) partes.push(`bajó de ${C.fmtUSD(p.precioInicial)} a ${C.fmtUSD(p.precio)} (${C.discTxt(b)})`);
  return `<p class="f-res f-hist">${esc(partes.join(" · "))}.</p>`;
}

// Comparación de la renta de un depto con la típica del barrio y con un plazo fijo en dólares.
function compHTML(p, ctx, ref) {
  if (p.tipo !== "depto") return "";
  const r = C.renta(p, ctx), rn = C.neta(p, ctx);
  if (r == null) return "";
  const pf = ref.plazoFijoUSD && typeof ref.plazoFijoUSD.tasa === "number" ? ref.plazoFijoUSD : null;
  const partes = [];
  if (p.rentaBarrio) partes.push(`renta bruta típica del barrio <b>${C.fmtPct(p.rentaBarrio)}</b>`);
  if (pf) partes.push(`plazo fijo en dólares <b>${C.fmtPct(pf.tasa, 2)}</b> anual <span class="k">(${esc(pf.fuente || "TNA a 30 días")})</span>`);
  if (!partes.length) return "";
  return `<p class="f-res f-comp">Esta propiedad: <b>${C.fmtPct(r)}</b> bruta y <b>${C.fmtPct(rn)}</b> neta estimada, vs. ${partes.join(" y ")}.</p>`;
}

// Mapa de la zona aproximada: un círculo de unas 3 cuadras, desplazado, nunca la dirección exacta.
function mapaHTML(p) {
  const z = p.zona;
  if (!z || typeof z.lat !== "number" || typeof z.lng !== "number") return "";
  const r = z.r || 350;
  return `<div class="f-mapa">
        <div class="mapa" id="mapa" data-lat="${z.lat}" data-lng="${z.lng}" data-r="${r}" role="img" aria-label="Mapa de la zona aproximada en ${esc(p.barrio)}"></div>
        <p class="k">Zona aproximada${r > 400 ? ` de ${esc(p.barrio)}` : " (unas 3 cuadras a la redonda)"}. La ubicación exacta y las fotos te las paso por WhatsApp.</p>
      </div>
      <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css" crossorigin="anonymous">
      <script src="https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js" crossorigin="anonymous" defer></script>
      <script>
        addEventListener("DOMContentLoaded", function () {
          var el = document.getElementById("mapa"); if (!el || !window.L) { if (el) el.parentNode.hidden = true; return; }
          var lat = +el.dataset.lat, lng = +el.dataset.lng, r = +el.dataset.r;
          var cs = getComputedStyle(document.documentElement), col = (cs.getPropertyValue("--olive-text") || "#4d6b2f").trim();
          var m = L.map(el, { scrollWheelZoom: false, zoomControl: true, attributionControl: true }).setView([lat, lng], r > 400 ? 14 : 15);
          L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 17, minZoom: 12, attribution: "© OpenStreetMap" }).addTo(m);
          L.circle([lat, lng], { radius: r, color: col, weight: 2, fillColor: col, fillOpacity: 0.18 }).addTo(m);
        });
      </script>`;
}

// ---------- Publicación original: se muestra después de que la persona deja nombre y WhatsApp ----------
// El botón aparece solo cuando hay dónde guardar la consulta (almacenamiento Blob o planilla) y hay link cifrado.
const origOn = (p) => Boolean(p.enlace && process.env.ENLACES_KEY && (process.env.BLOB_READ_WRITE_TOKEN || process.env.CONSULTAS_URL));
function origDialog(p) {
  const cod = p.id.toUpperCase();
  return `<dialog class="orig-dlg" id="orig-dlg" aria-labelledby="orig-h">
  <form id="orig-form" novalidate>
    <h2 id="orig-h">Ver la publicación original</h2>
    <p class="orig-sub">Dejame tu nombre y tu WhatsApp y te muestro el aviso de ${esc(cod)}. Así también te puedo avisar si baja de precio o si aparece algo parecido.</p>
    <label class="orig-f">Nombre<input name="nombre" autocomplete="name" required maxlength="80"></label>
    <label class="orig-f">WhatsApp<input name="whatsapp" type="tel" inputmode="tel" autocomplete="tel" placeholder="351 123-4567" required maxlength="25"></label>
    <label class="orig-hp" aria-hidden="true">No completar<input name="web" tabindex="-1" autocomplete="off"></label>
    <label class="orig-chk"><input type="checkbox" name="acepto" required> <span>Acepto que Martín Helmbrecht me contacte por esta propiedad.</span></label>
    <p class="orig-err" id="orig-err" role="alert" hidden></p>
    <div class="orig-acts"><button type="button" class="orig-x" id="orig-cancel">Cancelar</button><button type="submit" class="btn-orig" id="orig-send">Ver la publicación</button></div>
    <p class="orig-legal">Uso tus datos solo para responderte sobre propiedades. Si querés que los borre, escribime.</p>
  </form>
  <div class="orig-ok" id="orig-ok" hidden>
    <h2>¡Listo!</h2>
    <p class="orig-sub">Acá tenés la publicación original. Si querés, te ayudo a revisar los números o a coordinar la visita.</p>
    <div class="orig-acts"><a class="btn-orig" id="orig-link" target="_blank" rel="noopener nofollow noreferrer">Abrir la publicación</a><a class="btn-wa" href="${esc(C.waProp(p))}" target="_blank" rel="noopener">${C.WA_SVG} Escribirme</a></div>
    <button type="button" class="orig-x" id="orig-close">Cerrar</button>
  </div>
</dialog>
<script>
(function () {
  var cod = ${json(p.id)}, dlg = document.getElementById("orig-dlg"), form = document.getElementById("orig-form"), err = document.getElementById("orig-err");
  var send = document.getElementById("orig-send"), ok = document.getElementById("orig-ok"), link = document.getElementById("orig-link");
  var K = "mcc-contacto";
  function leer() { try { return JSON.parse(localStorage.getItem(K) || "{}"); } catch (e) { return {}; } }
  function guardar(o) { try { localStorage.setItem(K, JSON.stringify(o)); } catch (e) {} }
  function falla(t) { err.textContent = t; err.hidden = false; }
  document.getElementById("orig-btn").addEventListener("click", function () {
    var c = leer(); if (c.nombre) form.nombre.value = c.nombre; if (c.whatsapp) form.whatsapp.value = c.whatsapp; if (c.acepto) form.acepto.checked = true;
    err.hidden = true; form.hidden = false; ok.hidden = true;
    if (dlg.showModal) dlg.showModal(); else dlg.setAttribute("open", "");
    try { window.dataLayer && dataLayer.push({ event: "ver_original_click", codigo: cod }); } catch (e) {}
  });
  function cerrar() { if (dlg.close) dlg.close(); else dlg.removeAttribute("open"); }
  document.getElementById("orig-cancel").addEventListener("click", cerrar);
  document.getElementById("orig-close").addEventListener("click", cerrar);
  form.addEventListener("submit", function (ev) {
    ev.preventDefault(); err.hidden = true;
    var nombre = form.nombre.value.trim(), wa = form.whatsapp.value.trim(), dig = wa.replace(/\\D/g, "");
    if (nombre.length < 2) return falla("Escribí tu nombre.");
    if (dig.length < 8 || dig.length > 15) return falla("Revisá el número de WhatsApp (con código de área).");
    if (!form.acepto.checked) return falla("Para ver la publicación tenés que aceptar que te contacte.");
    send.disabled = true; send.textContent = "Un momento…";
    var qs = new URLSearchParams(location.search), utm = {};
    ["utm_source", "utm_medium", "utm_campaign", "fbclid", "gclid"].forEach(function (k) { if (qs.get(k)) utm[k] = qs.get(k); });
    fetch("/api/render?p=consulta", { method: "POST", headers: { "content-type": "application/json" },
      body: JSON.stringify({ codigo: cod, nombre: nombre, whatsapp: wa, acepto: true, web: form.web.value, pagina: location.pathname, referrer: document.referrer || "", utm: utm }) })
      .then(function (r) { return r.json().then(function (j) { return { s: r.status, j: j }; }); })
      .then(function (x) {
        send.disabled = false; send.textContent = "Ver la publicación";
        if (!x.j || !x.j.url) return falla((x.j && x.j.error) || "No pude abrir la publicación. Probá de nuevo o escribime por WhatsApp.");
        guardar({ nombre: nombre, whatsapp: wa, acepto: true });
        link.href = x.j.url; form.hidden = true; ok.hidden = false;
        try { window.dataLayer && dataLayer.push({ event: "consulta_publicacion", codigo: cod }); } catch (e) {}
        try { window.fbq && fbq("track", "Lead", { content_ids: [cod], content_type: "home_listing" }); } catch (e) {}
      })
      .catch(function () { send.disabled = false; send.textContent = "Ver la publicación"; falla("No pude abrir la publicación. Probá de nuevo o escribime por WhatsApp."); });
  });
})();
</script>`;
}

function ficha(d, ctx, p) {
  const all = items(d);
  const nombre = C.nombreProp(p);
  const path = C.propPath(p);
  const trail = [{ name: "Inicio", path: "/" }];
  if (C.esBarrio(p.barrio)) { trail.push({ name: p.barrio, path: C.barrioPath(p.barrio) }); trail.push({ name: TIPOS[p.tipo], path: C.tipoPath(p.barrio, p.tipo) }); }
  trail.push({ name: C.tipoNombre(p), path });
  const desc0 = C.descuento(p), r = C.renta(p, ctx), rn = C.neta(p, ctx);
  const resumen = [`Publicada en ${C.fmtUSD(p.precio)} (${C.fmtUSD(p.usdm2)}/m²)`,
    desc0 != null ? `${desc0 < 0 ? "un " + Math.abs(Math.round(desc0)) + "% por debajo" : Math.round(desc0) + "% por encima"} de ${p.refTexto || "su zona"}` : null].filter(Boolean).join(", ") + "." +
    (p.tipo !== "terreno" && r != null ? ` Rentabilidad neta estimada${p.alquilerReal ? " con el alquiler actual" : ""}: ${C.fmtPct(rn)} (bruta ${C.fmtPct(r)}${p.rentaBarrio ? `; típica bruta del barrio ${C.fmtPct(p.rentaBarrio)}` : ""}).` : "") +
    [C.DOC_TXT[p.documentacion], C.ENERGIA_TXT[p.energia]].filter(Boolean).map((t) => " " + t + ".").join("");
  let sim = all.filter((x) => x.id !== p.id && x.barrio === p.barrio);
  if (sim.length < 3) sim = sim.concat(all.filter((x) => x.id !== p.id && x.barrio !== p.barrio && x.tipo === p.tipo));
  sim = sim.sort((a, b) => (C.descuento(a) ?? 999) - (C.descuento(b) ?? 999)).slice(0, 3);
  const back = C.esBarrio(p.barrio) ? C.barrioPath(p.barrio) : "/";
  const kpi = (k, v, cls = "") => `<div class="kpi${cls}"><span>${k}</span><b class="num">${v}</b></div>`;
  const kpis = kpi("Precio", C.fmtUSD(p.precio)) +
    (desc0 != null ? kpi(`vs. ${p.refZona === "Córdoba Capital" ? "la ciudad" : "su barrio"}`, `<span class="disc-chip${desc0 > 0 ? " up" : ""}">${C.discTxt(desc0)}</span>`, " d") : "") +
    (p.tipo === "terreno" ? kpi("Superficie", C.fmtNum(p.m2) + " m²") : kpi("Renta neta est.", C.fmtPct(rn), " r")) +
    kpi("USD por m²", C.fmtNum(p.usdm2));
  const main = `
  ${crumbs(trail)}
  <a class="back" id="back-link" href="${back}">← Volver al listado</a>
  <section class="ficha" aria-labelledby="h-ficha">
    <div class="f-main">
      ${eyebrow(ctx, p.barrio + ", Córdoba Capital")}
      <h1 id="h-ficha">${esc(nombre)}</h1>
      <p class="lead">${esc(p.titulo)}${p.resumen ? " · " + esc(p.resumen) : ""}</p>
      <div class="f-chips">${C.chipsHTML(p, ctx)}</div>
      <div class="kpis">${kpis}</div>
      ${C.invHTML(p, ctx)}
      <p class="f-res">${esc(resumen)}</p>
      ${histHTML(p, ctx)}
      ${compHTML(p, ctx, d.referencias || {})}
      ${C.warnHTML(p)}
      ${p.nota ? `<p class="f-nota">${esc(p.nota)}</p>` : ""}
      ${mapaHTML(p)}
      <details class="calc-d"><summary>Cómo se calcula</summary><div class="calc">${C.calcHTML(p, ctx)}</div></details>
      ${C.simHTML(p, ctx)}
      <div class="f-cta">
        <a class="btn-wa" href="${esc(C.waProp(p))}" target="_blank" rel="noopener">${C.WA_SVG} Consultar esta propiedad</a>
        ${origOn(p) ? `<button type="button" class="btn-orig" id="orig-btn">Ver la publicación original</button>` : ""}
        <span class="hint">Fotos, ubicación exacta y visita: te respondo personalmente · ${C.TEL}</span>
      </div>
      ${origOn(p) ? origDialog(p) : ""}
      <a class="al-like" href="${esc(alertaURL(p))}">${BELL}Avisame de propiedades como esta</a>
      <div class="links"><button type="button" data-copy="${esc(p.id)}">Copiar link de esta propiedad</button><span class="code">Código <b>${esc(p.id.toUpperCase())}</b></span></div>
    </div>
    ${advisor()}
  </section>

  ${sim.length ? `<section class="similares" aria-labelledby="h-sim">
    <div class="section-h"><h2 id="h-sim">Más oportunidades${sim.every((x) => x.barrio === p.barrio) ? " en " + esc(p.barrio) : " parecidas"}</h2>${C.esBarrio(p.barrio) ? `<p><a href="${C.barrioPath(p.barrio)}">Ver todas en ${esc(p.barrio)} →</a></p>` : ""}</div>
    <div class="top">${sim.map((x) => C.topCard(x, ctx, true)).join("")}</div>
  </section>` : ""}

  <section class="barrios-sec" aria-labelledby="h-bar">
    <div class="section-h"><h2 id="h-bar">Oportunidades por barrio</h2></div>
    <div class="barrios">
      <a class="pill" href="/">Todas las oportunidades <span class="n">${all.length}</span></a>
      ${barriosPills(all)}
    </div>
  </section>`;
  const itemType = p.tipo === "depto" ? "Apartment" : p.tipo === "casa" ? "SingleFamilyResidence" : "Place";
  const item = { "@type": itemType, name: nombre, address: { "@type": "PostalAddress", addressLocality: "Córdoba", addressRegion: "Córdoba", addressCountry: "AR" }, containedInPlace: { "@type": "Place", name: `${p.barrio}, Córdoba Capital` } };
  if (p.tipo !== "terreno") { if (p.m2) item.floorSize = { "@type": "QuantitativeValue", value: p.m2, unitCode: "MTK" }; if (p.dorm != null) item.numberOfBedrooms = p.dorm; }
  const extra = [];
  if (p.tipo === "terreno" && p.m2) extra.push({ "@type": "PropertyValue", name: "Superficie del terreno", value: p.m2, unitCode: "MTK" });
  if (C.DOC_TXT[p.documentacion]) extra.push({ "@type": "PropertyValue", name: "Documentación", value: C.DOC_TXT[p.documentacion] });
  if (C.ENERGIA_TXT[p.energia]) extra.push({ "@type": "PropertyValue", name: "Servicios", value: C.ENERGIA_TXT[p.energia] });
  if (extra.length) item.additionalProperty = extra;
  const listing = {
    "@context": "https://schema.org", "@type": "RealEstateListing", name: `${nombre} · ${C.fmtUSD(p.precio)}`, url: SITE + path,
    description: resumen, datePosted: p.alta, image: SITE + `/og/${p.id}.png`, inLanguage: "es-AR",
    mainEntity: {
      "@type": "Offer", price: p.precio, priceCurrency: "USD", availability: "https://schema.org/InStock", businessFunction: "https://purl.org/goodrelations/v1#Sell", url: SITE + path,
      seller: { "@type": "RealEstateAgent", "@id": SITE + "/#organizacion", name: BRAND, telephone: C.TEL }, itemOffered: item,
    },
  };
  const titulo = `${nombre} · ${C.fmtUSD(p.precio)}${desc0 != null && desc0 < 0 ? ` · ${C.discTxt(desc0)} vs. barrio` : ""}`;
  return layout({
    path, title: `${titulo} | ${BRAND}`, ogTitle: titulo, ogType: "article",
    desc: `${nombre}, Córdoba. ${resumen} Código ${p.id.toUpperCase()}.`,
    ogImage: `/og/${p.id}.png`, ogAlt: `${nombre}: ${C.fmtUSD(p.precio)}, ${C.discTxt(desc0)} frente al barrio`,
    jsonld: [crumbsLD(trail), listing], main, data: pageData(ctx, [p], { ficha: true, back }),
    dock: { href: C.waProp(p), label: "Consultar esta propiedad" },
  });
}

function metodologia(d, ctx) {
  const all = items(d);
  const trail = [{ name: "Inicio", path: "/" }, { name: "Cómo elijo las propiedades", path: "/metodologia" }];
  const fq = faqs(d.referencias || {}, all, ctx);
  const main = `
  ${crumbs(trail)}
  <section class="method-sec" style="margin-top:22px" aria-labelledby="h-met">
    ${eyebrow(ctx)}
    <h1 id="h-met">Cómo elijo las propiedades</h1>
    <p class="method-intro">Así funciona ${BRAND}: qué reviso, contra qué comparo cada aviso y qué tiene que cumplir una propiedad para aparecer acá.</p>
    <div class="m-grid">
      <div class="m-item">
        <h2 class="h3">Qué se revisa</h2>
        <p>Todos los días, antes de las 7:30, se recorren los avisos de venta de 10 barrios de Córdoba Capital: ${BARRIOS.map((b) => `<a href="${C.barrioPath(b)}">${esc(b)}</a>`).join(", ").replace(/, ([^,]+)$/, " y $1")}.</p>
        <p>La base es Mudafy, que reúne avisos de todo el mercado, y se completa con búsquedas en Zonaprop, Argenprop y Mercado Libre. Se revisan unos 2.000 avisos por día, de inmobiliarias y de dueños.</p>
      </div>
      <div class="m-item">
        <h2 class="h3">Contra qué se compara</h2>
        <p>El precio por m² de cada aviso se compara con la mediana de propiedades parecidas publicadas en la misma zona. Cuando el aviso informa la superficie cubierta, el m² se calcula sobre la cubierta más el 50% de la semicubierta (balcones, galerías, terrazas techadas), para que los patios y terrazas descubiertas no inflen el descuento. Si el aviso solo informa la superficie total, se usa esa.</p>
        <ul>
          <li><b>Departamentos:</b> mismo barrio y misma cantidad de dormitorios.</li>
          <li><b>Casas:</b> casas del mismo barrio.</li>
          <li><b>Terrenos:</b> terrenos del mismo barrio.</li>
        </ul>
        <p class="k">Si no hay dato publicado para ese barrio, se usa el de Córdoba Capital y la ficha lo aclara.</p>
      </div>
      <div class="m-item">
        <h2 class="h3">Qué tiene que cumplir</h2>
        <ul>
          <li>Estar <b>30% o más por debajo</b> de su referencia (20% en Manantiales y Docta), o tener una <b>renta neta estimada mayor al 7% anual</b> (con el alquiler real si se vende alquilada, o con el alquiler estimado del barrio).</li>
          <li>Tener precio y superficie publicados, y estar en Córdoba Capital.</li>
          <li>Se descartan cocheras, fondos de comercio, avisos duplicados y errores de carga.</li>
        </ul>
        <p class="k">Cada aviso que pasa el filtro se abre y se lee completo antes de cargarlo. Entran como máximo 25 propiedades nuevas por día, las de mayor descuento.</p>
      </div>
      <div class="m-item">
        <h2 class="h3">Cómo se calcula la rentabilidad</h2>
        <p><b>Bruta:</b> alquiler mensual × 12, pasado a dólares al MEP del día, dividido por el precio.</p>
        <p><b>Neta estimada</b> (la que se ve en cada tarjeta): a ese alquiler anual se le resta 1 mes de vacancia por año (lo que puede tardar en volver a alquilarse) y 8% de administración, lo que suele cobrar una inmobiliaria en el interior por administrar un alquiler. Queda un 16% por debajo de la bruta.</p>
        <p><b>Sobre la inversión total:</b> la misma renta neta, pero dividida por el precio más un 7% de gastos de compra (escritura, comisión inmobiliaria y sellos), que es lo que realmente ponés para comprar. El <b>recupero estimado</b> son los años de alquiler neto que hacen falta para recuperar esa inversión, sin contar la valorización.</p>
        <p>En cada ficha de departamento la renta se compara con la típica del barrio y con la tasa de un plazo fijo en dólares a 30 días, que se actualiza todos los lunes.</p>
        <p>Si el aviso informa que está alquilada y en cuánto, se usa ese alquiler. Si no, se estima con el alquiler por m² de departamentos del barrio, ajustado por dormitorios y tamaño, con 10% menos si el edificio tiene 40 años o más. En casas, el alquiler es una estimación propia porque no hay un dato publicado por barrio.</p>
        <p class="k">La neta no descuenta impuestos de la propiedad (inmobiliario y tasa municipal), porque dependen de la valuación fiscal de cada una, ni expensas: las ordinarias normalmente las paga el inquilino y las extraordinarias, a cargo del dueño, no se pueden estimar. En cada ficha la bruta se compara con la rentabilidad bruta típica del barrio.</p>
      </div>
      <div class="m-item">
        <h2 class="h3">Controles</h2>
        <ul>
          <li>Si hay una duda sobre la superficie o el precio del aviso (por ejemplo, dos superficies distintas o dos precios), la propiedad no se publica hasta confirmarla.</li>
          <li>Cada referencia se contrasta con una segunda fuente. Si difieren más de 25%, la ficha se marca <b>Dato a confirmar</b>.</li>
          <li>También se marcan las que dan más de 12% de renta estimada, o las que tienen datos contradictorios en el aviso.</li>
          <li>En las marcadas <b>Dato a confirmar</b>, el detalle se ve en su ficha.</li>
          <li>Cada ficha muestra hace cuántos días la publiqué y, si el precio bajó desde entonces, cuánto bajó.</li>
          <li>Si un aviso se da de baja, se vende o deja de cumplir el criterio, sale de la lista. Si cambia el precio, se actualiza.</li>
        </ul>
      </div>
      <div class="m-item">
        <h2 class="h3">Precios publicados</h2>
        <p>Son oportunidades detectadas en portales: antes de ofertar conviene revisar estado, documentación, expensas y condiciones de venta. Para fotos, ubicación exacta y visitas, escribime por WhatsApp.</p>
        <p class="k">Son precios publicados, no de cierre: según Mudafy, las ventas en Córdoba cierran en promedio entre 0% y 4% por debajo de lo publicado. Esto no es una tasación ni una recomendación de inversión.</p>
      </div>
      <div class="m-item m-wide">
        <h2 class="h3">Fuentes</h2>
        <div class="src-wrap"><table class="src-table">
          <thead><tr><th>Dato</th><th>Fuente</th><th>Actualización</th></tr></thead>
          <tbody>
            <tr><td>Precio por m² de departamentos, por barrio y ambientes</td><td><a href="https://mudafy.com.ar/monitor-inmobiliario/cordoba-cordoba-capital" target="_blank" rel="noopener">Monitor inmobiliario de Mudafy</a></td><td>Diaria</td></tr>
            <tr><td>Precio por m² de terrenos por barrio, y valores de Córdoba Capital</td><td><a href="https://mudafy.com.ar/monitor-inmobiliario/cordoba-cordoba-capital" target="_blank" rel="noopener">Monitor inmobiliario de Mudafy</a></td><td>Diaria</td></tr>
            <tr><td>Precio por m² de casas y alquiler por m², por barrio</td><td><a href="https://roomix.ai/roomix-index/cordoba-capital" target="_blank" rel="noopener">Índice Roomix</a></td><td>Mensual</td></tr>
            <tr><td>Alquiler de 1 dormitorio y rentabilidad típica por barrio (control)</td><td><a href="https://www.zonaprop.com.ar/blog/wp-content/uploads/2026/04/INDEX_CBA_REPORTE_2026-03.pdf" target="_blank" rel="noopener">Índice Zonaprop Córdoba</a></td><td>Último informe: marzo 2026</td></tr>
            <tr><td>Tasa de plazo fijo en dólares a 30 días (comparación)</td><td>Tasas publicadas por los bancos</td><td>Semanal (lunes)</td></tr>
            <tr><td>Zona aproximada en el mapa</td><td>© colaboradores de OpenStreetMap</td><td>—</td></tr>
            <tr><td>Dólar MEP</td><td>Cotización de cierre del día hábil anterior</td><td>Diaria</td></tr>
          </tbody>
        </table></div>
      </div>
    </div>
  </section>

  <section class="faq-sec" id="preguntas-frecuentes" aria-labelledby="h-faq">
    <div class="section-h"><h2 id="h-faq">Preguntas frecuentes</h2><p>Con los datos de hoy</p></div>
    <div class="faq">
      ${fq.map((f, i) => `<details${i === 0 ? " open" : ""}><summary>${esc(f.q)}</summary><div class="a">${f.a}</div></details>`).join("\n      ")}
    </div>
  </section>

  <section class="barrios-sec" aria-labelledby="h-bar">
    <div class="section-h"><h2 id="h-bar">Oportunidades por barrio</h2></div>
    <div class="barrios">
      <a class="pill" href="/">Todas las oportunidades <span class="n">${all.length}</span></a>
      ${barriosPills(all)}
    </div>
  </section>`;
  const faqLD = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: fq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.text } })) };
  return layout({
    path: "/metodologia", title: `Cómo elijo las propiedades y preguntas frecuentes | ${BRAND}`,
    desc: "Cómo se detectan las propiedades por debajo del precio de su barrio en Córdoba Capital, contra qué se comparan, cómo se calcula la rentabilidad y respuestas a las preguntas más comunes de quien compra para invertir.",
    jsonld: [crumbsLD(trail), faqLD], main, data: null,
  });
}

// ---------- Rentabilidad y precio del m² por barrio ----------
// Datos en lib/barrios-datos.mjs (de barrios.json): por barrio, rentabilidad bruta (Zonaprop), m² de deptos (Mudafy) y m² general (Roomix).
const MESES = ["ene.", "feb.", "mar.", "abr.", "may.", "jun.", "jul.", "ago.", "sep.", "oct.", "nov.", "dic."];
function preciosBarrio(d, ctx) {
  const X = BXB || {}, F = X.fuentes || {}, city = X.ciudad || {};
  const L = (X.barrios || []).filter((b) => b && b.barrio);
  const path = "/precios-por-barrio";
  const trail = [{ name: "Inicio", path: "/" }, { name: "Rentabilidad y precio del m² por barrio", path }];
  const [yy, mm, dd] = String(X.actualizado || "").split("-");
  const mes = mm ? `${MESES[Number(mm) - 1]} ${yy}` : "";
  const fecha = dd ? `${dd}/${mm}/${yy}` : "—";
  const neta = (r) => r == null ? null : r * C.FACTOR_NETO;
  const pct = (v) => v == null ? "—" : C.fmtPct(v);
  const usd = (v) => v ? C.fmtUSD(v) : "—";
  const lista = (a) => a.join(", ").replace(/, ([^,]+)$/, " y $1");
  const conR = L.filter((b) => b.renta != null).sort((a, b) => b.renta - a.renta);
  const conV = L.filter((b) => b.ventaDeptos != null).sort((a, b) => b.ventaDeptos - a.ventaDeptos);
  const rows = L.slice().sort((a, b) => (b.renta ?? -1) - (a.renta ?? -1) || (b.ventaDeptos ?? b.ventaGeneral ?? 0) - (a.ventaDeptos ?? a.ventaGeneral ?? 0) || a.barrio.localeCompare(b.barrio, "es"));
  const tr = rows.map((b) => {
    const op = C.esBarrio(b.barrio) ? `<a class="rb-op" href="${C.barrioPath(b.barrio)}">Ver oportunidades</a>` : "";
    return `<tr data-n="${esc(C.norm(b.barrio))}"><th scope="row">${esc(b.barrio)}${op}</th>` +
      `<td data-v="${b.renta ?? ""}">${pct(b.renta)}</td><td data-v="${neta(b.renta) ?? ""}">${pct(neta(b.renta))}</td>` +
      `<td data-v="${b.ventaDeptos ?? ""}">${usd(b.ventaDeptos)}</td><td data-v="${b.ventaGeneral ?? ""}">${usd(b.ventaGeneral)}</td></tr>`;
  }).join("\n        ");
  const nom = (a) => a.map((b) => b.barrio);
  const top = conR.slice(0, 3), low = conR.slice(-3).reverse();
  const caros = conV.slice(0, 3), baratos = conV.slice(-3).reverse();
  const desc = `Rentabilidad del alquiler y precio medio del m² de venta en ${L.length} barrios de Córdoba Capital${mes ? ` (${mes})` : ""}: ` +
    (top.length ? `los que más rinden son ${lista(top.map((b) => `${b.barrio} (${pct(b.renta)})`))}.` : "datos de Zonaprop, Mudafy y Roomix.");
  const sort = `(function () {
    var t = document.getElementById("rb-t"), q = document.getElementById("rb-q"), n = document.getElementById("rb-n");
    if (!t) return;
    var body = t.tBodies[0], rows = [].slice.call(body.rows), ths = [].slice.call(t.tHead.rows[0].cells), cur = { k: 1, dir: -1 };
    function val(r, k) { if (k === 0) return r.dataset.n; var v = r.cells[k].dataset.v; return v === "" ? null : Number(v); }
    function sort(k) {
      cur.dir = cur.k === k ? -cur.dir : (k === 0 ? 1 : -1); cur.k = k;
      rows.sort(function (a, b) { var x = val(a, k), y = val(b, k); if (x == null && y == null) return 0; if (x == null) return 1; if (y == null) return -1; return (x < y ? -1 : x > y ? 1 : 0) * cur.dir; });
      rows.forEach(function (r) { body.appendChild(r); });
      ths.forEach(function (h, i) { h.setAttribute("aria-sort", i === k ? (cur.dir > 0 ? "ascending" : "descending") : "none"); });
    }
    ths.forEach(function (h, i) { var b = h.querySelector("button"); if (b) b.addEventListener("click", function () { sort(i); }); });
    if (q) q.addEventListener("input", function () {
      var s = q.value.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim(), c = 0;
      rows.forEach(function (r) { var ok = !s || r.dataset.n.indexOf(s) >= 0; r.hidden = !ok; if (ok) c++; });
      if (n) n.textContent = c === 1 ? "1 barrio" : c + " barrios";
    });
  })();`;
  const th = (i, txt, sub) => `<th scope="col"${i === 1 ? ' aria-sort="descending"' : ' aria-sort="none"'}><button type="button">${txt}${sub ? `<span>${sub}</span>` : ""}</button></th>`;
  const main = `
  ${crumbs(trail)}
  <section class="method-sec" style="margin-top:22px" aria-labelledby="h-rb">
    <div class="eyebrow"><span class="live">Actualizado <b>${esc(fecha)}</b></span><span>Córdoba Capital</span><span>${L.length} barrios</span></div>
    <h1 id="h-rb">Rentabilidad y precio del m² por barrio en Córdoba</h1>
    <p class="method-intro">Cuánto rinde alquilar un departamento y cuánto se pide por metro cuadrado en cada barrio de Córdoba Capital, con los últimos datos públicos de Zonaprop, Mudafy y Roomix. Sirve para comparar zonas antes de buscar una oportunidad.</p>
    <div class="m-grid">
      <div class="m-item">
        <h2 class="h3">Córdoba Capital</h2>
        <p>${city.renta ? `Rentabilidad bruta promedio de un departamento: <b>${pct(city.renta)}</b> anual (unos ${pct(neta(city.renta))} neto).` : ""} ${city.ventaDeptos ? `Precio medio publicado de departamentos: <b>${usd(city.ventaDeptos)}/m²</b>.` : ""}</p>
        <p class="k">En general, los barrios con el m² más bajo y buena demanda de alquiler rinden más; los más caros rinden menos pero suelen valorizarse más.</p>
      </div>
      <div class="m-item">
        <h2 class="h3">Dónde rinde más y dónde menos</h2>
        ${top.length ? `<p>Mayor rentabilidad bruta: ${esc(lista(top.map((b) => `${b.barrio} (${pct(b.renta)})`)))}.</p>` : ""}
        ${low.length ? `<p>Menor: ${esc(lista(low.map((b) => `${b.barrio} (${pct(b.renta)})`)))}.</p>` : ""}
        ${caros.length ? `<p>m² de departamentos más caro: ${esc(lista(caros.map((b) => `${b.barrio} (${usd(b.ventaDeptos)})`)))}. Más accesible: ${esc(lista(baratos.map((b) => `${b.barrio} (${usd(b.ventaDeptos)})`)))}.</p>` : ""}
      </div>
    </div>
  </section>

  <section class="method-sec" style="margin-top:28px" aria-labelledby="h-rbt">
    <div class="section-h"><h2 id="h-rbt">Barrio por barrio</h2></div>
    <div class="rb-tools"><label for="rb-q" class="sr">Buscar barrio</label><input id="rb-q" type="search" placeholder="Buscar barrio" autocomplete="off"><span class="rb-n" id="rb-n" aria-live="polite">${L.length} barrios</span><span class="rb-n">Tocá una columna para ordenar.</span></div>
    <div class="rb-wrap">
      <table class="rb-table" id="rb-t">
        <caption class="sr">Rentabilidad bruta y neta estimada del alquiler de departamentos y precio medio del m² de venta por barrio de Córdoba Capital</caption>
        <thead><tr>${th(0, "Barrio")}${th(1, "Rentabilidad bruta", "alquiler deptos")}${th(2, "Renta neta est.", "−vacancia y admin.")}${th(3, "m² deptos", "venta, Mudafy")}${th(4, "m² general", "venta, Roomix")}</tr></thead>
        <tbody>
        ${tr}
        </tbody>
      </table>
    </div>
    <p class="rb-note">“—” = la fuente no publica ese dato para el barrio.</p>
  </section>

  <section class="method-sec" style="margin-top:28px" aria-labelledby="h-rbc">
    <div class="m-grid">
      <div class="m-item">
        <h2 class="h3" id="h-rbc">Cómo leer la tabla</h2>
        <ul>
          <li><b>Rentabilidad bruta:</b> alquiler anual de un departamento dividido su precio de venta, antes de gastos.</li>
          <li><b>Renta neta estimada:</b> la bruta menos 1 mes de vacancia por año y 8% de administración. No descuenta impuestos.</li>
          <li><b>m² deptos:</b> mediana del precio por m² publicado de departamentos en venta.</li>
          <li><b>m² general:</b> precio por m² de venta de todas las propiedades del barrio (casas incluidas). Mide distinto que la columna de deptos, así que pueden no coincidir.</li>
        </ul>
        <p class="k">Son precios publicados en portales, no de cierre, y pueden cambiar. No es una tasación ni una recomendación de inversión.</p>
      </div>
      <div class="m-item">
        <h2 class="h3">Fuentes</h2>
        <ul>
          ${F.renta ? `<li>Rentabilidad: ${esc(F.renta)}.</li>` : ""}
          ${F.ventaDeptos ? `<li>m² deptos: ${esc(F.ventaDeptos)}.</li>` : ""}
          ${F.ventaGeneral ? `<li>m² general: ${esc(F.ventaGeneral)}.</li>` : ""}
        </ul>
        <p>¿Buscás en un barrio puntual? Te aviso cuando entre una propiedad por debajo de su precio.</p>
        <a class="btn-wa" href="${esc(C.waGeneral())}" target="_blank" rel="noopener">${C.WA_SVG}Escribime por WhatsApp</a>
      </div>
    </div>
  </section>

  <section class="barrios-sec" aria-labelledby="h-bar">
    <div class="section-h"><h2 id="h-bar">Oportunidades por barrio</h2></div>
    <div class="barrios">
      <a class="pill" href="/">Todas las oportunidades <span class="n">${items(d).length}</span></a>
      ${barriosPills(items(d))}
    </div>
  </section>
  <script>${sort}</script>`;
  return layout({
    path, title: `Rentabilidad y precio del m² por barrio en Córdoba${mes ? ` (${mes})` : ""} | ${BRAND}`,
    desc, jsonld: [crumbsLD(trail)], main, data: null,
  });
}

function notFound(d, ctx) {
  const all = items(d);
  const main = `
  <section class="hero page">
    <div>
      <h1>Esta página no existe</h1>
      <div class="intro"><p>Puede que el link esté mal copiado. Estas son las oportunidades que hay hoy en Córdoba Capital.</p></div>
      <div class="tipo-links"><a class="pill" href="/">Ver todas las oportunidades <span class="n">${all.length}</span></a></div>
    </div>
  </section>
  <section class="barrios-sec" aria-labelledby="h-bar">
    <div class="section-h"><h2 id="h-bar">Oportunidades por barrio</h2></div>
    <div class="barrios">${barriosPills(all)}</div>
  </section>`;
  return layout({ path: "/404", title: `Página no encontrada | ${BRAND}`, desc: "La página que buscás no existe.", robots: "noindex, follow", main });
}

function sitemap(d, ctx) {
  const all = items(d);
  const lastmod = ctx.hoyISO || new Date().toISOString().slice(0, 10);
  const urls = [{ loc: "/", pr: "1.0" }, { loc: "/metodologia", pr: "0.5" }, { loc: "/precios-por-barrio", pr: "0.7" }];
  for (const b of BARRIOS) {
    urls.push({ loc: C.barrioPath(b), pr: "0.9" });
    for (const t of Object.keys(TIPOS)) if (all.some((p) => p.barrio === b && p.tipo === t)) urls.push({ loc: C.tipoPath(b, t), pr: "0.8" });
  }
  for (const p of all) urls.push({ loc: C.propPath(p), pr: "0.6", lastmod: p.alta && p.alta > lastmod ? p.alta : lastmod });
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    urls.map((u) => `  <url><loc>${SITE}${esc(u.loc)}</loc><lastmod>${u.lastmod || lastmod}</lastmod><changefreq>daily</changefreq><priority>${u.pr}</priority></url>`).join("\n") + "\n</urlset>\n";
}

// ---------- Router ----------
const HTML_CACHE = "public, max-age=0, s-maxage=3600, stale-while-revalidate=86400";
const html = (body, status = 200) => new Response(body, { status, headers: { "content-type": "text/html; charset=utf-8", "cache-control": HTML_CACHE } });
const redirect = (loc) => new Response(null, { status: 301, headers: { location: loc, "cache-control": HTML_CACHE } });

export function route(rawPath, q) {
  const d = load(), ctx = context(d);
  let path = (rawPath || "").replace(/^\/+/, "");
  try { path = decodeURIComponent(path); } catch (e) { /* deja el path como vino */ }
  if (path.endsWith("/")) return redirect("/" + path.replace(/\/+$/, ""));
  if (path !== path.toLowerCase()) return redirect("/" + path.toLowerCase());
  const parts = path ? path.split("/") : [];

  if (!parts.length) return html(home(d, ctx, q));
  if (path === "sitemap.xml") return new Response(sitemap(d, ctx), { headers: { "content-type": "application/xml; charset=utf-8", "cache-control": HTML_CACHE } });
  if (path === "metodologia" ) return html(metodologia(d, ctx));
  if (path === "precios-por-barrio") return html(preciosBarrio(d, ctx));
  if (path === "index.html") return redirect("/");

  if (parts[0] === "propiedad" && parts.length === 2) {
    const m = parts[1].match(/(bm-[0-9a-f]{6})$/);
    if (m) {
      const p = items(d).find((x) => x.id === m[1]);
      if (p) return C.propPath(p) === "/" + path ? html(ficha(d, ctx, p)) : redirect(C.propPath(p));
      const baja = (d.bajas || []).find((x) => x.id === m[1]);
      if (baja) return redirect(C.esBarrio(baja.barrio) ? C.barrioPath(baja.barrio) + "?no-disponible=1" : "/?no-disponible=1");
    }
    return html(notFound(d, ctx), 404);
  }

  const b = C.barrioDeSlug(parts[0]);
  if (b && parts.length === 1) return html(barrio(d, ctx, b, null, q));
  if (b && parts.length === 2 && SLUG_TIPO[parts[1]]) return html(barrio(d, ctx, b, SLUG_TIPO[parts[1]], q));
  return html(notFound(d, ctx), 404);
}

export function GET(request) {
  const u = new URL(request.url);
  const q = new URLSearchParams(u.search);
  const p = q.get("p") ?? u.pathname.replace(/^\/api\/render\/?/, "");
  q.delete("p");
  if (p === "consultas") return listarConsultas(q);
  return route(p, q);
}
export const HEAD = GET;

// ---------- Consulta por la publicación original ----------
// Recibe nombre y WhatsApp, guarda la consulta en la planilla de Google (Apps Script) y devuelve el link del aviso,
// que viaja cifrado en data.json y solo se descifra acá con la clave privada guardada en Vercel (ENLACES_KEY).
const resp = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } });
function descifrar(hex) {
  const key = process.env.ENLACES_KEY;
  if (!key || !hex) return null;
  try {
    const url = crypto.privateDecrypt({ key: key.replace(/\\n/g, "\n"), padding: crypto.constants.RSA_PKCS1_OAEP_PADDING, oaepHash: "sha256" }, Buffer.from(hex, "hex")).toString("utf8");
    return /^https:\/\//.test(url) ? url : null;
  } catch (e) { console.error("CONSULTA descifrar", e.message); return null; }
}
function waNorm(w) {
  let d = String(w || "").replace(/\D/g, "");
  if (d.startsWith("00")) d = d.slice(2);
  if (d.startsWith("0")) d = d.slice(1);
  if (d.length === 10) d = "549" + d;          // 351 1234567 -> 549 351 1234567
  else if (d.length === 12 && d.startsWith("54") && d[2] !== "9") d = "549" + d.slice(2);
  return d;
}
async function consulta(request) {
  const origin = request.headers.get("origin");
  if (origin && new URL(origin).host !== new URL(request.url).host) return resp({ error: "Origen no permitido." }, 403);
  let b;
  try { const t = await request.text(); if (t.length > 4000) return resp({ error: "Consulta demasiado larga." }, 413); b = JSON.parse(t); }
  catch (e) { return resp({ error: "No pude leer la consulta." }, 400); }
  if (b.web) return resp({ error: "No pude procesar la consulta." }, 400);   // campo trampa para robots
  const nombre = String(b.nombre || "").trim().slice(0, 80), waRaw = String(b.whatsapp || "").trim().slice(0, 25), wa = waNorm(waRaw);
  if (nombre.length < 2) return resp({ error: "Escribí tu nombre." }, 400);
  if (wa.length < 8 || wa.length > 15) return resp({ error: "Revisá el número de WhatsApp (con código de área)." }, 400);
  if (b.acepto !== true) return resp({ error: "Para ver la publicación tenés que aceptar que te contacte." }, 400);
  const d = load(), ctx = context(d);
  const p = items(d).find((x) => x.id === String(b.codigo || ""));
  if (!p) return resp({ error: "Esta propiedad ya no está disponible. Escribime por WhatsApp y te cuento." }, 404);
  const url = descifrar(p.enlace);
  if (!url) return resp({ error: "No pude abrir la publicación. Escribime por WhatsApp y te la paso." }, 500);
  const desc = C.descuento(p);
  const fila = {
    token: process.env.CONSULTAS_TOKEN || "",
    fecha: new Date().toLocaleString("es-AR", { timeZone: "America/Argentina/Cordoba", day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).replace(",", ""),
    nombre, whatsapp: "+" + wa, whatsappEscrito: waRaw, codigo: p.id.toUpperCase(), propiedad: p.titulo, barrio: p.barrio, tipo: TIPOS[p.tipo] || p.tipo,
    precio: p.precio, descuento: desc != null ? Math.round(desc) + "%" : "", ficha: SITE + C.propPath(p), original: url,
    origen: [b.pagina, b.referrer && "desde " + String(b.referrer).slice(0, 200), b.utm && Object.keys(b.utm).length ? JSON.stringify(b.utm).slice(0, 300) : ""].filter(Boolean).join(" · "),
  };
  console.log("CONSULTA " + JSON.stringify({ ...fila, token: undefined }));
  const guardada = await guardarConsulta({ ...fila, token: undefined });
  const dest = process.env.CONSULTAS_URL;
  if (dest) {
    try {
      const r = await fetch(dest, { method: "POST", headers: { "content-type": "text/plain;charset=utf-8" }, body: JSON.stringify(fila), redirect: "follow", signal: AbortSignal.timeout(7000) });
      if (!r.ok) console.error("CONSULTA planilla HTTP " + r.status);
    } catch (e) { console.error("CONSULTA planilla", e.message); }
  } else if (!guardada) console.error("CONSULTA sin almacenamiento: la consulta quedó solo en el log");
  return resp({ ok: true, url });
}
// Almacenamiento privado de consultas (Vercel Blob). La tarea diaria las lee con ?p=consultas&clave=... y las pasa a la planilla y al panel.
async function blobLib() { try { return await import("@vercel/blob"); } catch (e) { console.error("CONSULTA sin @vercel/blob", e.message); return null; } }
async function guardarConsulta(fila) {
  if (!process.env.BLOB_READ_WRITE_TOKEN) return false;
  const B = await blobLib(); if (!B) return false;
  const id = new Date().toISOString().replace(/[:.]/g, "-") + "-" + crypto.randomBytes(3).toString("hex");
  try {
    await B.put("consultas/" + id + ".json", JSON.stringify({ id, ...fila }), { access: "private", addRandomSuffix: false, contentType: "application/json" });
    return true;
  } catch (e) { console.error("CONSULTA blob", e.message); return false; }
}
async function listarConsultas(q) {
  const clave = process.env.CONSULTAS_TOKEN;
  if (!clave || q.get("clave") !== clave) return resp({ error: "No autorizado." }, 401);
  const B = await blobLib(); if (!B) return resp({ error: "Sin almacenamiento." }, 500);
  const desde = q.get("desde") || "";
  const out = []; let cursor;
  do {
    const r = await B.list({ prefix: "consultas/", limit: 1000, cursor });
    for (const b of r.blobs) {
      if (desde && b.pathname < "consultas/" + desde) continue;
      try {
        const g = await B.get(b.url, { access: "private", useCache: false });
        if (g && g.stream) out.push(JSON.parse(await new Response(g.stream).text()));
      } catch (e) { out.push({ id: b.pathname, error: e.message }); }
    }
    cursor = r.hasMore ? r.cursor : undefined;
  } while (cursor);
  out.sort((a, b) => String(a.id).localeCompare(String(b.id)));
  return resp({ total: out.length, consultas: out });
}
export async function POST(request) {
  const u = new URL(request.url);
  const p = u.searchParams.get("p") ?? u.pathname.replace(/^\/api\/render\/?/, "");
  if (p === "consulta") return consulta(request);
  return new Response("Método no permitido", { status: 405 });
}
