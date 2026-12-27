/**
 * THE HAND THAT PLAYS A PICTURE INSIDE A RUN (ENG-W7DIG; for 7-3's and 7-6's test bots): a bot walks a level by its own rules; from the moment a carving would take him in until it
 * lets him out, and till the hall it broke has fallen, this one has the thumb.
 *   const hand = pictureHand(sim, 'ordinary', 1);
 *   each frame:  sim.frame(hand.pad() ?? own());
 * `pad()` is asked once a frame, just before it. Null: the run is the bot's. It sets nothing on the engine, only the pad. It walks nobody up to a carving: the bot does (it stops of itself
 * once he is in reach). `through`: it also walks the fallen hall, hand over hand, till he stands in the way out (dugPlay.ts, ENG-W6LIGHTS).
 *   npx tsx tools/difficulty/pictureHand.ts [--n 4]   the three digs of 7-6 on one road, first step to door
 */
import '../../src/game/headlessDom.ts';
import { pathToFileURL } from 'node:url';
import { DT, type Pad, type RealPlay } from '../../src/game/realPlay.ts';
import { WALL, type PicturePiece } from '../../src/game/pieces/picturePiece.ts';
import type { DugHallPiece } from '../../src/game/pieces/dugHallPiece.ts';
import type { DigGame } from '../../src/game/pictures/dig.ts';
import type { CrossGame } from '../../src/game/pictures/cross.ts';
import { BAY, DUG, dugCols, dugOver, leftOf, nodeKey, topOf, type DugNode } from '../../src/game/dugHall.ts';
import type { Way } from '../../src/game/pictures/picture.ts';
import { lumpHop, thumbFor, whereNow } from '../inspect/dugPlay.ts';
import { wayTo, type Step } from '../../src/game/dugFinds.ts';
import { digHand, type Kind } from './digHand.ts';
import { crossHand, NEAREST } from './crossHand.ts';
import type { Who } from './hand.ts';

/** what came of each picture he was in, in order: which of the stage's, how long (s), done or put out of it; and of each hall he was walked through */
export interface PicturePlay { wall: number; seconds: number; done: boolean }
export interface PictureHand { pad(): Pad | null; readonly plays: PicturePlay[]; readonly halls: number[] }
export interface HandWays { /** how he digs (digHand.ts) */ dig?: Kind; /** which chair next (crossHand.ts) */ order?: readonly number[]; /** he is walked through the hall that fell, to its way out */ through?: boolean; /** he goes for what somebody lost in the rock (DugFalls.prize): digs to it, and fetches it out of the hall before he goes on */ seeks?: boolean }

const isDig = (g: unknown): g is DigGame => !!(g as DigGame).dug && !!(g as DigGame).beasts;
const isCross = (g: unknown): g is CrossGame => !!(g as CrossGame).lanes;

export function pictureHand(r: RealPlay, who: Who, seed: number, ways: HandWays = {}): PictureHand {
  const all = r.e.pieces as unknown as Array<{ kind: string }>, W = all.find((q) => q.kind === 'picture') as unknown as PicturePiece | undefined, halls = all.filter((q) => q.kind === 'dugHall') as unknown as DugHallPiece[];
  const plays: PicturePlay[] = [], out: number[] = [], walkers = new Map<DugHallPiece, () => Pad | null>(), seekers = new Map<DugHallPiece, () => Pad | null>();
  let run: PicturePiece['run'] = null, hand: ((dt: number) => Way | null) | null = null;
  const pad = (): Pad | null => {
    if (!W) return null;
    const p = r.p;
    if (W.run !== run) {
      run = W.run; hand = null;
      if (run) {
        const wall = W.runs.at(-1)!.wall, g = (run.game as unknown as { game: unknown }).game;
        plays.push({ wall, seconds: 0, done: false });
        // (each time he goes in he is another hand: another seed)
        // (asked by what it is made of, not by its class: on the built page the game's classes are not this file's, tools/testlink/level76play.mjs)
        if (isDig(g)) hand = digHand(g, who, seed + plays.length - 1, ways.seeks && g.seeds.some((q) => q.prize) ? 'greedy' : ways.dig);
        else if (isCross(g)) hand = crossHand(g, who, seed + plays.length - 1, ways.order ?? NEAREST);
        else throw new Error(`no hand plays picture ${wall}`);
      }
    }
    if (run) {
      const me = plays.at(-1)!, way = run.full ? hand!(DT) : null;
      me.seconds += DT;
      me.done = run.game.done;
      return way ? { [way]: true } : {};
    }
    // (what he dug falls: he stands and looks)
    const h = halls.find((q) => q.holds || (q.mode === 'whole' && W.walls.some((w) => w.done && dugOver(q.hall, w.row))));
    if (h) return {};
    // (in reach of a carving that is not done: he stands still, and it takes him in. Put out of it, or come out by himself, he goes away first, till it would take him again)
    const w = W.walls.find((q) => !q.done && p.grounded && Math.abs(p.y - q.row.floor) < 4 && Math.abs(p.x - q.row.x) < (q.stood === null ? WALL.near - 30 : WALL.near + WALL.away));
    if (w) return w.stood === null ? {} : p.x < w.row.x ? { left: true } : { right: true };
    if (!ways.through) return null;
    // (past its right side he is out of it, however he came there)
    halls.forEach((k, i) => { if (walkers.has(k) && !out.includes(i) && p.x > leftOf(k.hall, dugCols(k.hall)) - 10) out.push(i); });
    const q = halls.find((k) => k.mode === 'open' && k.hall.falls && !out.includes(halls.indexOf(k)) && k.away(p.x, p.y) === 0);
    if (!q) return null;
    // (what lay in the rock, first: to its square, and there up to it)
    const own = q.hall.finds?.at(-1), lost = ways.seeks ? r.e.collectibles.find((k: { id: number; type: string; hidden?: boolean; collected: boolean }) => k.id === own && k.type === 'find' && !k.hidden && !k.collected) : undefined;
    if (lost) {
      const c = Math.floor((lost.x - leftOf(q.hall, 0)) / BAY.w);
      if (!seekers.has(q)) seekers.set(q, hallHand(r, q, (k) => k.c === c && k.s === 'F' && Math.abs(topOf(q.hall, k.r + 1) - lost.y) < BAY.h));
      return seekers.get(q)!() ?? { right: p.x < lost.x - 6, left: p.x > lost.x + 6 };
    }
    if (!walkers.has(q)) walkers.set(q, hallHand(r, q));
    const go = walkers.get(q)!();
    if (!go) out.push(halls.indexOf(q));
    return go;
  };
  return { pad, plays, halls: out };
}

