// Shorter code for the editor of Playload: shorten with terser, pack, and run a program for the comparison. Loaded only when it is needed
import { minify } from 'terser';
import { createEngine } from '../vendor/playload/engine.js';
import { compileScore } from '../vendor/playload/sound.js';
import { chars } from '../vendor/playload/chars.js';
import { count, shorten } from '../../playload_code.mjs';
import { bits, heat, hunt, variables } from './rename.js';
const post = self.postMessage.bind(self), clock = performance.now.bind(performance), presets = chars.map((ch, i) => ({ ch, rows: [1, 2, 3, 4, 5, 6, 7, 8].map((k) => (i * 37 * k + (i >> 3) * k) & 255), ink: 1 + (i % 7), paper: 0 }));

const plain = (s) => s.trimEnd().replace(/[^\x00-\x7f]/g, (c) => '\\u' + c.charCodeAt().toString(16).padStart(4, '0')), codes = (s) => Uint8Array.from(s, (c) => c.charCodeAt(0));

// Goes on until the page stops it. Tells the page about every better version
function search({ text, seed }) {
  const g = hunt(text, seed), start = clock(); let r = g.next(), told = Infinity, note = null; if (r.done) return post({ error: 'no names' }); const first = r.value.best;
  onmessage = ({ data }) => { note = data; }; const line = new MessageChannel(); line.port1.onmessage = turn; turn();
  function turn() {
    const t0 = clock(), t = (t0 - start) / 1000, warm = 1.3 * Math.exp(-(t % 180) / 40); let v; do { v = g.next({ warm, ...note }).value; note = null; } while (clock() - t0 < 120);
    const m = { tries: v.tries, best: v.best, first }; if (v.best < told - 0.01) { told = v.best; const s = v.text(); m.names = v.names; m.text = s; m.cost = heat(s); } post({ at: m }); line.port2.postMessage(0);
  }
}

async function make(source) {
  const list = [{ kind: 'as', text: source, bytes: await count(source) }], title = /^\s*(\/\/ *@title[^\n]*)\n/.exec(source)?.[1];
  const r = await minify(source, { parse: { bare_returns: true }, ecma: 2020, compress: { ecma: 2020, passes: 3, toplevel: true, top_retain: ['tick'] }, mangle: { toplevel: true, reserved: ['tick'] }, format: { ecma: 2020, comments: false } });
  const text = (title ? title + '\n' : '') + r.code, bytes = await count(text); if (bytes < list[0].bytes) list.push({ kind: 'min', text, bytes });
  const from = [text]; if (list[0].bytes < bytes * 1.05) from.push(source); // code that was short already is sometimes easier to guess than what terser makes of it
  let last = 0, best = null; for (const [i, s] of from.entries()) { let p; try { p = await shorten(s, { progress: (x) => { const t = clock(); if (t - last > 120) { last = t; post({ at: (i + x) / from.length }); } } }); } catch { continue; } if (!best || p.bytes < best.bytes) best = { ...p, from: s }; }
  if (best) { const top = /^\/\/[^\n]*\n/.exec(best.from)?.[0] || '', body = plain(best.from.slice(top.length)); list.push({ kind: 'pack', text: best.text, bytes: best.bytes, top, body, cost: heat(codes(body)), loose: variables(body)?.loose.length || 0 }); } return list;
}

// Runs the program without a screen: the same random numbers, the same clock and the same buttons every time
function run({ source, seed, frames }) {
  for (const n of ['fetch', 'XMLHttpRequest', 'WebSocket', 'EventSource', 'WebTransport', 'importScripts', 'indexedDB', 'caches', 'Worker', 'BroadcastChannel', 'postMessage']) try { Object.defineProperty(self, n, { value: undefined }); } catch { /* fixed by the browser */ }
  let z = seed, now = 1e6, h = 2166136261; const start = clock(), out = [], Day = Date, mix = (v) => { h = Math.imul(h ^ v, 16777619); };
  Math.random = () => (z = (Math.imul(z, 1664525) + 1013904223) >>> 0) / 4294967296; performance.now = () => (now += 0.01); self.Date = class extends Day { constructor(...a) { a.length ? super(...a) : super(now); } static now() { return Math.floor(now); } };
  const e = createEngine(presets, compileScore); let f = 0;
  try {
    const tick = new Function(...Object.keys(e.api), source + '\n;return typeof tick==="function"?tick:null;')(...Object.values(e.api)); if (!tick) throw new Error('Define function tick()');
    z = seed; let k = seed, m = 0;
    for (; f < frames && clock() - start < 9000; f++) { if (f % 9 === 0) { k = (Math.imul(k, 1103515245) + 12345) >>> 0; m = (k >>> 16) & 63; } e.input(m); e.step(tick); now += 1000 / 60; const p = e.pixels; for (let i = 0; i < p.length; i++) mix(p[i]); for (const c of JSON.stringify(e.sounds())) mix(c.charCodeAt()); if (f % 20 === 19) out.push(h); }
  } catch (x) { return { out, frames: f, error: String(x?.message ?? x).slice(0, 160) }; }
  return { out, frames: f };
}
onmessage = async ({ data: q }) => { if (q.job === 'hunt') return search(q); try { if (q.job === 'pack') { const p = await shorten(q.source, { thorough: q.thorough }), body = plain(q.source.replace(/^\/\/[^\n]*\n/, '')); return post({ done: { text: p.text, bytes: p.bytes, cost: heat(codes(body)) } }); } post({ done: q.job === 'run' ? run(q) : await make(q.source) }); } catch (x) { post({ error: String(x?.message ?? x).slice(0, 200) }); } };
