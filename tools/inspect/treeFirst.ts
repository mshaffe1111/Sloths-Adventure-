/**
 * THE NIGHT TREE, THE FIRST NIGHT (8-8; ENG-W6LIGHTS; treeHand.ts): from a fresh start, how long till all are in bed and he is too; every start counted, those that never end first of all (treeGames.ts counts
 * only the nights that do). A child is the hand half a second late. Red: one over `--most` seconds.
 *   npx tsx tools/inspect/treeFirst.ts [--ways three,all,first] (first: the small tree and the great one after it) [--react 15] [--starts 24] [--from 0: other hands, never seen] [--most 60,180,240] [--part 1/4]   HAND=plain: one that does not read where she will be, only sees; THUMB=3: its own thumbs so many steps late too, and sloppy
 */
import '../../src/game/headlessDom.ts';
import { chairToy } from '../../src/game/direct/chairsToy.ts';
import { NIGHT_TREE_TOY, nightTreeLayout, type TreeToy } from '../../src/game/direct/nightTreeHarness.ts';
import type { NightTreePiece } from '../../src/game/pieces/nightTreePiece.ts';
import { TreeHand } from './treeHand.ts';
const arg = (k: string, d: string) => { const i = process.argv.indexOf(`--${k}`); return i > 0 ? process.argv[i + 1] : d; };
const from = Number(arg('from', '0')), ways = arg('ways', 'three,all,first').split(',') as TreeToy[], most = arg('most', '60,180,240').split(',').map(Number), starts = Number(arg('starts', '24')), CAP = Number(arg('cap', '300')), [part, parts] = arg('part', '1/1').split('/').map(Number);
let red = 0, j = 0;
for (const [w, way] of ways.entries()) for (const react of arg('react', '15').split(',').map(Number)) for (const set of ['normal', 'easy'] as const) {
  if (j++ % parts !== part - 1) continue;
  const out: number[] = [], lim = most[w] ?? most[most.length - 1];
  for (let s = 0; s < starts; s++) {
    const r = chairToy(NIGHT_TREE_TOY, () => nightTreeLayout(way), set), P = (r.e.pieces as Array<{ kind: string }>).find((q) => q.kind === 'nightTree') as unknown as NightTreePiece, h = new TreeHand(P, react, false, (s + from) * 7 + 3, process.env.HAND !== 'plain'); h.thumb = Number(process.env.THUMB ?? 0); if (h.thumb) h.sloppy = { x: 25, vy: 180 };
    // (he starts each time from somewhere else, some steps in)
    for (let i = 0; i < s * 7; i++) r.frame(i < s * 3 ? (s % 2 ? { right: true } : { left: true }) : {});
    let f = 0; for (; f < CAP * 30 && P.log.filter((e) => e.what === 'his').length < ((way as string) === 'w88' ? 3 : way === 'first' ? 2 : 1); f++) r.frame(h.pad(r.p));
    out.push(f / 30);
  }
  out.sort((a, b) => a - b); const over = out.filter((t) => t > lim || t >= CAP).length; if (over) red++;
  console.log(`${over ? 'RED  ' : '     '}${way.padEnd(6)} ${set.padEnd(6)} looks ${(react / 30).toFixed(1)} s: middle ${out[starts >> 1].toFixed(0)} s, longest ${out[starts - 1] >= CAP ? 'NEVER' : `${out[starts - 1].toFixed(0)} s`}; over ${lim} s: ${over} of ${starts} | ${out.map((t) => (t >= CAP ? '-' : t.toFixed(0))).join(' ')}`);
}
process.exit(red ? 1 : 0);
