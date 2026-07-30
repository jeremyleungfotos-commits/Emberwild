#!/usr/bin/env sh
set -eu

if ! command -v node >/dev/null 2>&1; then
  echo "Node.js 20 oder neuer wird benötigt."
  exit 1
fi

if [ ! -f dist/index.html ]; then
  echo "Produktions-Build fehlt. Erstelle ihn mit: npm install && npm run build"
  exit 1
fi

node tools/serve.mjs
