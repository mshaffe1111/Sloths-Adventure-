/**
 * direct/cliffKeep — THE GENERAL'S CAPUCHINS a level lays (ENG-48A; World 4's mix, 4-8 "Her Cliff, Floor by Floor": every floor has one of
 * his lookouts to get past). Rows (lay.ts Beat.monkeys, Beat.fruit) turned into capuchin.ts's own records, and the checks a laid one must
 * pass. Every one wears the General's collar.
 *   guard    paces its beat on its ledge (x0..x1 at `floor`); a gust knocks it over and it tumbles aside along that same ledge (capuchin.ts
 *            tumbleX). Checked: its beat is over floor all the way (so the tumble never goes over a drop), and a gust lane covers it.
 *   lookout  a GATEKEEPER: it sits at the foot of its `stair` (a laid climb) watching x0..x1, and will not let him up unless it is eating.
 *            Its bristle (stare) is twice as long on Easy. Checked: a climb at its stair from its floor, beside it; a fruit tree in its
 *            reach (CAP.lure) on its floor, whose fruit draws it off the stair; the tree can be knocked from outside its watch; and from
 *            the fruit to the stair is a walk well inside its meal.
 * No stage id, world number, seed or x of its own: all of it from the level's rows.
 */
import { CAP, HORN, type Capuchin } from '../capuchin.ts';
import type { Waterfall } from '../waterfalls.ts';
import { MOMENT, type FruitTree } from '../w4Play.ts';
import type { Zone } from '../zones.ts';
import type { Notch } from '../pieces/notchPiece.ts';
import { GATE, type Gate } from '../pieces/gatePiece.ts';

/** a capuchin row: its job, where it sits or paces (x, the floor's y), its beat or watch (x0..x1), and a lookout's stair (its climb's x) */
export type MonkeyRow =
  | { job: 'guard'; x: number; floor: number; x0: number; x1: number }
  | { job: 'lookout'; x: number; floor: number; x0: number; x1: number; stair: number }
  /** the HORN LOOKOUT: it sits at (x, floor) watching the stretch x0..x1 of the floor at `ground` on its look clock (`look`, `away`, `offset`
   *  s; HORN's defaults); seen, it blows and a rock is dropped where he is heading; at `fumble` (x) it fumbles the horn into the mist */
  | { job: 'horn'; x: number; floor: number; x0: number; x1: number; ground: number; fumble: number; look?: number; away?: number; offset?: number };
/** a falling VEIL he hides behind (waterfalls.ts Waterfall.veil: w4Play.ts behindFall): its left edge and width, its top, and the floor it
 *  pours onto */
export interface VeilRow { x: number; width: number; top: number; floor: number }
/** a fruit tree: its x, the floor it stands on, how high its fruit hangs over that floor (px; default FRUIT_HANG), the side its trunk is */
export interface FruitRow { x: number; floor: number; hang?: number; trunk?: 1 | -1 }

/** the step a floor is sampled at under a guard's beat (px) */
const SAMPLE = 10;
/** a fruit hangs this high over its floor (px): in reach of his punch from the floor (engine.ts: 40 px ahead, 40 up; w4Play's 70 px reach) */
export const FRUIT_HANG = 80;
/** KEEP: a gatekeeper sits within `foot` px of its stair's climb; its fruit lands at least `clear` px from the stair (eating there frees
 *  it) and at most `view` px from it (an upright phone at the stair still sees it eating: the lead's ruling, 12-15); his punch lands `punch` px ahead of him; and the walk from its fruit to its stair, at `walk` px/s (under his run), with `margin` s
 *  to grab the climb, fits inside its meal (CAP.eat) */
export const KEEP = { foot: 60, clear: 80, view: 180, punch: 40, walk: 200, margin: 1.5, upright: 400 } as const;

const onFloor = (platforms: ReadonlyArray<{ x: number; y: number; width: number }>, x: number, y: number) =>
  platforms.some((p) => x >= p.x && x <= p.x + p.width && Math.abs(p.y - y) < 1);

