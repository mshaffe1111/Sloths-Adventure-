/**
 * openWater — OPEN WATER on a stage (World 6's foundation piece, ENG-SWIM): water he meets in the open, in two kinds told apart at a glance.
 *   clear   you can see the bottom: he wades where it is shallow and swims where it is deep (swim.ts, in this row's own numbers, OPEN_FEEL)
 *   gray    flat, still, shows nothing, mirrors the trees: somebody is in it. It costs a heart and puts him back on the last root he
 *           stood on; on Easy he is only put back (GRAY_PRICE, World 5's own rule for a drop: fallPrice.ts). Where a light falls on it, it is clear
 *           (waterLight.ts)
 * and `mud`: a clear water that goes gray from one end to the other, slowly, once he is past a point, a way out always in reach; clear again
 * when he is back at his flag. A level lays rows (direct/lay.ts Beat.water); the floors and roots in the water are the level's own floors.
 * Rules here, drawing in openWaterArt.ts, the running piece in pieces/openWaterPiece.ts. No stage id, world number or x of its own.
 */
import type { FallPrice } from './fallPrice.ts';
import { PHYS } from './physics.ts';
import { depthAt, SWIM, type CalmPool, type SwimFeel } from './swim.ts';
import type { Platform } from './types.ts';
import { lightFaults, lightReach, meets, swimsGray, type WaterLight } from './waterLight.ts';
import type { StiltDecor } from './w6StiltArt.ts';

/** how open water swims: about his run (285) with a push at each stroke, a glide between, a real dive (ENG-SWIM's numbers; 6-7's well keeps SWIM's) */
export const OPEN_FEEL: SwimFeel = {
  base: 255, top: 335, acc: 950, pull: 560, drag: 190, every: 0.72, pullFor: 0.28, coast: 0.95,
  down: 235, downEase: 7, rise: 150, riseSteer: 95, riseAcc: 520, kick: 520,
  leap: 720, leapMax: 840, deep: 150, leapRun: PHYS.maxRun, again: 70, againFor: 1.1, againMax: 3,
  splash: 0.55, plunge: 330, keep: 0.97, plungeFor: 0.34, nose: 60, noseRest: 30,
  restAfter: 0.7, drift: 24, surprise: 1.1, surpriseMin: 0.8, near: 26,
};
/** the moment he shakes himself dry on the bank after a swim, for a line that waits on it (direct/lay.ts Say.on) */
export const WATER_SHAKE = 'water:shake';
/** wading (feet in it, too shallow to swim): his speed, a share of a run. Slow on his feet, quick in the water: that is the joke */
export const WADE = 0.66;
/** what gray water costs where neither the level, its beat nor its world names a price for a drop (the lead, 12-23; ENG-W6A) */
export const GRAY_PRICE: FallPrice = 'heart';
/**
 * gray water has him this far under its top. From a bank GRAY_LOW over it that is a fall longer than the latest press that is still a jump
 * (physics.ts FORGIVE easy.coyote): at 20, as deadly water has it, a bank 14 px up drowned him 0.165 s after the lip, before the 0.167 s the
 * game promises him was out (ENG-W6A: 6-61). Under a swimmer (SWIM.float, 46), so mud still has him
 */
export const GRAY_UNDER = 36;
/**
 * THE GRAY COSTS A HEART EVERYWHERE HE IS IN IT (the lead, 12-23: he stood chest-deep on 6-1's sunk boards with five hearts, and read-2 learned there that it is
 * harmless). On firm ground less than GRAY_UNDER down it has him after this long (s), bubbles at his feet and his step held the while; only gray that wets his
 * feet, no higher than his ankles (px), costs nothing
 */
export const GRAY_HOLD = 0.4, GRAY_ANKLE = 12;
/** the least a bank stands over gray water (px) */
export const GRAY_LOW = 14;

