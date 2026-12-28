# The page

`./build.sh` makes `../docs/index.html`, `../docs/run.html` and `../docs/code_tools.js` from `src/`. They ask no other server for anything. `code_tools.js` (terser and the comparison) is loaded only when somebody makes code shorter.

- `make_data.mjs` unpacks the six links of `../results/`, packs the same programs in the usual way, and writes `src/data.json`.
- `src/worker.js` runs `../base364.mjs` in the browser, unchanged. `src/node_shim.js` stands in for the few parts of Node.js that it uses.
- `src/code_worker.js` runs terser and `../playload_code.mjs`, and runs a program for the comparison, with two files of Playload from `vendor/playload/`.
- `src/rename.js` gives variables other names of one letter and keeps what packs better. `src/bits.c` counts the bits; `build_wasm.sh` turns it into `src/bits.wasm.js` (clang).
- `src/run.js` is the simple reading page. A program from a link starts only after a click, in an `iframe` with `sandbox="allow-scripts"` and a content security policy without network.
- `src/text.js` holds every word, in English and Japanese.
- `film.py` and `film_search.py` make the pictures of the README (Playwright, ffmpeg).