/** a guard row's faults (none: it may be laid), in words */
export function guardFaults(r: Extract<MonkeyRow, { job: 'guard' }>, platforms: ReadonlyArray<{ x: number; y: number; width: number }>, zones: readonly Zone[]): string[] {
  const out: string[] = [];
  const at = `guard at x ${r.x}`;
  if (!(r.x0 < r.x1) || r.x < r.x0 || r.x > r.x1) out.push(`${at}: its beat ${r.x0}..${r.x1} does not hold it`);
  for (let x = r.x0; x <= r.x1 + 0.5; x += SAMPLE) {
    const xx = Math.min(x, r.x1);
    if (!onFloor(platforms, xx, r.floor)) {
      out.push(`${at}: its beat runs over no floor at x ${Math.round(xx)} (a knocked-over guard tumbles along its beat: never over a drop)`);
      break;
    }
  }
  if (!zones.some((z) => z.kind === 'wind' && z.x0 <= r.x0 && z.x1 >= r.x1 && z.top <= r.floor && z.bottom >= r.floor)) out.push(`${at}: no gust lane covers its beat ${r.x0}..${r.x1} (only the wind gets it out of the way)`);
  return out;
}

/** a gatekeeper lookout row's faults (none: it may be laid), in words */
export function lookoutFaults(
  r: Extract<MonkeyRow, { job: 'lookout' }>, fruit: readonly FruitRow[], platforms: ReadonlyArray<{ x: number; y: number; width: number }>,
  climbs: ReadonlyArray<{ x: number; topY: number; bottomY: number }>,
): string[] {
  const out: string[] = [];
  const at = `lookout at x ${r.x}`;
  if (!onFloor(platforms, r.x, r.floor)) out.push(`${at}: on no floor at y ${r.floor}`);
  if (!(r.x0 < r.x1)) out.push(`${at}: its watch ${r.x0}..${r.x1} is empty`);
  if (!climbs.some((c) => Math.abs(c.x - r.stair) < 1 && Math.abs(c.bottomY - r.floor) <= 2)) out.push(`${at}: no climb at its stair x ${r.stair} from its floor`);
  else if (Math.abs(r.stair - r.x) > KEEP.foot) out.push(`${at}: sits ${Math.round(Math.abs(r.stair - r.x))} px from its stair (at most ${KEEP.foot}: it keeps the stair's foot)`);
  const near = fruit.filter((f) => Math.abs(f.floor - r.floor) < 1 && Math.abs(f.x - r.x) < CAP.lure);
  if (!near.length) {
    out.push(`${at}: no fruit tree in its reach (within ${CAP.lure} px on its floor): nothing gets it off its stair`);
    return out;
  }
  for (const f of near) {
    const t = `${at}: its fruit at x ${f.x}`;
    if (Math.abs(f.x - r.stair) < KEEP.clear) out.push(`${t}: it eats on its stair (the fruit lands within ${KEEP.clear} px of the climb)`);
    if (Math.abs(f.x - r.stair) > KEEP.view) out.push(`${t}: it eats ${Math.round(Math.abs(f.x - r.stair))} px from its stair, over ${KEEP.view}: out of an upright phone's view while he slips past`);
    if (!onFloor(platforms, f.x, f.floor)) out.push(`${t}: on no floor at y ${f.floor}`);
    const from = [f.x - KEEP.punch, f.x + KEEP.punch].filter((x) => (x < r.x0 || x > r.x1) && onFloor(platforms, x, f.floor));
    if (!from.length) out.push(`${t}: can only be knocked down in its sight (from x ${f.x - KEEP.punch} or ${f.x + KEEP.punch}, its watch ${r.x0}..${r.x1})`);
    const walk = Math.abs(r.stair - f.x) / KEEP.walk + KEEP.margin;
    if (walk > CAP.eat) out.push(`${t}: from its fruit to its stair is ${walk.toFixed(1)} s, over its meal of ${CAP.eat} s`);
  }
  return out;
}

