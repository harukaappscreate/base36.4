#!/bin/bash
# src/bits.c  ->  src/bits.wasm.js   (clang and wasm-ld; only needed after a change of bits.c)
set -e; cd "$(dirname "$0")"; T=$(mktemp -d)
clang --target=wasm32 -O3 -mbulk-memory -msimd128 -ffast-math -nostdlib -Wl,--no-entry -Wl,--strip-all -Wl,-z,stack-size=65536 -o "$T/b.wasm" src/bits.c
echo "// Made from bits.c by ../build_wasm.sh
export default '$(base64 -w0 "$T/b.wasm")';" > src/bits.wasm.js; ls -l "$T/b.wasm" | awk '{print $5 " bytes"}'
