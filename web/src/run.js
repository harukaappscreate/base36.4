// The simple reading page: base64url, raw DEFLATE, then run. The program gets an empty page in a closed box without network.
// frame-src 'none' in the policy of THIS page (run.page.html) keeps the box from leaving for another address
import pako from 'pako';
import { TEXT } from './text.js';
const $ = (i) => document.getElementById(i); let L = TEXT.en, program = null, why = 'none', box = null;
const BOX = `<!doctype html><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src 'none';script-src 'unsafe-inline' 'unsafe-eval';style-src 'unsafe-inline';img-src data: blob:;media-src data: blob:;font-src data:;frame-src 'none';form-action 'none';base-uri 'none'"><meta name="viewport" content="width=device-width,initial-scale=1"><style>html,body{margin:0;height:100%;overflow:hidden;touch-action:none}</style><body><script>for(const k of['RTCPeerConnection','webkitRTCPeerConnection','WebTransport'])try{Object.defineProperty(window,k,{value:undefined})}catch(e){}onmessage=e=>{onmessage=null;(0,eval)(e.data)}<\/script>`;
function read() {
  const h = location.hash.slice(1); program = null; why = 'none'; end(); if (!h) return;
  try { const b = Uint8Array.from(atob(h.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0)); const u = pako.inflateRaw(b); if (!u || !u.length) throw 0; try { program = new TextDecoder('utf-8', { fatal: true }).decode(u); } catch { program = Array.from(u, (c) => String.fromCharCode(c)).join(''); } } catch { why = 'bad'; }
}
function end() { box?.remove(); box = null; }
function start() { end(); box = document.createElement('iframe'); box.setAttribute('sandbox', 'allow-scripts'); box.title = L.run.frame; box.srcdoc = BOX; box.onload = () => { box.contentWindow.postMessage(program, '*'); box.focus(); }; document.querySelector('main').append(box); words(); }
function words() { const r = L.run; document.documentElement.lang = L.lang; $('lang').textContent = L.other; $('ask').hidden = !!box; $('stop').hidden = !box; $('stop').textContent = r.stop; $('go').textContent = r.go; $('make').textContent = r.make; $('go').hidden = !program; $('make').hidden = !!program; $('h').textContent = program ? r.h : why === 'bad' ? r.bad : r.none; $('p').textContent = program ? r.p(location.hash.length - 1) : r.none1; }
$('go').onclick = start; $('stop').onclick = () => { end(); words(); }; $('lang').onclick = () => { L = L === TEXT.en ? TEXT.ja : TEXT.en; words(); }; addEventListener('hashchange', () => { read(); words(); }); read(); words();
