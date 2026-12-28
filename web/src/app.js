import QR from 'qrcode/lib/core/qrcode.js';
import D from './data.json';
import { TEXT } from './text.js';
import { decoder, segments, DEFAULT } from '../../base364.mjs';
const $ = (i) => document.getElementById(i), calm = matchMedia('(prefers-reduced-motion:reduce)').matches, ALL = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_', dear = (c) => !/[A-Z0-9-]/.test(c);
const RUN = 'HTTPS://HARUKAAPPSCREATE.GITHUB.IO/base36.4/run.html#';
let L = TEXT.en, game = D.games[0], ours = false, made = null;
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
for (const k of Object.keys(D.examples)) $('ex').append(new Option('', k)); $('pre').value = 'HTTPS://EXAMPLE.COM/#';
const radio = (v) => document.querySelector(`[name=w][value=${v}]`), fits = () => { // a game for Playload needs Playload, and the drawing with plants needs an empty page
  const s = $('src').value, game = /^\s*\/\/ *@title/.test(s), plants = s === D.examples.plants; radio('r').disabled = game; radio('p').disabled = plants; if (game && where() !== 'o') setWhere('p'); if (plants && where() !== 'o') setWhere('r'); $('fits').textContent = game ? L.needP : plants ? L.needR : ''; };
const load = () => { $('src').value = D.examples[$('ex').value]; fits(); }; $('src').oninput = fits; $('ex').onchange = load; document.querySelectorAll('[name=w]').forEach((r) => (r.onchange = () => setWhere(r.value)));
function result() { if (!made) return; const { usual: u, ours: o } = made, best = o.bits < u.bits ? o : u, q = code(best.url); $('out').hidden = false; $('oq').parentElement.hidden = !q; if (q) drawQR($('oq'), q, Math.min(430, innerWidth - 32)); $('oq').setAttribute('aria-label', L.oq); $('res').innerHTML = o.error ? L.fail : L.res(u.bits, o.bits, q?.version); $('ol').href = made.best = best.url; $('save').hidden = $('obig').hidden = !q; }
$('f').onsubmit = (e) => { e.preventDefault(); const source = $('src').value.replace(/\r/g, '').trim(), S = $('state'); if (!source) { S.textContent = L.empty; return; } try { new Function(source); } catch (x) { S.textContent = L.bad + x.message; return; }
  $('go').disabled = true; S.textContent = L.first; $('out').hidden = true; ask({ job: 'pack', source, prefix: prefix() }, (m) => { if (m.at !== undefined) S.textContent = L.packing(Math.round((100 * m.at) / m.N)); if (m.error) { S.textContent = m.error; $('go').disabled = false; } if (m.done) { made = m.done; if (made.ours.error) made.ours.bits = Infinity; S.textContent = ''; $('go').disabled = false; result(); $('out').scrollIntoView({ block: 'nearest', behavior: calm ? 'auto' : 'smooth' }); } }); };
$('copy').onclick = async () => { await navigator.clipboard.writeText(made.best); $('copy').textContent = L.copied; setTimeout(() => ($('copy').textContent = L.copy), 1600); }; $('obig').onclick = () => large(made.best);
$('save').onclick = () => { const c = drawQR(document.createElement('canvas'), code(made.best), 0, 7), a = document.createElement('a'); a.download = 'qr.png'; a.href = c.toDataURL('image/png'); a.click(); };

// ---------- words
function words() {
  document.documentElement.lang = L.lang; $('lang').textContent = L.other; document.querySelectorAll('[data-t]').forEach((e) => (e.textContent = L[e.dataset.t])); document.querySelectorAll('[data-l]').forEach((e) => e.setAttribute('aria-label', L[e.dataset.l]));
  [...$('ex').options].forEach((o) => (o.textContent = L.ex[o.value])); $('ll').innerHTML = L.ll.map(([a, b]) => `<li><b>${a}</b> ${b}</li>`).join(''); $('foot').innerHTML = L.foot.map((x) => `<p>${x}</p>`).join('');
  const f = (b, x) => (Math.round(x * 10) / 10).toString(), row = (B, a, b) => `<tr><td>${a}, ${b}</td><td>${a} × ${B} + ${b}</td><td>= ${f(B, a * B + b)}</td></tr>`;
  $('t25').tBodies[0].innerHTML = [10, 9.7].map((B, i) => `<tr class="h"><td colspan="3"><span>${L.r25[i]}</span> <span>${i ? L.diff : L.same}</span></td></tr>${row(B, 2, 5)}${row(B, 1, 15)}`).join('');
  const d = decoder({ ...DEFAULT, base: 36.4, x0: -2 }); $('dec').textContent = d + '`…`'; $('decc').textContent = L.dec(d.length); bars(); result(); fits(); state(0);
}
$('abc').innerHTML = [...ALL].map((c) => `<span${dear(c) ? ' class="dear"' : ''}>${c}</span>`).join('');
$('lang').onclick = () => { L = L === TEXT.en ? TEXT.ja : TEXT.en; words(); }; let rw = innerWidth; addEventListener('resize', () => { if (innerWidth !== rw) { rw = innerWidth; state(0); result(); } if ($('dlg').open) drawQR($('dq'), code(shown), room()); });
ours = calm; load(); words(); Promise.all([document.fonts.load('600 12px Code'), document.fonts.load('600 12px Read')]).then(() => { state(0); if (!calm) setTimeout(() => { if (!touched) { ours = true; state(1); } }, 2200); });
