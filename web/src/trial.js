// One small experiment for the page: how many digits can be written with cheap letters only, in this base?
import { decoder, record, search, charset, growth, DEFAULT } from '../../base364.mjs';
let memo = {};
export function trial(source, base, step = () => {}) {
  const src = source.replace(/^\/\/[^\n]*\n/, '').replace(/[^\x00-\x7f]/g, (c) => '\\u' + c.charCodeAt().toString(16).padStart(4, '0'));
  if (memo.src !== src) { const b = []; for (const ch of [...src].reverse()) for (let i = 6; i >= 0; i--) b.push((ch.charCodeAt() >> i) & 1); memo = { src, bits: b }; }
  const C = record(decoder({ ...DEFAULT, base, x0: -2 }), memo.bits), N = C.length; let best = 0;
  for (let start = 0; start < 6 && best < N; start++) { // the 6 places in a letter where the data can begin
    let k = 31; for (let j = 31; j < 63; j++) if (growth(start, j) > growth(start, k)) k = j; // the place of the backtick with the best growth
    const chars = charset(k), codes = []; [...chars, 96].sort((a, b) => a - b).forEach((c, i) => (codes[c] = i));
    for (let x0 = -4; x0 <= 0 && best < N; x0++) best = Math.max(best, search({ C, base, x0, chars, codes, start, cap: 600, free: 24, progress: (i) => step(Math.max(best, i), N) }).reached);
  }
  return { base, reached: best, N };
}
