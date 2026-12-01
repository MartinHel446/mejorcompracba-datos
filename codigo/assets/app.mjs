// Interacción en el navegador. El HTML ya llega armado (y filtrado según la URL) desde el servidor;
// esto refiltra sin recargar, pagina, guarda los filtros en la URL y simula la renta.
import { fmtUSD, fmtNum, fmtPct, rentaDe, renta, netaDe, neta, waAlerta, filtered, emptyMsg, barrioOptions, propPath, propURL, interpretarBusqueda, quitarParte,
  PAGE, listHTML, filterSummary, activeFilters, resultadosTxt, stateFromParams, paramsFromState,
  esc, WA_SVG, COPY_SVG, MAX_CONSULTA, waConsulta, pickBtn, codeBtn } from "./core.mjs";

const $ = (id) => document.getElementById(id);
const ss = {
  get(k) { try { return JSON.parse(sessionStorage.getItem(k)); } catch (e) { return null; } },
  set(k, v) { try { sessionStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* sin almacenamiento: no pasa nada */ } },
};

// ---------- Movimiento ----------
// Solo si la persona no pidió reducir movimiento. Lo que ya está en pantalla al cargar no se oculta nunca:
// solo se animan elementos que todavía están más abajo, y si este código falla, todo queda visible.
const M = motion();
function motion() {
  const ok = window.matchMedia && matchMedia("(prefers-reduced-motion: no-preference)").matches && "IntersectionObserver" in window;
  const nada = { ok: false, more() {}, chips() {}, unset(el, fn) { fn(); } };
  if (!ok) return nada;
  try {
    document.documentElement.classList.add("mo");
    const io = new IntersectionObserver((ents) => {
      let k = 0;
      for (const e of ents) {
        if (!e.isIntersecting) continue;
        const el = e.target, d = Math.min(k++, 5) * 0.06;
        el.style.setProperty("--d", d + "s");
        el.classList.add("in");
        io.unobserve(el);
        setTimeout(() => { el.classList.remove("rv", "in"); el.style.removeProperty("--d"); }, 650 + d * 1000);
      }
    }, { rootMargin: "0px 0px -6% 0px" });
    const vh = window.innerHeight;
    document.querySelectorAll(".section-h, .top-card, #list > .card, .alerta, .barrios, .offer, .method-teaser, .m-item, .faq details").forEach((el) => {
      if (el.getBoundingClientRect().top < vh) return;
      el.classList.add("rv"); io.observe(el);
    });
    // Los números de arriba cuentan rápido hasta su valor.
    ["s-total", "s-desc"].forEach((id) => {
      const el = document.getElementById(id);
      const m = el && el.textContent.match(/^([^\d]*)(\d+)(.*)$/);
      if (!m) return;
      const fin = Number(m[2]), t0 = performance.now(), dur = 700;
      const paso = (t) => { const x = Math.min(1, (t - t0) / dur), v = Math.round(fin * (1 - Math.pow(1 - x, 3))); el.textContent = m[1] + v + m[3]; if (x < 1) requestAnimationFrame(paso); };
      el.textContent = m[1] + "0" + m[3]; requestAnimationFrame(paso);
    });
  } catch (e) { document.documentElement.classList.remove("mo"); return nada; }
  return {
    ok: true,
    // Tarjetas nuevas de "Ver más": entran escalonadas.
    more(cards) { cards.forEach((c, i) => { c.style.setProperty("--d", Math.min(i, 6) * 0.05 + "s"); c.classList.add("pop-in"); setTimeout(() => { c.classList.remove("pop-in"); c.style.removeProperty("--d"); }, 900); }); },
    // Filtros activos: los que se agregan aparecen con un "pop".
    chips(box, antes) { box.querySelectorAll(".f-chip").forEach((c) => { if (!antes.has(c.dataset.unset)) c.classList.add("nuevo"); }); },
    // Al quitar uno, se desvanece antes de actualizar la lista.
    unset(els, fn) { els.forEach((e) => e.classList.add("out")); setTimeout(fn, 150); },
  };
}

// Aviso corto abajo de la pantalla.
function avisar(msg) { const t = $("toast"); if (!t) return; t.textContent = msg; t.hidden = false; clearTimeout(avisar._t); avisar._t = setTimeout(() => (t.hidden = true), 2200); }

