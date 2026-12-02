// Planilla "Consultas Mejor Compra Córdoba": recibe cada consulta del botón
// "Ver la publicación original" de www.mejorcompracba.com y la agrega como fila.
// Pegar en la planilla: Extensiones > Apps Script. Reemplazar CLAVE por la clave que te pasó Claude.
const CLAVE = "PEGAR_AQUI_LA_CLAVE";

function doPost(e) {
  let d;
  try { d = JSON.parse(e.postData.contents); } catch (err) { return salida("error: formato"); }
  if (!d || d.token !== CLAVE) return salida("error: clave");
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const hoja = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
    hoja.appendRow([
      d.fecha || new Date(), d.nombre || "", "'" + (d.whatsapp || ""), d.codigo || "", d.propiedad || "", d.barrio || "",
      d.tipo || "", d.precio || "", d.descuento || "", d.ficha || "", d.original || "", d.origen || "", "Nuevo", ""
    ]);
  } finally { lock.releaseLock(); }
  return salida("ok");
}

function doGet() { return salida("La planilla de consultas está funcionando."); }
function salida(t) { return ContentService.createTextOutput(t).setMimeType(ContentService.MimeType.TEXT); }
