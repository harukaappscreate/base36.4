# The page

`./build.sh` makes `../docs/index.html` and `../docs/run.html` from `src/`. Both are single files that ask no server for anything.

- `make_data.mjs` unpacks the six links of `../results/`, packs the same programs in the usual way, and writes `src/data.json`.
- `src/worker.js` runs `../base364.mjs` in the browser, unchanged. `src/node_shim.js` stands in for the few parts of Node.js that it uses.
- `src/run.js` is the simple reading page. A program from a link starts only after a click, in an `iframe` with `sandbox="allow-scripts"` and a content security policy without network.
- `src/text.js` holds every word, in English and Japanese.
- `film.py` makes the pictures of the README (Playwright, ffmpeg).
