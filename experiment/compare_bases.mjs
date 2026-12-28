// With an integer base the paths that use only cheap letters die out on the way. With a base that is no integer they live on.
//   node experiment/compare_bases.mjs input.js [base,base,...]
import fs from 'node:fs';
import { decoder, record, search, charset, growth, DEFAULT } from '../base364.mjs';
const src = fs.readFileSync(process.argv[2], 'utf8').replace(/^\/\/[^\n]*\n/, '').replace(/[^\x00-\x7f]/g, (c) => '\\u' + c.charCodeAt().toString(16).padStart(4, '0'));
const bases = (process.argv[3] || '36.2,35.9,35.5,34.5,36,35,34,32,30,28,24,20').split(',').map(Number);
const bits = []; for (const ch of [...src].reverse()) for (let i = 6; i >= 0; i--) bits.push((ch.charCodeAt() >> i) & 1);
for (const base of bases) {
  const C = record(decoder({ ...DEFAULT, base, x0: -2 }), bits); let ok = 0; const reach = [];
  // for each of the 6 places where the data can begin: the backtick with the best growth. The first value is the one from -8 to 0 that got furthest
  for (let start = 0; start < 6; start++) { let k = 31; for (let j = 31; j < 63; j++) if (growth(start, j) > growth(start, k)) k = j; const chars = charset(k), codes = []; [...chars, 96].sort((a, b) => a - b).forEach((c, i) => (codes[c] = i)); let best = 0; for (let x0 = -8; x0 <= 0 && best < C.length; x0++) best = Math.max(best, search({ C, base, x0, chars, codes, start, cap: 2000, free: 24 }).reached); reach.push(best); ok += best === C.length; }
  console.log(`base ${String(base).padEnd(5)} reached the end ${ok}/6   digits reached ${reach.join(' ')} / ${C.length}`);
}
