// 1 桁ふえるごとに、「37 字だけで書ける書き方」が平均で何倍になるかを計算する（base364.mjs の GROWTH の表の作り方）。
// これが底より大きければ、道は平均として増えていく。底より小さければ、いつか行きどまりになる。
//   node experiment/growth.mjs            表を全部計算して、base364.mjs の表と比べる
import { charset, growth, step } from '../base364.mjs';

export function calc(start, k) {
  const codes = [...charset(k), 96].sort((a, b) => a - b).map((c, i) => [c, i]).filter(([c]) => c !== 96).map(([, i]) => i);
  const memo = new Map();
  const next = (q) => { let a = memo.get(q); if (!a) { a = []; for (const c of codes) { const r = step(q, c, false); if (r >= 0) a.push(r); } memo.set(q, a); } return a; };
  // 状態ごとの「書き方の数」を 1 桁ずつ進める。4 桁（24 ビット）で同じ位置に戻るので、4 桁ごとの増え方の 4 乗根を見る
  let v = new Map([[(start % 24) * 16777216, 1]]), last = 0, g = 0;
  for (let round = 0; round < 40; round++) {
    let log = 0;
    for (let i = 0; i < 4; i++) {
      const w = new Map(); let sum = 0;
      for (const [q, n] of v) for (const r of next(q)) { w.set(r, (w.get(r) || 0) + n); sum += n; }
      for (const [q, n] of w) w.set(q, n / sum);
      v = w; log += Math.log(sum);
    }
    g = Math.exp(log / 4); if (Math.abs(g - last) < 1e-9) break; last = g;
  }
  return g;
}

let max = 0, diff = 0;
for (let start = 0; start < 6; start++) {
  const row = [];
  for (let k = 31; k < 63; k++) { const g = calc(start, k); row.push(g.toFixed(3)); max = Math.max(max, g); diff = Math.max(diff, Math.abs(g - growth(start, k))); }
  console.log(`位置 ${start}: ${row.join(' ')}`);
}
console.log(`いちばん大きい増え方 ${max.toFixed(3)}   base364.mjs の表との差の最大 ${diff.toFixed(4)}`);
