import QR from 'qrcode/lib/core/qrcode.js';
import D from './data.json';
import { TEXT } from './text.js';
import { decoder, segments, DEFAULT } from '../../base364.mjs';
const $ = (i) => document.getElementById(i), calm = matchMedia('(prefers-reduced-motion:reduce)').matches, ALL = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_', dear = (c) => !/[A-Z0-9-]/.test(c);
const RUN = 'HTTPS://HARUKAAPPSCREATE.GITHUB.IO/base36.4/run.html#';
let want = 'qr', L = TEXT.en, game = D.games[0], ours = false, made = null;
for (const g of D.games) { g.oursDear = [...g.ours].filter(dear).length; g.plainDear = [...g.plain].filter(dear).length; }

// ---------- QR codes. Every module is a whole number of pixels
const make = (url) => { try { return QR.create(segments(url).segments, { errorCorrectionLevel: 'L' }); } catch { return null; } };
const kept = new Map(), code = (url) => { if (!kept.has(url)) { if (kept.size > 12) kept.clear(); kept.set(url, make(url)); } return kept.get(url); };
function drawQR(cv, q, room, px = 0) { // room: CSS pixels. Without q: only the three corners of an empty code
  const n = q ? q.modules.size : 177, m = 4, all = n + 2 * m, dpr = devicePixelRatio || 1, k = px || Math.max(1, Math.floor((room * dpr) / all)), g = cv.getContext('2d');
  cv.width = cv.height = all * k; if (!px) cv.style.width = cv.style.height = (all * k) / dpr + 'px';
  g.fillStyle = '#fff'; g.fillRect(0, 0, cv.width, cv.height); g.fillStyle = q ? '#000' : '#aebfba';
  if (q) for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { if (q.modules.data[y * n + x]) g.fillRect((x + m) * k, (y + m) * k, k, k); }
  else for (const [x, y] of [[0, 0], [n - 7, 0], [0, n - 7]]) { g.fillRect((x + m) * k, (y + m) * k, 7 * k, 7 * k); g.fillStyle = '#fff'; g.fillRect((x + m + 1) * k, (y + m + 1) * k, 5 * k, 5 * k); g.fillStyle = '#aebfba'; g.fillRect((x + m + 2) * k, (y + m + 2) * k, 3 * k, 3 * k); }
  if (!q) { g.fillStyle = '#465955'; g.font = `600 ${Math.round(all * k * 0.074)}px Read,sans-serif`; g.textAlign = 'center'; g.fillText(L.long, cv.width / 2, cv.height / 2); }
  return cv;
}
let shown = ''; const room = () => Math.min(innerWidth, innerHeight) - 8;
const large = (url) => { shown = url; drawQR($('dq'), code(url), room()); $('dq').setAttribute('aria-label', L.oq); $('dlg').showModal(); };

