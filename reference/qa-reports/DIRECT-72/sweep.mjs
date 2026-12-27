// node sweep.mjs: up through the hole on the page, with a ceiling over it: every start in the hole's width, every second hop, every lean. With the paws' catch at the rim and without
import { createRequire } from 'node:module'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const { chromium } = createRequire('/home/user/Sloths-Adventure-/x.js')('playwright'); const at = path.join(path.dirname(fileURLToPath(import.meta.url)), 'page/index.html');
const b = await chromium.launch(), p = await b.newPage();
for (const q of ['', '?nohang', '?nolip']) { await p.goto('file://' + at + q); const r = await p.evaluate(() => {
  const w = window.__wall, dt = 1 / 60, out = {}; w.stop = 1;
  for (const [name, side] of [['away from the wall', 1], ['into the wall', -1]]) { let ok = 0, n = 0; const by = {};
    for (const off of [-40, -20, 0, 20, 40]) for (let j2 = .1; j2 < .46; j2 += .05) for (const lean of [0, .1, .2, .33]) {
      w.reset(); const P = w.P, s = w.G[0].st[0]; s.o = 1; s.up = 1; P.x = 70 + off; P.vx = 0; w.I.dx = 0; w.flick(); let two = 0, up = 0;
      for (let t = 0; t < 1.6; t += dt) { if (!two && t >= j2) { w.flick(); two = 1; } w.I.dx = t > j2 + lean ? side : 0; w.step(dt); if (!P.air && t > .2) { up = P.k === 1; break; } }
      n++; ok += up; const k = `lean ${lean}`; by[k] ??= [0, 0]; by[k][0] += up; by[k][1]++; }
    out[name] = `${Math.round(100 * ok / n)}% ` + Object.entries(by).map(([k, v]) => `${k}: ${Math.round(100 * v[0] / v[1])}`).join(', '); }
  return out; }); console.log(q || 'the catch, and he hangs there half a second', JSON.stringify(r)); }
await b.close();
