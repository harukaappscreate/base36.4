#!/usr/bin/env node
// Base36.4: packs a JavaScript program into raw DEFLATE whose base64url text uses only "A-Z 0-9 -" in its long second part.
// The page that opens it only has to do: base64url -> raw DEFLATE -> run as JavaScript. It needs no special decoder.
//
//   node base364.mjs input.js [--prefix start-of-URL] [--base 36.4] [--model '{...}'] [--out name]
//
// No dependencies (Node.js 20 or later). MIT License.
import fs from 'node:fs';
import zlib from 'node:zlib';
import { pathToFileURL } from 'node:url';

export const OK = /^[A-Z0-9-]$/; // 37 of the 64 letters of base64url can be written in the alphanumeric mode of a QR code

// ───────── 1. The decoder (JavaScript that goes into the output)
// raw, cls: regular expressions for the contexts. raw sees the letters as they are; for cls a digit is 1, a letter or _ is 0, signs stay.
export function decoder({ title = '', base, x0, raw, cls, a, w0, div }) {
  return (
    title +
    `(D=>{W={},x=${x0},s='',r=c=1;` + //                        W tables, x the number, s text so far, r range, c bits of the current letter
    `for(d of D[0])for(x=x*${base}+d.charCodeAt(),r*=${base};r>1e7;c>127&&(s=String.fromCharCode(c-128)+s,c=1))` +
    `p=1,c>1||(K=[${[...raw, ...cls].join()}].map((a,i)=>W[[i,,(a.exec(s)+'').replace(i>${raw.length - 1}?/\\w/g:'',e=>e<10|0)]]??=[])),` +
    `k=K.map((a,i)=>[a=a[c]??=[${a},${a}],i,a=a[1]/a[0],p*=a**((W[i]??=[])[c]??=${w0})]),` + //   predict: odds
    `p=r*p/(1+p)|0,b=x<p,` + //                                  the side on which the number lies is the next bit
    `k.map(([a,i,l])=>{W[i][c]+=Math.log(l)*(b-p/r)/${div};a[+b]++;a[1-b]/=a[1-b]+1}),` + // learn
    `c+=c+b,r=b?p:(x-=p,r-p);eval(s)})`
  );
}

// ───────── 2. The encoder runs the same formulas as the decoder and writes down where the number will be compared
export function record(code, bits) {
  const ev = [];
  let n = 0;
  class Done extends Error {}
  const src = code.replace('p=r*p/(1+p)|0,b=x<p', 'p=r*p/(1+p)|0,b=__bit(p,r)').replace('eval(s)', '0');
  if (!src.includes('__bit')) throw new Error('decoder form');
  const digits = { *[Symbol.iterator]() { for (;;) { ev.push(null); yield { charCodeAt: () => 0 }; } } };
  const bit = (p, r) => {
    if (n >= bits.length) throw new Done();
    if (p <= 0 || p >= r) throw new Error('probability out of range');
    const b = bits[n++];
    ev.push([b, p]);
    return b;
  };
  try {
    new Function('__bit', 'D', `return ${src}(D)`)(bit, [digits]);
  } catch (e) {
    if (!(e instanceof Done)) throw e;
  }
  // what every digit has to fulfil: lo <= x < hi, afterwards sub is taken away
  const C = [];
  let info = 0, r = 0;
  for (const e of ev) {
    if (!e) { C.push({ lo: -Infinity, hi: Infinity, sub: 0 }); continue; }
    const q = C[C.length - 1];
    if (e[0]) q.hi = Math.min(q.hi, q.sub + e[1]);
    else { q.lo = Math.max(q.lo, q.sub + e[1]); q.sub += e[1]; }
  }
  while (C.length && C.at(-1).lo === -Infinity && C.at(-1).hi === Infinity) C.pop();
  return C;
}

