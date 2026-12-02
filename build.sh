#!/bin/sh
set -e
[ -n "$1" ] || { echo "falta el SHA del commit"; exit 1; }
B="https://raw.githubusercontent.com/MartinHel446/mejorcompracba-datos/$1"
curl -fsSL "$B/data.json" -o data.json
# Código actualizado del sitio (mejoras para inversores, 10 barrios, filtro Ingresó): reemplaza los archivos del deploy.
for f in api/render.js assets/core.mjs assets/app.mjs lib/content.mjs lib/css.mjs; do
  curl -fsSL "$B/codigo/$f" -o "$f"
  case "$f" in *.js|*.mjs) node --check "$f" ;; esac
done
# Rentabilidad y precio del m² por barrio (página /precios-por-barrio): barrios.json -> lib/barrios-datos.mjs
curl -fsSL "$B/barrios.json" -o /tmp/barrios.json
node -e 'const fs=require("fs");const d=JSON.parse(fs.readFileSync("/tmp/barrios.json","utf8"));if(!Array.isArray(d.barrios)||!d.barrios.length){console.error("barrios.json sin barrios");process.exit(1)}fs.writeFileSync("lib/barrios-datos.mjs","export default "+JSON.stringify(d)+";\n")'
# Librería para guardar las consultas del formulario "Ver la publicación original" (Vercel Blob privado).
npm install --no-save --no-package-lock --no-audit --no-fund @vercel/blob@2.8.2
curl -fsSL "$B/parches/filtro-ingreso.mjs" -o /tmp/filtro-ingreso.mjs
node /tmp/filtro-ingreso.mjs
curl -fsSL "$B/parches/ocho-barrios.mjs" -o /tmp/ocho-barrios.mjs
node /tmp/ocho-barrios.mjs
