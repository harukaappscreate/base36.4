// Gives the variables of a program other names of one letter, so that the text is easier to guess. Nothing else changes.
import { parse } from 'acorn';
import code from './bits.wasm.js';

class Scope { constructor(up, fn) { this.up = up; this.fn = fn; this.names = new Map(); } inside(s) { for (let t = this; t; t = t.up) if (t === s) return true; return false; } }
const LETTERS = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz_$'];

// Finds every variable with a name of one letter and all places where it stands. null: better leave this program alone
export function variables(text) {
  const head = '(function(){', tree = parse(head + text + '\n})', { ecmaVersion: 2022, allowReturnOutsideFunction: true }).body[0].expression, all = [], refs = [], free = new Set(); let stop = false;
  const declare = (s, name, kind) => { if (kind === 'var') while (!s.fn) s = s.up; let v = s.names.get(name); if (!v) { v = { name, scope: s, at: [], used: [], fixed: false }; s.names.set(name, v); all.push(v); } return v; };
  const each = (p, f) => { if (!p) return; switch (p.type) { case 'Identifier': f(p); break; case 'ObjectPattern': p.properties.forEach((q) => each(q.type === 'RestElement' ? q.argument : q.value, f)); break; case 'ArrayPattern': p.elements.forEach((q) => each(q, f)); break; case 'AssignmentPattern': each(p.left, f); break; case 'RestElement': each(p.argument, f); } };
  const kids = (n) => Object.values(n).flat().filter((v) => v && typeof v.type === 'string');
  const go = (n, s) => {
    switch (n.type) {
      case 'Identifier': refs.push([n, s]); if (n.name === 'eval') stop = true; return;
      case 'WithStatement': stop = true; return;
      case 'VariableDeclaration': n.declarations.forEach((d) => each(d.id, (q) => declare(s, q.name, n.kind))); break;
      case 'FunctionDeclaration': case 'FunctionExpression': case 'ArrowFunctionExpression': {
        if (n.type === 'FunctionDeclaration') { const v = declare(s, n.id.name, 'let'); if (!s.fn) v.fixed = true; go(n.id, s); }
        const t = new Scope(s, true); if (n.type === 'FunctionExpression' && n.id) { declare(t, n.id.name, 'let'); go(n.id, t); }
        n.params.forEach((p) => each(p, (q) => declare(t, q.name, 'let'))); n.params.forEach((p) => go(p, t)); n.body.type === 'BlockStatement' ? n.body.body.forEach((x) => go(x, t)) : go(n.body, t); return;
      }
      case 'ClassDeclaration': declare(s, n.id.name, 'let'); break;
      case 'ClassExpression': if (n.id) { s = new Scope(s, false); declare(s, n.id.name, 'let'); } break;
      case 'BlockStatement': case 'StaticBlock': case 'ForStatement': case 'ForOfStatement': case 'ForInStatement': case 'SwitchStatement': s = new Scope(s, n.type === 'StaticBlock'); break;
      case 'CatchClause': s = new Scope(s, false); each(n.param, (q) => declare(s, q.name, 'let')); break;
      case 'MemberExpression': go(n.object, s); if (n.computed) go(n.property, s); return;
      case 'Property': if (n.computed) go(n.key, s); if (n.shorthand) each(n.value, (q) => (q.short = true)); go(n.value, s); return;
      case 'MethodDefinition': case 'PropertyDefinition': if (n.computed) go(n.key, s); if (n.value) go(n.value, s); return;
      case 'LabeledStatement': go(n.body, s); return;
      case 'BreakStatement': case 'ContinueStatement': case 'MetaProperty': return;
    }
    for (const k of kids(n)) go(k, s);
  };
  go(tree, new Scope(null, true)); if (stop) return null;
  for (const [n, s] of refs) { let t = s, v; while (t && !(v = t.names.get(n.name))) t = t.up; if (!v) { free.add(n.name); continue; } if (n.short) v.fixed = true; v.at.push(n.start - head.length); v.used.push(s); }
  const list = all.filter((v) => v.name.length === 1 && v.at.length);
  // Would another variable be hidden, or hide this one, if v were called so?
  const clash = (v, name) => free.has(name) || list.some((w) => w !== v && w.name === name && (w.scope === v.scope || (v.scope.inside(w.scope) && w.used.some((s) => s.inside(v.scope))) || (w.scope.inside(v.scope) && v.used.some((s) => s.inside(w.scope)))));
  return { list, loose: list.filter((v) => !v.fixed), clash };
}

// The number of bits the packed program will need, and the bits of each letter. See bits.c
const wasm = new WebAssembly.Instance(new WebAssembly.Module(Uint8Array.from(atob(code), (c) => c.charCodeAt(0)))).exports, room = new Uint8Array(wasm.memory.buffer, wasm.text(), 65536), costs = new Float32Array(wasm.memory.buffer, wasm.cost(), 65536);
export const bits = (s) => { room.set(s); return wasm.bits(s.length); };
export const heat = (s) => { bits(s); return costs.slice(0, s.length); };

// Tries names for as long as it is asked to. Sometimes it accepts a small step back, less and less often
export function* hunt(text, seed) {
  const V = variables(text); if (!V || V.loose.length < 2 || text.length > 65000) return; const s = Uint8Array.from(text, (c) => c.charCodeAt(0)), { loose, clash } = V; let r = seed;
  const pick = (n) => ((r = (Math.imul(r, 1103515245) + 12345) >>> 0), (r >>> 8) % n), name = (v, x) => { v.name = x; const c = x.charCodeAt(0); for (const a of v.at) s[a] = c; };
  const letters = () => loose.map((v) => v.name).join(''), use = (l) => loose.forEach((v, i) => name(v, l[i]));
  let now = bits(s), best = now, bestNames = letters(), tries = 0, warm = 1.5;
  for (;;) {
    const ask = yield { best, names: bestNames, tries, text: () => { const l = letters(); use(bestNames); const t = s.slice(); use(l); return t; } }; if (ask?.names && ask.best < best) { best = now = ask.best; bestNames = ask.names; use(bestNames); }
    if (ask?.warm !== undefined) warm = ask.warm;
    const v = loose[pick(loose.length)], a = v.name; let back;
    if (pick(3)) { const b = LETTERS[pick(54)]; if (b === a || clash(v, b)) continue; name(v, b); back = () => name(v, a); }
    else { const w = loose[pick(loose.length)], b = w.name; if (w === v || a === b) continue; v.name = '\u0001'; if (clash(w, a)) { v.name = a; continue; } name(w, a); if (clash(v, b)) { name(w, b); v.name = a; continue; } name(v, b); back = () => { name(v, a); name(w, b); }; }
    const b = bits(s); tries++; if (b <= now || (warm > 0 && pick(1e6) / 1e6 < Math.exp((now - b) / warm))) { now = b; if (b < best) { best = b; bestNames = letters(); } } else back();
  }
}
