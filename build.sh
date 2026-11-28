#!/bin/sh
set -e
[ -n "$1" ] || { echo "falta el SHA del commit"; exit 1; }
B="https://raw.githubusercontent.com/MartinHel446/mejorcompracba-datos/$1"
curl -fsSL "$B/data.json" -o data.json
curl -fsSL "$B/parches/filtro-ingreso.mjs" -o /tmp/filtro-ingreso.mjs
node /tmp/filtro-ingreso.mjs
curl -fsSL "$B/parches/ocho-barrios.mjs" -o /tmp/ocho-barrios.mjs
node /tmp/ocho-barrios.mjs
