// Parche que se aplica en el build de Vercel (lo ejecuta build.sh) sobre los archivos de código del sitio.
// Deja el sitio con 10 barrios (suma Alto Alberdi y saca Observatorio, Providencia y San Martín),
// suma una pregunta frecuente que explica las reglas de publicación (10 barrios, 45 días, tope de 100),
// cambia "de lunes a viernes" por "todos los días" y ajusta el texto de la portada.
// Si algún reemplazo no encuentra exactamente el texto esperado, el build falla y producción no cambia.
import { readFileSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";

const BARRIOS = '["Nueva Córdoba", "General Paz", "Centro", "Güemes", "Alberdi", "Alto Alberdi", "Cofico", "Alta Córdoba", "Manantiales", "Docta"]';
const LISTA = "Nueva Córdoba, General Paz, Centro, Güemes, Alberdi, Alto Alberdi, Cofico, Alta Córdoba, Manantiales y Docta";

// reps: [desde, hasta, n]; n = cantidad exacta esperada, o "1+" para al menos una.
function patch(file, marca, reps) {
  let s = readFileSync(file, "utf8");
  if (s.includes(marca)) { console.log(file + ": ya estaba parcheado"); return; }
  for (const [from, to, n = 1] of reps) {
    const c = s.split(from).length - 1;
    const ok = n === "1+" ? c >= 1 : c === n;
    if (!ok) { console.error(`${file}: se esperaban ${n} apariciones y hay ${c} de:\n${from}`); process.exit(1); }
    s = s.split(from).join(to);
  }
  writeFileSync(file, s);
  const chk = spawnSync(process.execPath, ["--check", file], { stdio: "inherit" });
  if (chk.status !== 0) { console.error(file + ": error de sintaxis después del parche"); process.exit(1); }
  console.log(file + ": parche aplicado");
}

patch("assets/core.mjs", '"Alto Alberdi"', [
  ['export const BARRIOS = ["Nueva Córdoba", "General Paz", "Centro", "Alberdi", "Alta Córdoba", "Cofico", "Güemes", "Observatorio", "Providencia", "San Martín", "Docta", "Manantiales"];',
   "export const BARRIOS = " + BARRIOS + ";"],
]);

patch("lib/content.mjs", '"Alto Alberdi":', [
  ['  "Manantiales": "',
   '  "Alto Alberdi": "Alto Alberdi es un barrio residencial al oeste del centro, a continuación de Alberdi, con calles más tranquilas, casas en lote propio y edificios de pocos pisos. Está bien conectado con el centro por las avenidas Colón y Duarte Quirós, y comparte con Alberdi la cercanía a hospitales, facultades y comercios. Sus precios por metro cuadrado suelen estar por debajo de los barrios centrales, por eso lo buscan familias que quieren más metros por el mismo presupuesto y inversores que comparan casas y departamentos chicos para alquilar. Como en todo barrio con mucha construcción antigua, conviene revisar el estado de la propiedad y la documentación antes de ofertar.",\n  "Manantiales": "'],
  ["La lista se revisa de lunes a viernes antes de las 7:30", "La lista se revisa todos los días antes de las 7:30"],
  ['  add("¿Qué significa «Verificada por Martín»?", [',
   '  add("¿Cada cuánto se actualiza la lista y por qué algunas propiedades dejan de aparecer?", [\n' +
   '    esc("La lista se actualiza todos los días a la mañana. Para que sea fácil de recorrer, muestro como máximo 100 oportunidades, en los diez mejores barrios para invertir en Córdoba: ' + LISTA + '."),\n' +
   '    esc("Cada propiedad se muestra hasta 45 días desde que la publico, salvo las que verifiqué en persona. Si hay más de 100 que cumplen el criterio, quedan las de mejor combinación de descuento, rentabilidad estimada y novedad. Las que tienen un dato que parece un error de carga (un descuento mayor al 50% o una rentabilidad bruta estimada mayor al 15%) no se publican hasta que las reviso."),\n' +
   '    esc("Que una propiedad deje de aparecer no siempre significa que se vendió: si te interesó alguna, escribime con su código y te cuento cómo sigue."),\n' +
   '  ]);\n' +
   '  add("¿Qué significa «Verificada por Martín»?", ['],
]);

patch("api/render.js", "en los mejores barrios para invertir en Córdoba", [
  ["Cada mañana reviso los portales y te muestro", "Cada mañana reviso los portales en los mejores barrios para invertir en Córdoba y te muestro", "1+"],
  ["De lunes a viernes, antes de las 7:30", "Todos los días, antes de las 7:30", "1+"],
]);
