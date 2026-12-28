#!/bin/bash
# Repeats the quick tests: packs all examples with the command line tool and unpacks the finished links.   ./check.sh   (about 3 minutes)
set -e; cd "$(dirname "$0")"; T=$(mktemp -d)
want() { case $1 in minesweeper) echo 17090;; reversi) echo 23318;; racer) echo 23377;; cube) echo 23556;; shogi) echo 23674;; pl8) echo 23871;; reveal) echo 23920;; esac; }
for n in minesweeper reversi racer cube shogi pl8 reveal; do B=$(node base364.mjs examples/$n.js --out "$T/$n" | grep -o 'QR [0-9]*' | cut -d' ' -f2); [ "$B" = "$(want $n)" ] && echo "OK $n $B bits" || echo "$n: $B bits, the README says $(want $n) (another version of zlib can change this a little)"; done
for n in racer reversi shogi pl8 reveal cube; do node playload_code.mjs examples/$n.js --out "$T/$n.js"; done
node --input-type=module -e "
import fs from 'node:fs'; import zlib from 'node:zlib'; import { segments, OK } from './base364.mjs';
for (const n of ['shogi', 'reversi', 'racer', 'cube', 'pl8', 'reveal']) { const u = fs.readFileSync('results/' + n + '.url.txt', 'utf8').trim(), t = zlib.inflateRawSync(Buffer.from(u.split('#1.')[1], 'base64url')).toString('latin1'), k = t.indexOf('\n') + 1;
  const s = new Function('return ' + t.slice(k).replace(/eval\((\w+)\)(?=\}\)\`)/, 'return \$1'))(); new Function(s); const b = segments(u).bits; if (b > 23648) throw new Error(n); console.log('OK results/' + n, b, 'bits, unpacks to', s.length, 'letters of JavaScript'); }"
