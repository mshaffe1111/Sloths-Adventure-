// THE THUMB THAT CHEATS (DIRECT-52): the quickest way up the plain side that any thumb can find. Not a hand with manners: from the floor in front of the door, every way to steer and to
// hop, a new one each 1/15 s, breadth first, one state kept for each place and speed. node cheat.mjs [query] [storeys, 1,2,...]
import { createRequire } from 'node:module'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const { chromium } = createRequire('/home/user/Sloths-Adventure-/x.js')('playwright'); const here = path.dirname(fileURLToPath(import.meta.url));
const b = await chromium.launch(), p = await b.newPage(); p.on('pageerror', (e) => console.log(e.message)); await p.goto(`file://${here}/index.html?all${process.argv[2] ? '&' + process.argv[2] : ''}`); await p.waitForTimeout(200);
const only = process.argv[3]?.split(',').map(Number);
const n = await p.evaluate(() => { __wall.stop = 1; return __wall.ST.length; });
for (let k = 0; k < n; k++) { if (only && !only.includes(k + 1)) continue; const r = await p.evaluate((k) => { const W = __wall, s = W.ST[k]; if (!s.B) return null; const F = 4, dt = 1 / 60; W.reset(); const P = W.P, base = { ...P, x: 12, y: W.Y[k], vx: 0, vy: 0, air: 0, two: 0, co: 0, buf: 0, k, on: null };
    // (the stones are put away: this is the plain side alone)
    for (const t of W.T) { t.m = 'in'; t.w = 1e9; t.out = 0; }
    for (const v of W.NS) { v.x = 1e6; v.t = -1; }   // (and the noses)
    const seen = new Set(); let front = [base], t = 0, looked = 0; const key = (q) => `${Math.round(q.x / 7)},${Math.round(q.y / 7)},${Math.round(q.vx / 70)},${Math.round(q.vy / 70)},${q.two},${q.air}`;
    for (let g = 0; g < 400; g++) { const next = []; for (const q of front) for (const d of [-1, 0, 1]) for (const f of [0, 1]) { Object.assign(P, q); W.I.dx = d; if (f) W.flick(); for (let i = 0; i < F; i++) W.step(dt); looked++; if (!P.air && P.y <= W.Y[k + 1] + 1) return { s: +((g + 1) * F * dt).toFixed(1), looked }; if (P.y > W.Y[k] + 5) continue; const h = key(P); if (seen.has(h)) continue; seen.add(h); next.push({ ...P }); }
      if (!next.length) return { s: null, looked }; for (const t of W.T) t.w = 1e9; if (next.length > 30000) return { s: 'too many', looked, g }; front = next; } return { s: '>27', looked }; }, k); if (r) console.log(`storey ${k + 1}: quickest on the plain side ${r.s} s  (${r.looked} tries)`); }
await b.close();