// ---------- the wall: every letter of the link, the expensive ones marked
const W = $('wall'), wg = W.getContext('2d'); let cells = [], cols = 0, cw = 0, ch = 0, raf = 0;
function lay() {
  const w = W.clientWidth || W.parentElement.clientWidth, dpr = Math.min(devicePixelRatio || 1, 3), want = w < 600 ? 6.2 : w < 1000 ? 8 : 9.1; cols = Math.floor(w / want); cw = Math.floor((w * dpr) / cols); ch = Math.round(cw * 1.42);
  const rows = Math.ceil(4040 / cols); W.width = cw * cols; W.height = ch * rows; W.style.height = (W.clientWidth * W.height) / W.width + 'px'; wg.font = `600 ${Math.round(cw * 1.42)}px Code,monospace`; wg.textAlign = 'center'; wg.textBaseline = 'middle';
  const t = text(); cells = Array.from({ length: cols * rows }, (_, i) => t[i] || ''); cells.forEach((c, i) => cell(i, c));
}
const text = () => (ours ? game.ours : game.plain);
function cell(i, c) { const x = (i % cols) * cw, y = Math.floor(i / cols) * ch, d = c && dear(c); wg.fillStyle = d ? '#8a1f5c' : '#dce7e4'; wg.fillRect(x, y, cw, ch); if (c) { wg.fillStyle = d ? '#fff' : '#12211f'; wg.fillText(c, x + cw / 2, y + ch * 0.54); } }
function change() { // letter by letter, in a loose order from the beginning to the end
  cancelAnimationFrame(raf); const t = text(), todo = []; cells.forEach((c, i) => { const n = t[i] || ''; if (n !== c) todo.push([i, n, (i / cells.length) * 700 + Math.abs(Math.sin(i * 12.9898) * 43758.5) % 1 * 500]); });
  const put = ([i, n]) => { cells[i] = n; cell(i, n); }; if (calm) return todo.forEach(put); todo.sort((a, b) => a[2] - b[2]); const t0 = performance.now(); let k = 0;
  const go = (now) => { while (k < todo.length && todo[k][2] <= now - t0) put(todo[k++]); if (k < todo.length) raf = requestAnimationFrame(go); }; raf = requestAnimationFrame(go);
}
function state(anim) {
  $('usual').setAttribute('aria-pressed', !ours); $('ours').setAttribute('aria-pressed', ours); $('sum').innerHTML = L.sum(game, ours);
  const url = D.prefix + game.ours, wide = innerWidth > 900 ? Math.min(430, innerWidth * 0.36) : Math.min(innerWidth - 32, 430); drawQR($('qr'), ours ? code(url) : null, wide); $('qr').setAttribute('aria-label', ours ? L.qr(game.name) : L.noqr); $('qrc').textContent = ours ? L.fits : L.not;
  [...$('games').children].forEach((b, i) => b.setAttribute('aria-pressed', D.games[i] === game)); $('play').href = url; W.setAttribute('aria-label', L.wall(game.name, ours, ours ? game.oursDear : game.plainDear, text().length)); anim ? change() : lay();
}
D.games.forEach((g) => { const b = document.createElement('button'); b.textContent = g.name; b.onclick = () => { touched = true; game = g; ours = true; state(1); }; $('games').append(b); });
let touched = false; $('usual').onclick = () => { touched = true; ours = false; state(1); }; $('ours').onclick = () => { touched = true; ours = true; state(1); }; $('big').onclick = () => large(D.prefix + game.ours); $('shut').onclick = () => $('dlg').close(); $('dlg').onclick = (e) => e.target === $('dlg') && $('dlg').close();

// ---------- the worker
let wk = null, jobs = 0; const wait = new Map();
function ask(q, on) { if (!wk) { wk = new Worker(URL.createObjectURL(new Blob(['@@WORKER@@'], { type: 'text/javascript' }))); wk.onmessage = ({ data: m }) => { const w = wait.get(m.id); if (w) { w(m); if (m.done || m.error) wait.delete(m.id); } }; } const id = ++jobs; wait.set(id, on); wk.postMessage({ id, ...q }); }

// ---------- try a base
const tries = D.tries.map((t) => ({ ...t })); let trying = null;
function bars() { $('bars').replaceChildren(...[...(trying ? [trying] : []), ...tries].map((r) => { const li = document.createElement('li'), b = document.createElement('b'), i = document.createElement('i'), s = document.createElement('span'); b.textContent = r.base; i.style.setProperty('--w', (100 * r.reached) / r.N + '%'); s.textContent = r === trying ? L.busy(r.reached, r.N) : L.bar(r); if (r.reached >= r.N) li.className = 'ok'; li.append(b, i, s); return li; })); }
$('try').onsubmit = (e) => { e.preventDefault(); const base = Math.round(+$('b').value * 100) / 100; if (!(base >= 16 && base <= 40) || trying) return; const old = tries.findIndex((t) => t.base === base); if (old >= 0) tries.splice(old, 1); trying = { base, reached: 0, N: 3500 }; bars(); const b = $('try').querySelector('button'); b.disabled = true;
  ask({ job: 'try', source: D.examples.racer, base }, (m) => { if (m.at !== undefined) { trying.reached = m.at; trying.N = m.N; return bars(); } trying = null; b.disabled = false; if (m.done) tries.unshift(m.done); if (tries.length > 7) tries.length = 7; bars(); }); };

