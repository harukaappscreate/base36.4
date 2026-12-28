// The few parts of Node.js that base364.mjs uses, for the browser
import pako from 'pako';
class Buffer extends Uint8Array {
  static alloc(n) { return new Buffer(n); }
  static from(s) { return typeof s === 'string' ? new Buffer(new TextEncoder().encode(s)) : new Buffer(s); }
  toString(e) {
    let t = ''; for (let i = 0; i < this.length; i += 4096) t += String.fromCharCode(...this.subarray(i, i + 4096));
    return e === 'latin1' ? t : btoa(t).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
}
const latin = (u) => new Buffer(u);
const zlib = { deflateRawSync: (s, o) => latin(pako.deflateRaw(typeof s === 'string' ? new TextEncoder().encode(s) : s, o)), inflateRawSync: (u) => latin(pako.inflateRaw(u)) };
export { Buffer };
export const process = { argv: [] };
export const pathToFileURL = () => ({ href: null });
export default zlib;
