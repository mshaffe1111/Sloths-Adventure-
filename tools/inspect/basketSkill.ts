/**
 * THE BOTS AND THE BASKET (ENG-W6BASKET; basketRow.ts, pieces/basketPiece.ts): what a player who has been told once does, on any stage's rows by its data,
 * with the game's own moves. One hook in firsttimer.ts pad(). BASKET_SKILL.on off is the control: he plays on as if nobody looked.
 *   in      by a basket before a watched stretch, he steps into it; he walks no watched ground without one
 *   freeze  ears or cheeks up: as soon as he has seen them his thumb is off the glass, till the look is over and he has seen that
 *   on      free: he shuffles on; where the basket stops he waits for the end of a look, then out, over, and into the next one
 *   up      where the way on is over his head he goes back onto the step behind him, and up from there into the next basket
 *   lights  by a light that shines one way he stands where it is always dark, and runs to the next such place when nobody's light is on the way
 *   line    in the queue he shuffles down the line whenever he is free, and off a raft that rings
 */
import { BASKET, floorUnder, noseOf, OVERLINE, shuffleEnd } from '../../src/game/basketRow.ts';
import { clearRun, darkAt } from '../../src/game/basketLight.ts';
import type { BasketPiece, RowNow } from '../../src/game/pieces/basketPiece.ts';
import type { Pad } from '../../src/game/realPlay.ts';
import type { Platform, PlayerState } from '../../src/game/types.ts';

export const BASKET_SKILL = { on: true };
/** a run (px/s); from a lip a jump out of a stand: he goes from this near it (px) */
const RUN = 285, LIP = 26;
type Eyes = { row: RowNow | null; phase: string; since: number; saw: string; stepped: boolean };
/** what stands right in front of him, higher than he walks up and no higher than he hops */
const curb = (all: readonly Platform[], p: PlayerState): boolean => all.some((q) => q.type === 'solid' && q.x > p.x && q.x < p.x + 44 && q.y < p.y - 6 && q.y > p.y - 120 && q.y + q.height > p.y - 6);
/** the next basket stands over his head: the wall it is on, and the step behind him that he goes up by (null: he just jumps) */
function wayUp(all: readonly Platform[], p: PlayerState, next: { x: number; y: number } | undefined): { wall: Platform; step: Platform } | null {
  if (!next) return null;
  const wall = all.find((q) => q.type === 'solid' && next.x > q.x && next.x < q.x + q.width && Math.abs(q.y - next.y) < 4);
  if (!wall || p.y - wall.y > 320) return null;
  const step = all.find((q) => q !== wall && q.x + q.width < wall.x - 40 && q.x + q.width > wall.x - 300 && q.y < wall.y + 170 && q.y > wall.y + 60 && q.height < 60);
  return step ? { wall, step } : null;
}
/** up by the step: from beside it, straight up and back onto it; then along it and over to the wall's top */
function upBy({ wall, step }: { wall: Platform; step: Platform }, p: PlayerState, e: Eyes, early: boolean): Pad {
  const edge = step.x + step.width;
  if (p.grounded && Math.abs(p.y - step.y) < 6) { e.stepped = true; return p.x > edge - 30 ? { right: true, jump: true, press: true } : { right: true }; }
  if (p.grounded) { e.stepped = false; return p.x < edge + 24 ? { right: true } : early ? { jump: true, press: true } : {}; }
  if (e.stepped) return { right: true, jump: true, press: p.vy > 0 && p.y > wall.y - 10 };
  return p.y > step.y - 14 ? { jump: true, press: p.vy > -60 && p.vy < 200, right: p.x < edge + 20 } : { left: p.x > edge - 40, jump: true };
}
interface Bot { e: { pieces?: ReadonlyArray<{ kind: string }>; standingOnId: number }; sim: { p: PlayerState; platforms: Platform[]; stage: unknown }; who: { stopReact: number }; t: number }
/** when he saw the last change, a bot: his thumb follows it a moment late */
const eyes = new WeakMap<object, Eyes>();