// ---------- pack your own
const where = () => document.querySelector('[name=w]:checked')?.value, prefix = () => ({ p: D.prefix, r: RUN, o: $('pre').value.trim() })[where()], setWhere = (v) => { document.querySelector(`[name=w][value=${v}]`).checked = true; $('pre').hidden = v !== 'o'; };
// Only what can be used: the drawing with plants is no game for Playload, so it is not offered for the shorter code
const samples = () => { const was = $('ex').value || 'racer', code = want === 'code', list = Object.keys(D.examples).filter((k) => !code || k !== 'plants'), now = list.includes(was) ? was : 'racer'; $('ex').replaceChildren(...list.map((k) => new Option(code ? L.ex[k].replace(/ ?[(（].*/, '') : L.ex[k], k))); $('ex').value = now; if (code && $('src').value === D.examples.plants) load(); };
$('pre').value = 'HTTPS://EXAMPLE.COM/#';
const radio = (v) => document.querySelector(`[name=w][value=${v}]`), fits = () => { // a game for Playload needs Playload, and the drawing with plants needs an empty page
  const s = $('src').value, game = /^\s*\/\/ *@title/.test(s), plants = s === D.examples.plants; radio('r').disabled = game; radio('p').disabled = plants; if (game && where() !== 'o') setWhere('p'); if (plants && where() !== 'o') setWhere('r'); $('nr').textContent = game ? L.needP : ''; $('np').textContent = plants ? L.needR : ''; };
const load = () => { $('src').value = D.examples[$('ex').value]; fits(); }; $('src').oninput = fits; $('ex').onchange = load; document.querySelectorAll('[name=w]').forEach((r) => (r.onchange = () => setWhere(r.value)));
function result() { if (!made) return; const { usual: u, ours: o } = made, best = o.bits < u.bits ? o : u, q = code(best.url); $('out').hidden = want !== 'qr'; $('oq').parentElement.hidden = !q; if (q) drawQR($('oq'), q, Math.min(430, innerWidth - 32)); $('oq').setAttribute('aria-label', L.oq); $('res').innerHTML = o.error ? L.fail : L.res(u.bits, o.bits, q?.version); $('ol').href = made.best = best.url; $('save').hidden = $('obig').hidden = !q; }
$('f').onsubmit = (e) => { e.preventDefault(); const source = $('src').value.replace(/\r/g, '').trim(), S = $('state'); if (!source) { S.textContent = L.empty; return; } try { new Function(source); } catch (x) { S.textContent = L.bad + x.message; return; }
  $('go').disabled = true; S.textContent = L.first;
  if (want === 'code') { halt(); codes = prey = null; $('cout').hidden = $('hunt').hidden = true; if (!/\btick\b/.test(source)) { S.textContent = L.notick; $('go').disabled = false; return; } shorter(source, S).then(() => { S.textContent = ''; listCodes(); $('cout').hidden = want !== 'code'; $('cout').scrollIntoView({ block: 'nearest', behavior: calm ? 'auto' : 'smooth' }); }, (x) => { S.textContent = x.message; }).finally(() => { $('go').disabled = false; }); return; }
  $('out').hidden = true; ask({ job: 'pack', source, prefix: prefix() }, (m) => { if (m.at !== undefined) S.textContent = L.packing(Math.round((100 * m.at) / m.N)); if (m.error) { S.textContent = m.error; $('go').disabled = false; } if (m.done) { made = m.done; if (made.ours.error) made.ours.bits = Infinity; S.textContent = ''; $('go').disabled = false; result(); $('out').scrollIntoView({ block: 'nearest', behavior: calm ? 'auto' : 'smooth' }); } }); };
$('copy').onclick = async () => { await copy(made.best); $('copy').textContent = L.copied; setTimeout(() => ($('copy').textContent = L.copy), 1600); }; $('obig').onclick = () => large(made.best);
$('save').onclick = () => { const c = drawQR(document.createElement('canvas'), code(made.best), 0, 7), a = document.createElement('a'); a.download = 'qr.png'; a.href = c.toDataURL('image/png'); a.click(); };

// ---------- shorter code for the editor of Playload
let codes = null, checked = null, tools = null; const LIMIT = 3000;
const mode = (m) => { want = m; samples(); $('mq').setAttribute('aria-pressed', m === 'qr'); $('mc').setAttribute('aria-pressed', m === 'code'); $('wh').hidden = m !== 'qr'; $('go').textContent = m === 'qr' ? L.go : L.goc; $('rules').textContent = m === 'qr' ? L.rules : L.rulesc; $('wanth').textContent = m === 'qr' ? L.mqh : L.mch; $('out').hidden = m !== 'qr' || !made; $('cout').hidden = m !== 'code' || !codes; $('hunt').hidden = m !== 'code' || !prey; $('state').textContent = ''; };
$('mq').onclick = () => mode('qr'); $('mc').onclick = () => mode('code');
const load2 = () => (tools ??= new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'code_tools.js'; s.onload = () => ok(URL.createObjectURL(new Blob([self.CODE_WORKER], { type: 'text/javascript' }))); s.onerror = () => { tools = null; no(new Error(L.noload)); }; document.head.append(s); }));
const once = (url, q, on, limit) => new Promise((ok, no) => { const w = new Worker(url), t = setTimeout(() => { w.terminate(); no(new Error(L.slow)); }, limit); w.onmessage = ({ data: m }) => { if (m.at !== undefined) return on(m.at); clearTimeout(t); w.terminate(); m.done ? ok(m.done) : no(new Error(m.error)); }; w.onerror = (e) => { clearTimeout(t); w.terminate(); no(new Error(e.message)); }; w.postMessage(q); });
// How far the picture and the sound of a program are the same as in the code that was pasted. 0: not the same
async function same(url, text, i, seed) { const m = same.mine[i], r = await once(url, { job: 'run', source: text, seed, frames: 600 }, () => {}, 20000), n = Math.min(r.out.length, m.out.length); return r.error || r.out.slice(0, n).join() !== m.out.slice(0, n).join() ? 0 : n; }
async function shorter(source, S) {
  const url = await load2(); codes = (await once(url, { job: 'make', source }, (x) => (S.textContent = L.packing(Math.round(100 * x))), 120000)).sort((a, b) => a.bytes - b.bytes); checked = null; S.textContent = L.checking;
  const run = (text, seed) => once(url, { job: 'run', source: text, seed, frames: 600 }, () => {}, 20000); const mine = same.mine = [await run(source, 3), await run(source, 77)];
  if (mine.some((r) => r.error)) checked = { error: mine.find((r) => r.error).error }; else { let frames = 600; for (const c of codes) { if (c.kind === 'as') continue; for (const [i, seed] of [[0, 3], [1, 77]]) { const n = await same(url, c.text, i, seed); if (!n) c.wrong = true; else frames = Math.min(frames, n * 20); } } checked = { frames }; }
}
function listCodes() {
  if (!codes) return; const as = codes.find((c) => c.kind === 'as'), fine = codes.filter((c) => !c.wrong && c.bytes <= as.bytes), best = fine[0], good = fine.filter((c) => c === best || c.kind !== 'pack'), over = best.bytes - LIMIT;
  $('chead').innerHTML = best === as ? L.cnone(as.bytes) : L.cgot(as.bytes, best.bytes) + ' ' + (over > 0 ? L.cover(over) : as.bytes > LIMIT ? L.cfits : '');
  $('clist').replaceChildren(...good.map((c) => { const li = document.createElement('li'), a = document.createElement('span'), s = document.createElement('small'), b = document.createElement('b'); if (c === best) li.className = 'best'; a.textContent = L.ck[c.kind][0]; s.textContent = L.ck[c.kind][1]; a.append(s); b.textContent = L.bytes(c.bytes); li.append(a, b);
    if (c.kind !== 'as') { const k = document.createElement('button'); k.type = 'button'; k.className = c === best ? 'main' : 'quiet'; k.textContent = L.ccopy; k.onclick = async () => { await copy(c.text); k.textContent = L.copied; setTimeout(() => (k.textContent = L.ccopy), 1600); }; li.append(k); } else li.append(document.createElement('span')); return li; }));
  open_();
  $('ccheck').textContent = !checked ? '' : checked.error ? L.cerr(checked.error) : L.csame(checked.frames) + (codes.some((c) => c.wrong) ? ' ' + L.cwrong : ''); $('chow').innerHTML = best === as ? '' : L.chow;
}

