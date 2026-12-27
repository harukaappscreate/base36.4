#!/usr/bin/env node
// base364.mjs が書き出した「区切り」（.segments.json）から、QR コードの PNG を作る。
//   npm install qrcode      （最初に 1 回だけ。QR の絵を描く部品。MIT License）
//   node make_qr.mjs 名前.segments.json [出力.png] [--module 1 マスのピクセル数]
//
// 区切りを渡さずに URL だけで作ると、道具によっては全部バイトモードになり、1 個に入らないことがある。
import fs from 'node:fs';
const a = process.argv.slice(2), i = a.indexOf('--module'), scale = i < 0 ? 7 : +a.splice(i, 2)[1];
if (!a[0]) { console.log('使い方: node make_qr.mjs 名前.segments.json [出力.png] [--module 7]'); process.exit(1); }
let QR;
try { QR = (await import('qrcode')).default; } catch { console.error('先に「npm install qrcode」を実行してください。'); process.exit(1); }
const seg = JSON.parse(fs.readFileSync(a[0], 'utf8')), out = a[1] || a[0].replace(/\.segments\.json$/, '') + '.png';
const q = QR.create(seg, { errorCorrectionLevel: 'L' }); // 入らないときは、ここでエラーになる
await QR.toFile(out, seg, { errorCorrectionLevel: 'L', version: q.version, scale, margin: 4 });
console.log(`${out}  Version ${q.version}-L  ${q.modules.size} × ${q.modules.size} マス  URL ${seg.map((s) => s.data).join('').length} 字`);
