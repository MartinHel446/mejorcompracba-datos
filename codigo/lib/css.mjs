// Estilos del sitio: los mismos de la página original más los de las páginas nuevas.
export default String.raw`/* Mejor Compra Córdoba: fondo beige, verde como color de acción, dorado para el "buen precio", Outfit en logo y títulos */
:root {
  --bg: #fbfaf6;
  --surface: #ffffff;
  --sand: #f1efe7;
  --ink: #12261E;
  --muted: #4E5E56;
  --line: #e6e3d8;
  --olive: #1F7A4D;
  --olive-ink: #ffffff;
  --olive-soft: #e9f3ec;
  --olive-text: #1F7A4D;
  --gold: #F2B33D;
  --gold-ink: #12261E;
  --gold-mark: #C97A00;
  --logo-house: #1F7A4D;
  --seal: #12261E;
  --seal-ink: #ffffff;
  --warn: #8a5a1f;
  --shadow: 0 4px 14px rgba(18,38,30,.08);
  --font-serif: "Outfit", "Instrument Sans", "Helvetica Neue", Arial, system-ui, sans-serif;
  --font-sans: "Instrument Sans", "Helvetica Neue", Arial, system-ui, sans-serif;
  color-scheme: light;
}
/* Siempre en modo claro (también si el dispositivo está en modo oscuro). */
* { box-sizing: border-box; }
html { -webkit-text-size-adjust: 100%; scroll-behavior: smooth; }
@media (prefers-reduced-motion: reduce) { html { scroll-behavior: auto; } }
body {
  margin: 0; background: var(--bg); color: var(--ink); font-family: var(--font-sans); font-size: 15.5px; line-height: 1.55;
  padding-left: max(16px, env(safe-area-inset-left, 0px)); padding-right: max(16px, env(safe-area-inset-right, 0px));
  padding-bottom: env(safe-area-inset-bottom, 0px);
}
img { max-width: 100%; display: block; }
[hidden] { display: none !important; }
a { color: inherit; }
.num { font-variant-numeric: tabular-nums; }
.wrap { max-width: 1080px; margin: 0 auto; }

/* Barra flotante */
.nav {
  position: sticky; top: max(12px, env(safe-area-inset-top, 0px)); z-index: 20; margin: 14px auto 0; max-width: 1080px;
  background: var(--sand); border-radius: 24px; box-shadow: var(--shadow);
  display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 10px 12px 10px 22px;
}
.logo { display: flex; align-items: center; gap: 10px; text-decoration: none; color: var(--ink); }
.logo .mk svg { width: 38px; height: 38px; display: block; }
.logo .wm { display: grid; gap: 3px; line-height: 1; }
.logo .wm b { font-family: var(--font-serif); font-weight: 800; font-size: 22px; letter-spacing: -.02em; color: var(--ink); }
.logo .wm span { font-family: var(--font-serif); font-weight: 700; font-size: 10.5px; letter-spacing: .46em; color: var(--olive-text); text-transform: uppercase; }
.logo .tag { font-size: 13px; color: var(--muted); border-left: 1px solid var(--line); padding-left: 12px; margin-left: 2px; }
.btn-wa {
  display: inline-flex; align-items: center; justify-content: center; gap: 9px; background: var(--olive); color: var(--olive-ink);
  text-decoration: none; font: 600 14.5px var(--font-sans); padding: 10px 18px; border-radius: 999px; white-space: nowrap; border: 0; cursor: pointer;
}
.btn-wa:hover { filter: brightness(1.08); }
.btn-wa svg { width: 18px; height: 18px; flex: none; }
:focus-visible { outline: 2px solid var(--olive); outline-offset: 3px; }

/* Hero */
.hero { display: grid; grid-template-columns: minmax(0, 1.5fr) minmax(0, 1fr); gap: 40px; align-items: center; padding-block: 52px 36px; }
.eyebrow { font-size: 13px; color: var(--muted); letter-spacing: .02em; display: flex; flex-wrap: wrap; gap: 6px 14px; }
.eyebrow .live::before { content: ""; display: inline-block; width: 7px; height: 7px; border-radius: 50%; background: var(--olive); margin-right: 7px; vertical-align: 1px; }
h1 { font-family: var(--font-serif); font-weight: 800; font-size: clamp(38px, 6vw, 62px); line-height: 1.02; letter-spacing: -.03em; margin: 14px 0 8px; text-wrap: balance; }
h1 em { font-style: normal; color: var(--olive-text); }
.lead { margin: 0 0 14px; font-family: var(--font-serif); font-weight: 500; font-size: clamp(18px, 2.4vw, 22px); color: var(--ink); }
.method { margin: 0; max-width: 54ch; font-size: 17px; color: var(--ink); }
.method em { font-style: normal; color: var(--olive-text); font-weight: 600; }
.stats { display: flex; flex-wrap: wrap; gap: 10px 28px; margin-top: 22px; font-size: 13.5px; color: var(--muted); }
.stats b { display: flex; align-items: center; gap: 6px; font-family: var(--font-serif); font-size: 30px; font-weight: 700; color: var(--ink); line-height: 1.1; }

.advisor { background: var(--surface); border-radius: 18px; padding: 14px; display: grid; grid-template-columns: 112px minmax(0, 1fr); gap: 16px; align-items: center; box-shadow: var(--shadow); }
.advisor img { width: 112px; height: 148px; object-fit: cover; object-position: center 18%; border-radius: 12px; background: var(--sand); }
.advisor h2 { font-family: var(--font-serif); font-weight: 700; letter-spacing: -.02em; font-size: 26px; line-height: 1.05; margin: 0; }
.advisor .role { font-size: 13px; color: var(--muted); margin: 2px 0 8px; }
.advisor p { margin: 0 0 12px; font-size: 13.5px; }
.advisor .more { font-size: 12.5px; color: var(--muted); }

/* Mejores de hoy */
.section-h { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; margin: 8px 0 14px; flex-wrap: wrap; }
.section-h h2 { font-family: var(--font-serif); font-weight: 700; letter-spacing: -.02em; font-size: 32px; margin: 0; line-height: 1.1; }
.section-h p { margin: 0; color: var(--muted); font-size: 13.5px; }
.top { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 14px; margin-bottom: 44px; }
.top-card { all: unset; box-sizing: border-box; cursor: pointer; background: var(--surface); border-radius: 18px; padding: 20px; display: grid; gap: 10px; align-content: start; border: 1px solid transparent; transition: border-color .15s ease, transform .15s ease; }
.top-card:hover { border-color: var(--olive); }
.top-card:focus-visible { outline: 2px solid var(--olive); outline-offset: 3px; }
@media (prefers-reduced-motion: no-preference) { .top-card:hover { transform: translateY(-2px); } }
.top-card .big { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
.top-card .big .disc-chip { font-size: 36px; padding: 6px 12px; border-radius: 12px; }
.top-card .big small { font-family: var(--font-sans); font-size: 12px; color: var(--muted); margin-left: 6px; letter-spacing: .02em; }
.top-card .t { font-weight: 600; font-size: 16px; line-height: 1.3; }
.top-card .m { font-size: 13.5px; color: var(--muted); }
.top-card .row { display: flex; justify-content: space-between; gap: 10px; border-top: 1px solid var(--line); padding-top: 10px; font-size: 14px; }
.top-card .row span { color: var(--muted); font-size: 12px; display: block; }

/* Pestañas y filtros */
.bar { display: flex; flex-wrap: wrap; gap: 14px 20px; align-items: end; justify-content: space-between; margin-bottom: 14px; }
.tabs { display: inline-flex; background: var(--sand); border-radius: 999px; padding: 4px; gap: 2px; }
.tab { appearance: none; border: 0; background: transparent; color: var(--ink); font: 500 14.5px var(--font-sans); padding: 8px 16px; border-radius: 999px; cursor: pointer; display: inline-flex; gap: 7px; align-items: center; }
.tab .n { font-size: 12px; color: var(--muted); }
.tab[aria-selected="true"] { background: var(--surface); box-shadow: 0 1px 4px rgba(0,0,0,.08); }
.filters { display: flex; flex-wrap: wrap; gap: 10px 14px; align-items: end; }
.field { display: grid; gap: 3px; }
.field label { font-size: 12px; color: var(--muted); }
select { font: 500 14px var(--font-sans); color: var(--ink); background: var(--surface); border: 1px solid var(--line); border-radius: 10px; padding: 7px 10px; }
.check { display: inline-flex; align-items: center; gap: 8px; font-size: 14px; padding-bottom: 7px; cursor: pointer; }
.check input { accent-color: var(--olive); width: 16px; height: 16px; }

/* Fichas */
.list { display: grid; gap: 10px; }
.card { background: var(--surface); border-radius: 16px; border: 1px solid transparent; scroll-margin-top: 96px; }
.card[open] { border-color: var(--olive); }
.card summary { list-style: none; cursor: pointer; display: grid; grid-template-columns: 92px minmax(0, 1fr) auto; gap: 18px; align-items: center; padding: 16px 18px; }
.card summary::-webkit-details-marker { display: none; }
.disc { text-align: left; border-right: 1px solid var(--line); padding-right: 14px; }
.disc { display: grid; gap: 6px; justify-items: start; }
.disc .v { font-size: 26px; }
.disc .l { font-size: 11px; color: var(--muted); }
.main { min-width: 0; display: grid; gap: 4px; }
.title { font-weight: 600; font-size: 16.5px; line-height: 1.3; display: flex; flex-wrap: wrap; gap: 6px 8px; align-items: center; }
.meta { color: var(--muted); font-size: 13.5px; }
.chip { font-size: 11.5px; font-weight: 600; border-radius: 999px; padding: 2px 9px; white-space: nowrap; }
.chip.ok { background: var(--seal); color: var(--seal-ink); display: inline-flex; align-items: center; gap: 5px; }
.chip.ok .ck { width: 13px; height: 10px; color: var(--gold); flex: none; }
.ck-gold { display: inline-flex; color: var(--gold-mark); }
.ck-gold .ck { width: 26px; height: 19px; }
.disc-chip { display: inline-block; background: var(--gold); color: var(--gold-ink); font-family: var(--font-serif); font-weight: 800; letter-spacing: -.02em; border-radius: 10px; padding: 4px 10px; line-height: 1.05; white-space: nowrap; }
.disc-chip.up { background: transparent; color: var(--warn); border: 1px solid currentColor; }
.chip.new { background: var(--sand); color: var(--ink); }
.chip.old { background: transparent; color: var(--muted); border: 1px solid var(--line); font-weight: 500; }
.chip.warn { background: transparent; color: var(--warn); border: 1px solid currentColor; }
.chip.rent { background: var(--olive-soft); color: var(--olive-text); }
.ref { font-size: 13px; color: var(--muted); }
.ref b { color: var(--ink); font-weight: 600; }
.alert { font-size: 13px; color: var(--warn); border-left: 3px solid var(--warn); padding: 2px 0 2px 10px; }
.nav-link { font-size: 14px; font-weight: 500; text-decoration: none; color: var(--ink); padding: 8px 10px; border-radius: 999px; }
.nav-link:hover { background: var(--surface); }
.nav-r { display: flex; align-items: center; gap: 6px; }
.how-link { display: inline-block; margin-top: 14px; font-size: 14px; color: var(--olive-text); text-underline-offset: 3px; }

/* Ofrecer una propiedad */
.offer { margin-top: 56px; scroll-margin-top: 96px; background: var(--olive-soft); border-radius: 20px; padding: 26px 24px; display: grid; grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr); gap: 24px 32px; align-items: start; }
.offer h2 { font-family: var(--font-serif); font-weight: 700; letter-spacing: -.02em; font-size: 32px; line-height: 1.1; margin: 0 0 10px; text-wrap: balance; }
.offer p { margin: 0 0 12px; font-size: 15px; max-width: 58ch; }
.offer ul { margin: 0 0 12px; padding-left: 18px; font-size: 14.5px; }
.offer li { margin-bottom: 4px; }
.offer .k { font-size: 13px; color: var(--muted); }
.offer-box { background: var(--surface); border-radius: 16px; padding: 18px; display: grid; gap: 14px; }
.offer-box .lbl { font-size: 13px; font-weight: 600; }
.who { display: flex; flex-wrap: wrap; gap: 6px; }
.who button { appearance: none; border: 1px solid var(--line); background: var(--bg); color: var(--ink); font: 500 14px var(--font-sans); padding: 7px 14px; border-radius: 999px; cursor: pointer; }
.who button[aria-pressed="true"] { background: var(--olive); border-color: var(--olive); color: var(--olive-ink); }
.offer-box .send { font-size: 13px; color: var(--muted); }
.offer-box .send ul { margin: 4px 0 0; padding-left: 18px; font-size: 13px; }
.offer > * { min-width: 0; }
.offer-box .btn-wa { padding: 13px 18px; font-size: 15px; white-space: normal; text-align: center; }

/* Metodología */
.method-sec { margin-top: 56px; scroll-margin-top: 96px; }
.method-intro { margin: 0 0 18px; max-width: 70ch; color: var(--muted); }
.m-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
.m-item { background: var(--surface); border-radius: 16px; padding: 18px 20px; min-width: 0; }
.m-item h3 { font-family: var(--font-serif); font-weight: 700; letter-spacing: -.02em; font-size: 23px; line-height: 1.15; margin: 0 0 8px; }
.m-item p, .m-item li { font-size: 14px; margin: 0 0 8px; }
.m-item ul { margin: 0; padding-left: 18px; }
.m-item .k { font-size: 12px; color: var(--muted); }
.m-wide { grid-column: 1 / -1; }
.src-table { width: 100%; border-collapse: collapse; font-size: 13.5px; }
.src-table th, .src-table td { text-align: left; padding: 8px 10px 8px 0; border-bottom: 1px solid var(--line); vertical-align: top; }
.src-table th { font-size: 12px; color: var(--muted); font-weight: 500; }
.src-wrap { overflow-x: auto; }
.nums { display: grid; grid-template-columns: repeat(3, auto); gap: 2px 22px; text-align: right; font-variant-numeric: tabular-nums; }
.nums .k { font-size: 11.5px; color: var(--muted); }
.nums .val { font-size: 16px; font-weight: 600; }
.nums .val.renta { color: var(--olive-text); }

.detail { border-top: 1px solid var(--line); padding: 18px; display: grid; gap: 20px; grid-template-columns: minmax(0, 1.4fr) minmax(0, 1fr); }
.detail p { margin: 0; }
.det-left { display: grid; gap: 12px; min-width: 0; align-content: start; }
.calc { font-size: 13px; color: var(--muted); background: var(--bg); border-radius: 12px; padding: 12px 14px; font-variant-numeric: tabular-nums; }
.calc b { color: var(--ink); font-weight: 600; }
.calc .k { font-size: 12px; }
.sim { background: var(--olive-soft); border-radius: 12px; padding: 12px 14px; display: grid; gap: 8px; }
.sim label { font-size: 13px; font-weight: 600; }
.sim .in { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.sim input { font: 500 15px var(--font-sans); width: 150px; max-width: 100%; padding: 7px 10px; border: 1px solid var(--line); border-radius: 10px; background: var(--surface); color: var(--ink); font-variant-numeric: tabular-nums; }
.sim .out { font-size: 14px; }
.sim .out b { font-family: var(--font-serif); font-size: 22px; font-weight: 700; color: var(--olive-text); }
.links { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 18px; font-size: 13.5px; }
.links .code { color: var(--muted); }
.links .code b { color: var(--ink); font-weight: 600; letter-spacing: .03em; }
.links a, .links button { color: var(--olive-text); background: none; border: 0; padding: 0; font: inherit; cursor: pointer; text-decoration: underline; text-underline-offset: 3px; }
.actions { display: grid; gap: 8px; align-content: start; }
.actions .btn-wa { padding: 13px 18px; font-size: 15px; }
.actions .hint { font-size: 12.5px; color: var(--muted); text-align: center; }
.empty { background: var(--surface); border-radius: 16px; padding: 30px 20px; color: var(--muted); text-align: center; }

footer { margin-top: 56px; border-top: 1px solid var(--line); padding-block: 26px 110px; display: grid; grid-template-columns: minmax(0, 1.4fr) minmax(0, 1fr); gap: 28px; font-size: 13px; color: var(--muted); }
footer p { margin: 0 0 8px; }
footer b { color: var(--ink); font-weight: 600; }
footer .logo .wm b { font-size: 22px; }

/* Botón fijo en celular */
.dock { display: none; }
.toast { position: fixed; left: 50%; bottom: calc(84px + env(safe-area-inset-bottom, 0px)); transform: translateX(-50%); background: var(--ink); color: var(--bg); padding: 8px 14px; border-radius: 999px; font-size: 13.5px; z-index: 40; }

@media (max-width: 860px) {
  .hero { grid-template-columns: 1fr; gap: 26px; padding-block: 34px 26px; }
  .top { grid-template-columns: 1fr; }
  footer { grid-template-columns: 1fr; }
}
@media (max-width: 680px) {
  .nav { padding: 8px 8px 8px 16px; }
  .logo .tag { display: none; }
  .logo .wm b { font-size: 18px; }
  .logo .wm span { font-size: 8.5px; letter-spacing: .42em; }
  .logo .mk svg { width: 32px; height: 32px; }
  .nav .btn-wa { padding: 8px 14px; font-size: 13.5px; }
  .advisor { grid-template-columns: 84px minmax(0, 1fr); }
  .advisor img { width: 84px; height: 110px; }
  .card summary { grid-template-columns: 74px minmax(0, 1fr); gap: 14px; padding: 14px; }
  .disc .v { font-size: 21px; padding: 3px 8px; }
  .nums { grid-column: 1 / -1; grid-template-columns: repeat(3, minmax(0, 1fr)); text-align: left; border-top: 1px solid var(--line); padding-top: 10px; }
  .detail { grid-template-columns: 1fr; padding: 14px; }
  .bar { align-items: stretch; }
  .nav-link { display: none; }
  .m-grid { grid-template-columns: 1fr; }
  .offer { grid-template-columns: 1fr; padding: 20px 16px; }
  .offer h2 { font-size: 28px; }
  .tabs { width: 100%; }
  .tab { flex: 1; justify-content: center; padding: 8px 6px; }
  .dock {
    display: block; position: fixed; left: 0; right: 0; bottom: 0; z-index: 30; background: var(--sand); box-shadow: 0 -4px 14px rgba(0,0,0,.10);
    padding: 10px max(16px, env(safe-area-inset-right, 0px)) calc(10px + env(safe-area-inset-bottom, 0px)) max(16px, env(safe-area-inset-left, 0px));
  }
  .dock .btn-wa { width: 100%; padding: 13px; font-size: 15px; }
}
/* Páginas de barrio, ficha y metodología (mismos tokens y tipografía) */
.crumbs { margin: 26px 0 0; font-size: 13px; color: var(--muted); }
.crumbs ol { list-style: none; margin: 0; padding: 0; display: flex; flex-wrap: wrap; gap: 4px 8px; }
.crumbs li + li::before { content: "›"; margin-right: 8px; color: var(--muted); }
.crumbs a { color: var(--muted); text-underline-offset: 3px; }
.crumbs [aria-current] { color: var(--ink); }
.hero.page { padding-block: 22px 30px; }
.hero.page h1 { font-size: clamp(30px, 4.4vw, 46px); line-height: 1.06; }
.intro p { margin: 0 0 12px; max-width: 64ch; font-size: 16px; }
.intro .k { font-size: 13px; color: var(--muted); }
.tipo-links { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 16px; }
.pill { display: inline-flex; align-items: center; gap: 7px; background: var(--surface); color: var(--ink); text-decoration: none; font-size: 14px; font-weight: 500; padding: 7px 14px; border-radius: 999px; border: 1px solid var(--line); }
.pill:hover { border-color: var(--olive); }
.pill .n { font-size: 12px; color: var(--muted); }
.pill[aria-current="page"] { background: var(--olive); border-color: var(--olive); color: var(--olive-ink); }
.pill[aria-current="page"] .n { color: var(--olive-ink); }
.barrios-sec { margin-top: 56px; }
.barrios { display: flex; flex-wrap: wrap; gap: 8px; }
.notice { background: var(--olive-soft); border-radius: 14px; padding: 12px 16px; font-size: 14.5px; margin: 0 0 18px; }
.method-teaser { background: var(--surface); border-radius: 16px; padding: 18px 20px; display: grid; gap: 8px; }
.method-teaser p { margin: 0; font-size: 14.5px; max-width: 72ch; }
.method-teaser .links { margin-top: 4px; }
a.top-card { color: inherit; text-decoration: none; }
.similares { margin-top: 44px; }
.faq-sec { margin-top: 56px; scroll-margin-top: 96px; }
.faq { display: grid; gap: 10px; }
.faq details { background: var(--surface); border-radius: 16px; border: 1px solid transparent; }
.faq details[open] { border-color: var(--olive); }
.faq summary { cursor: pointer; list-style: none; padding: 16px 18px; font-family: var(--font-serif); font-weight: 700; font-size: 19px; letter-spacing: -.01em; line-height: 1.25; display: flex; justify-content: space-between; gap: 12px; }
.faq summary::-webkit-details-marker { display: none; }
.faq summary::after { content: "+"; color: var(--olive-text); font-weight: 500; }
.faq details[open] summary::after { content: "−"; }
.faq .a { padding: 0 18px 16px; font-size: 14.5px; max-width: 78ch; }
.faq .a p { margin: 0 0 8px; }
.m-item h2.h3 { font-family: var(--font-serif); font-weight: 700; letter-spacing: -.02em; font-size: 23px; line-height: 1.15; margin: 0 0 8px; }
.method-sec h1 { font-size: clamp(30px, 4.4vw, 46px); line-height: 1.06; margin-top: 10px; }
.alerta { margin-top: 44px; background: var(--surface); border-radius: 20px; padding: 22px 24px; display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.3fr); gap: 18px 32px; align-items: start; }
.alerta > * { min-width: 0; }
.alerta h2 { font-family: var(--font-serif); font-weight: 700; letter-spacing: -.02em; font-size: 28px; line-height: 1.1; margin: 0 0 8px; text-wrap: balance; }
.alerta p { margin: 0; font-size: 15px; max-width: 52ch; }
.alerta-box { display: grid; gap: 12px; }
.al-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; }
.alerta input#al-min, .alerta input#al-max { font: 500 14px var(--font-sans); color: var(--ink); background: var(--bg); border: 1px solid var(--line); border-radius: 10px; padding: 7px 10px; width: 100%; }
.alerta select { width: 100%; background: var(--bg); }
.alerta .check { padding-bottom: 0; align-items: flex-start; font-size: 13.5px; }
.alerta .check input { margin-top: 2px; flex: none; }
.alerta .btn-wa { justify-self: start; padding: 12px 20px; }
.alerta .btn-wa[aria-disabled="true"] { opacity: .55; }
.al-err { color: var(--warn); font-size: 13px; }
@media (max-width: 680px) { .alerta { grid-template-columns: 1fr; padding: 20px 16px; } .al-grid { grid-template-columns: 1fr 1fr; } .al-grid .field:last-child { grid-column: 1 / -1; } .alerta .btn-wa { justify-self: stretch; } }
/* ---- Usabilidad: filtros, resultados, "Ver más", ficha ---- */
.advisor .ph { position: relative; width: 112px; height: 148px; border-radius: 12px; background: var(--sand); overflow: hidden; }
.advisor .ph img { position: absolute; inset: 0; width: 100%; height: 100%; }
.advisor .ini { position: absolute; inset: 0; display: grid; place-items: center; font-family: var(--font-serif); font-weight: 800; font-size: 34px; color: var(--olive-text); letter-spacing: -.02em; }
.bar { display: grid; gap: 12px; justify-content: stretch; align-items: stretch; }
.bar > .tabs { justify-self: start; }
.fstick, .f-head, .f-foot, .f-back { display: none; }
.filters { align-items: end; }
.f-q input { font: 500 14px var(--font-sans); color: var(--ink); background: var(--surface); border: 1px solid var(--line); border-radius: 10px; padding: 7px 10px; width: 240px; max-width: 100%; }
.f-q input::placeholder { color: var(--muted); opacity: .85; }
.f-sum { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; margin: 0 0 12px; min-height: 30px; }
.f-count { font-size: 14px; font-weight: 600; margin-right: 4px; }
.f-chip { appearance: none; display: inline-flex; align-items: center; gap: 6px; border: 1px solid var(--olive); background: var(--olive-soft); color: var(--olive-text); font: 500 13px var(--font-sans); padding: 5px 10px 5px 12px; border-radius: 999px; cursor: pointer; }
.f-chip span { font-size: 16px; line-height: 1; }
.f-clear { appearance: none; background: none; border: 0; color: var(--olive-text); font: 500 13.5px var(--font-sans); text-decoration: underline; text-underline-offset: 3px; cursor: pointer; padding: 5px 4px; }
.btn-pri { appearance: none; display: inline-flex; align-items: center; justify-content: center; background: var(--olive); color: var(--olive-ink); border: 0; font: 600 15px var(--font-sans); padding: 12px 18px; border-radius: 999px; cursor: pointer; }
.more-wrap { display: flex; justify-content: center; }
.more-btn { appearance: none; margin-top: 14px; background: var(--surface); color: var(--ink); border: 1px solid var(--line); font: 600 15px var(--font-sans); padding: 12px 26px; border-radius: 999px; cursor: pointer; min-height: 46px; }
.more-btn span { color: var(--muted); font-weight: 500; }
.more-btn:hover { border-color: var(--olive); }
.card summary:focus-visible { outline: 2px solid var(--olive); outline-offset: -2px; border-radius: 16px; }

.back { display: inline-flex; align-items: center; min-height: 40px; margin-top: 8px; font-size: 14px; font-weight: 600; color: var(--olive-text); text-decoration: none; }
.back:hover { text-decoration: underline; text-underline-offset: 3px; }
.ficha { display: grid; grid-template-columns: minmax(0, 1.55fr) minmax(0, 1fr); gap: 36px; align-items: start; padding-block: 10px 20px; }
.ficha .advisor { position: sticky; top: 100px; }
.f-main { display: grid; gap: 14px; min-width: 0; }
.f-main h1 { font-size: clamp(30px, 4.4vw, 46px); line-height: 1.06; margin: 6px 0 0; }
.f-main .lead { margin: 0; }
.f-chips { display: flex; flex-wrap: wrap; gap: 6px 8px; }
.f-chips:empty { display: none; }
.kpis { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 10px; background: var(--surface); border-radius: 16px; padding: 16px 18px; }
.kpi { display: grid; gap: 4px; align-content: start; min-width: 0; }
.kpi span { font-size: 12.5px; color: var(--muted); }
.kpi b { font-family: var(--font-serif); font-size: 24px; font-weight: 700; letter-spacing: -.01em; line-height: 1.15; }
.kpi.d .disc-chip { font-size: 24px; padding: 2px 9px; }
.kpi.r b { color: var(--olive-text); }
.f-res, .f-nota { margin: 0; font-size: 15.5px; max-width: 66ch; }
.f-res { color: var(--muted); font-size: 14.5px; }
.f-main .alert { margin: 0; }
.calc-d { background: var(--surface); border-radius: 12px; }
.calc-d summary { cursor: pointer; list-style: none; padding: 12px 14px; font-weight: 600; font-size: 14.5px; display: flex; justify-content: space-between; align-items: center; min-height: 44px; }
.calc-d summary::-webkit-details-marker { display: none; }
.calc-d summary::after { content: "+"; color: var(--olive-text); font-size: 18px; }
.calc-d[open] summary::after { content: "−"; }
.calc-d .calc { margin: 0 10px 10px; }
.f-cta { display: flex; flex-wrap: wrap; align-items: center; gap: 10px 16px; }
.f-cta .btn-wa { padding: 13px 22px; font-size: 15px; }
.f-cta .hint { font-size: 13px; color: var(--muted); }

@media (max-width: 860px) {
  .ficha { grid-template-columns: 1fr; gap: 26px; }
  .ficha .advisor { position: static; }
}
@media (max-width: 680px) {
  /* Tamaño mínimo de toque */
  select, .f-q input, .sim input, .alerta input#al-min, .alerta input#al-max { min-height: 44px; font-size: 16px; }
  .tab, .pill, .who button, .f-chip, .f-clear, .nav .btn-wa { min-height: 44px; }
  .check { min-height: 44px; padding-bottom: 0; }
  .check input { width: 20px; height: 20px; }
  .links a, .links button { display: inline-flex; align-items: center; min-height: 44px; }
  .advisor .ph { width: 84px; height: 110px; }
  .kpis { grid-template-columns: 1fr 1fr; gap: 14px 10px; padding: 14px; }
  .f-cta .btn-wa { display: none; }
  .f-cta .hint { font-size: 13px; }

  /* Filtros: barra fija "Filtrar · N resultados" que abre un panel desde abajo */
  .fstick { display: block; margin-bottom: 4px; position: sticky; top: calc(max(12px, env(safe-area-inset-top, 0px)) + 64px); z-index: 15; background: var(--bg); padding: 6px 0; }
  .f-open { appearance: none; width: 100%; min-height: 48px; display: flex; align-items: center; gap: 8px; background: var(--surface); color: var(--ink); border: 1px solid var(--line); border-radius: 999px; padding: 0 18px; font: 600 15px var(--font-sans); cursor: pointer; box-shadow: 0 2px 8px rgba(0,0,0,.06); }
  .f-open svg { width: 20px; height: 20px; flex: none; color: var(--olive-text); }
  .f-open .f-n { font-weight: 500; color: var(--muted); }
  .f-badge { margin-left: auto; background: var(--olive); color: var(--olive-ink); font-size: 12.5px; font-weight: 700; min-width: 24px; height: 24px; border-radius: 999px; display: inline-grid; place-items: center; padding: 0 7px; }
  .filters { display: none; }
  .filters.open {
    display: grid; grid-template-columns: 1fr 1fr; gap: 12px; align-items: end;
    position: fixed; left: 0; right: 0; bottom: 0; z-index: 60; max-height: 86vh; overflow-y: auto; overscroll-behavior: contain;
    background: var(--surface); border-radius: 22px 22px 0 0; box-shadow: 0 -10px 30px rgba(0,0,0,.25);
    padding: 6px max(16px, env(safe-area-inset-right, 0px)) calc(14px + env(safe-area-inset-bottom, 0px)) max(16px, env(safe-area-inset-left, 0px));
  }
  .filters.open > .f-head, .filters.open > .f-q, .filters.open > .check, .filters.open > .f-foot { grid-column: 1 / -1; }
  .filters.open select, .filters.open .f-q input { width: 100%; background: var(--bg); }
  .f-head { display: flex; align-items: center; justify-content: space-between; position: sticky; top: -6px; background: var(--surface); padding: 10px 0 4px; z-index: 1; }
  .f-head b { font-family: var(--font-serif); font-size: 22px; }
  .f-x { appearance: none; border: 0; background: var(--bg); color: var(--ink); width: 44px; height: 44px; border-radius: 999px; font-size: 24px; line-height: 1; cursor: pointer; }
  .f-foot { display: flex; align-items: center; justify-content: space-between; gap: 12px; position: sticky; bottom: calc(-14px - env(safe-area-inset-bottom, 0px)); background: var(--surface); padding: 10px 0 4px; border-top: 1px solid var(--line); }
  .f-foot .btn-pri { flex: 1; min-height: 48px; }
  .f-back:not([hidden]) { display: block; position: fixed; inset: 0; z-index: 55; background: rgba(10, 20, 15, .45); }
  body.sheet-open { overflow: hidden; }
  .f-sum { margin-top: 10px; min-height: 0; }
  .f-sum .f-count { display: none; }
  .nums { grid-template-columns: repeat(3, auto); justify-content: space-between; gap: 2px 12px; }
  .nums .val { white-space: nowrap; }
  .more-btn { width: 100%; }
}

/* ---- Movimiento: sutil, rápido y solo si la persona no pidió reducir movimiento ---- */
:root { --ease: cubic-bezier(.2, .7, .2, 1); }
@keyframes mo-up { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: none; } }
@keyframes mo-fade { from { opacity: 0; } to { opacity: 1; } }
@keyframes mo-pop { from { opacity: 0; transform: scale(.86); } to { opacity: 1; transform: none; } }
@keyframes mo-open { from { opacity: 0; transform: translateY(-6px); } to { opacity: 1; transform: none; } }
@keyframes mo-sheet { from { transform: translateY(100%); } to { transform: none; } }
@media (prefers-reduced-motion: no-preference) {
  .btn-wa, .more-btn, .btn-pri, .f-open, .tab, .f-chip { transition: transform .14s ease, filter .15s ease, border-color .15s ease, background-color .15s ease; }
  .btn-wa:active, .more-btn:active, .btn-pri:active, .f-open:active, .f-chip:active, .top-card:active { transform: scale(.97); }

  /* Al cargar: título y cascada del encabezado */
  .hero > div > *, .f-main > *, .crumbs + .method-sec > * { animation: mo-up .45s var(--ease) both; }
  .hero > div > :nth-child(2), .f-main > :nth-child(2), .crumbs + .method-sec > :nth-child(2) { animation-delay: .05s; }
  .hero > div > :nth-child(3), .f-main > :nth-child(3), .crumbs + .method-sec > :nth-child(3) { animation-delay: .14s; }
  .hero > div > :nth-child(4), .f-main > :nth-child(4), .crumbs + .method-sec > :nth-child(4) { animation-delay: .2s; }
  .hero > div > :nth-child(5), .f-main > :nth-child(5) { animation-delay: .26s; }
  .hero > div > :nth-child(6), .f-main > :nth-child(6) { animation-delay: .31s; }
  .hero > div > :nth-child(n+7), .f-main > :nth-child(n+7) { animation-delay: .35s; }
  .hero:not(.page) h1 em { display: inline-block; animation: mo-up .45s .17s var(--ease) both; }
  .hero > .advisor, .ficha > .advisor { animation: mo-up .5s .22s var(--ease) both; }
  .back { animation: mo-fade .3s both; }

  /* Ficha: datos clave en cascada y "pop" del descuento */
  .kpi { animation: mo-up .4s var(--ease) both; }
  .kpi:nth-child(1) { animation-delay: .24s; } .kpi:nth-child(2) { animation-delay: .29s; } .kpi:nth-child(3) { animation-delay: .34s; } .kpi:nth-child(4) { animation-delay: .39s; }
  .kpi.d .disc-chip { animation: mo-pop .35s .4s var(--ease) both; }

  /* Al bajar: aparece cuando llega a la pantalla (solo con JavaScript; sin él, todo se ve igual) */
  .mo .rv { transition: opacity .5s var(--ease), transform .5s var(--ease); transition-delay: var(--d, 0s); }
  .mo .rv:not(.in) { opacity: 0; transform: translateY(16px); }
  .mo .rv.in .disc-chip { animation: mo-pop .35s calc(var(--d, 0s) + .12s) var(--ease) both; }
  .card.pop-in { animation: mo-up .4s var(--d, 0s) var(--ease) both; }
  .card.pop-in .disc-chip { animation: mo-pop .35s calc(var(--d, 0s) + .1s) var(--ease) both; }

  /* Al interactuar */
  .card { transition: transform .2s var(--ease), box-shadow .2s ease, border-color .15s ease; }
  @media (hover: hover) { .card:not([open]):hover { transform: translateY(-2px); box-shadow: 0 6px 16px rgba(0,0,0,.08); } }
  .card[open] > .detail, .calc-d[open] > .calc, .faq details[open] > .a { animation: mo-open .3s var(--ease) both; }
  .f-chip.nuevo { animation: mo-pop .25s var(--ease) both; }
  .f-chip.out { opacity: 0; transform: scale(.9); transition: opacity .15s ease, transform .15s ease; }
  .sim .out b.upd { animation: mo-fade .25s ease both; }
  .toast:not([hidden]) { animation: mo-up .25s var(--ease) both; }
  @media (max-width: 680px) {
    .filters.open { animation: mo-sheet .3s var(--ease) both; }
    .f-back:not([hidden]) { animation: mo-fade .25s ease both; }
  }
}

/* ---- Mi consulta (varias propiedades) y código para copiar ---- */
.pick { display: none; }
.js-pick .pick { display: inline-flex; }
.pick { appearance: none; align-items: center; justify-self: start; gap: 6px; margin-top: 4px; min-height: 32px; padding: 5px 12px; border: 1px solid var(--olive); border-radius: 999px; background: transparent; color: var(--olive-text); font: 600 13px var(--font-sans); cursor: pointer; }
.pick .pk-ok { display: none; }
.pick[aria-pressed="true"] { background: var(--olive); color: var(--olive-ink); }
.pick[aria-pressed="true"] .pk-add { display: none; }
.pick[aria-pressed="true"] .pk-ok { display: inline; }
.tc { position: relative; display: grid; min-width: 0; }
.tc > .top-card { height: 100%; }
.pick-c { position: absolute; top: 14px; right: 14px; width: 40px; height: 40px; margin: 0; padding: 0; justify-content: center; font-size: 22px; line-height: 1; background: var(--surface); }
.code-btn, .links .code-btn { appearance: none; display: inline-flex; align-items: center; gap: 8px; padding: 6px 10px; border: 1px dashed var(--olive); border-radius: 10px; background: var(--bg); color: var(--ink); font: 500 13px var(--font-sans); text-decoration: none; cursor: pointer; }
.code-btn .cb-k { color: var(--muted); font-size: 12px; }
.code-btn .cb-v { font-weight: 700; letter-spacing: .04em; -webkit-user-select: all; user-select: all; }
.code-btn svg { width: 16px; height: 16px; flex: none; color: var(--olive-text); }
.code-btn:hover { border-style: solid; }
.f-acts { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 10px; }
.f-acts .pick { margin: 0; min-height: 38px; font-size: 14px; }

.cart { position: fixed; left: 50%; bottom: 18px; transform: translateX(-50%); z-index: 35; display: flex; align-items: center; gap: 6px; padding: 6px; border-radius: 999px; background: var(--ink); color: var(--bg); box-shadow: 0 10px 30px rgba(0,0,0,.25); max-width: calc(100vw - 32px); }
.cart-n { appearance: none; display: inline-flex; align-items: center; gap: 8px; min-height: 44px; padding: 8px 12px 8px 16px; border: 0; background: transparent; color: inherit; font: 600 14.5px var(--font-sans); white-space: nowrap; cursor: pointer; }
.cart-car { font-size: 12px; opacity: .8; }
.cart-n[aria-expanded="true"] .cart-car { display: inline-block; transform: rotate(180deg); }
.cart .btn-wa { padding: 11px 18px; }
.cart-back { position: fixed; inset: 0; z-index: 60; background: rgba(10, 20, 15, .35); }
.cart-panel { position: fixed; z-index: 61; left: 50%; bottom: 84px; transform: translateX(-50%); width: min(480px, calc(100vw - 32px)); max-height: 70vh; overflow-y: auto; display: grid; gap: 12px; padding: 14px 16px 16px; border-radius: 18px; background: var(--surface); color: var(--ink); box-shadow: 0 16px 40px rgba(0,0,0,.28); }
.cp-head { display: flex; align-items: center; justify-content: space-between; }
.cp-head b { font-family: var(--font-serif); font-size: 22px; }
.cp-head .f-x { display: inline-grid; place-items: center; appearance: none; border: 0; background: var(--bg); color: var(--ink); width: 40px; height: 40px; border-radius: 999px; font-size: 22px; cursor: pointer; }
.cp-list { list-style: none; margin: 0; padding: 0; display: grid; gap: 8px; }
.cp-list li { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 10px 6px 10px 12px; border-radius: 12px; background: var(--bg); font-size: 13.5px; line-height: 1.35; }
.cp-list a { color: inherit; text-decoration: none; min-width: 0; }
.cp-list a b { letter-spacing: .03em; }
.cp-list .cp-m { display: block; color: var(--muted); font-size: 12.5px; }
.cp-rm { appearance: none; flex: none; width: 40px; height: 40px; border: 0; border-radius: 999px; background: transparent; color: var(--muted); font-size: 22px; cursor: pointer; }
.cp-rm:hover { background: var(--surface); color: var(--ink); }
.cp-foot { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
.cp-copy { appearance: none; display: inline-flex; align-items: center; gap: 6px; min-height: 40px; padding: 8px 14px; border: 1px solid var(--line); border-radius: 999px; background: var(--bg); color: var(--ink); font: 500 13.5px var(--font-sans); cursor: pointer; }
.cp-copy svg { width: 16px; height: 16px; color: var(--olive-text); }
.cp-wa { width: 100%; padding: 13px; font-size: 15px; }
.has-cart footer { padding-bottom: 130px; }
@media (max-width: 680px) {
  .pick, .f-acts .pick { min-height: 44px; font-size: 14px; }
  .code-btn, .links .code-btn { min-height: 44px; font-size: 14px; }
  .pick-c { width: 44px; height: 44px; }
  .has-cart .dock { display: none; }
  .cart { left: 0; right: 0; bottom: 0; transform: none; max-width: none; border-radius: 0; background: var(--sand); color: var(--ink); box-shadow: 0 -4px 14px rgba(0,0,0,.10); padding: 10px max(16px, env(safe-area-inset-right, 0px)) calc(10px + env(safe-area-inset-bottom, 0px)) max(16px, env(safe-area-inset-left, 0px)); }
  .cart .btn-wa { flex: 1; padding: 13px 12px; font-size: 15px; }
  .cart-n { padding: 8px 6px 8px 2px; }
  .cart-panel { left: 0; right: 0; bottom: 0; transform: none; width: auto; max-height: 82vh; border-radius: 22px 22px 0 0; padding-bottom: calc(16px + env(safe-area-inset-bottom, 0px)); }
}
@keyframes mo-cart { from { opacity: 0; transform: translate(-50%, 20px); } to { opacity: 1; transform: translate(-50%, 0); } }
@media (prefers-reduced-motion: no-preference) {
  .pick { transition: background-color .15s ease, color .15s ease, transform .14s ease; }
  .pick:active, .code-btn:active, .cp-copy:active { transform: scale(.95); }
  .code-btn { transition: transform .14s ease; }
  .cart:not([hidden]) { animation: mo-cart .3s var(--ease) both; }
  .cart.bump #cart-count { display: inline-block; animation: mo-pop .3s var(--ease) both; }
  .cart-panel:not([hidden]), .cart-back:not([hidden]) { animation: mo-fade .2s ease both; }
  .cp-list li { animation: mo-fade .2s ease both; }
  @media (max-width: 680px) {
    .cart:not([hidden]) { animation: mo-up .3s var(--ease) both; }
    .cart-panel:not([hidden]) { animation: mo-sheet .3s var(--ease) both; }
  }
}
/* Mejoras para inversores (nov. 2026): bajó de precio, renta s/ inversión, verificadas y mapa */
.chip.down { background: var(--olive-soft); color: var(--olive-text); }
.ref.inv { margin-top: 2px; }
.ref.inv b { color: var(--olive-text); }
.ficha .ref.inv { font-size: 14px; margin: -4px 0 0; }
.f-comp b, .f-hist b { color: var(--ink); font-weight: 600; }
.verif-sec .section-h h2 { display: inline-flex; align-items: center; gap: 8px; }
.verif-sec .section-h h2 .ck { width: 24px; height: 18px; }
.verif-link { font-weight: 600; white-space: nowrap; }
.f-mapa { display: grid; gap: 6px; }
.f-mapa .mapa { height: 260px; border-radius: 16px; overflow: hidden; background: var(--surface); position: relative; z-index: 0; }
.f-mapa .k { margin: 0; font-size: 13px; color: var(--muted); }
@media (max-width: 680px) { .f-mapa .mapa { height: 220px; } }

/* Rentabilidad y precio del m² por barrio */
.sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
.rb-tools { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 14px; margin: 0 0 12px; }
.rb-tools input { font: inherit; font-size: 15px; padding: 9px 16px; border-radius: 999px; border: 1px solid var(--line); background: var(--surface); color: var(--ink); min-width: 230px; }
.rb-n { font-size: 13px; color: var(--muted); }
.rb-wrap { background: var(--surface); border-radius: 16px; padding: 4px 0 8px; overflow-x: auto; -webkit-overflow-scrolling: touch; }
.rb-table { width: 100%; min-width: 600px; border-collapse: collapse; font-size: 14.5px; font-variant-numeric: tabular-nums; }
.rb-table th, .rb-table td { padding: 10px 14px; border-bottom: 1px solid var(--line); text-align: right; white-space: nowrap; }
.rb-table thead th { font-size: 12.5px; font-weight: 500; color: var(--muted); vertical-align: bottom; }
.rb-table thead th button { all: unset; cursor: pointer; display: inline-grid; gap: 1px; text-align: inherit; }
.rb-table thead th button span { font-size: 11px; opacity: .8; }
.rb-table thead th button:focus-visible { outline: 2px solid var(--olive); outline-offset: 3px; border-radius: 4px; }
.rb-table thead th[aria-sort="descending"] button::after { content: " ↓"; color: var(--olive-text); }
.rb-table thead th[aria-sort="ascending"] button::after { content: " ↑"; color: var(--olive-text); }
.rb-table th:first-child { text-align: left; white-space: normal; position: sticky; left: 0; background: var(--surface); z-index: 1; min-width: 150px; }
.rb-table tbody th { font-weight: 600; }
.rb-table tbody tr:last-child th, .rb-table tbody tr:last-child td { border-bottom: 0; }
.rb-op { display: block; font-size: 12px; font-weight: 500; color: var(--olive-text); text-underline-offset: 3px; }
.rb-note { font-size: 13px; color: var(--muted); margin: 10px 0 0; }

/* Alertas: barrios y dormitorios con selección múltiple, botón "Avisame…" */
.al-fs { border: 0; padding: 0; margin: 0; display: grid; gap: 6px; min-width: 0; }
.al-fs legend { font-size: 12.5px; color: var(--muted); margin-bottom: 6px; padding: 0; }
.al-pills { display: flex; flex-wrap: wrap; gap: 6px; }
.al-pill { position: relative; display: inline-flex; }
.al-pill input { position: absolute; inset: 0; opacity: 0; margin: 0; cursor: pointer; }
.al-pill span { border: 1px solid var(--line); background: var(--bg); border-radius: 999px; padding: 5px 12px; font-size: 13.5px; font-weight: 500; }
.al-pill input:checked + span { background: var(--olive); border-color: var(--olive); color: var(--olive-ink); }
.al-pill input:focus-visible + span { outline: 2px solid var(--olive); outline-offset: 2px; }
.alerta { scroll-margin-top: 96px; }
.al-like-wrap { display: flex; justify-content: center; margin-top: 14px; }
.al-like { display: inline-flex; align-items: center; gap: 8px; font-size: 14px; font-weight: 600; color: var(--olive-text); background: var(--olive-soft); border-radius: 999px; padding: 9px 16px; text-decoration: none; width: fit-content; }
.al-like svg { width: 17px; height: 17px; flex: none; }
.al-like:hover { filter: brightness(.97); }
.f-main .al-like { margin-top: 10px; }
/* Buscador en lenguaje natural: arriba de las pestañas, visible también en el celular. */
.buscador { display: grid; grid-template-columns: minmax(0, 1fr); gap: 8px; margin: 0 0 18px; min-width: 0; max-width: 100%; }
.buscador > * { min-width: 0; }
.buscador > label { font: 600 16px var(--font-sans); color: var(--ink); }
.bq-row { display: flex; align-items: center; gap: 10px; background: var(--surface); border: 1.5px solid var(--line); border-radius: 16px; padding: 6px 6px 6px 14px; box-shadow: var(--shadow); transition: border-color .15s ease; }
.bq-row:focus-within { border-color: var(--olive); }
.bq-row > svg { width: 20px; height: 20px; flex: none; color: var(--muted); }
.bq-row input { flex: 1; min-width: 0; border: 0; background: transparent; font: 500 16px var(--font-sans); color: var(--ink); padding: 8px 0; min-height: 44px; outline: none; }
.bq-row input::placeholder { color: var(--muted); opacity: .85; }
.bq-row input::-webkit-search-cancel-button { cursor: pointer; }
.bq-row .bq-go { flex: none; min-height: 44px; padding: 10px 20px; border-radius: 12px; }
.bq-hint { margin: 0; font-size: 13px; line-height: 1.45; color: var(--muted); }
.empty .sug-t { display: block; color: var(--ink); font-size: 16px; margin-bottom: 12px; }
.empty .sug { display: flex; flex-wrap: wrap; justify-content: center; align-items: center; gap: 8px 10px; margin-top: 12px; }
.f-sug { appearance: none; border: 1px solid var(--olive); background: var(--olive-soft); color: var(--olive-text); font: 500 14px var(--font-sans); padding: 9px 14px; border-radius: 999px; cursor: pointer; min-height: 44px; }
.f-sug:hover { filter: brightness(.97); }
.empty .al-q { width: auto; max-width: 100%; white-space: normal; box-sizing: border-box; }
.empty .sug > * { max-width: 100%; }
@media (max-width: 680px) {
  .buscador { margin-bottom: 14px; }
  .buscador > label { font-size: 15px; }
  .bq-row { padding-left: 12px; }
  .bq-row .bq-go { padding: 10px 14px; }
  .bq-hint { font-size: 12.5px; }
}

/* Publicación original: botón y formulario */
.btn-orig { display: inline-flex; align-items: center; justify-content: center; gap: 8px; background: var(--surface); color: var(--olive-text); border: 1.5px solid var(--olive); font: 600 14.5px var(--font-sans); padding: 9px 18px; border-radius: 999px; cursor: pointer; text-decoration: none; white-space: nowrap; }
.btn-orig:hover { background: var(--olive-soft); }
#orig-send, #orig-link { background: var(--olive); color: var(--olive-ink); border-color: var(--olive); }
#orig-send:hover, #orig-link:hover { filter: brightness(1.08); background: var(--olive); }
.btn-orig[disabled] { opacity: .6; cursor: wait; }
.orig-dlg { border: 0; border-radius: 20px; padding: 26px 24px 20px; width: min(440px, calc(100vw - 32px)); box-shadow: 0 24px 60px rgba(18,38,30,.25); color: var(--ink); background: var(--surface); }
.orig-dlg::backdrop { background: rgba(18,38,30,.45); }
.orig-dlg h2 { margin: 0 0 6px; font-size: 21px; }
.orig-sub { margin: 0 0 16px; color: var(--muted); font-size: 14.5px; }
.orig-f { display: grid; gap: 5px; font: 600 13.5px var(--font-sans); margin-bottom: 12px; }
.orig-f input { font: 400 16px var(--font-sans); padding: 11px 13px; border: 1.5px solid var(--line); border-radius: 12px; background: var(--bg); color: var(--ink); }
.orig-f input:focus { border-color: var(--olive); outline: none; }
.orig-hp { position: absolute; left: -9999px; width: 1px; height: 1px; overflow: hidden; }
.orig-chk { display: flex; gap: 9px; align-items: flex-start; font-size: 13.5px; color: var(--ink); margin: 4px 0 12px; }
.orig-chk input { margin-top: 3px; width: 17px; height: 17px; accent-color: var(--olive); flex: none; }
.orig-err { color: #a23a1f; font-size: 13.5px; margin: 0 0 10px; }
.orig-acts { display: flex; gap: 10px; justify-content: flex-end; flex-wrap: wrap; margin-top: 6px; }
.orig-x { background: none; border: 0; color: var(--muted); font: 600 14px var(--font-sans); padding: 9px 10px; cursor: pointer; }
.orig-ok .orig-acts { justify-content: flex-start; margin-bottom: 8px; }
.orig-legal { font-size: 11.5px; color: var(--muted); margin: 12px 0 0; }
@media (max-width: 560px) { .f-cta .btn-orig { width: 100%; } .orig-acts .btn-orig, .orig-acts .btn-wa { flex: 1 1 100%; } }
`;