// ---------- even smaller: other names, for as long as you like, and everything can be seen
let prey = null, team = [], hc = {}; const now = () => performance.now(), HW = $('hwall'), hg = HW.getContext('2d'), mixc = (t) => { const a = [220, 231, 228], b = [138, 31, 92]; return `rgb(${a.map((x, i) => Math.round(x + (b[i] - x) * t))})`; };
function open_() { // called whenever there is a new list of codes
  const c = codes?.find((x) => x.kind === 'pack' && !x.wrong); if (!c || (prey && prey.code === c)) return hunt_(); halt(); prey = { code: c, top: c.top, text: c.body, cost: c.cost, bytes: c.bytes, start: c.bytes, won: 0, real: { bytes: c.bytes, won: 0, text: c.body }, points: [[0, c.bytes]], time: 0, tries: 0, fresh: new Map(), can: c.loose > 1 }; hunt_(); $('hunt').hidden = want !== 'code'; layWall(); say();
}
const hunt_ = () => { if (!prey) return; $('hgo').textContent = team.length ? L.hstop : prey.time ? L.hmore : L.hstart; $('hgo').hidden = !prey.can; HW.setAttribute('aria-label', L.hw); $('hline').setAttribute('aria-label', L.hchart); if (!prey.busy) $('hsay').textContent = prey.can ? (prey.last ? L.hlast(prey.last) : '') : L.hnone; say(); };
function layWall() { const w = HW.clientWidth || HW.parentElement.clientWidth; if (!w || !prey) return; const dpr = Math.min(devicePixelRatio || 1, 3), n = Math.floor(w / (w < 600 ? 6.2 : w < 1000 ? 8 : 9.1)), cw = Math.floor((w * dpr) / n), ch = Math.round(cw * 1.42); hc = { n, cw, ch }; HW.width = cw * n; HW.height = ch * Math.ceil(prey.text.length / n); HW.style.height = (HW.clientWidth * HW.height) / HW.width + 'px'; hg.font = `600 ${Math.round(cw * 1.42)}px Code,monospace`; hg.textAlign = 'center'; hg.textBaseline = 'middle'; paint(); }
function letter(i, glow = 0) { const { n, cw, ch } = hc, x = (i % n) * cw, y = Math.floor(i / n) * ch, t = Math.min(1, Math.sqrt(prey.cost[i] / 11)), c = prey.text[i]; hg.fillStyle = mixc(t); hg.fillRect(x, y, cw, ch); hg.fillStyle = t > 0.52 ? '#fff' : '#12211f'; if (c > ' ') hg.fillText(c, x + cw / 2, y + ch * 0.54); if (glow > 0.01) { hg.globalAlpha = glow; hg.fillStyle = '#fff'; hg.fillRect(x, y, cw, ch); hg.fillStyle = '#12211f'; hg.fillText(c, x + cw / 2, y + ch * 0.54); hg.globalAlpha = 1; } }
const paint = () => { for (let i = 0; i < prey.text.length; i++) letter(i); };
function say() { // the number and the line
  const p = prey, n = Math.round(p.bytes), t = p.time / 1000; $('hnum').innerHTML = `${n.toLocaleString('en-US')}<small>${L.hbytes(p.start - n)}</small>`;
  const S = $('hline'), w = S.clientWidth || 500, h = 150, l = 52, T = Math.max(60, t), lo = Math.min(p.start - 24, Math.floor(p.bytes) - 4), X = (s) => l + ((w - l - 8) * s) / T, Y = (b) => 14 + ((h - 40) * (p.start - b)) / (p.start - lo), step = T <= 90 ? 30 : T <= 300 ? 60 : T <= 900 ? 180 : 600; let g = '', d = '';
  const ys = (p.start - lo) > 60 ? 20 : 10; for (let b = p.start; b >= lo; b -= ys) g += `<line x1="${l}" x2="${w - 8}" y1="${Y(b)}" y2="${Y(b)}" stroke="#aebfba"/><text x="${l - 10}" y="${Y(b) + 5}" text-anchor="end" fill="#465955">${b.toLocaleString('en-US')}</text>`;
  for (let s = 0; s <= T; s += step) g += `<text x="${X(s)}" y="${h - 2}" text-anchor="${!s ? 'start' : X(s) > w - 40 ? 'end' : 'middle'}" fill="#465955">${L.hclock(s)}</text>`;
  for (const [s, b] of p.points) d += d ? `H${X(s / 1000).toFixed(1)}V${Y(b).toFixed(1)}` : `M${X(0)},${Y(b)}`; d += `H${X(t).toFixed(1)}`; S.innerHTML = g + `<path d="${d}" fill="none" stroke="#12211f" stroke-width="2.5" stroke-linejoin="round"/><circle cx="${X(t)}" cy="${Y(p.bytes)}" r="5" fill="#8a1f5c" stroke="#dce7e4" stroke-width="2"/>`;
}
// The search only counts bits. Every few seconds the best version is really packed, and the number shown starts from there. It is a little careful, so that stopping brings no bad surprise
const guess = (p) => p.real.bytes - 0.9 * (p.won - p.real.won);
async function pack(p, thorough) { const text = p.text, won = p.won, r = await once(await load2(), { job: 'pack', source: p.top + text, thorough }, () => {}, 90000); p.real = { bytes: r.bytes, won, text }; if (!p.found || r.bytes < p.found.bytes) p.found = r; }
const halt = () => { for (const w of team) w.terminate(); team = []; };
async function start() {
  const p = prey, url = await load2(), t0 = now() - p.time, n = Math.max(1, Math.min(4, (navigator.hardwareConcurrency || 2) - 1)), counts = []; let best = Infinity, first = 0, names = '', shared = now(), drawn = 0, all = false; p.busy = true; p.lastWin = now(); const base = p.tries, before = p.won; $('hsay').textContent = L.hrun(0);
  for (let i = 0; i < n; i++) { const w = new Worker(url); counts.push(0); w.best = Infinity; w.onmessage = ({ data: { at: m } }) => { if (!m || prey !== p) return; if (!first) { first = best = m.first; } counts[i] = m.tries; w.best = m.best; p.tries = base + counts.reduce((a, b) => a + b); if (m.text && m.best < best - 0.01) { best = m.best; names = m.names; const t = String.fromCharCode(...m.text.slice(0, 0)) + [...m.text].map((c) => String.fromCharCode(c)).join(''); for (let k = 0; k < t.length; k++) if (t[k] !== p.text[k]) p.fresh.set(k, now()); p.text = t; p.cost = m.cost; if (before + (first - best) / 8 - (p.wonThen || 0) > 0.8) { p.wonThen = before + (first - best) / 8; p.lastWin = now(); } p.won = before + (first - best) / 8; p.bytes = guess(p); p.points.push([now() - t0, p.bytes]); all = true; } }; w.postMessage({ job: 'hunt', text: p.text, seed: 1 + i * 7919 + Math.floor(p.time) }); team.push(w); }
  hunt_(); const mine = team; (async () => { while (team === mine) { await new Promise((k) => setTimeout(k, 2500)); if (team !== mine || p.text === p.real.text) continue; try { await (p.packing = pack(p)); } catch { return; } finally { p.packing = null; } if (team === mine) { p.bytes = guess(p); p.points.push([now() - t0, p.bytes]); all = true; } } })();
  (function frame() {
    if (team !== mine || prey !== p) return; const t = now(); p.time = t - t0; if (all && t - drawn > 300) { all = false; drawn = t; paint(); say(); $('hsay').textContent = t - p.lastWin > 30e3 ? L.hcalm(p.tries) : L.hrun(p.tries); } else if (t - drawn > 1000) { drawn = t; say(); $('hsay').textContent = t - p.lastWin > 30e3 ? L.hcalm(p.tries) : L.hrun(p.tries); }
    for (const [k, s] of p.fresh) { const a = (t - s) / 1000; if (a > 2.2 || calm) { p.fresh.delete(k); letter(k); } else letter(k, a < 0.25 ? a * 4 : 1 - (a - 0.25) / 1.95); }
    if (t - shared > 6000) { shared = t; for (const w of team) if (w.best > best + 20) w.postMessage({ best, names }); } if (p.time > 15 * 60e3 + (p.since || 0)) return stop(); requestAnimationFrame(frame);
  })();
}
async function stop() {
  const p = prey; p.since = p.time; halt(); p.fresh.clear(); paint(); say(); $('hgo').disabled = true; $('hgo').textContent = L.hwait; $('hsay').textContent = L.hpack; let r = null;
  try { const url = await load2(); await p.packing?.catch(() => {}); await pack(p, true); r = p.found; if (r.bytes < p.code.bytes && !checked.error) for (const [i, seed] of [[0, 3], [1, 77]]) if (!(await same(url, r.text, i, seed))) throw new Error(L.cwrong); } catch (e) { r = null; p.trouble = e.message; }
  if (prey !== p) return; $('hgo').disabled = false; p.busy = false; if (r && r.bytes < p.code.bytes) { Object.assign(p.code, { text: r.text, bytes: r.bytes }); codes.sort((a, b) => a.bytes - b.bytes); } p.bytes = p.code.bytes; p.points.push([p.time, p.bytes]); p.last = r ? p.code.bytes : 0; listCodes(); hunt_(); if (!r) $('hsay').textContent = p.trouble;
}
$('hgo').onclick = () => (team.length ? stop() : start().catch((e) => { $('hsay').textContent = e.message; }));

