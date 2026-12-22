import { flyBound } from '../../../../src/game/airBound.ts';
for (const m of [{ setting: 'normal', assist: 0, glide: false }, { setting: 'normal', assist: 1, dbl: true, glide: false }, { setting: 'easy', assist: 1, dbl: true, glide: false }, { setting: 'normal', assist: 0, dbl: false, glide: false }, { setting: 'easy', assist: 1, dbl: true, glide: true }] as any[]) {
  const t = performance.now(); const b = flyBound(m); const ms = performance.now() - t;
  console.log(JSON.stringify(m), ms.toFixed(1), 'ms, land', b.land.toFixed(1), 'tops', b.ledge.top, b.climb.top); for (const k of ['ledge', 'climb'] as const) console.log('  ', k, [200, 150, 100, 0, -100, -400, -1199, -1200, -1201, -3000, -9000].map((d) => `${d}: ${b[k].at(d).toFixed(0)}/${b[k].gap(d, false).toFixed(0)}/${b[k].gap(d, true).toFixed(0)}`).join('  '));
}
