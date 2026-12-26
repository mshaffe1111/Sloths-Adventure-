/** HARDER.txt rule 1: the plain runs, from one thing he must do to the next (px at a run), by the level's own marks */
import '../../../../src/game/headlessDom.ts';
import { build56 } from '../../../../src/game/direct/level56.ts';
const { layout: L, marks: M } = build56((process.argv[2] ?? 'normal') as 'normal' | 'easy');
const b = L.beats, asks: Array<[number, number, string]> = [];
for (const c of M.cloths) asks.push([c.x0, c.x1, 'cloth ' + c.id]);
for (const p of M.pourers) asks.push([p.x0, p.x1, 'pour']);
for (const d of M.drawers) asks.push([d.x - 60, d.x + 200, 'drawer']);
for (const c of M.cups) asks.push([c.x - 60, c.x + 60, 'cup']);
for (const r of M.rides) asks.push([r.x0, r.x1, 'ride']);
for (const g of M.gaps) asks.push([g[0], g[1], 'gap']);
for (const f of M.flowers) asks.push([f.x - 40, f.x + 90, 'flower']);
for (const q of b) for (const c of q.climbs ?? []) asks.push([c.x, c.x, 'climb']);
asks.sort((x, y) => x[0] - y[0]);
let at = L.spawn.x; const out: string[] = [];
for (const [a, z, n] of asks) { if (a - at > 500) out.push(`${a - at} px before ${n} (x ${Math.round(at)}..${Math.round(a)})${a - at > 700 ? '  OVER 700' : ''}`); at = Math.max(at, z); }
console.log(out.join('\n'), `\nto the shrine ${M.exit.x - at}`);