/**
 * the mud: how it comes (px/s; Easy's share), how wide its soft edge is, and how far into full gray he is before it costs (px). Further
 * than `far` px behind him it comes `rush` times as fast, so it is always about to be seen and never a long wait; near him it creeps
 */
export const MUD = { speed: 85, easy: 0.7, edge: 240, grace: 60, far: 260, rush: 3.6 } as const;
/** gone gray, the roots are the way on: from the first one past the mud's point no gap between them is wider than this (px, one plain jump) */
export const MUD_HOP = 240;

export interface MudRow {
  /** the end it starts from */
  from: 'left' | 'right';
  /** it starts once he is in the water past this x */
  at: number;
  /** its speed (px/s), MUD.speed unset; never over MUD_MAX of his swim */
  speed?: number;
  /** [ENG-W6TIDE] in a long water: where its front starts, instead of that end; all behind it is gray at once, so it lies well behind him, out of the picture (tide.ts tideFaults) */
  start?: number;
}
export interface OpenWaterRow {
  kind: 'clear' | 'gray';
  x0: number;
  x1: number;
  /** the water's top */
  y: number;
  /** its bed: the deepest floor in it */
  bed: number;
  mud?: MudRow;
  /** petals in it and over it (feet-high points): a curve to swim along */
  petals?: ReadonlyArray<readonly [number, number]>;
  /** ROOTS HE CAN STAND ON in it (World 6's painted root shelf, its stilts going down into the water): climbed out onto by swimming into them,
   *  or swum under; `up` px over the water (at most SWIM.climbOut; over plain gray, where nobody swims, ROOT_TALL) */
  roots?: ReadonlyArray<{ x0: number; x1: number; up: number; /** THE TIDE HAS BEGUN TO GO: its wood is still wet this far over the water (px), with a pale line where the water stood. A picture */ wet?: number }>;
  /** pictures standing in it, behind him: World 6's root arches, cattails, posts (w6StiltArt.ts StiltDecor); nothing in them touches him */
  dress?: readonly StiltDecor[];
  /** gray only: LIGHT THAT FALLS ON IT (waterLight.ts, ENG-W6A): there it is clear, and safe to swim. Then it needs a bed and ways out as clear water does */
  lights?: readonly WaterLight[];
  /** its fish: how many small ones live in it (clear only; default by its width) */
  fish?: number;
  /** it lies in a channel of planks (trough.ts): its picture ends in the walls, and there is no sand */
  trough?: true;
  /** where the bank at an end has open air or another water under or behind it: how far down (y) its earth hides this water's picture there; openWaterArt.ts openUnder */
  past?: { l?: number; r?: number };
  /** [ENG-W6MUD] gray only, where nobody swims: which painted water it is (channelWater.ts); unset: World 6's gray. A look, nothing else */
  look?: 'channel';
  /** where green water falls into a channel out of its far wall (px, x). A picture */
  drains?: readonly number[];
}

/** a clear water as the pool he swims in */
export const poolOf = (r: OpenWaterRow): CalmPool => ({ x0: r.x0, x1: r.x1, surfaceY: r.y, bottomY: r.bed, feel: OPEN_FEEL });

/** a wet mark: over the waves, and under a root's own thickness */
export const WET_MARK = { least: 14, under: 24 } as const;
/** a root's wood goes this far under the water (px): solid, from its top down; the rest of it, its stilts, is a picture */
export const ROOT_UNDER = 30;
/** how high over plain gray a root may stand on its long legs (px; the narrow root's picture reaches 229 under its top at its narrowest) */
export const ROOT_TALL = 190;

/** the mud may come at most at this share of his swim, and a way out is never further than this ahead of anywhere in it (px) */
export const MUD_MAX = 0.4;
export const WAY_OUT = 700;

