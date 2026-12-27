// CAN THE THUMB SKIP THE STONE? (DIRECT-52): storey 14, sneezed without having asked the round stone: every place on the nose, every lean (when it starts, when it ends, which way). node skip.mjs [heights the sneeze takes him, 530,490]
import { createRequire } from 'node:module'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const { chromium } = createRequire('/home/user/Sloths-Adventure-/x.js')('playwright'); const here = path.dirname(fileURLToPath(import.meta.url));
const b = await chromium.launch(), p = await b.newPage(); p.on('pageerror', (e) => console.log(e.message)); await p.goto(`file://${here}/index.html?all`); await p.waitForTimeout(200);
const ups = (process.argv[2] ?? '').split(',').filter(Boolean).map(Number);
for (const up of ups.length ? ups : [0]) for (const asked of [false, true]) console.log(await p.evaluate(({ up, asked }) => { const W = __wall, k = 13, dt = 1 / 60, n = W.NS.find((v) => v.k === k); W.stop = 1; if (up) n.up = up; const on = {}; let tries = 0;
  for (let x0 = -60; x0 <= 60; x0 += 12) for (const d of [-1, 1]) for (let a = 0; a <= 48; a += 6) for (let z = a + 6; z <= 60; z += 6) { W.reset(); const P = W.P;
    if (asked) { const f = W.FIRST[k], s = W.T[f % 3]; s.at = s.to = f + 3; s.m = 'out'; s.t = -1; }
    Object.assign(P, { k, x: n.x + x0, y: n.y, vx: 0, vy: 0, air: 0, two: 0, on: n }); W.I.dx = 0; n.t = W.BREATH - .02; let i = 0; for (; i < 20 && !P.air; i++) W.step(dt); if (!P.air) continue; tries++;
    for (i = 0; i < 200 && P.air; i++) { W.I.dx = i >= a && i < z ? d : 0; W.step(dt); } W.I.dx = 0;
    const h = Math.round(W.Y[k] - P.y); on[h] = (on[h] || 0) + 1; }
  return `sneezed to ${n.up}, the stone ${asked ? 'asked first' : 'not asked'}: ${tries} leans; he lands so high over the floor (px: how many leans) ${JSON.stringify(on)}`; }, { up, asked }));
await b.close();
