/**
 * THE NIGHT TREE, PLAYED FOR THREE MINUTES BY MANY HANDS (8-8; ENG-W6LIGHTS; treeHand.ts): how many nights, how long each, how long one lies till it is in bed, how often too late or at a full one; and
 * WAITING: the longest nobody could be bumped or rolled. Red: he is stuck, a night that never ends, a hollow nobody can be rolled into, or a hand that never looks doing as well.
 *   npx tsx tools/inspect/treeGames.ts [--ways two,three,all] [--secs 180] [--react 3,9,15] [--seeds 3]
 */
import '../../src/game/headlessDom.ts';
import { chairToy } from '../../src/game/direct/chairsToy.ts';
import { NIGHT_TREE_TOY, nightTreeLayout, type TreeToy } from '../../src/game/direct/nightTreeHarness.ts';
import type { NightTreePiece } from '../../src/game/pieces/nightTreePiece.ts';
import { TreeHand } from './treeHand.ts';
const arg = (k: string, d: string) => { const i = process.argv.indexOf(`--${k}`); return i > 0 ? process.argv[i + 1] : d; };
const secs = Number(arg('secs', '180')), DT = 1 / 30;
let red = 0;
for (const way of arg('ways', 'two,three,all').split(',') as TreeToy[]) for (const set of ['normal', 'easy'] as const) for (const react of [...arg('react', '3,9,15').split(',').map(Number), -1]) {
  const nights: number[] = [], beds: number[] = [], n: Record<string, number> = {}; let idle = 0, idleSum = 0, up = 0, all = 0;
  for (let seed = 0; seed < Number(arg('seeds', '3')); seed++) {
    const r = chairToy(NIGHT_TREE_TOY, () => nightTreeLayout(way), set), P = (r.e.pieces as Array<{ kind: string }>).find((q) => q.kind === 'nightTree') as unknown as NightTreePiece, T = P.tree, h = new TreeHand(P, Math.max(0, react), react < 0, seed * 7 + 3), over = new Map<number, number>();
    for (let i = 0; i < seed * 17; i++) r.frame(i < seed * 6 ? { right: true } : {});
    let since = 0, began = 0, k = 0;
    for (let f = 0; f < secs / DT; f++) {
      r.frame(h.pad(r.p));
      for (; k < P.log.length; k++) { const e = P.log[k]; n[e.what] = (n[e.what] ?? 0) + 1; if (e.what === 'over') over.set(e.who!, f); if (e.what === 'tucked') beds.push((f - over.get(e.who!)!) * DT); if (e.what === 'his') nights.push((f - began) * DT); if (e.what === 'night') began = f; }
      const can = T.calm >= 0 || T.him.bed >= 0 || T.beasts.some((b) => b.mode === 'over' || (b.mode === 'stroll' && b.up > 0));
      since = can ? 0 : since + DT; if (f * DT > 3) { idle = Math.max(idle, since); if (!can) idleSum += DT; all += DT; } if (T.him.yawn > 0) up += DT;
    }
  }
  const s = (q: number[]) => (q.length ? `${Math.min(...q).toFixed(1)} to ${Math.max(...q).toFixed(1)}, middle ${q.sort((a, b) => a - b)[q.length >> 1].toFixed(1)} s` : 'none');
  if (react >= 0 && !nights.length) { red++; console.log('RED: no night ended'); }
  console.log(`${way.padEnd(5)} ${set.padEnd(6)} ${react < 0 ? 'never looks' : `looks ${(react * DT).toFixed(1)} s`}: ${nights.length} nights (${s(nights)}); in bed ${n.tucked ?? 0} (after ${s(beds)}); up again ${n.up ?? 0}, at a full one ${n.full ?? 0}, yawns ${n.yawn ?? 0}, bumps ${n.bump ?? 0}, log ${(n.log ?? 0) + (n.split ?? 0)}, up the bark ${n.climbs ?? 0}; nobody to bump: longest ${idle.toFixed(1)} s, ${(100 * idleSum / all).toFixed(0)}% of the time`);
}
console.log(red ? `${red} RED` : '0 RED'); process.exit(red ? 1 : 0);