/** a solid top he can climb out onto from this water: over it by no more than SWIM.climbOut, or just under it (a shelf to stand on) */
export function waysOut(r: OpenWaterRow, platforms: readonly Platform[]): Platform[] {
  return platforms.filter((p) => p.type === 'solid' && !p.broken && p.x < r.x1 + SWIM.half + SWIM.touch && p.x + p.width > r.x0 - SWIM.half - SWIM.touch
    && p.y >= r.y - SWIM.climbOut && p.y < r.y + SWIM.float - 4 && p.y + p.height > r.y);
}

/** what is wrong with a stage's water, in words (direct/lay.ts throws them); [] when it is right */
export function waterFaults(rows: readonly OpenWaterRow[], platforms: readonly Platform[], world: { width: number; height: number }, easy = false): string[] {
  const bad: string[] = [];
  for (const r of rows) for (const q of r.roots ?? []) if (q.wet !== undefined && !(q.wet >= WET_MARK.least && q.wet <= q.up - WET_MARK.under)) bad.push(`the root at x ${q.x0}: wet ${q.wet} px over the water: ${WET_MARK.least} to ${q.up - WET_MARK.under}, over the waves and under where he stands`);
  const solid = platforms.filter((p) => p.type === 'solid');
  rows.forEach((r, i) => {
    const name = `${r.kind} water at x ${r.x0}-${r.x1}`;
    // (a clear one is room to swim in, over three of him stretched out; a gray one is a gap to hop, however narrow)
    const least = r.kind === 'gray' ? 60 : 480;
    if (!(r.x1 - r.x0 >= least)) bad.push(`${name} is under ${least} px wide`);
    if (r.x0 < 0 || r.x1 > world.width || r.bed > world.height) bad.push(`${name} runs out of the world`);
    for (const q of rows.slice(i + 1)) if (q.x0 < r.x1 && q.x1 > r.x0) bad.push(`${name} overlaps the water at x ${q.x0}-${q.x1}`);
    // its two banks: solid ground at each end, from its top down
    for (const [end, x] of [['left', r.x0 - 6], ['right', r.x1 + 6]] as const) {
      const met = rows.some((q) => q !== r && (end === 'left' ? Math.abs(q.x1 - r.x0) < 1 : Math.abs(q.x0 - r.x1) < 1));
      const bank = solid.filter((p) => p.x <= x && p.x + p.width >= x && p.y < r.y && p.y + p.height > r.y);
      if (!met && !bank.length) bad.push(`${name} has no bank at its ${end} end`);
      // (ENG-W6A: a bank nearer the gray than this and a thumb a moment late has no time to jump)
      const low = r.kind === 'gray' && bank.length ? r.y - Math.min(...bank.map((p) => p.y)) : GRAY_LOW;
      if (low < GRAY_LOW) bad.push(`${name}: its ${end} bank stands ${low} px over it, under ${GRAY_LOW}: a jump a moment late would drown before it is one`);
    }
    if (r.kind === 'gray') {
      if (r.mud) bad.push(`${name}: mud is a clear water's`);
      const lit = (x: number) => (r.lights ?? []).some((l) => { const [a, b] = lightReach(l, easy); return x > a + 20 && x < b - 20; });
      if (r.petals?.some(([x, y]) => y > r.y && !lit(x))) bad.push(`${name}: a petal under gray water, where nothing can be fetched`);
      // (ENG-W6A: low roots standing in it, to hop along)
      for (const q of r.roots ?? []) {
        if (q.x0 < r.x0 + 40 || q.x1 > r.x1 - 40) bad.push(`${name}: its root at x ${q.x0} is not in it, 40 px or more from its ends`);
        // (where nobody swims it may stand on long legs; where he can, no higher than he climbs out)
        const most = swimsGray(r, rows) ? SWIM.climbOut : ROOT_TALL;
        if (!(q.up >= GRAY_LOW && q.up <= most)) bad.push(`${name}: its root at x ${q.x0} is ${q.up} px over the water: ${GRAY_LOW} to ${most}`);
        if (q.x1 - q.x0 < 90) bad.push(`${name}: its root at x ${q.x0} is under 90 px wide`);
      }
      if (!swimsGray(r, rows)) return;
      // (gray he can swim in, lit or meeting clear water: a swimmer has a second of rings before it has him, so a thumb held on out of a gift is
      //  warned, never robbed (waterLight.ts). It has a bed and ways out as clear water has)
      bad.push(...lightFaults(r, rows, waysOut(r, platforms), easy));
      for (const q of rows) if (meets(r, q) && q.y !== r.y) bad.push(`${name} meets the water at x ${q.x0}-${q.x1}, whose top is not level with it`);
    } else if (r.lights?.length) bad.push(`${name}: a light on clear water does nothing`);
    if (r.bed - r.y < SWIM.minDepth) bad.push(`${name} is ${r.bed - r.y} px deep: under ${SWIM.minDepth} it is a wade, not a swim`);
    const outs = waysOut(r, platforms);
    // a way out at each end: a bank he climbs by swimming into it, never a wall
    const open = (x: number) => rows.some((q) => q !== r && meets(q, r) && (Math.abs(q.x0 - x) < 1 || Math.abs(q.x1 - x) < 1));
    if (!open(r.x0) && !outs.some((p) => p.x <= r.x0 + 1 || p.x + p.width <= r.x0 + SWIM.touch)) bad.push(`${name}: its left bank is too high to climb out onto (over ${SWIM.climbOut} px)`);
    if (!open(r.x1) && !outs.some((p) => p.x + p.width >= r.x1 - 1)) bad.push(`${name}: its right bank is too high to climb out onto (over ${SWIM.climbOut} px)`);
    // a floor all along its bed
    for (let x = r.x0 + 30; x < r.x1 - 30; x += 60) if (!solid.some((p) => p.x <= x && p.x + p.width >= x && p.y >= r.y && p.y <= r.bed + 1)) { bad.push(`${name} has no bed at x ${x}`); break; }
    // room to swim: a root in the water leaves a way under it or is climbed over
    for (const p of solid) {
      if (p.x + p.width <= r.x0 || p.x >= r.x1 || p.y + p.height <= r.y || p.y > r.y || p.y + p.height >= r.bed) continue;
      if (p.y < r.y - SWIM.climbOut && r.bed - (p.y + p.height) < 90) bad.push(`${name}: the root at x ${p.x} can be neither climbed over nor swum under`);
    }
    if (r.kind === 'clear') for (const q of r.roots ?? []) {
      if (q.x0 < r.x0 || q.x1 > r.x1) bad.push(`${name}: its root at x ${q.x0} is not in it`);
      if (!(q.up >= 4 && q.up <= SWIM.climbOut)) bad.push(`${name}: its root at x ${q.x0} is ${q.up} px over the water: 4 to ${SWIM.climbOut}, or he cannot climb out onto it`);
      if (q.x1 - q.x0 < 90) bad.push(`${name}: its root at x ${q.x0} is under 90 px wide`);
    }
    if (r.mud) {
      const v = r.mud.speed ?? MUD.speed, swim = (OPEN_FEEL.base + OPEN_FEEL.top) / 2;
      if (v > swim * MUD_MAX) bad.push(`${name}: its mud comes at ${v} px/s, over ${MUD_MAX} of his swim (${Math.round(swim * MUD_MAX)})`);
      const dir = r.mud.from === 'left' ? 1 : -1, start = dir > 0 ? r.x0 : r.x1;
      if (r.mud.at < r.x0 || r.mud.at > r.x1) bad.push(`${name}: its mud's point ${r.mud.at} is not in it`);
      else if ((r.mud.at - start) * dir < MUD.edge) bad.push(`${name}: its mud starts within ${MUD.edge} px of him`);
      const ahead = outs.filter((p) => (dir > 0 ? p.x > r.mud!.at : p.x + p.width < r.mud!.at)).sort((p, q) => (p.x - q.x) * dir);
      for (let k = 1; k < ahead.length; k++) {
        const g = dir > 0 ? ahead[k].x - (ahead[k - 1].x + ahead[k - 1].width) : ahead[k - 1].x - (ahead[k].x + ahead[k].width);
        if (g > MUD_HOP) bad.push(`${name}: gone gray, the gap of ${Math.round(g)} px after the root at x ${ahead[k - 1].x} is over ${MUD_HOP}: he would be left standing on it`);
      }
      for (let x = r.mud.at; x > r.x0 && x < r.x1; x += dir * 40) {
        const d = Math.min(...outs.map((p) => (dir > 0 ? p.x - x : x - (p.x + p.width))).map((g, k) => (g < 0 ? (outs[k].x < x && outs[k].x + outs[k].width > x ? 0 : Infinity) : g)));
        if (d > WAY_OUT) { bad.push(`${name}: at x ${Math.round(x)} the next way out ahead of the mud is ${Math.round(d)} px off, over ${WAY_OUT}`); break; }
      }
    }
  });
  return bad;
}

