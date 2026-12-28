// ../build.sh  ->  ../docs/index.html and ../docs/run.html, each one file that asks no server for anything
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url';
const H = path.dirname(fileURLToPath(import.meta.url)), N = process.env.MODULES || path.join(H, '../node_modules'), { build } = createRequire(N + '/x.js')('esbuild'), shim = path.join(H, 'node_shim.js');
const js = async (f) => (await build({ entryPoints: [path.join(H, f)], bundle: true, minify: true, write: false, format: 'iife', target: 'es2020', nodePaths: [N], legalComments: 'none', charset: 'utf8', loader: { '.json': 'json' }, inject: [shim], alias: { 'node:fs': shim, 'node:zlib': shim, 'node:url': shim }, define: { 'import.meta.url': '"page"', 'process.env.NODE_ENV': '"production"' } })).outputFiles[0].text;
const html = (s) => s.replace(/<\/script/gi, '<\\/script'), read = (f) => fs.readFileSync(path.join(H, f), 'utf8'), font = (n) => fs.readFileSync(`${N}/@fontsource-variable/atkinson-hyperlegible-${n}/files/atkinson-hyperlegible-${n}-latin-wght-normal.woff2`).toString('base64');
const NOTE = '/* Base36.4, MIT, (c) 2026 haruka_apps. With qrcode (MIT, (c) 2012 Ryan Day) and pako (MIT and Zlib, (c) 2014-2017 Vitaly Puzrin and Andrei Tuputcyn). Letters: Atkinson Hyperlegible, SIL Open Font License 1.1. */\n';
const NOTE2 = '/* Base36.4, MIT, (c) 2026 haruka_apps. With terser (BSD 2-Clause, (c) 2012-2018 Mihai Bazon and others) and two files of Playload (MIT, (c) 2026 Takashi Kitao). See THIRD_PARTY_NOTICES.md */\n';
const worker = await js('worker.js'), app = (await js('app.js')).replace(/(["'`])@@WORKER@@\1/, () => JSON.stringify(worker));
const runner = await js("run.js");
const out = (f, s) => { fs.mkdirSync(path.join(H, '../../docs'), { recursive: true }); fs.writeFileSync(path.join(H, '../../docs', f), s); console.log('docs/' + f, Math.round(Buffer.byteLength(s) / 1000), 'KB'); };
out('index.html', read('page.html').replace('@@CSS@@', () => read('style.css').trim()).replace('@@READ@@', () => font('next')).replace('@@CODE@@', () => font('mono')).replace('@@APP@@', () => NOTE + html(app)));
out('run.html', read('run.page.html').replace('@@APP@@', () => NOTE.replace(' qrcode (MIT, (c) 2012 Ryan Day) and', '').replace(' Letters: Atkinson Hyperlegible, SIL Open Font License 1.1.', '') + html(runner)));

out('code_tools.js', NOTE2 + 'self.CODE_WORKER=' + JSON.stringify(await js('code_worker.js')));
