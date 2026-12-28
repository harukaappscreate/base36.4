// By how much do the ways of writing with only 37 letters multiply with each digit? This makes the table GROWTH in base364.mjs.
// Larger than the base: the paths multiply, on average. Smaller: a dead end sooner or later.
//   node experiment/growth.mjs            calculates the whole table and compares it with the one in base364.mjs
import { charset, growth, step } from '../base364.mjs';

export function calc(start, k) {
  const codes = [...charset(k), 96].sort((a, b) => a - b).map((c, i) => [c, i]).filter(([c]) => c !== 96).map(([, i]) => i);
  const memo = new Map();
  const next = (q) => { let a = memo.get(q); if (!a) { a = []; for (const c of codes) { const r = step(q, c, false); if (r >= 0) a.push(r); } memo.set(q, a); } return a; };
  // moves the number of ways for each state on, digit by digit. After 4 digits (24 bits) the place is the same again, so this takes the 4th root of the growth over 4 digits
  let v = new Map([[(start % 24) * 16777216, 1]]), last = 0, g = 0;
  for (let round = 0; round < 40; round++) {
    let log = 0;
    for (let i = 0; i < 4; i++) {
      const w = new Map(); let sum = 0;
      for (const [q, n] of v) for (const r of next(q)) { w.set(r, (w.get(r) || 0) + n); sum += n; }
      for (const [q, n] of w) w.set(q, n / sum);
      v = w; log += Math.log(sum);
    }
    g = Math.exp(log / 4); if (Math.abs(g - last) < 1e-9) break; last = g;
  }
  return g;
}

let max = 0, diff = 0;
for (let start = 0; start < 6; start++) {
  const row = [];
  for (let k = 31; k < 63; k++) { const g = calc(start, k); row.push(g.toFixed(3)); max = Math.max(max, g); diff = Math.max(diff, Math.abs(g - growth(start, k))); }
  console.log(`start ${start}: ${row.join(' ')}`);
}
console.log(`largest growth ${max.toFixed(3)}   largest difference to the table in base364.mjs ${diff.toFixed(4)}`);