/** what the view moved, as the stage lays it: a petal deep in the water, a root it walls to its bed (ENG-W6MUD) */
export const asLaid = <T extends object>(q: T): T => (q as { laid?: T }).laid ?? q;
/**
 * a stage as the level check and the route read it (levelCheck.ts validateStage, tools/inspect/route.ts): clear water deep enough to swim is a
 * FLOOR lying at its top, for he goes anywhere in it, climbs out of it onto any bank or root, and leaps from it; its bed is no floor, and a
 * petal in it is fetched from its top. The floor lies where a plain jump off it tops out as his leap does (DECK under the water, the leap
 * flown: 79 px over the water). Gray a light falls on is one too, as far as its light ever reaches. The stage itself, untouched, where it lays no clear water
 */
export const DECK = 29;
const DECK_ID = 900000;
/** how far under plain gray a floor may lie and still be one he could hop out from (px): deeper, no walk ever used it */
const GRAY_SHELF = 160;
/** the stage with no floor where gray stands over it higher than his ankles: there it has him (GRAY_HOLD), so no road runs over it */
export function aboveGray<S extends { openWater?: OpenWaterRow[]; platforms: Platform[] }>(stage: S): S {
  const gray = (stage.openWater ?? []).filter((r) => r.kind === 'gray' && !r.lights?.length), sunk = (p: Platform, r: OpenWaterRow) => p.type === 'solid' && p.y > r.y + GRAY_ANKLE && p.y <= Math.min(r.bed + 1, r.y + GRAY_SHELF) && p.x < r.x1 && p.x + p.width > r.x0;
  if (!stage.platforms.some((p) => gray.some((r) => sunk(p, r)))) return stage;
  const cut = (p: Platform): Platform[] => {
    let left = [[p.x, p.x + p.width]];
    for (const r of gray) if (sunk(p, r)) left = left.flatMap(([a, b]) => [[a, Math.min(b, r.x0)], [Math.max(a, r.x1), b]]).filter(([a, b]) => b - a > 1);
    return left.length === 1 && left[0][0] === p.x && left[0][1] === p.x + p.width ? [p] : left.map(([a, b]) => ({ ...p, x: a, width: b - a }));
  };
  return { ...stage, platforms: stage.platforms.flatMap(cut) };
}
/** a floor of the view alone, the top of a clear water */
export const isDeck = (p: { id: number }): boolean => p.id >= DECK_ID;
export function swimView<S extends { openWater?: OpenWaterRow[]; platforms: Platform[]; collectibles: Array<{ x: number; y: number }> }>(whole: S): S {
  const stage = aboveGray(whole), rows = stage.openWater ?? [], clear = rows.filter((r) => r.kind === 'clear' || swimsGray(r, rows));
  if (!clear.length) return stage;
  let id = DECK_ID;
  const decks: Platform[] = [], beds = new Set<Platform>();
  for (const r of clear) {
    const w = poolOf(r);
    let from: number | null = null;
    const end = (x: number) => { if (from !== null && x - from > 40) decks.push({ id: id++, x: from, y: r.y + DECK, width: x - from, height: 14, type: 'solid', style: 'log' }); from = null; };
    for (let x = r.x0; x < r.x1; x += 5) {
      // (a root over the water parts it: he climbs onto it from either side, or swims under)
      const dry = stage.platforms.some((p) => p.type === 'solid' && p.y <= r.y && p.y + p.height > r.y && x > p.x - 5 && x < p.x + p.width + 5);
      // (lit gray: a floor wherever a light ever falls. When it does is the player's to watch, as with any piece that comes and goes)
      const lit = r.kind === 'clear' || !!r.lights?.some((l) => { const [a, b] = lightReach(l, false); return x >= a && x <= b; });
      if (lit && !dry && depthAt(w, x, stage.platforms) >= SWIM.minDepth) from ??= x; else end(x);
    }
    end(r.x1);
    for (const p of stage.platforms) if (p.bed && p.y <= r.bed + 1 /* (what stands under its bed is somebody's floor: a channel in the air; ENG-W6TIDE) */ && p.y - r.y >= SWIM.minDepth && p.x < r.x1 && p.x + p.width > r.x0) beds.add(p);
  }
  const under = (c: { x: number; y: number }) => clear.find((r) => c.x > r.x0 && c.x < r.x1 && c.y > r.y - 20 && c.y < r.bed);
  // (a root he swims under is a wall to a walker on that floor: over it, never under)
  const rootIn = (p: Platform) => (p.type !== 'solid' ? undefined : clear.find((r) => p.y <= r.y && p.y + p.height > r.y && p.y + p.height < r.bed && p.x < r.x1 && p.x + p.width > r.x0));
  const plats = stage.platforms.filter((p) => !beds.has(p)).map((p) => { const r = rootIn(p); return r ? { ...p, height: r.bed - p.y, laid: p } : p; });
  return {
    ...stage, platforms: [...plats, ...decks],
    collectibles: stage.collectibles.map((c) => {
      const r = under(c);
      if (!r) return c;
      const root = stage.platforms.find((p) => rootIn(p) && c.x > p.x - 20 && c.x < p.x + p.width + 20);
      return { ...c, x: root ? (c.x < root.x + root.width / 2 ? root.x - 30 - (c.x - root.x) : root.x + root.width + 30 + (root.x + root.width - c.x)) : c.x, y: r.y - 10, laid: c };
    }),
  };
}

/** where the mud's front starts: the x where full gray ends (its soft edge goes on MUD.edge px ahead of it), just outside the water's end */
export const mudStart = (r: OpenWaterRow): number => r.mud!.start ?? (r.mud!.from === 'left' ? r.x0 - MUD.edge : r.x1 + MUD.edge); // (`start`: ENG-W6TIDE)
/** the mud's front a step later, him at x */
export function mudStep(r: OpenWaterRow, front: number, x: number, dt: number, easy: boolean): number {
  const dir = r.mud!.from === 'left' ? 1 : -1, end = dir > 0 ? r.x1 : r.x0;
  const behind = (x - (front + dir * MUD.edge)) * dir;
  const v = (r.mud!.speed ?? MUD.speed) * (easy ? MUD.easy : 1) * (behind > MUD.far ? MUD.rush : 1);
  return dir > 0 ? Math.min(end, front + v * dt) : Math.max(end, front - v * dt);
}
/** does the water at x have him: gray, or full mud past its grace */
export function graySwum(r: OpenWaterRow, x: number, front: number | undefined): boolean {
  if (r.kind === 'gray') return true;
  if (front === undefined || !r.mud) return false;
  return r.mud.from === 'left' ? x < front - MUD.grace : x > front + MUD.grace;
}
