// The heavy work, away from the page: packing a program, and the small experiment with bases
import pako from 'pako';
import { encode, segments } from '../../base364.mjs';
import { trial } from './trial.js';
import { Buffer } from './node_shim.js';
onmessage = ({ data: q }) => {
  const send = (m) => postMessage({ id: q.id, ...m });
  try {
    if (q.job === 'try') { let last = 0; return send({ done: trial(q.source, q.base, (i, N) => { const t = Date.now(); if (t - last > 120) { last = t; send({ at: i, N }); } }) }); }
    const plain = q.prefix + Buffer.from(pako.deflateRaw(Buffer.from(q.source), { level: 9, memLevel: 9 })).toString('base64url'), a = segments(plain); let b = null;
    send({ usual: { url: plain, ...a } });
    try { const r = encode(q.source, { prefix: q.prefix, progress: (i, N) => send({ at: i, N }) }); b = { url: r.url, segments: r.segments, bits: r.bits }; } catch (e) { b = { error: String(e.message || e) }; }
    send({ done: { usual: { url: plain, ...a }, ours: b } });
  } catch (e) { send({ error: String(e.message || e) }); }
};