// Copia un texto; si el navegador no deja, lo deja seleccionado para copiarlo a mano.
async function copiar(txt, el) {
  try { await navigator.clipboard.writeText(txt); return true; }
  catch (e) {
    try { const r = document.createRange(); r.selectNodeContents(el); const s = getSelection(); s.removeAllRanges(); s.addRange(r); } catch (_) { /* nada */ }
    return false;
  }
}

// ---------- Mi consulta ----------
// Guarda en este dispositivo las propiedades elegidas (sin cuentas ni datos personales) y arma un solo WhatsApp.
const CONS = consulta();
function consulta() {
  const KEY = "mcc-consulta";
  let sel = [];
  try { sel = JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { sel = []; }
  if (!Array.isArray(sel)) sel = [];
  sel = sel.filter((x) => x && /^bm-[0-9a-f]{6}$/.test(x.id)).slice(0, MAX_CONSULTA);
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(sel)); } catch (e) { /* sin almacenamiento: dura mientras esté abierta */ } };
  document.documentElement.classList.add("js-pick");

  document.body.insertAdjacentHTML("beforeend", `
<div class="cart" id="cart" role="region" aria-label="Mi consulta" hidden>
  <button type="button" class="cart-n" id="cart-toggle" aria-expanded="false" aria-controls="cart-panel"><span id="cart-count"></span><span class="cart-car" aria-hidden="true">▴</span></button>
  <a class="btn-wa" id="cart-wa" href="#" target="_blank" rel="noopener">${WA_SVG}<span>Consultar por WhatsApp</span></a>
</div>
<div class="cart-back" id="cart-back" hidden></div>
<div class="cart-panel" id="cart-panel" role="dialog" aria-labelledby="cart-h" hidden>
  <div class="cp-head"><b id="cart-h">Mi consulta</b><button type="button" class="f-x" id="cart-x" aria-label="Cerrar">×</button></div>
  <ol class="cp-list" id="cart-list"></ol>
  <div class="cp-foot"><button type="button" class="cp-copy" id="cart-copy">${COPY_SVG}Copiar códigos</button><button type="button" class="f-clear" id="cart-clear">Vaciar</button></div>
  <a class="btn-wa cp-wa" id="cart-wa2" href="#" target="_blank" rel="noopener">${WA_SVG}Consultar por WhatsApp</a>
</div>`);
  const bar = $("cart"), panel = $("cart-panel"), back = $("cart-back"), tog = $("cart-toggle");

  function abrir(open) {
    panel.hidden = !open; back.hidden = !open; tog.setAttribute("aria-expanded", String(open));
    if (open) { const x = $("cart-x"); if (x) x.focus({ preventScroll: true }); } else if (!bar.hidden) tog.focus({ preventScroll: true });
  }
  function sync(bump) {
    const n = sel.length;
    bar.hidden = !n; document.body.classList.toggle("has-cart", !!n);
    if (!n && !panel.hidden) abrir(false);
    $("cart-count").textContent = n === 1 ? "1 propiedad" : `${n} propiedades`;
    const wa = n ? waConsulta(sel) : "#";
    $("cart-wa").href = wa; $("cart-wa2").href = wa;
    $("cart-list").innerHTML = sel.map((x) => `<li><a href="${esc(x.u)}"><b>${esc(String(x.id).toUpperCase())}</b> · ${esc(x.t)}<span class="cp-m">${esc(x.b)} · ${x.p ? esc(fmtUSD(Number(x.p))) : "precio a consultar"}</span></a><button type="button" class="cp-rm" data-rm="${esc(x.id)}" aria-label="Quitar ${esc(String(x.id).toUpperCase())}">×</button></li>`).join("");
    const ids = new Set(sel.map((x) => x.id));
    document.querySelectorAll(".pick").forEach((b) => {
      const on = ids.has(b.dataset.pick), code = b.dataset.pick.toUpperCase();
      b.setAttribute("aria-pressed", String(on));
      b.setAttribute("aria-label", on ? `${code} agregada a mi consulta. Tocar para quitarla` : `Agregar ${code} a mi consulta`);
    });
    if (bump) { bar.classList.remove("bump"); void bar.offsetWidth; bar.classList.add("bump"); }
  }
  function toggle(b) {
    const id = b.dataset.pick, i = sel.findIndex((x) => x.id === id);
    if (i >= 0) { sel.splice(i, 1); avisar("Quitada de tu consulta"); }
    else if (sel.length >= MAX_CONSULTA) { avisar(`Podés elegir hasta ${MAX_CONSULTA} propiedades por consulta`); return; }
    else { sel.push({ id, t: b.dataset.t, b: b.dataset.b, p: b.dataset.p, u: b.dataset.u }); avisar("Agregada a tu consulta"); }
    save(); sync(true);
  }

  // En captura: así el botón dentro de una tarjeta no la abre ni la cierra.
  document.addEventListener("click", async (e) => {
    const t = e.target.closest ? e.target : null;
    if (!t) return;
    const pk = t.closest(".pick");
    if (pk) { e.preventDefault(); e.stopPropagation(); toggle(pk); return; }
    const cb = t.closest("[data-copycode]");
    if (cb) {
      e.preventDefault(); e.stopPropagation();
      const ok = await copiar(cb.dataset.copycode, cb.querySelector(".cb-v") || cb);
      avisar(ok ? `Código ${cb.dataset.copycode} copiado` : "Código seleccionado: copialo con Copiar");
      return;
    }
    const rm = t.closest("[data-rm]");
    if (rm) { sel = sel.filter((x) => x.id !== rm.dataset.rm); save(); sync(); return; }
  }, true);
  tog.addEventListener("click", () => abrir(panel.hidden));
  $("cart-x").addEventListener("click", () => abrir(false));
  back.addEventListener("click", () => abrir(false));
  $("cart-clear").addEventListener("click", () => { sel = []; save(); sync(); avisar("Consulta vaciada"); });
  $("cart-copy").addEventListener("click", async () => {
    const ok = await copiar(sel.map((x) => String(x.id).toUpperCase()).join(", "), $("cart-list"));
    avisar(ok ? "Códigos copiados" : "No se pudo copiar: seleccioná los códigos de la lista");
  });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !panel.hidden) abrir(false); });
  // Si la persona elige en otra pestaña, se actualiza acá también.
  window.addEventListener("storage", (e) => { if (e.key === KEY) { try { sel = JSON.parse(e.newValue) || []; } catch (_) { sel = []; } sync(); } });
  sync();
  return { sync };
}