/** the level's capuchins and fruit trees, laid: capuchin.ts's and w4Play.ts's records, and every row's faults (a fault: not laid) */
export function layMonkeys(
  rows: ReadonlyArray<MonkeyRow & { beat: string }>, fruitRows: ReadonlyArray<FruitRow & { beat: string }>,
  w: { platforms: ReadonlyArray<{ x: number; y: number; width: number }>; zones: readonly Zone[]; climbs: ReadonlyArray<{ x: number; topY: number; bottomY: number }>; easy: boolean; veils?: readonly VeilRow[] },
): { monkeys: Capuchin[]; fruit: FruitTree[]; faults: string[] } {
  const monkeys: Capuchin[] = [], faults: string[] = [];
  for (const r of rows) {
    if (r.job === 'guard') {
      faults.push(...guardFaults(r, w.platforms, w.zones).map((f) => `${f} (beat '${r.beat}')`));
      monkeys.push({ job: 'guard', x: r.x, y: r.floor, x0: r.x0, x1: r.x1, collar: true });
    } else if (r.job === 'horn') {
      // (Easy: a longer bristle and a longer shadow before the rock; the turn-away as laid)
      const look = r.look ?? HORN.look, away = r.away ?? HORN.away;
      faults.push(...hornFaults(r, w.veils ?? [], w.platforms, away).map((f) => `${f} (beat '${r.beat}')`));
      monkeys.push({
        job: 'lookout', x: r.x, y: r.floor, x0: r.x0, x1: r.x1, stare: CAP.stare * (w.easy ? 2 : 1), collar: true,
        horn: { look, away, offset: r.offset ?? 0, ground: r.ground, warn: HORN.warn * (w.easy ? 1.6 : 1), fumble: r.fumble },
      });
    } else {
      faults.push(...lookoutFaults(r, fruitRows, w.platforms, w.climbs).map((f) => `${f} (beat '${r.beat}')`));
      monkeys.push({ job: 'lookout', x: r.x, y: r.floor, x0: r.x0, x1: r.x1, stair: r.stair, stare: CAP.stare * (w.easy ? 2 : 1), collar: true });
    }
  }
  const fruit: FruitTree[] = fruitRows.map((f) => ({ x: f.x, y: f.floor - (f.hang ?? FRUIT_HANG), ground: f.floor, ...(f.trunk ? { trunk: f.trunk } : {}) }));
  return { monkeys, fruit, faults };
}

/** a stair's notch is this near its climb (px across) */
export const NOTCH_NEAR = 120;
/** the floor notches' faults (none: they may be laid), in words: each a number 1..5 used once, beside a climb that starts at its floor, and
 *  each higher up the cliff than the one numbered before it (the floors are climbed in their numbers' order) */
export function notchFaults(notches: readonly Notch[], climbs: ReadonlyArray<{ x: number; topY: number; bottomY: number }>): string[] {
  const out: string[] = [];
  const seen = new Set<number>();
  for (const q of notches) {
    const at = `notch ${q.n} at x ${q.x}`;
    if (!Number.isInteger(q.n) || q.n < 1 || q.n > 5) out.push(`${at}: a notch is numbered 1 to 5`);
    if (seen.has(q.n)) out.push(`${at}: number ${q.n} is carved twice`);
    seen.add(q.n);
    if (!climbs.some((c) => Math.abs(c.x - q.x) <= NOTCH_NEAR && Math.abs(c.bottomY - q.floor) <= 4)) out.push(`${at}: no climb within ${NOTCH_NEAR} px that starts at its floor y ${q.floor} (a notch marks a stair)`);
  }
  const byN = [...notches].sort((a, b) => a.n - b.n);
  for (let i = 1; i < byN.length; i++) if (!(byN[i].floor < byN[i - 1].floor)) out.push(`notch ${byN[i].n} at x ${byN[i].x}: not higher than notch ${byN[i - 1].n} (floor ${byN[i].floor} vs ${byN[i - 1].floor}): the floors climb in their numbers' order`);
  return out;
}

