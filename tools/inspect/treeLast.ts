/**
 * THE LAST BED (8-8; ENG-W6LIGHTS): everybody in bed, one hollow open, he anywhere on the tree: does a hand get into it, and in how long. Every hollow, every start, its own thumbs late, and sloppy: leaps up to 25 px beside where it means to, presses again up to 0.1 s too soon or late.
 *   npx tsx tools/inspect/treeLast.ts [--way quiet] [--thumb 3,6,9: how many steps late its own thumbs are]      red: over 20 s
 */
import '../../src/game/headlessDom.ts';
import { chairToy } from '../../src/game/direct/chairsToy.ts';
import { NIGHT_TREE_TOY, nightTreeLayout, type TreeToy } from '../../src/game/direct/nightTreeHarness.ts';
import type { NightTreePiece } from '../../src/game/pieces/nightTreePiece.ts';
import { boughY } from '../../src/game/nightTree.ts';
import { TreeHand } from './treeHand.ts';
const arg = (k: string, d: string) => { const i = process.argv.indexOf(`--${k}`); return i > 0 ? process.argv[i + 1] : d; }, way = arg('way', 'quiet') as TreeToy; let red = 0;
for (const thumb of arg('thumb', '0,3,6,9,12').split(',').map(Number)) for (const set of ['normal', 'easy'] as const) for (let open = 0; ; open++) {
  const r = chairToy(NIGHT_TREE_TOY, () => nightTreeLayout(way), set), P = (r.e.pieces as Array<{ kind: string }>).find((q) => q.kind === 'nightTree') as unknown as NightTreePiece, T = P.tree, t: number[] = [];
  if (open >= T.hollows.length) break;
  for (const from of [0, 1, 2, 3]) for (const at of [0.12, 0.35, 0.62, 0.88]) {
    const x = T.r.x + T.r.w * at; if (from && !T.r.boughs.some((b) => b.up === from && x > T.r.x + b.x0 + 20 && x < T.r.x + b.x1 - 20)) continue;
    let k = 0; T.beasts.forEach((b) => { if (k === open) k++; const h = T.hollows[k]; Object.assign(b, { mode: 'bed', hollow: k, x: h.x, y: h.y, up: -1 }); k++; }); T.hollows.forEach((h, i) => { h.full = i === open ? null : T.beasts.findIndex((b) => b.hollow === i); });
    Object.assign(T.him, { yawn: 0, safe: 0, to: -1, bed: -1, in: -1, still: 0 }); r.stand(x, boughY(T.r, from)); r.frame({}); r.frame({});
    const h = new TreeHand(P, 15, false, 5 + from * 11 + Math.round(at * 100)), n = P.log.filter((e) => e.what === 'his').length; h.thumb = thumb; if (thumb) h.sloppy = { x: 25, vy: 180 }; let f = 0;
    for (; f < 40 * 30 && P.log.filter((e) => e.what === 'his').length === n; f++) r.frame(h.pad(r.p));
    t.push(f / 30); T.him.bed = -1; P.hold = { held: false, hidden: false, to: null, toss: 0 };
  }
  const h = T.hollows[open], most = Math.max(...t); if (most > 20) red++;
  console.log(`${most > 20 ? 'RED ' : '    '}${set.padEnd(6)} thumbs ${(thumb / 30).toFixed(1)} s late, the open bed on storey ${h.up} ${h.end < 0 ? 'left ' : 'right'}: ${t.map((q) => (q >= 40 ? 'NEVER' : q.toFixed(1))).join(' ')}`);
}
console.log(red ? `${red} RED` : '0 RED'); process.exit(red ? 1 : 0);
