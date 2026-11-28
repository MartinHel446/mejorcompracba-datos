// Parche que se aplica en el build de Vercel (lo ejecuta build.sh) sobre los archivos de código del sitio.
// Deja el sitio con 8 barrios (suma Alto Alberdi y saca General Paz, Güemes, Observatorio, Providencia y San Martín)
// y suma una pregunta frecuente que explica las reglas de publicación (8 barrios, 45 días, tope de 80).
// Si algún reemplazo no encuentra exactamente el texto esperado, el build falla y producción no cambia.
import { readFileSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";

function patch(file, marca, reps) {
  let s = readFileSync(file, "utf8");
  if (s.includes(marca)) { console.log(file + ": ya tenía los 8 barrios"); return; }
  for (const [from, to, n = 1] of reps) {
    const c = s.split(from).length - 1;
    if (c !== n) { console.error(`${file}: se esperaban ${n} apariciones y hay ${c} de:\n${from}`); process.exit(1); }
    s = s.split(from).join(to);
  }
  writeFileSync(file, s);
  const chk = spawnSync(process.execPath, ["--check", file], { stdio: "inherit" });
  if (chk.status !== 0) { console.error(file + ": error de sintaxis después del parche"); process.exit(1); }
  console.log(file + ": 8 barrios aplicados");
}

patch("assets/core.mjs", '"Alto Alberdi", "Cofico"', [
  ['export const BARRIOS = ["Nueva Córdoba", "General Paz", "Centro", "Alberdi", "Alta Córdoba", "Cofico", "Güemes", "Observatorio", "Providencia", "San Martín", "Docta", "Manantiales"];',
   'export const BARRIOS = ["Nueva Córdoba", "Centro", "Alberdi", "Alto Alberdi", "Cofico", "Alta Córdoba", "Manantiales", "Docta"];'],
]);

patch("lib/content.mjs", '"Alto Alberdi":', [
  ['  "Manantiales": "',
   '  "Alto Alberdi": "Alto Alberdi es un barrio residencial al oeste del centro, a continuación de Alberdi, con calles más tranquilas, casas en lote propio y edificios de pocos pisos. Está bien conectado con el centro por las avenidas Colón y Duarte Quirós, y comparte con Alberdi la cercanía a hospitales, facultades y comercios. Sus precios por metro cuadrado suelen estar por debajo de los barrios centrales, por eso lo buscan familias que quieren más metros por el mismo presupuesto y inversores que comparan casas y departamentos chicos para alquilar. Como en todo barrio con mucha construcción antigua, conviene revisar el estado de la propiedad y la documentación antes de ofertar.",\n  "Manantiales": "'],
  ['  add("¿Qué significa «Verificada por Martín»?", [',
   '  add("¿Cada cuánto se actualiza la lista y por qué algunas propiedades dejan de aparecer?", [\n' +
   '    esc("La lista se actualiza de lunes a viernes a la mañana. Para que sea fácil de recorrer, muestro como máximo 80 oportunidades, en ocho barrios: Nueva Córdoba, Centro, Alberdi, Alto Alberdi, Cofico, Alta Córdoba, Manantiales y Docta."),\n' +
   '    esc("Cada propiedad se muestra hasta 45 días desde que la publico, salvo las que verifiqué en persona. Si hay más de 80 que cumplen el criterio, quedan las de mejor combinación de descuento, rentabilidad estimada y novedad. Las que tienen un dato que parece un error de carga (un descuento mayor al 50% o una rentabilidad bruta estimada mayor al 15%) no se publican hasta que las reviso."),\n' +
   '    esc("Que una propiedad deje de aparecer no siempre significa que se vendió: si te interesó alguna, escribime con su código y te cuento cómo sigue."),\n' +
   '  ]);\n' +
   '  add("¿Qué significa «Verificada por Martín»?", ['],
]);

// Texto de la portada: aclara que se revisan solo los mejores barrios para invertir.
{
  const f = "api/render.js", s = readFileSync(f, "utf8");
  const de = "Cada mañana reviso los portales y te muestro", a = "Cada mañana reviso los portales en los mejores barrios para invertir en Córdoba y te muestro";
  if (s.includes(a)) console.log(f + ": la portada ya tenía el texto");
  else {
    const c = s.split(de).length - 1;
    if (c < 1) { console.error(f + ": no encontré el texto de la portada:\n" + de); process.exit(1); }
    writeFileSync(f, s.split(de).join(a));
    const chk = spawnSync(process.execPath, ["--check", f], { stdio: "inherit" });
    if (chk.status !== 0) { console.error(f + ": error de sintaxis después del parche"); process.exit(1); }
    console.log(f + ": texto de portada aplicado (" + c + ")");
  }
}