/** a veil is at least this wide (px: he stands inside it, w4Play.ts behindFall), and a walk from cover to cover across a horn lookout's
 *  stretch is reckoned at KEEP.walk with this spare (s), inside its turn-away */
export const VEIL = { w: 90, spare: 0.6 } as const;

/** a horn lookout row's faults (none: it may be laid), in words */
export function hornFaults(
  r: Extract<MonkeyRow, { job: 'horn' }>, veils: readonly VeilRow[], platforms: ReadonlyArray<{ x: number; y: number; width: number; height?: number }>, away: number,
): string[] {
  const out: string[] = [];
  const at = `horn lookout at x ${r.x}`;
  if (!onFloor(platforms, r.x, r.floor)) out.push(`${at}: on no floor at y ${r.floor}`);
  if (!(r.x0 < r.x1)) out.push(`${at}: its stretch ${r.x0}..${r.x1} is empty`);
  // (a rock lands anywhere he can be seen: the stretch is floor all the way, open to the sky for the rock's whole drop)
  for (let x = r.x0; x <= r.x1 + 0.5; x += SAMPLE) {
    const xx = Math.min(x, r.x1);
    if (!onFloor(platforms, xx, r.ground)) { out.push(`${at}: its stretch runs over no floor at x ${Math.round(xx)} (y ${r.ground})`); break; }
  }
  const shelf = platforms.find((p) => p.x < r.x1 && p.x + p.width > r.x0 && p.y < r.ground - 1 && p.y > r.ground - HORN.top);
  if (shelf) out.push(`${at}: a shelf at x ${shelf.x}, y ${shelf.y} over its stretch is in a dropped rock's way`);
  const inStretch = veils.filter((v) => Math.abs(v.floor - r.ground) < 1 && v.x + v.width > r.x0 && v.x < r.x1).sort((a, b) => a.x - b.x);
  if (!inStretch.length) out.push(`${at}: no falling veil over its stretch to hide behind`);
  // (from cover to cover across the stretch, each walk inside one turn-away)
  const stops = [r.x0, ...inStretch.flatMap((v) => [v.x, v.x + v.width]), r.x1];
  for (let i = 0; i + 1 < stops.length; i += 2) {
    const gap = stops[i + 1] - stops[i];
    if (gap / KEEP.walk + VEIL.spare > away) out.push(`${at}: from x ${stops[i]} to the next cover at ${stops[i + 1]} is ${(gap / KEEP.walk).toFixed(1)} s in the open, over its ${away} s turned away`);
  }
  if (!platforms.some((p) => Math.abs(r.fumble - p.x - p.width / 2) <= p.width / 2 + 1)) out.push(`${at}: its fumble x ${r.fumble} is over no floor`);
  // (at the fumble the view frames the lookout whole and keeps him in view: both fit an upright phone only this near, w4Play.ts frameMoment)
  const span = Math.abs(r.fumble - r.x) + MOMENT.monkey + MOMENT.him;
  if (span > KEEP.upright) out.push(`${at}: its fumble x ${r.fumble} is ${Math.round(Math.abs(r.fumble - r.x))} px from it: he and it (${Math.round(span)} px) do not fit an upright phone's view (${KEEP.upright})`);
  return out;
}

/** a veil row's faults, in words: wide enough to stand in, pouring onto a floor */
export function veilFaults(v: VeilRow, platforms: ReadonlyArray<{ x: number; y: number; width: number }>): string[] {
  const out: string[] = [];
  if (v.width < VEIL.w) out.push(`veil at x ${v.x}: ${v.width} px wide, under ${VEIL.w} (he stands inside it)`);
  if (!onFloor(platforms, v.x + v.width / 2, v.floor)) out.push(`veil at x ${v.x}: pours onto no floor at y ${v.floor}`);
  if (!(v.top < v.floor - 120)) out.push(`veil at x ${v.x}: its top ${v.top} is not over his head`);
  return out;
}

