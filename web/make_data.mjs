// Makes src/data.json for the page: the six games of ../results, each also packed in the usual way, and the examples for the packer.
//   MODULES=path/to/node_modules node make_data.mjs
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url';
import { segments } from '../base364.mjs'; import { trial } from './src/trial.js';
const H = path.dirname(fileURLToPath(import.meta.url)), N = process.env.MODULES || path.join(H, 'node_modules'), pako = createRequire(N + '/x.js')('pako');
const read = (p) => fs.readFileSync(path.join(H, '..', p), 'utf8'), P = 'HTTPS://KITAO.DEV/playload/#1.', cheap = /[A-Z0-9-]/;
const usual = (text) => Buffer.from(pako.deflateRaw(Buffer.from(text), { level: 9, memLevel: 9 })).toString('base64url');
const games = ['racer', 'cube', 'shogi', 'reversi', 'pl8', 'reveal'].map((id) => {
  const url = read(`results/${id}.url.txt`).trim(), ours = url.slice(P.length); if (!url.startsWith(P)) throw new Error(id);
  const text = pako.inflateRaw(Buffer.from(ours, 'base64url'), { to: 'string' }) && Buffer.from(pako.inflateRaw(Buffer.from(ours, 'base64url'))).toString('latin1');
  const title = /^\/\/[^\n]*\n/.exec(text)[0], source = new Function('return ' + text.slice(title.length).replace(/eval\((\w+)\)(?=\}\)`)/, 'return $1'))();
  if (typeof source !== 'string' || source.length < 3000) throw new Error(id + ': could not unpack');
  const plain = usual(title + source), start = text.indexOf('`') + 1; // the small program before the backtick
  const g = { id, name: title.replace(/^\/\/ *@title */, '').trim(), ours, plain, bits: segments(url).bits, plainBits: segments(P + plain).bits, unpacker: start - title.length };
  console.log(g.name.padEnd(18), 'usual', plain.length, 'letters', g.plainBits, 'bits; Base36.4', ours.length, 'letters', g.bits, 'bits; expensive letters', [...plain].filter((c) => !cheap.test(c)).length, [...ours].filter((c) => !cheap.test(c)).length);
  return g;
});
const examples = Object.fromEntries(['racer', 'reversi', 'minesweeper', 'cube', 'shogi', 'pl8', 'reveal'].map((id) => [id, read(`examples/${id}.js`).trimEnd()])); examples.plants = fs.readFileSync(path.join(H, 'src/plants.js'), 'utf8').trimEnd();
const tries = [36.4, 36, 35.5, 35].map((b) => { const r = trial(examples.racer, b); console.log('base', b, r); return r; });
fs.writeFileSync(path.join(H, 'src/data.json'), JSON.stringify({ prefix: P, games, examples, tries }));
