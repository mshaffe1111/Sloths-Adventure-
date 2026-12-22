import { flyBound } from '../../../../src/game/airBound.ts'; import { flyBound as long } from './airBoundLong.ts';
let bad = 0, n = 0; const M: any[] = [];
for (const setting of ['normal', 'easy']) for (const assist of setting === 'easy' ? [1] : [0, 0.25, 0.5, 1]) for (const dbl of [true, false]) for (const glide of [false, true]) M.push({ setting, assist, dbl, glide });
flyBound(M[0]); flyBound(M[1]);
for (const m of M) { const t = performance.now(); const a = flyBound(m); const ms = performance.now() - t; const b = long(m); let worst = 0, at = 0;
  for (const k of ['ledge', 'climb'] as const) { if (a[k].top !== b[k].top) { bad++; console.log('TOP', JSON.stringify(m), k, a[k].top, b[k].top); }
    for (let d = 420; d >= -9000; d--) for (const f of [(q: any) => q.at(d), (q: any) => q.gap(d, true), (q: any) => q.gap(d, false)]) { n++; const e = Math.abs(f(a[k]) - f(b[k])); if (e > 1e-6) { bad++; if (e > worst) { worst = e; at = d; } } } }
  console.log(JSON.stringify(m), ms.toFixed(1), 'ms worst', worst.toFixed(3), 'at', at); }
console.log('compared', n, 'bad', bad);