// ---------- copying, also where the browser does not offer navigator.clipboard
async function copy(text) { try { await navigator.clipboard.writeText(text); } catch { const t = document.createElement('textarea'); t.value = text; t.style.cssText = 'position:fixed;top:0;opacity:0'; document.body.append(t); t.select(); document.execCommand('copy'); t.remove(); } }

// ---------- words
function words() {
  document.documentElement.lang = L.lang; $('lang').textContent = L.other; document.querySelectorAll('[data-t]').forEach((e) => (e.textContent = L[e.dataset.t])); document.querySelectorAll('[data-l]').forEach((e) => e.setAttribute('aria-label', L[e.dataset.l]));
  $('ll').innerHTML = L.ll.map(([a, b]) => `<li><b>${a}</b> ${b}</li>`).join(''); $('foot').innerHTML = L.foot.map((x) => `<p>${x}</p>`).join('');
  const f = (b, x) => (Math.round(x * 10) / 10).toString(), row = (B, a, b) => `<tr><td>${a}, ${b}</td><td>${a} × ${B} + ${b}</td><td>= ${f(B, a * B + b)}</td></tr>`;
  $('t25').tBodies[0].innerHTML = [10, 9.7].map((B, i) => `<tr class="h"><td colspan="3"><span>${L.r25[i]}</span> <span>${i ? L.diff : L.same}</span></td></tr>${row(B, 2, 5)}${row(B, 1, 15)}`).join('');
  const d = decoder({ ...DEFAULT, base: 36.4, x0: -2 }); $('dec').textContent = d + '`…`'; $('decc').textContent = L.dec(d.length); bars(); result(); fits(); mode(want); listCodes(); state(0);
}
$('abc').innerHTML = [...ALL].map((c) => `<span${dear(c) ? ' class="dear"' : ''}>${c}</span>`).join('');
$('lang').onclick = () => { L = L === TEXT.en ? TEXT.ja : TEXT.en; words(); }; let rw = innerWidth; addEventListener('resize', () => { if (innerWidth !== rw) { rw = innerWidth; state(0); result(); if (prey) { layWall(); say(); } } if ($('dlg').open) drawQR($('dq'), code(shown), room()); });
// #code opens the shorter code at once. The page grows while it is drawn, so go there again when everything is in place
const jump = () => { const h = location.hash; if (h === '#code') mode('code'); if (h === '#code' || h === '#pack') $('code').scrollIntoView(); }; addEventListener('hashchange', jump); addEventListener('load', () => setTimeout(jump, 60)); $('tocode').onclick = () => { mode('code'); };
ours = calm; samples(); load(); words(); jump(); Promise.all([document.fonts.load('600 12px Code'), document.fonts.load('600 12px Read')]).then(() => { state(0); jump(); if (!calm) setTimeout(() => { if (!touched) { ours = true; state(1); } }, 2200); });
