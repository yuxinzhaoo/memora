#!/bin/sh
set -e
cd "$(dirname "$0")"
umask 077
if ! command -v node >/dev/null && [ -s "$HOME/.nvm/nvm.sh" ]; then
  . "$HOME/.nvm/nvm.sh"
fi
if curl --noproxy '*' -fsS --max-time 2 -H 'X-Remeber: 1' http://127.0.0.1:8765/config 2>/dev/null | grep -q '"memora-local"'; then
  echo "Memora 已在运行 http://127.0.0.1:8765/"
  exit 0
fi
if [ -f scripts/build-local.mjs ] && { [ ! -f dist/web/server.js ] || [ ! -f dist/memora.cjs ]; }; then
  if [ ! -x node_modules/.bin/esbuild ]; then npm ci; fi
  npm run build:local
fi
echo "请保持此终端开启，等 Ready 后访问 http://127.0.0.1:8765/"
exec node dist/memora.cjs ui