// ───────── 3. Parts of DEFLATE
class Bits {
  constructor(b = []) { this.b = b; }
  add(v, n) { for (let i = 0; i < n; i++) this.b.push((v >>> i) & 1); }
  code(v, n) { for (let i = n - 1; i >= 0; i--) this.b.push((v >>> i) & 1); }
  bytes() { const o = Buffer.alloc(Math.ceil(this.b.length / 8)); this.b.forEach((x, i) => (o[i >> 3] |= x << (i & 7))); return o; }
}
const LX = [0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0], DX = [0,0,0,0,1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10,11,11,12,12,13,13];
const ORD = [16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15];
const canon = (L) => { const c = Array(17).fill(0); L.forEach((x) => c[x]++); c[0] = 0; const nx = [0]; let k = 0; for (let i = 1; i < 17; i++) nx[i] = k = (k + c[i - 1]) << 1; return L.map((l) => (l ? nx[l]++ : 0)); };
// counts the exact bits of the first block that zlib wrote, so that its "last block" mark can be removed and another block follow
function firstBlock(z) {
  const b = []; for (let i = 0; i < z.length * 8; i++) b.push((z[i >> 3] >> (i & 7)) & 1);
  let p = 0; const g = (n) => { let v = 0; for (let i = 0; i < n; i++) v |= b[p++] << i; return v; };
  const tab = (L) => { const C = canon(L), m = new Map(); L.forEach((l, s) => l && m.set(l * 65536 + C[s], s)); return m; };
  const rd = (m) => { let c = 0, l = 0; for (;;) { c = c * 2 + b[p++]; l++; const s = m.get(l * 65536 + c); if (s !== undefined) return s; } };
  const fin = g(1), t = g(2); if (!fin) throw new Error('stage 1 has more than one block');
  let A, D;
  if (t === 2) { const hl = g(5) + 257, hd = g(5) + 1, hc = g(4) + 4, cl = Array(19).fill(0); for (let i = 0; i < hc; i++) cl[ORD[i]] = g(3); const m = tab(cl), L = []; while (L.length < hl + hd) { const s = rd(m); if (s < 16) L.push(s); else if (s === 16) { const v = L.at(-1); for (let i = g(2) + 3; i--; ) L.push(v); } else for (let i = s === 17 ? g(3) + 3 : g(7) + 11; i--; ) L.push(0); } A = tab(L.slice(0, hl)); D = tab(L.slice(hl)); }
  else { const L = []; for (let i = 0; i < 288; i++) L.push(i < 144 ? 8 : i < 256 ? 9 : i < 280 ? 7 : 8); A = tab(L); D = tab(Array(30).fill(5)); }
  for (;;) { const s = rd(A); if (s === 256) break; if (s > 256) { g(LX[s - 257]); g(DX[rd(D)]); } }
  b.length = p; b[0] = 0; return b;
}
// header of a block in which 62 letters, the backtick and the end mark all have codes of 6 bits
function header(w, chars) {
  const L = Array(257).fill(0); for (const c of chars) L[c] = 6; L[96] = L[256] = 6;
  const s = [...L, 0], q = []; for (let i = 0; i < s.length; ) { let r = 1; while (s[i + r] === s[i]) r++; let k = r; if (s[i] === 0) while (k) { if (k >= 11) { const m = Math.min(k, 138); q.push([18, m - 11, 7]); k -= m; } else if (k >= 3) { q.push([17, k - 3, 3]); k = 0; } else { q.push([0]); k--; } } else { q.push([s[i]]); k--; while (k) { if (k >= 3) { const m = k > 6 && k < 9 ? k - 3 : Math.min(k, 6); q.push([16, m - 3, 2]); k -= m; } else { q.push([s[i]]); k--; } } } i += r; }
  const f = Array(19).fill(0); q.forEach((x) => f[x[0]]++); const cl = huff(f), C = canon(cl); let hc = 19; while (hc > 4 && !cl[ORD[hc - 1]]) hc--;
  w.add(1, 1); w.add(2, 2); w.add(0, 5); w.add(0, 5); w.add(hc - 4, 4); for (let i = 0; i < hc; i++) w.add(cl[ORD[i]], 3); for (const [x, v, n] of q) { w.code(C[x], cl[x]); if (n) w.add(v, n); }
  return canon(L).map((v, i) => (L[i] ? v : undefined)); // letters that are not used (such as \\) are undefined
}
function huff(f) { let h = f.map((w, i) => ({ w, s: [i] })).filter((x) => x.w); const L = f.map(() => 0); if (h.length === 1) { L[h[0].s[0]] = 1; return L; } while (h.length > 1) { h.sort((a, b) => a.w - b.w); const [a, b, ...r] = h; const s = [...a.s, ...b.s]; s.forEach((x) => L[x]++); h = [...r, { w: a.w + b.w, s }]; } return L; }

