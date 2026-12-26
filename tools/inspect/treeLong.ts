/**
 * THE LONG GAMES OF THE NIGHT TREE (8-8; ENG-W6LIGHTS, 12-24; the lead: "the count's hand isn't the real one"). The hand of treeTouch.mjs without a browser: it goes by where it SEES her (it does not read ahead), its thumbs are
 * `--thumb` steps late and it knows that, and the glass takes 3 steps more, which it does not (`--glass`). Whole games, one after another, from other starts: how long, tree by tree, and in the longest where the time went.
 *   npx tsx tools/inspect/treeLong.ts [--starts 48] [--thumb 6] [--glass 3] [--sets normal,easy] [--most 210,180] [--from 0]
 * Red: a game over `most` seconds (Normal, Easy).
 */
import '../../src/game/headlessDom.ts';
import { chairToy } from '../../src/game/direct/chairsToy.ts';
import { NIGHT_TREE_TOY, nightTreeLayout } from '../../src/game/direct/nightTreeHarness.ts';
import type { NightTreePiece } from '../../src/game/pieces/nightTreePiece.ts';
import { TreeHand, type Pad } from './treeHand.ts';
const opt = (k: string, d: string) => { const i = process.argv.indexOf(`--${k}`); return i > 0 ? process.argv[i + 1] : d; };
const starts = Number(opt('starts', '48')), from = Number(opt('from', '0')), glass = Number(opt('glass', '3')), thumb = Number(opt('thumb', '6')), most = opt('most', '210,180').split(',').map(Number); let bad = 0;
for (const set of opt('sets', 'normal,easy').split(',') as Array<'normal' | 'easy'>) {
  const games: Array<{ s: number; total: number; trees: number[]; why: string }> = [];
  for (let s = from; s < from + starts; s++) {
    const r = chairToy(NIGHT_TREE_TOY, () => nightTreeLayout('w88'), set), P = (r.e.pieces as Array<{ kind: string }>).find((q) => q.kind === 'nightTree') as unknown as NightTreePiece, h = new TreeHand(P, 9, false, s * 7 + 3, false), due: Pad[] = []; h.lag = glass; h.thumb = thumb; if (thumb) h.sloppy = { x: 25, vy: 180 };
    let f = 0, his = 0, t0 = 0; const trees: number[] = [], n = { bumps: 0, over: 0, up: 0, full: 0, yawn: 0, none: 0, woken: 0 }, notes: string[] = [];
    for (; f < 600 * 30 && his < 3; f++) {
      const k = P.log.length; due.push(h.pad(r.p)); r.frame(due.length > glass ? due.shift()! : {});
      const L = P.log.slice(k); for (const e of L) { if (e.what === 'bump') { n.bumps++; if (!L.some((q) => ['over', 'cross', 'startled', 'flutter', 'eye', 'woken'].includes(q.what))) n.none++; } else if (e.what in n) n[e.what as 'over']++; if (e.what === 'his') { his++; trees.push(Math.round((f - t0) / 30)); t0 = f; notes.push(`${n.over} over, ${n.up} up again, ${n.none} of ${n.bumps} bumps at nobody, ${n.full} at a full one, ${n.yawn} yawns, ${n.woken} woken`); for (const q of Object.keys(n)) n[q as 'over'] = 0; } }
    }
    games.push({ s, total: Math.round(f / 30), trees, why: notes.join(' | ') });
  }
  games.sort((a, b) => a.total - b.total); const T = games.map((g) => g.total), lim = set === 'normal' ? most[0] : most[1], over = T.filter((t) => t > lim).length; bad += over;
  const mid = (k: number) => games.map((g) => g.trees[k] ?? 999).sort((a, b) => a - b)[games.length >> 1], top = (k: number) => Math.max(...games.map((g) => g.trees[k] ?? 999));
  console.log(`${over ? 'RED ' : 'ok  '} ${set}, thumbs ${(thumb / 30).toFixed(1)} s late, the glass ${(glass / 30).toFixed(1)}: middle ${T[T.length >> 1]} s, nine of ten under ${T[Math.floor(T.length * 0.9)]}, longest ${T[T.length - 1]}; over ${lim} s: ${over} of ${T.length}. Trees, middle and longest: ${[0, 1, 2].map((k) => `${mid(k)} / ${top(k)}`).join(', ')}`);
  for (const g of games.slice(-3).reverse()) console.log(`      start ${g.s}: ${g.total} s, ${g.trees.join(' + ')}: ${g.why}`);
}
process.exit(bad ? 1 : 0);
