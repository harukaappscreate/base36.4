#!/bin/bash
# Builds docs/index.html, docs/run.html and docs/code_tools.js. The node modules go to BUILD_DIR (default: web/node_modules).   ./build.sh
set -e; cd "$(dirname "$0")"; D=${BUILD_DIR:-$PWD}
[ -d "$D/node_modules/@fontsource-variable" ] || (mkdir -p "$D" && cd "$D" && npm install --no-save --no-package-lock esbuild@0.25 pako@2 qrcode@1.5.4 terser@5 @fontsource-variable/atkinson-hyperlegible-next@6 @fontsource-variable/atkinson-hyperlegible-mono@6)
export MODULES=$D/node_modules; node make_data.mjs; node src/build.mjs