const raw = $("mcc-data");
if (raw) init(JSON.parse(raw.textContent));

function init(data) {
  const page = data.page || {};
  const ctx = { tc: data.tc || null, hoyISO: data.hoyISO || null };
  const items = data.items || [];
  const byId = (id) => items.find((x) => x.id === id);

  // Links viejos del tipo /#bm-xxxxxx: llevan a la ficha nueva.
  const h = decodeURIComponent(location.hash.slice(1));
  if (h && byId(h) && !page.ficha) { location.replace(propPath(byId(h))); return; }

  function toast(msg) { const t = $("toast"); if (!t) return; t.textContent = msg; t.hidden = false; clearTimeout(toast._t); toast._t = setTimeout(() => (t.hidden = true), 2200); }

  const WA = "5493512356366";
  const OFFER_INTRO = {
    dueno: "Hola Martín, soy dueño/a y tengo una propiedad que puede ser una oportunidad para Mejor Compra Córdoba.",
    colega: "Hola Martín, soy colega y tengo una propiedad que puede ser una oportunidad para Mejor Compra Córdoba. Me interesa trabajarla en conjunto.",
    inmo: "Hola Martín, te escribo de una inmobiliaria: tenemos una propiedad que puede ser una oportunidad para Mejor Compra Córdoba. Nos interesa trabajarla en conjunto.",
  };
  if ($("offer-wa")) {
    const setOffer = (who) => {
      document.querySelectorAll("[data-who]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.who === who)));
      const msg = OFFER_INTRO[who] + "\n\nTipo (depto/casa/terreno): \nBarrio y dirección aproximada: \nSuperficie total (m²): \nDormitorios: \nPrecio (USD): \n¿Está alquilada? ¿Por cuánto? \nLink del aviso o fotos: ";
      $("offer-wa").href = `https://wa.me/${WA}?text=${encodeURIComponent(msg)}`;
    };
    document.querySelectorAll("[data-who]").forEach((b) => b.addEventListener("click", () => setOffer(b.dataset.who)));
  }

  // Alertas: arma el mensaje de WhatsApp con lo elegido; exige aceptar el contacto.
  const al = $("alerta");
  const alNum = (id) => Number((($(id) && $(id).value) || "").replace(/\D/g, "")) || null;
  const alLeer = () => ({
    tipo: ($("al-tipo") && $("al-tipo").value) || null,
    barrios: [...document.querySelectorAll('#alerta input[name="al-b"]:checked')].map((i) => i.value),
    dorms: [...document.querySelectorAll('#alerta input[name="al-d"]:checked')].map((i) => Number(i.value)),
    min: alNum("al-min"), max: alNum("al-max"),
  });
  // Completa el formulario de alertas (desde la ficha o desde los filtros de la lista).
  const alSet = (c) => {
    if (!al) return;
    if ($("al-tipo")) $("al-tipo").value = c.tipo || "";
    document.querySelectorAll('#alerta input[name="al-b"]').forEach((i) => { i.checked = (c.barrios || []).includes(i.value); });
    document.querySelectorAll('#alerta input[name="al-d"]').forEach((i) => { i.checked = (c.dorms || []).map(String).includes(i.value); });
    if ($("al-min")) $("al-min").value = c.min ? fmtNum(c.min) : "";
    if ($("al-max")) $("al-max").value = c.max ? fmtNum(c.max) : "";
  };
  let alUpd = () => {};
  if (al) {
    const btn = $("alerta-wa"), ok = $("al-ok"), err = $("al-err");
    alUpd = () => {
      const c = alLeer();
      if ($("al-dorms-f")) $("al-dorms-f").hidden = c.tipo === "terreno";
      btn.href = waAlerta(c);
      btn.setAttribute("aria-disabled", String(!ok.checked));
      if (ok.checked) err.hidden = true;
    };
    al.addEventListener("input", alUpd); al.addEventListener("change", alUpd);
    btn.addEventListener("click", (e) => { if (!ok.checked) { e.preventDefault(); err.hidden = false; ok.focus(); } });
    const u = new URLSearchParams(location.search);
    if (u.get("al") === "1") {
      alSet({ tipo: u.get("al_t") || "", barrios: u.get("al_b") ? u.get("al_b").split(",") : [], dorms: u.get("al_d") ? u.get("al_d").split(",") : [], min: Number(u.get("al_min")) || null, max: Number(u.get("al_max")) || null });
      setTimeout(() => al.scrollIntoView({ block: "start" }), 60);
    }
    alUpd();
  }

  // Simulador y "copiar link": funcionan en la lista y en la ficha.
  document.addEventListener("input", (e) => {
    const inp = e.target.closest && e.target.closest("[data-sim]");
    if (!inp) return;
    const p = byId(inp.dataset.sim);
    if (!p) return;
    if (inp.value && /[^\d.]/.test(inp.value)) inp.value = inp.value.replace(/[^\d.]/g, "");
    const v = Number(inp.value.replace(/\D/g, ""));
    const r = v ? rentaDe(p, v, ctx) : renta(p, ctx), rn = v ? netaDe(p, v, ctx) : neta(p, ctx);
    const usd = v && ctx.tc ? ` · ≈ ${fmtUSD(v / ctx.tc)}/mes` : "";
    document.getElementById("out-" + p.id).innerHTML = `Rentabilidad neta estimada: <b class="num${M.ok ? " upd" : ""}">${fmtPct(rn)}</b> · bruta ${fmtPct(r)}${usd}`;
  });
  document.addEventListener("click", async (e) => {
    const b = e.target.closest && e.target.closest("[data-copy]");
    if (!b) return;
    const url = propURL(byId(b.dataset.copy));
    try { await navigator.clipboard.writeText(url); toast("Link copiado"); }
    catch (err) { toast(url); }
  });

  // Ficha: "Volver al listado" vuelve a la lista con los filtros que tenía.
  if (page.ficha) {
    const p0 = items[0], lead = document.querySelector(".f-main .lead");
    if (p0 && lead) {
      lead.insertAdjacentHTML("afterend", `<div class="f-acts">${codeBtn(p0)}${pickBtn(p0)}</div>`);
      const old = document.querySelector(".f-main .links .code"); if (old) old.remove();
      CONS.sync();
    }
    const back = $("back-link"), last = ss.get("mcc-lista");
    if (back && last && last.url) {
      back.href = last.url;
      back.addEventListener("click", (e) => {
        let ref = null;
        try { ref = document.referrer && new URL(document.referrer); } catch (err) { /* referrer raro */ }
        if (ref && ref.origin === location.origin && ref.pathname + ref.search === last.url && history.length > 1) { e.preventDefault(); history.back(); }
      });
    }
    return;
  }

  const box = $("list");
  if (!box) return;
  const def = page.def || {};
  const state = stateFromParams(new URLSearchParams(location.search), def, items);
  const listURL = () => { const qs = paramsFromState(state, def); return location.pathname + (qs ? "?" + qs : ""); };
  const saved = ss.get("mcc-lista");
  let limit = saved && saved.url === listURL() && saved.limit > PAGE ? saved.limit : PAGE;
  const remember = () => ss.set("mcc-lista", { url: listURL(), limit });

  const panel = $("f-panel"), back = $("f-back"), openBtn = $("f-open");
  const mobile = () => window.matchMedia("(max-width: 680px)").matches;
  function sheet(open) {
    if (!panel || !openBtn) return;
    panel.classList.toggle("open", open); back.hidden = !open;
    openBtn.setAttribute("aria-expanded", String(open));
    document.body.classList.toggle("sheet-open", open);
    if (open) { const f = panel.querySelector("select, input, button"); if (f) f.focus({ preventScroll: true }); }
    else openBtn.focus({ preventScroll: true });
  }

  // Casilla "Solo para refaccionar", junto a "Solo con renta activa".
  const ra = $("f-renta-act");
  if (ra && !$("f-refac")) {
    const lab = ra.closest("label");
    if (lab) lab.insertAdjacentHTML("afterend", `<label class="check" for="f-refac"><input type="checkbox" id="f-refac"${state.soloRefac ? " checked" : ""}> Solo para refaccionar</label>`);
  }

  // Casilla "Solo amobladas", junto a "Solo para refaccionar".
  const rf = $("f-refac");
  if (rf && !$("f-amob")) {
    const lab = rf.closest("label");
    if (lab) lab.insertAdjacentHTML("afterend", `<label class="check" for="f-amob"><input type="checkbox" id="f-amob"${state.soloAmob ? " checked" : ""}> Solo amobladas</label>`);
  }

  // Selector "Ingresó" (fecha de alta), con el mismo formato que el de dormitorios.
  const fdw = $("field-dorm");
  if (fdw && !$("f-ingreso")) {
    const w = fdw.cloneNode(true);
    w.id = "field-ingreso"; w.hidden = false;
    const sl = w.querySelector("select");
    if (sl) {
      sl.id = "f-ingreso"; sl.removeAttribute("name");
      sl.innerHTML = '<option value="">Cualquier fecha</option><option value="1">Hoy</option><option value="7">Últimos 7 días</option><option value="15">Últimos 15 días</option><option value="30">Últimos 30 días</option>';
      sl.value = state.ingreso ? String(state.ingreso) : "";
      const lb = w.querySelector("label");
      if (lb) { lb.htmlFor = "f-ingreso"; lb.textContent = "Ingresó"; }
      fdw.insertAdjacentElement("afterend", w);
    }
  }

  function syncControls() {
    const set = (id, v, prop = "value") => { const el = $(id); if (el && el[prop] !== v) el[prop] = v; };
    set("f-q", state.q); set("f-orden", state.orden); set("f-hasta", state.hasta ? String(state.hasta) : ""); set("f-m2", state.m2 ? String(state.m2) : "");
    set("f-dorm", state.dorm === "" || state.dorm == null ? "" : String(state.dorm)); set("f-renta", String(state.rentaMin || 0));
    set("f-renta-act", state.soloRenta, "checked"); set("f-verif", state.soloVerif, "checked");
    set("f-refac", state.soloRefac, "checked"); set("f-amob", state.soloAmob, "checked");
    set("f-ingreso", state.ingreso ? String(state.ingreso) : "");
  }

  function render(openId) {
    document.querySelectorAll(".tab").forEach((t) => t.setAttribute("aria-selected", String(!state.q && t.dataset.tipo === state.tipo)));
    const terreno = state.tipo === "terreno" && !state.q;
    if ($("field-renta")) $("field-renta").hidden = terreno;
    if ($("field-dorm")) $("field-dorm").hidden = terreno;
    const ord = $("f-orden");
    if (ord) { ord.querySelector('option[value="renta"]').hidden = terreno; if (terreno && state.orden === "renta") state.orden = "desc"; }
    const sel = $("f-barrio");
    if (sel) {
      const o = barrioOptions(items, state);
      if (state.barrio && !o.barrios.includes(state.barrio)) state.barrio = "";
      sel.innerHTML = barrioOptions(items, state).html;
    }
    syncControls();
    const keepOpen = new Set([...box.querySelectorAll("details[open]")].map((d) => d.dataset.id));
    if (openId) keepOpen.add(openId);
    const list = filtered(items, state, ctx);
    if (openId) { const i = list.findIndex((p) => p.id === openId); if (i >= limit) limit = Math.ceil((i + 1) / PAGE) * PAGE; }
    const { cards, more } = listHTML(list, limit, ctx, emptyMsg(state, items.length, items, ctx), keepOpen);
    box.innerHTML = cards;
    $("more-wrap").innerHTML = more;
    const n = list.length, nAct = activeFilters(state).length;
    if ($("f-sum")) {
      const antes = new Set([...$("f-sum").querySelectorAll(".f-chip")].map((c) => c.dataset.unset));
      $("f-sum").innerHTML = filterSummary(state, n);
      M.chips($("f-sum"), antes);
    }
    if ($("f-n")) $("f-n").textContent = "· " + resultadosTxt(n);
    if ($("f-done")) $("f-done").textContent = "Ver " + resultadosTxt(n);
    if ($("f-badge")) { $("f-badge").hidden = !nAct; $("f-badge").textContent = nAct; }
    history.replaceState(null, "", listURL());
    remember();
    CONS.sync();
  }

  // Cambiar un filtro vuelve a la primera página de resultados.
  const change = (fn) => (e) => { fn(e); limit = PAGE; render(); };
  document.querySelectorAll(".tab").forEach((t) => t.addEventListener("click", change(() => { state.tipo = t.dataset.tipo; state.barrio = ""; state.q = ""; })));
  const on = (id, ev, fn) => { const el = $(id); if (el) el.addEventListener(ev, fn); };
  on("f-orden", "change", change((e) => { state.orden = e.target.value; }));
  on("f-barrio", "change", change((e) => { state.barrio = e.target.value; }));
  on("f-hasta", "change", change((e) => { state.hasta = Number(e.target.value) || null; }));
  on("f-m2", "change", change((e) => { state.m2 = Number(e.target.value) || null; }));
  on("f-dorm", "change", change((e) => { state.dorm = e.target.value; }));
  on("f-renta", "change", change((e) => { state.rentaMin = Number(e.target.value); }));
  on("f-verif", "change", change((e) => { state.soloVerif = e.target.checked; }));
  on("f-renta-act", "change", change((e) => { state.soloRenta = e.target.checked; }));
  on("f-refac", "change", change((e) => { state.soloRefac = e.target.checked; }));
  on("f-amob", "change", change((e) => { state.soloAmob = e.target.checked; }));
  on("f-ingreso", "change", change((e) => { state.ingreso = Number(e.target.value) || null; }));
  // "Avisame cuando entren propiedades como estas": pasa los filtros de la lista (y lo que se escribió en el buscador)
  // al formulario de alertas.
  const alDesdeLista = (e) => {
    if (!al) return;
    e.preventDefault();
    const b = state.q ? interpretarBusqueda(state.q) : null;
    const tipo = (b && b.tipo) || (state.q ? "" : state.tipo || "");
    let dorms = state.dorm === "" || state.dorm == null ? [] : [Number(state.dorm)];
    if (b && b.dorms.length) dorms = b.dorms;
    if (tipo === "terreno") dorms = [];
    const barrios = b && b.barrios.length ? b.barrios : state.barrio ? [state.barrio] : alLeer().barrios;
    const max = b && b.precioMax ? (state.hasta ? Math.min(state.hasta, b.precioMax) : b.precioMax) : state.hasta || null;
    alSet({ tipo, barrios, dorms, min: (b && b.precioMin) || null, max });
    alUpd();
    al.scrollIntoView({ behavior: "smooth", block: "start" });
    const t = $("al-ok"); if (t) setTimeout(() => t.focus({ preventScroll: true }), 400);
  };
  on("al-like", "click", alDesdeLista);

  let qt;
  const buscar = (v) => { clearTimeout(qt); state.q = String(v || "").trim().slice(0, 120); limit = PAGE; render(); };
  on("f-q", "input", (e) => { clearTimeout(qt); qt = setTimeout(() => buscar(e.target.value), 350); });
  on("buscador", "submit", (e) => {
    e.preventDefault(); buscar($("f-q").value);
    const s = $("f-sum") || box; if (s) s.scrollIntoView({ block: "start", behavior: "smooth" });
    if (mobile()) $("f-q").blur();
  });

  const clearAll = () => { Object.assign(state, { barrio: "", rentaMin: 0, soloVerif: false, soloRenta: false, soloRefac: false, soloAmob: false, ingreso: null, hasta: null, m2: null, dorm: "", q: "" }); limit = PAGE; render(); };
  document.addEventListener("click", (e) => {
    const t = e.target.closest && e.target;
    if (!t) return;
    const cl = t.closest("[data-clear]");
    if (cl) { if (cl.closest("#f-sum")) M.unset([...$("f-sum").querySelectorAll(".f-chip")], clearAll); else clearAll(); return; }
    const sq = t.closest("[data-setq]");
    if (sq) { buscar(sq.dataset.setq); return; }
    if (t.closest("[data-alq]")) { alDesdeLista(e); return; }
    const u = t.closest("[data-unset]");
    if (u) {
      const k = u.dataset.unset;
      M.unset([u], () => {
        if (k.startsWith("q:")) state.q = quitarParte(state.q, Number(k.slice(2)));
        ({ q: () => (state.q = ""), barrio: () => (state.barrio = ""), hasta: () => (state.hasta = null), m2: () => (state.m2 = null), dorm: () => (state.dorm = ""),
          renta: () => (state.rentaMin = 0), activa: () => (state.soloRenta = false), verif: () => (state.soloVerif = false), refaccionar: () => (state.soloRefac = false), amoblada: () => (state.soloAmob = false), ingreso: () => (state.ingreso = null) })[k]?.();
        limit = PAGE; render();
      });
      return;
    }
    if (t.closest("#more")) {
      const prev = box.children.length;
      limit += PAGE; render();
      M.more([...box.children].slice(prev));
      const first = box.children[prev]; if (first) { const s = first.querySelector("summary"); if (s) s.focus({ preventScroll: true }); }
    }
  });

  on("f-open", "click", () => sheet(!panel.classList.contains("open")));
  on("f-x", "click", () => sheet(false));
  on("f-done", "click", () => { sheet(false); const s = $("f-sum"); if (s) s.scrollIntoView({ block: "center", behavior: "smooth" }); });
  on("f-back", "click", () => sheet(false));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && panel && panel.classList.contains("open")) sheet(false); });
  window.matchMedia("(max-width: 680px)").addEventListener("change", (m) => { if (!m.matches && panel && panel.classList.contains("open")) sheet(false); });

  // "Las mejores de hoy": abre esa propiedad en la lista (quitando filtros que la oculten).
  function openProp(id) {
    const p = byId(id);
    if (!p) return;
    Object.assign(state, { tipo: p.tipo, barrio: "", rentaMin: 0, soloVerif: false, soloRenta: false, soloRefac: false, soloAmob: false, ingreso: null, hasta: null, m2: null, dorm: "", q: "" });
    render(id);
    const el = document.getElementById(id);
    if (el) { el.open = true; el.scrollIntoView({ behavior: "smooth", block: "start" }); }
  }
  on("top", "click", (e) => { const b = e.target.closest("[data-go]"); if (b) openProp(b.dataset.go); });

  // Si volvió con "Ver más" ya tocado, muestra la misma cantidad que antes.
  if (limit > PAGE) render(); else { remember(); }
}
