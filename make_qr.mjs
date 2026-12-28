#!/usr/bin/env node
// Draws the QR code (PNG) from the segments (.segments.json) that base364.mjs has written.
//   npm install qrcode      (once. Draws the QR code. MIT License)
//   node make_qr.mjs name.segments.json [output.png] [--module pixels-per-module]
//
// Give the segments, not only the URL: many tools write everything in byte mode, and then it does not fit into one code.
import fs from 'node:fs';
const a = process.argv.slice(2), i = a.indexOf('--module'), scale = i < 0 ? 7 : +a.splice(i, 2)[1];
if (!a[0]) { console.log('usage: node make_qr.mjs name.segments.json [output.png] [--module 7]'); process.exit(1); }
let QR;
try { QR = (await import('qrcode')).default; } catch { console.error('please run "npm install qrcode" first'); process.exit(1); }
const seg = JSON.parse(fs.readFileSync(a[0], 'utf8')), out = a[1] || a[0].replace(/\.segments\.json$/, '') + '.png';
const q = QR.create(seg, { errorCorrectionLevel: 'L' }); // throws when it does not fit
await QR.toFile(out, seg, { errorCorrectionLevel: 'L', version: q.version, scale, margin: 4 });
console.log(`${out}  Version ${q.version}-L  ${q.modules.size} x ${q.modules.size} modules  URL ${seg.map((s) => s.data).join('').length} letters`);
