#!/usr/bin/env node
// Shorter code for the editor of Playload (at most 3,000 bytes after its own DEFLATE), to copy and paste.
// The same guessing as in base364.mjs. There is no QR code here, so every visible letter from the space to "[" may be used: 60 letters, base 60.
//
//   node playload_code.mjs game.js [--out short.js]        (shorten the program with terser first)
//
// No dependencies (Node.js 20 or later). MIT License.
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';
import { decoder, record, search, DEFAULT } from './base364.mjs';

// The number the editor of Playload shows: bytes after the DEFLATE of the browser. No Blob here: Safari cannot read one in the worker of a page opened from a file
export async function count(text) {
  const z = new CompressionStream('deflate-raw'), w = z.writable.getWriter(), r = z.readable.getReader(); w.write(new TextEncoder().encode(text)).catch(() => {}); w.close().catch(() => {});
  for (let n = 0; ; ) { const { done, value } = await r.read(); if (done) return n; n += value.length; }
}

// Playload looks for tick outside of the packed text. A program that sets a global tick needs no help, for all others one line does it
export const setsTick = (source) => /(^|[;{}\n])\s*tick\s*=[^=]/.test(source) && !/\b(function|let|const|var|class)\s+tick\b|,\s*tick\s*=/.test(source);

export async function shorten(source, { own = setsTick(source), model, thorough = false, progress = () => {} } = {}) {
  const title = /^\/\/[^\n]*\n/.exec(source)?.[0] || '';
  let body = source.slice(title.length).trimEnd().replace(/[^\x00-\x7f]/g, (c) => '\\u' + c.charCodeAt().toString(16).padStart(4, '0'));
  if (!own) body += '\nself.tick=tick';
  const bits = []; for (const ch of [...body].reverse()) for (let i = 6; i >= 0; i--) bits.push((ch.charCodeAt() >> i) & 1);
  const chars = Array.from({ length: 60 }, (_, i) => 32 + i), codes = []; chars.forEach((c, i) => (codes[c] = i));
  if (!model) { // a few settings of the guessing, each kept only if it helps this program
    const size = (m) => { const code = decoder({ ...m, base: 60, x0: -1 }); try { return record(code, bits).length + code.length * 0.7; } catch { return Infinity; } }, more = (g, c) => (m) => ({ ...m, [g]: [...m[g], c] });
    model = DEFAULT; let now = size(model), k = 0; const tries = [more('cls', '/./'), more('cls', '/\\w*/'), more('raw', '/....../'), (m) => ({ ...m, a: '.003' }), (m) => ({ ...m, a: '.01' }), (m) => ({ ...m, w0: '.1' }), (m) => ({ ...m, div: 800 }), (m) => ({ ...m, w0: '.07', div: 900 }), (m) => ({ ...m, raw: m.raw.filter((c) => c !== '/...../') })];
    for (const t of tries) { const m = t(model), n = size(m); if (n < now) { now = n; model = m; } progress((++k / tries.length) * 0.6); }
  }
  const plans = [[60, -1], [60, 0], [59.98, -1], [59.98, 0], [59.95, -1], [59.9, -1], [59.9, 0], [59.8, -1], [59.8, 0], [59.7, -1], [59.6, -1], [59.5, -1]]; let best = null, tried = 0;
  for (const [base, x0] of plans) {
    const plain = decoder({ ...model, base, x0 }); let C; try { C = record(plain, bits); } catch { tried++; continue; } // a guess was so sure that the numbers run out
    const r = search({ C, base, x0, chars, codes, start: 0, cap: 16, free: Infinity, progress: (i, N) => progress(Math.min(1, 0.6 + (0.4 * (tried + i / N)) / 2)) }); tried++;
    for (const o of r.paths || []) {
      const data = o.toString('latin1'); if (data.includes('${')) continue;
      const got = new Function(`return ${plain.replace(';eval(s)})', ';return s})')}\`${data}\``)(); // what the unpacker will really see. In front of the program only spaces and ; are allowed
      if (!got.endsWith(body) || !/^[\s;]*$/.test(got.slice(0, -body.length))) continue;
      const text = title + plain + '`' + data + '`', bytes = await count(text); if (!best || bytes < best.bytes) best = { text, bytes, own };
    }
    if (best && tried > 1 && !thorough) break; // thorough: all ways of ending the number, that wins another byte or two
  }
  if (!best) throw new Error('no way of writing found');
  return best;
}

async function main(a) {
  const i = a.indexOf('--out'), out = i < 0 ? 'short.js' : a.splice(i, 2)[1];
  if (!a[0]) { console.log('usage: node playload_code.mjs game.js [--out short.js]'); process.exit(1); }
  const source = fs.readFileSync(a[0], 'utf8'), before = await count(source), r = await shorten(source);
  console.log(`${before} bytes before, ${r.bytes} bytes packed${r.bytes < before ? '. Paste ' + out + ' into the editor of Playload' : ': the program is better as it is'}`); if (r.bytes < before) fs.writeFileSync(out, r.text);
}
if (import.meta.url === pathToFileURL(process.argv[1] || '').href) main(process.argv.slice(2));
