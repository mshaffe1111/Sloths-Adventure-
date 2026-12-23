/**
 * EVERY ORDER CLIMBED BY THE PHONE'S OWN TOUCH (ENG-W6LIGHTS; src/game/chairWall.ts, chairHand.ts): all 120, the first climb (stays, goes), the way down, and the last climb with 120 pairs of
 * orders, by a hand that looks first for `--react` steps on each chair (0, a quick one; 9, a child's 0.3 s). Counts falls, and how long it takes. A fall is no red: never getting there is.
 * And ONE THAT NEVER LOOKS (`--blind`): six steps on each chair, then at the next one's place whether it is there or not; on the last climb, Normal, it must not get up (red if it does within 30 s).
 *   npx tsx tools/inspect/chairClimbs.ts [--react 0,5,9] [--part 1/4] [--blind]
 */
import '../../src/game/headlessDom.ts';
import type { RealPlay } from '../../src/game/realPlay.ts';
import { chairToy } from '../../src/game/direct/chairsToy.ts';
import type { DirectLayout, Setting } from '../../src/game/direct/lay.ts';
import { CHAIR_WALL_TOY, chairWallLayout, COURT, type ChairToy } from '../../src/game/direct/chairWallHarness.ts';
import { CHAIR, ledgeUp, type ChairMode } from '../../src/game/chairWall.ts';
import type { ChairWallPiece } from '../../src/game/pieces/chairWallPiece.ts';
import { Hop } from './chairHand.ts';

const arg = (k: string, d: string) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; }, blind = process.argv.includes('--blind'), reacts = blind ? [6] : arg('--react', '0,5,9').split(',').map(Number), [part, parts] = arg('--part', '1/1').split('/').map(Number);
const orders: number[][] = []; (function go(a: number[]) { if (a.length === 5) orders.push(a); else for (let c = 0; c < 5; c++) if (!a.includes(c)) go([...a, c]); })([]);
let red = 0;
for (const [what, mode, k] of [['climb', 'stays', 0], ['climb', 'goes', 0], ['down', 'goes', 1], ['last', 'calls', 0]] as Array<[ChairToy, ChairMode, number]>) for (const react of reacts) for (const set of ['normal', 'easy'] as const) {
  let up = 0;
  if (blind && mode !== 'calls') continue;
  let n = 0, falls = 0, secs = 0, longest = 0, clean = 0;
  for (const [j, o] of orders.entries()) {
    if (j % parts !== part - 1) continue;
    const lay = (s: Setting): DirectLayout => { const L = chairWallLayout(s, what, mode); for (const b of L.beats) { delete b.pictures; b.chairWalls = b.chairWalls!.map((w) => ({ ...w, from: w.from.map((_, i) => (i ? orders[(j * 7 + 3) % 120] : o)), shows: undefined })); } return L; };
    const r: RealPlay = chairToy(CHAIR_WALL_TOY, lay, set), w = (r.e.pieces as Array<{ kind: string }>).find((q) => q.kind === 'chairWall') as unknown as ChairWallPiece, W = w.walls[k], row = W.laid.row, down = row.way === 'down', N = W.seats.length;
    r.useRealInput(); r.safe = true;
    const start = () => { if (down) r.stand(row.x - 60, COURT.terrace); else r.stand(row.x - 60, row.floor); };
    start(); for (let i = 0; i < 45; i++) r.frame({});
    // (he goes by what he sees: from where he stands, the next chair that is out; from plain ground the first; over the last one the ledge)
    let f = 0, mine = 0, hop: Hop | null = null, goal = '';
    const topY = row.floor - ledgeUp(row.from.length), there = () => r.p.grounded && (down ? r.p.y > row.floor - 3 : r.p.y < topY + 3 && W.seats.every((q) => q.id !== r.standingOn));
    for (; f < 30 * (blind ? 30 : 60) && !there(); f++) {
      const on = r.p.grounded ? W.seats.findIndex((q) => q.id === r.standingOn) : -2, sill = !down && N > 5 && r.p.grounded && Math.abs(r.p.y - (row.floor - ledgeUp(1))) < 3;
      if (r.p.grounded) {
        let to: { x: number; y: number } | null = null, name = '';
        if (down) { const i = on < 0 ? N - 1 : on - 1; if (i < 0) to = { x: r.p.x + 90, y: row.floor }; else if (!W.seats[i].broken) to = { x: W.seats[i].x + CHAIR.w / 2, y: W.seats[i].y }; name = `${on}`; if (r.p.y > row.floor - 3) break; }
        else {
          const i = sill ? 5 : on < 0 ? 0 : on + 1; name = `${sill ? 's' : on}`;
          if (on === 4 && N > 5) to = { x: row.x + 125, y: row.floor - ledgeUp(1) }; else if (i >= N) to = { x: row.x + 275, y: topY }; else if (blind || !W.seats[i].broken) to = { x: W.seats[i].x + CHAIR.w / 2, y: W.seats[i].y };
          if (on < 0 && !sill && f > 20 && goal !== '-1') { mine++; }
          if (on < 0 && !sill && to && Math.abs(to.x - r.p.x) > 75) { goal = name; hop = null; r.frame(to.x > r.p.x ? { right: true } : { left: true }); continue; }
        }
        if (name !== goal || (hop && hop.t > 90)) { goal = name; hop = to && new Hop(to, react, 1, blind); }
        if (!hop && to) hop = new Hop(to, react, 1, blind);
      }
      r.frame(hop ? hop.pad(r.p) : {});
    }
    n++; falls += mine; if (!mine) clean++; secs += f / 30; longest = Math.max(longest, f / 30);
    if (there()) up++;
    if (blind ? there() && set === 'normal' : !there()) { red++; if (red < 6) console.log(`RED ${what} ${mode} react ${react} ${set} ${o}: at ${Math.round(r.p.x)}, ${Math.round(r.p.y)} on ${goal}`); }
  }
  console.log(`${what.padEnd(5)} ${mode.padEnd(5)} looks ${(react / 30).toFixed(2)} s ${set.padEnd(6)}: ${n} orders, up ${up}, ${clean} without a fall, ${falls} falls, ${(secs / n).toFixed(1)} s (longest ${longest.toFixed(0)})`);
}
console.log(`${red} RED`); process.exit(red ? 1 : 0);
