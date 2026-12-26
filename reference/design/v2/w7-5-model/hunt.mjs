import { plan, runner, K } from './hall.mjs';
import fs from 'node:fs';
let s = +process.argv[2] * 7919 + 13; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647, pick = (a) => a[Math.floor(rnd() * a.length)];
const until = Date.now() + 85000, out = [], X = [40, 160, 280, 400, 520]; let tried = 0; const why = {}; const no = (k) => (why[k] = (why[k] ?? 0) + 1);
while (Date.now() < until) {
  const ladders = []; for (let f = 0; f < 3; f++) { const a = pick(X); ladders.push([f, a]); if (rnd() < 0.75) { const b = pick(X.filter((x) => Math.abs(x - a) > 200)); if (b) ladders.push([f, b]); } }
  if (ladders.length > 6 || ladders.length < 5) continue;
  const free = (f, x) => ladders.every(([a, lx]) => (a !== f && a + 1 !== f) || Math.abs(lx - x) > 95), fx = [110, 170, 220, 280, 340, 390, 450];
  const f1 = pick([0, 1]), f2 = pick([2, 3]), a = pick(fx.filter((x) => free(f1, x)).concat([-1])), b = pick(fx.filter((x) => free(f2, x)).concat([-1])); if (a < 0 || b < 0) continue;
  const pieces = [[3, pick([30, 530])]];
  const sentries = [[pick([1, 2]), pick([90, 280, 470])], [2, pick([90, 280, 470])], [3, pick([90, 280, 470])]];
  if (sentries[0][0] === 2 && Math.abs(sentries[1][1] - sentries[0][1]) < 80) continue;
  const H = { ladders, faces: [[f1, a], [f2, b]], pieces, sentries, start: [0, 40] }; tried++;
  const r = runner(H, K); if (!r.dead) { no('runner lives'); continue; }
  const w = plan(H, K, 40, 60, rnd); if (!w.length) { no('unsolved'); continue; }
  const best = w[0]; 
  const e = plan(H, { ...K, breath: 2.5, walk: 90, hold: 8 }, 40, 60, rnd); if (!e.length) { no('easy unsolved'); continue; }
  out.push({ H, n: w.length, t: best.w.t, sinks: best.w.sinks, crossed: best.w.crossed, path: best.path, easy: e[0].w.t, runner: r.t });
}
fs.writeFileSync(`h${process.argv[2]}.json`, JSON.stringify(out)); console.log(process.argv[2], 'tried', tried, 'kept', out.length, JSON.stringify(why));