// ───────── 4. The constraint: 3 bytes = 24 bits = 4 letters of base64url. Goes bit by bit and drops everything outside the 37 letters
const POS = [[2,3,4,5,6,7],[12,13,14,15,0,1],[22,23,8,9,10,11],[16,17,18,19,20,21]]; // which bits make a letter, lowest first
const okv = (v) => v <= 25 || (v >= 52 && v <= 62);
const LAST = POS.map((p) => Math.max(...p));
// state = position x 2^24 + bits so far (those that are done become 0). No constraint while free
export function step(state, code, free) {
  let ph = Math.floor(state / 16777216) % 32, fr = state >= 32 * 16777216, v = state % 16777216;
  for (let i = 5; i >= 0; i--) {
    if ((code >> i) & 1) v |= 1 << ph;
    if (!fr) { const k = LAST.indexOf(ph); if (k >= 0) { let x = 0; POS[k].forEach((t, j) => (x |= ((v >> t) & 1) << j)); if (!okv(x)) return -1; for (const t of POS[k]) v &= ~(1 << t); } }
    if (++ph === 24) { ph = 0; v = 0; fr = free; } // end of a group
  }
  return (fr ? 32 * 16777216 : 0) + ph * 16777216 + (fr ? 0 : v);
}

// ───────── 5. The search: first back from the end, to know where the number may be at each digit; then forward, inside these limits
export function search({ C, base, x0, chars, codes, start, cap = 6000, free = 12, seed = 1, progress }) {
  const N = C.length, L = new Float64Array(N), H = new Float64Array(N), fm = chars[0], fM = chars.at(-1);
  for (let i = N - 1; i >= 0; i--) { let a = C[i].lo, b = C[i].hi; if (i + 1 < N) { a = Math.max(a, (L[i + 1] - fM) / base + C[i].sub - 1e-3); b = Math.min(b, (H[i + 1] - fm) / base + C[i].sub + 1e-3); } L[i] = a; H[i] = b; if (a >= b) return { reached: i }; }
  let Y = [x0], Q = [(32 + (start % 24)) * 16777216]; const PA = [], PD = [], memo = new Map(); let rnd = seed;
  const R = () => ((rnd = (Math.imul(rnd, 1103515245) + 12345) >>> 0) >>> 8) / 16777216; let min = Infinity;
  for (let i = 0; i < N; i++) {
    const { lo, hi, sub } = C[i], nY = [], nQ = [], pa = [], pd = [], seen = new Set();
    for (let j = 0; j < Y.length; j++) { const y = Y[j] * base; for (let c = Math.max(fm, Math.ceil(L[i] - y)); c <= fM && y + c < H[i]; c++) { const code = codes[c]; if (code === undefined || c === 96) continue; const z = y + c; if (!(z >= lo && z < hi)) continue;
      const key = Q[j] * 128 + c + (i < free ? 0.5 : 0); let q = memo.get(key); if (q === undefined) memo.set(key, (q = step(Q[j], code, i < free))); if (q < 0) continue;
      const v = z - sub, id = v + '/' + q; if (seen.has(id)) continue; seen.add(id); nY.push(v); nQ.push(q); pa.push(j); pd.push(c); } }
    if (!nY.length) return { reached: i };
    if (progress && i % 64 === 0) progress(i, N);
    if (nY.length > cap) { for (let a = 0; a < cap; a++) { const b = a + Math.floor(R() * (nY.length - a)); for (const A of [nY, nQ, pa, pd]) [A[a], A[b]] = [A[b], A[a]]; } for (const A of [nY, nQ, pa, pd]) A.length = cap; }
    PA.push(Uint32Array.from(pa)); PD.push(Uint8Array.from(pd)); Y = nY; Q = nQ; if (i > free) min = Math.min(min, Y.length);
  }
  const paths = []; for (let e = 0; e < Math.min(Y.length, 60); e++) { const o = Buffer.alloc(N); for (let i = N - 1, j = e; i >= 0; i--) { o[i] = PD[i][j]; j = PA[i][j]; } paths.push(o); }
  return { reached: N, paths, min };
}

