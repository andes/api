#!/usr/bin/env bash
# Corre el harness dentro de la imagen del api (Alpine + Chromium + las fuentes de producción) con el código del
# repo montado, así un cambio de estilos se mide sin reconstruir la imagen.
#
#   scripts/pdf-harness/docker.sh <dir-salida> [filtro...]
#
# La imagen se construye una vez con: docker build -t andes-api-pdf:harness .
# (reconstruir solo si cambian package.json, el Dockerfile o docker/fonts).
set -euo pipefail

OUT="${1:?uso: docker.sh <dir-salida> [filtro...]}"
shift
REPO="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
mkdir -p "$OUT"
OUT="$(cd "$OUT" && pwd)"

# -v /usr/src/api/node_modules: deja las dependencias Linux de la imagen en lugar de las del host.
docker run --rm -e NODE_ENV=development \
    -v "$REPO:/usr/src/api" -v /usr/src/api/node_modules -v "$OUT:/out" \
    "${PDF_HARNESS_IMAGE:-andes-api-pdf:harness}" \
    npx ts-node --transpile-only scripts/pdf-harness/run.ts --out /out "$@" 2>&1 | grep -E '^(ok|FAIL)'