/** the hall that fell, walked from wherever he is in it to its way out, or to `goal` (then he leaps from wall to wall as well): a pad a frame, null when he stands there. Lost (he fell, a crust went under him), he looks where he is and goes on from there */
export function hallHand(r: RealPlay, H: DugHallPiece, goal?: (q: DugNode) => boolean): () => Pad | null {
  const h = H.hall;
  let road: Step[] | null = null, first = '', i = 0, t = 0, still = 0, side = 0, flies: Pad | null = null;
  return () => {
    const row = h.falls!.door.r, at = whereNow(h, r);
    if (goal && at && goal(at)) return null;
    if (!goal && r.p.x > leftOf(h, dugCols(h)) - 10 && Math.abs(r.p.y - topOf(h, row + 1)) < 6 && r.p.grounded) return null;
    // (in a leap his thumb stays up and over till he has the wall across)
    if (!at) { t++; return (flies && !r.p.grounded ? flies : null) ?? lumpHop(h, r, side) ?? {}; }
    if (t > 3) flies = null;
    while (road && i < road.length && nodeKey(road[i].to) === nodeKey(at)) { i++; t = 0; }
    if (!road || i >= road.length || t > 240 || (t > 20 && nodeKey(at) !== (i ? nodeKey(road[i - 1].to) : first))) {
      road = goal ? wayTo(h, at, goal) : wayTo(h, at, (q) => q.c === dugCols(h) && q.r === row, false); i = 0; t = 0; first = nodeKey(at);
      if (!road) { if (++still > 300) throw new Error(`no road out of the hall at ${h.x0} from ${nodeKey(at)}:\n${h.rows.join('\n')}`); return {}; }
      if (!road.length) return { right: true };
    }
    still = 0; t++;
    const s = road[i];
    // (round a wall's foot and under it: down held to the end drops him there, so for the last of it he steers toward the rock)
    if (s.how === 'along' && s.to.s === 'C' && (at.s === 'L' || at.s === 'R') && s.to.r > at.r) {
      const hold = (r.e as unknown as { dugHold: { hy: number } | null }).dugHold;
      if (hold && topOf(h, at.r + 1) - hold.hy < DUG.foot - 6) return at.s === 'R' ? { right: true } : { left: true };
    }
    if (s.how === 'along') { const q = thumbFor(h, r, at, s.to, t); side = q.right ? 1 : q.left ? -1 : 0; return q; }
    // (letting go: of a roof by a fresh thumb down; of a wall by climbing down it to its foot and past that)
    if (s.how === 'drop') return at.s === 'C' ? { down: t % 6 < 3 } : at.s === 'F' ? {} : { down: true };
    // (a leap: a press; held while he is on the wall still, it would be up it)
    if (at.s === 'F') return {};
    const over: Pad = at.s === 'R' ? { left: true } : { right: true };
    if (t % 14 !== 1) return over;
    flies = { jump: true, ...over };
    return { press: true, ...over };
  };
}

async function main() {
  const { chairToy } = await import('../../src/game/direct/chairsToy.ts'), { DIG_TOY, digHallLayout } = await import('../../src/game/direct/digHarness.ts');
  const k = process.argv.indexOf('--n'), n = k > 0 ? Number(process.argv[k + 1]) : 4;
  let red = 0;
  for (const set of ['normal', 'easy'] as const) for (const who of ['sure', 'ordinary', 'child'] as const) for (let s = 1; s <= n; s++) {
    const r = chairToy(DIG_TOY, (q) => digHallLayout(q, 'dig-three', s), set), hand = pictureHand(r, who, s, { through: true }), e = r.e as unknown as { exitOn: boolean };
    let f = 0, at = [0, 0, 0], hearts = r.p.hp;
    for (; f < 500 * 30 && !e.exitOn; f++) { r.frame(hand.pad() ?? { right: true }); if (hand.halls.length && !at[hand.halls.length - 1]) at[hand.halls.length - 1] = f / 30; }
    const ok = e.exitOn && hand.plays.filter((q) => q.done).length === 3 && hand.halls.length === 3;
    if (!ok) red++;
    console.log(`${set} ${who} ${s}: ${ok ? 'out by the door' : 'RED'} after ${(f / 30).toFixed(0)} s; digs ${hand.plays.map((q) => `${q.seconds.toFixed(0)}${q.done ? '' : '-'}`).join(' ')}; out of the halls at ${at.map((q) => q.toFixed(0)).join(' ')}; hearts lost ${hearts - r.p.hp}${ok ? '' : ` (he is at ${Math.round(r.p.x)}, ${Math.round(r.p.y)})`}`);
  }
  console.log(`${red} RED`);
  process.exit(red ? 1 : 0);
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) void main();