// Moving the place k of the backtick changes which 6-bit codes are lost, and with it how fast the paths multiply
export function charset(k) { const c = []; for (let x = 95; c.length < k; x--) if (x !== 92) c.unshift(x); for (let x = 97; c.length < 62; x++) c.push(x); return c; }
// By how much the allowed ways of writing multiply with each digit, on average. If this is larger than the base, the paths go on.
// Row = bit where the data begins, modulo 6. Column = place of the backtick, 31 to 62. How it is calculated: experiment/growth.mjs
const GROWTH = [
  [36.146,35.664,35.914,35.600,36.013,35.867,36.165,35.936,35.901,35.598,35.854,35.533,35.682,35.662,35.981,35.868,35.859,35.610,35.888,35.545,35.997,35.885,36.213,35.970,35.923,35.816,36.075,35.752,35.867,35.745,36.087,35.982],
  [36.086,35.989,35.922,36.195,36.030,35.989,35.856,36.215,36.154,36.228,36.235,36.408,36.383,36.302,36.238,36.255,36.266,36.105,36.089,36.300,36.173,36.105,36.022,36.153,36.147,36.052,35.991,36.247,36.168,36.205,36.069,36.146],
  [36.072,35.633,36.121,35.665,36.023,35.934,36.449,35.954,36.016,35.633,36.121,35.665,35.777,35.688,36.204,35.945,35.893,35.665,36.222,35.742,36.073,35.970,36.515,36.280,36.068,35.936,36.467,36.011,36.045,35.783,36.328,36.086],
  [36.020,35.797,35.785,36.257,36.090,35.859,35.734,36.144,36.154,36.086,36.075,36.477,36.481,36.384,36.275,36.131,36.127,36.003,35.987,36.421,36.294,36.063,35.936,36.067,36.059,35.861,35.847,36.284,36.239,36.153,36.042,36.072],
  [36.064,35.759,35.911,35.583,36.087,36.262,36.514,36.195,36.265,35.866,36.008,35.691,35.922,35.842,36.062,35.917,35.976,35.799,35.947,35.624,36.124,36.251,36.504,36.428,36.255,36.105,36.295,36.032,36.132,35.919,36.154,36.020],
  [35.982,35.763,35.776,36.033,35.880,35.727,35.531,36.072,36.128,36.229,36.242,36.489,36.491,36.452,36.455,36.231,36.244,36.021,36.030,36.271,36.215,35.986,35.943,36.050,36.074,35.862,35.875,36.157,36.029,36.084,35.899,36.064],
];
export const growth = (start, k) => GROWTH[start % 6][k - 31];

// ───────── 6. Bits in the QR code (versions 27 to 40): the cheapest cuts between alphanumeric and byte mode
const ALN = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ $%*+-./:';
export function segments(url) {
  let A = Infinity, B = Infinity; const T = [];
  for (let i = 0; i < url.length; i++) { const s = i ? Math.min(A, B) : 0, al = ALN.includes(url[i]); T.push([al && i && A <= s + 34 ? 0 : 1, i && B <= s + 40 ? 0 : 1, A, B]); const a = al ? Math.min(A, s + 34) + 11 : Infinity; B = Math.min(B, s + 40) + 16; A = a; }
  const seg = []; let m = A < B ? 0 : 1, e = url.length; for (let i = url.length - 1; i >= 0; i--) if (T[i][m]) { seg.unshift({ mode: m ? 'byte' : 'alphanumeric', data: url.slice(i, e) }); e = i; m = T[i][2] < T[i][3] ? 0 : 1; }
  let bits = 0; for (const { mode, data } of seg) bits += mode === 'byte' ? 20 + 8 * data.length : 17 + (data.length >> 1) * 11 + (data.length & 1) * 6;
  return { segments: seg, bits };
}