export function basketBotStep(bot: unknown): { pad: Pad; wait?: true } | null {
  const b = bot as Bot;
  if (!BASKET_SKILL.on || !(b.sim.stage as { lunch?: unknown[] }).lunch?.length) return null;
  const p = b.sim.p, piece = b.e.pieces?.find((q) => q.kind === 'basket') as BasketPiece | undefined;
  if (!piece) return null;
  const right: Pad = { right: true }, left: Pad = { left: true };
  // (a petal on a sleeper's nose: a hop by him has it off, as anybody would who sees it there)
  if (!piece.worn && !piece.caught && p.grounded && piece.naps.some((q) => q.petal && q.off < 0 && q.row.floor !== undefined && Math.abs(q.y - p.y) < 6 && noseOf(q.row).x - p.x < 44 && noseOf(q.row).x - p.x > -30)) return { pad: { right: true, jump: true, press: true } };
  const row = piece.rows.find((r) => !r.done && p.x > r.row.x0 - 300 && p.x < r.row.x1 + 4 && Math.abs(p.y - r.row.floor) < 320);
  if (!row) return null;
  // (out of a basket, on over whatever there is: over each gap and up each step as on any road)
  const all = b.sim.platforms, run = (): Pad => {
    if (p.grounded) return !floorUnder(all, p.x + 22, p.y, 60) || curb(all, p) ? { right: true, jump: true, press: true } : right;
    const to = all.filter((q) => q.type === 'solid' && !q.broken && !q.bed && q.x + q.width > p.x + 8 && q.x < p.x + 300 && q.y > p.y - 190 && q.y < p.y + 200).sort((q, k) => q.x - k.x)[0];
    // (on a long run the thumb is off at the top of the hop: held, his leaf opens and carries him past a small root. Falling short of the next one: a second jump)
    const again = !!to && p.vy > 0 && p.y > to.y - 12 && p.x < to.x - 4;
    return { right: true, jump: !row.row.dash || p.vy < 0 || again, press: again };
  };
  if (row.row.sweep) {
    const s = row.row.sweep, at = row.row.otters.map((o) => o.x), easy = (piece as unknown as { easy: boolean }).easy;
    if (piece.caught) return { pad: {}, wait: true };
    // (at the next one's feet he may have to stop, on 68 px: a thumb off in time)
    const stop = at.find((x) => x > p.x - 10 && x - p.x < Math.max(24, p.vx * 0.3));
    if (stop !== undefined && p.vx > 60 && !clearRun(s, at, row.clock + (stop - p.x) / RUN, stop, RUN * 0.8, easy, 0.05)) return { pad: p.grounded || p.vy > 0 ? {} : { jump: true } };
    if (Number.isNaN(row.clock) || p.x < at[0] - s.reach - 30 || !darkAt(s, at, p.x)) return { pad: run() };
    // (at one's feet: to the middle of the dark, so a slow thumb is still in it)
    const feet = at.find((x) => Math.abs(p.x - x) <= 34);
    const room = Math.min(0.45, b.who.stopReact), go = clearRun(s, at, row.clock + 0.1, p.x, RUN * 0.8, easy, Math.min(0.15, room / 2));
    if (go || !p.grounded) return { pad: run() };
    return feet !== undefined && p.x < feet - 10 ? { pad: right } : { pad: {}, wait: true };
  }
  if (row.raft) {
    const d = row.row.drift!, f = row.raft.plat;
    // (into the basket on it; still till it lies at the far bank; and then as in any basket)
    if (!piece.worn && f.x < d.x0 + 1 && p.x < d.x0 + 200) return { pad: p.x < row.raft.basket.x ? right : left };
    if (piece.worn && f.x < d.x1 - f.width - 1 && p.x < f.x + f.width) return { pad: {}, wait: true };
  }
  const mine = piece.baskets.filter((q) => piece.rows[q.row] === row && !q.gone);
  const first = mine.reduce((m, q) => (q.home.x < m.home.x ? q : m), mine[0]);
  if (!first) return null;
  if (piece.caught) return { pad: {}, wait: true };
  // what he has seen of the otters, a moment late
  const e = eyes.get(piece) ?? { row: null, phase: 'free', since: 0, saw: 'free', stepped: false };
  eyes.set(piece, e);
  if (e.row !== row || e.phase !== row.phase) { e.row = row; e.phase = row.phase; e.since = b.t; }
  if (b.t - e.since >= Math.min(0.45, b.who.stopReact)) e.saw = e.phase;
  const free = e.saw === 'free' && row.phase === 'free', w = row.row;
  // out of a basket
  // (the next one: still where it was laid; the one he has just hopped out of is not it)
  const over = (from: number) => mine.filter((q) => q !== piece.worn && !q.left && !q.gone && q.x === q.home.x && q.x > from).sort((q, k) => q.x - k.x)[0];
  // (everything of the long run only on a row that has one: at a wall and its crate his old way up is the right one)
  const dash = !!w.dash;
  if (!piece.worn) {
    const up = p.x > w.x0 ? wayUp(b.sim.platforms, p, over(p.x - 40)) : null;
    if (up && p.y > up.wall.y + 4 && up.wall.x < p.x + 330) return { pad: upBy(up, p, e, row.phase === 'free' && row.since < 1) };
    // (beside the floor over the line: straight up, a second jump at the top of the first, and over its edge)
    const lid = w.queue?.eats ? b.sim.platforms.find((f) => f.type === 'solid' && f.x > w.queue!.x0 && f.x > p.x - 10 && f.x < p.x + 90 && w.queue!.floor - f.y >= OVERLINE.top[0] && w.queue!.floor - f.y <= OVERLINE.top[1]) : undefined;
    if (lid && !p.grounded && p.y > lid.y - 6) return { pad: { jump: true, press: p.vy > -60 && p.vy < 200 } };
    if (!p.grounded) return p.x > w.x0 - 60 ? { pad: (dash ? (over(p.x - 40)?.x ?? 1e9) - p.x < 230 && (p.vy > 0 || floorUnder(all, p.x + 50, p.y, 260)) : over(p.x - 40)) ? right : run() } : null;
    // (never back for the one he left behind him at a lip: DIRECT-65's surprise, a hop with no basket after it)
    const near = mine.filter((q) => Math.abs(q.y - p.y) < 90 && (q.x === q.home.x || q.x > p.x - 60)).sort((q, k) => Math.abs(q.x - p.x) - Math.abs(k.x - p.x))[0];
    if (p.x < w.x0) { // (before the stretch: into the first one)
      if (first.left && Math.abs(first.x - p.x) < BASKET.clear) return { pad: p.x > first.x ? right : left };
      if (curb(b.sim.platforms, p) && p.x < first.x) return { pad: { right: true, jump: true, press: true } };
      return p.x < first.x - 6 ? { pad: right } : { pad: p.x > first.x + 6 ? left : right };
    }
    if (near && !near.left && near.x > p.x - 200 && Math.abs(near.x - p.x) < 420) return { pad: near.x > p.x ? (dash && p.x > w.x0 ? run() : right) : left };
    return { pad: p.x > w.x0 ? run() : right };
  }
  // (on a line that is eaten at its far end: to just short of the floor over it, and there up, early in a free time, onto it)
  const q = w.queue, hop = q?.eats && p.x > q.x0 - 40 && p.x < q.x1 && Math.abs(p.y - q.floor) < 40 ? b.sim.platforms.filter((f) => f.type === 'solid' && f.x > q.x0 && f.x < q.x1 && q.floor - f.y >= OVERLINE.top[0] && q.floor - f.y <= OVERLINE.top[1]).sort((f, g) => f.x - g.x)[0] : undefined;
  if (hop && free) {
    const off = hop.x - 40 - p.x;
    if (off > 14) return { pad: right };
    if (off < -20) return { pad: left };
    return row.since >= 0 && row.since < 1.2 ? { pad: { jump: true, press: true } } : { pad: {}, wait: true };
  }
  // in one
  if (!free) return { pad: {}, wait: true };
  const end = shuffleEnd(b.sim.platforms, p.x, p.y, 1, w.x1);
  if (end.x >= w.x1 - 12) return { pad: right };
  if (end.x - p.x > LIP) return { pad: right };
  // (the lip: out, over and in again takes this long; he goes only in the first of a free time, so he has all of it)
  const next = over(end.x + 6), back = !!wayUp(b.sim.platforms, p, next), takes = ((next?.x ?? w.x1) - p.x) / RUN + 0.35;
  // (put back at a lip: nobody looks until he has moved, so now is the time)
  // (a long run he sets out on as soon as he has seen the look is over, whether he makes it or not: nobody sits there and reckons)
  const long = !!row.dashes?.some((q) => Math.abs(q.from.x - end.x) < 14);
  if (Number.isNaN(row.clock) || (row.since >= 0 && (long ? row.since < 1 : row.t.free - row.since > takes))) return { pad: { [back ? 'left' : 'right']: true, jump: true, press: true } };
  return { pad: {}, wait: true };
}