/** the veils, laid as World 4's falls (w4Play.ts: a veil is drawn as a curtain in front of him and hides him); ids from `firstId` */
export const layVeils = (veils: readonly VeilRow[], firstId: number): Waterfall[] =>
  veils.map((v, i) => ({ id: firstId + i, x: v.x, width: v.width, top: v.top, bottom: v.floor, veil: true }));

/** a WINCH-GATE row: across the floor at `x` (its middle) on `floor`, on the horn clock: every `period` s the horn warns `warn` s, then it is
 *  up for `open` s (the lay doubles warn and open on Easy), placed in the cycle by `offset` */
export interface GateRow { x: number; floor: number; period: number; warn: number; open: number; offset?: number }
/** a gate's open spell must take him under it at KEEP.walk with this spare (s), after it has risen; a quiet spell shut at least `shut` s */
export const GATE_FIT = { spare: 0.8, shut: 1 } as const;

/** a winch-gate's faults on its setting (none: it may be laid), in words */
export function gateFaults(r: GateRow, platforms: ReadonlyArray<{ x: number; y: number; width: number; height: number }>, easy: boolean): string[] {
  const out: string[] = [];
  const at = `winch-gate at x ${r.x}`;
  const warn = r.warn * (easy ? 2 : 1), open = r.open * (easy ? 2 : 1);
  for (const x of [r.x - GATE.w / 2 - 40, r.x, r.x + GATE.w / 2 + 40]) if (!onFloor(platforms, x, r.floor)) out.push(`${at}: no floor at x ${x} (y ${r.floor}) on its way through`);
  for (const x of [r.x - GATE.frame, r.x + GATE.frame]) if (!onFloor(platforms, x, r.floor)) out.push(`${at}: its frame's post at x ${x} stands on no floor (y ${r.floor})`);
  if (!(warn >= 1)) out.push(`${at}: its horn warns ${warn} s, under 1 s`);
  const need = (GATE.w + 80) / KEEP.walk + GATE.move + GATE_FIT.spare;
  if (!(open >= need)) out.push(`${at}: open ${open} s, under the ${need.toFixed(1)} s it takes to rise and walk under it`);
  if (!(r.period - warn - open - GATE.move >= GATE_FIT.shut)) out.push(`${at}: no shut spell between its openings (period ${r.period}, warn ${warn}, open ${open}${easy ? ', Easy' : ''})`);
  // (the gate risen and its frame's beam over it: no ledge in that box)
  const top = r.floor - GATE.h - GATE.lift - GATE.beam - 10;
  const roof = platforms.find((p) => p.x < r.x + GATE.frame && p.x + p.width > r.x - GATE.frame && p.y + p.height > top && p.y < r.floor - GATE.h);
  if (roof) out.push(`${at}: a ledge at x ${roof.x}, y ${roof.y} is in the way of the gate rising or its frame`);
  return out;
}

/** a gate row laid: its platform (a solid the engine collides with; drawn by the gate piece) and the piece's record */
export function layGate(r: GateRow, id: number, easy: boolean): { platform: { id: number; x: number; y: number; width: number; height: number; type: 'solid'; art: 'hidden' }; gate: Gate } {
  const k = easy ? 2 : 1;
  return {
    platform: { id, x: r.x - GATE.w / 2, y: r.floor - GATE.h, width: GATE.w, height: GATE.h, type: 'solid', art: 'hidden' },
    gate: { platform: id, x: r.x, floor: r.floor, clock: { period: r.period, warn: r.warn * k, jerk: r.open * k, offset: r.offset ?? 0 } },
  };
}