// ───────── 7. All together
export const DEFAULT = { raw: ['/\\w*/', '/^/', '/./', '/../', '/.../', '/...../'], cls: ['/../', '/.../', '/...../'], a: '.005', w0: '.09', div: 600 };
export function encode(source, { prefix = '', base = 0, model = DEFAULT, cap = 6000, free = 12, log = () => {}, progress } = {}) {
  let title = ''; const m = /^\/\/[^\n]*\n/.exec(source); if (m) { title = m[0]; source = source.slice(title.length); }
  source = source.replace(/[^\x00-\x7f]/g, (c) => '\\u' + c.charCodeAt().toString(16).padStart(4, '0')); // letters outside ASCII (in strings) become \uXXXX
  const bits = []; for (const ch of [...source].reverse()) for (let i = 6; i >= 0; i--) bits.push((ch.charCodeAt() >> i) & 1);
  const plans = [], s1 = new Map(); for (const B of base ? [base] : [36.5, 36.4, 36.3, 36.2, 36.1, 35.9, 35.5]) for (let k = 31; k < 63; k++) {
    const chars = charset(k), x0 = k > 55 ? -1 : -2, id = B + '/' + x0; if (!s1.has(id)) { const code = decoder({ ...model, title, base: B, x0 }); s1.set(id, { code, b: firstBlock(zlib.deflateRawSync(code + '`', { level: 9, memLevel: 9 })) }); }
    const { code, b } = s1.get(id), w = new Bits(b.slice()), codes = header(w, chars), g = growth(w.b.length, k); if (!base && g - B < 0.03) continue; plans.push({ B, k, x0, chars, codes, w, code, g, est: (w.b.length * 8) / 6 + (5.5 * source.length * 4) / Math.log2(B) }); }
  plans.sort((a, b) => a.est - b.est || b.g - a.g);
  for (const p of plans.slice(0, 12)) {
    const body = p.code.slice(title.length), C = record(body, bits), r = search({ C, base: p.B, x0: p.x0, chars: p.chars, codes: p.codes, start: p.w.b.length, cap, free, progress });
    log(`base ${p.B}  backtick at ${p.k}  growth ${p.g.toFixed(3)}  ${r.paths ? `reached the end (${C.length} digits, never fewer than ${r.min} paths)` : `dead end at digit ${r.reached} of ${C.length}`}`);
    if (!r.paths) continue; const all = [];
    for (const o of r.paths) { const w = new Bits(p.w.b.slice()); for (const c of o) w.code(p.codes[c], 6); w.code(p.codes[96], 6); w.code(p.codes[256], 6); const pad = (8 - (w.b.length % 8)) % 8; for (let v = 0; v < 1 << pad; v++) { const x = new Bits(w.b.slice()); x.add(v, pad); const by = x.bytes(), url = prefix + by.toString('base64url'); all.push({ by, url, o, ...segments(url) }); } }
    all.sort((a, b) => a.bits - b.bits);
    for (const u of all) { const text = p.code + '`' + u.o.toString('latin1') + '`'; let got; try { got = new Function('return ' + text.slice(title.length).replace(';eval(s)})`', ';return s})`'))(); } catch { continue; } if (!got.endsWith(source) || !/^[\s;]*$/.test(got.slice(0, -source.length))) continue;
      if (zlib.inflateRawSync(u.by).toString('latin1') !== Buffer.from(text).toString('latin1')) throw new Error('inflate mismatch');
      return { payload: u.by, url: u.url, bits: u.bits, segments: u.segments, digits: C.length, base: p.B, stage1Bits: p.w.b.length, text }; }
  }
  throw new Error('no way of writing found (raise cap or free, or lower the base)');
}

// ───────── As a command
if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  const a = process.argv.slice(2), opt = (n, d) => { const i = a.indexOf('--' + n); return i < 0 ? d : a.splice(i, 2)[1]; };
  const prefix = opt('prefix', 'HTTPS://KITAO.DEV/playload/#1.'), out = opt('out', 'out'), base = +opt('base', 0), model = JSON.parse(opt('model', 'null')) || DEFAULT;
  if (!a[0]) { console.log("usage: node base364.mjs input.js [--prefix start-of-URL] [--base 36.4] [--model '{...}'] [--out name]"); process.exit(1); }
  const src = fs.readFileSync(a[0], 'utf8'), r = encode(src, { prefix, base, model, log: console.log });
  fs.writeFileSync(out + '.url.txt', r.url); fs.writeFileSync(out + '.segments.json', JSON.stringify(r.segments, null, 1));
  console.log(`payload ${r.payload.length} bytes  URL ${r.url.length} letters  QR ${r.bits} bits (version 40-L holds 23648, ${23648 - r.bits} left)`);
  console.log('segments ' + r.segments.map((s) => `${s.mode} ${s.data.length}`).join(' / '));
}
