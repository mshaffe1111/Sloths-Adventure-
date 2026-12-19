/**
 * 4-2 "First Glide" (The Falls; World 4's second stage; the lead's mix, reference/design/v2/w4-mix.md "4-2 The Falls", Matt's pick): the
 * whole level, hand-made. One idea: "the one where you walk past the gaps you can't cross, a feather shows you how, and then every gap you
 * walked past is a way across". Three passes, a loop (DirectLayout.flagsMet: the flags carry the order he meets them in):
 *
 *   1 THE LOW ROAD (east)  along the foot of the sky-tall falls, under the high path and its doors (too wide for any jump). The kit's own
 *                          leaf lesson; a feather lets go ahead of him and drifts across the first moss hollow (Dot: "I've got you."); the
 *                          step-off, the leaf's first time; 'falls.feather' where the feather lies and 'falls.sovereign' on. A wider
 *                          hollow; the first gust, a tailwind on flat moss, its chime swinging first; a real gap; the gust carrying him
 *                          over another; a last hollow; a third gust; the low road ends at rock, a vine up
 *   2 THE WAY BACK (west)  seven doors along the high path, each right over a hollow or gust lane he crossed below: the fence's door
 *                          (the plain rock fence at the vine top is the launch; Dot flies it ahead of him once), a gust door, a plain
 *                          door, a spray door (spray off a fall's foot lifts the held leaf UP to a higher shelf: the way back climbs), a
 *                          plain door, a gust door, a plain door. A miss lands soft (the low road, or the spray door's basin with a vine)
 *   3 THE SPRAY (optional) at the high path's west end a fall lands in a moss basin; its spray lifts a held leaf to the highest ledge:
 *                          World 4's keepsake, half a pink ribbon (the grown-up's route); a vine back out of the basin
 *   4 THE TOP (east)       a vine up to the top of the falls and east over seven doors in their own order (plain, spray, gust, plain,
 *                          spray, plain, gust), each over a soft catch or basin with a vine back up, then a tailwind lane over the rock
 *                          to the exit
 *
 * Door kinds (the level's own taught pieces, in combination): PLAIN (the leaf, the far side STEP lower: 4-85's shape), GUST (a real gap,
 * STEP lower, with a tailwind lane over it and its chime first: the leaf crosses it with a double jump without the gust, the gust carries a
 * plain jump over: data only, no bot skill the toys did not fly), SPRAY (a basin under the gap, its spray lifting the held leaf to a far
 * shelf SPRAY_UP higher: 4-86's lift), FENCE (gap A, launched from the fence's top, the far shelf FENCE_DROP under it). No shelf between
 * two doors is over SHELF_MAX; no two neighbouring doors are of one kind (the lead's ruling 12-14).
 *
 * This file IS the level. The mechanics are the engine's own FROZEN pieces (ENG-42A, ENG-W4): the drifting feather
 * (pieces/featherPiece.ts), the falls and the spray lift (pieces/fallsPiece.ts), the gust and its chimes (zones.ts, w4Kit.ts), Dot's show
 * (pieces/showPiece.ts), the in-stage panel (stagePanel.ts).
 *
 * The words: the two panels by id (storyStage.ts STAGE_PANELS, never retyped); Dot's line is ONE row in dotLinesData.ts ('say.4-2.got');
 * the leaf's lesson is the kit's own (leafHarness.ts LEAF_TEACH, the game's 'Learn: the leaf' touch wording). directLevel42.test.ts holds
 * them verbatim.
 */
import type { Beat, DirectLayout, DirectLevel, Floor, Setting } from './lay.ts';
import { DOT_LINES } from '../dotLinesData.ts';
import { LEAF_TEACH } from './leafHarness.ts';

/** the level's lines by their dotLinesData id (the lead's words, 12-14: a change is a text edit in that one row) */
export const LINE_IDS_42 = { got: 'say.4-2.got', gust: 'hint.4-2.gust', warm: 'hint.4-2.warm' } as const;
const line = (id: string): string => {
  const r = DOT_LINES.find((q) => q[0] === id);
  if (!r?.[5]) throw new Error(`4-2: no line '${id}' in dotLinesData.ts`);
  return r[5];
};
export const LINES_42 = { ...Object.fromEntries(Object.entries(LINE_IDS_42).map(([k, id]) => [k, line(id)])), teach: LEAF_TEACH } as Record<keyof typeof LINE_IDS_42 | 'teach', string>;
/** the two falls panels, in the order he meets them (storyStage.ts STAGE_PANELS) */
export const PANEL_IDS_42 = ['falls.feather', 'falls.sovereign'] as const;

/** a shelf of the high path and the top is this deep (px: 4-89's), so the layers under it show */
const THIN = 40;
/** a moss hollow's floor this far under its far side (4-85: past a double jump up), its vine this far in from the near wall */
export const HOLLOW = { deep: 250, vineIn: 30 } as const;
/** no shelf between two doors is longer than this (px: the lead's ruling 12-14, "no dead walking") */
export const SHELF_MAX = 1400;
/** a door's far side under its near side (px: 4-85's step; the bots read a far side up to 200 lower), a spray door's far side OVER it */
export const STEP = 60;
export const SPRAY_UP = 160;
/** the way back's spray door lifts him this far: 160, as the top's. Its far shelf stands 460 over the low road (out of a sideways view): at
 *  100 its basin (which must stay WAY.min over the low road) was only 160 under the far shelf, a hop out of it skipped the spray. The
 *  lead's call, sent 12-15 */
export const BACK_SPRAY_UP = 160;
/** gap A: the far shelf this far under the fence's top (a double jump reaches 377 px there, physics.ts reachJump; a step off the fence's
 *  edge with the leaf open sinks about 0.45 px a px, the bots' flown glides: so 400 is past any jump and inside the step-off glide) */
export const FENCE_DROP = 190;
/** a top door's soft catch: this far under its far side (past a double jump up: the door still needs the leaf), its vine back up the
 *  near wall; it reaches CATCH_PAST on under the far shelf (the top's shelves are thin: a glide that sinks under the far side's level
 *  passes under its shelf, and with 120 the kid flew past the catch's end onto the high path) */
export const CATCH = 220;
export const CATCH_PAST = 400;
/** a spray door's basin reaches this far on under the far shelf (600 drew 14 bots into jumping at it from the shelves round it: castBots r5) */
export const BASIN_PAST = 400;
/** a spray door's basin this far under its near side (4-86: 250), its spray's top this far over its far side (4-86: 140), the spray
 *  `sprayIn` short of the near wall (the vine there, `vineIn` in) */
export const BASIN = { deep: 250, over: 140, vineIn: 24, sprayIn: 50, /** on the way back: shallow, so it stays out of a jump from the low road under it */ backDeep: 60 } as const;
/** THE WAY BACK IN VIEW (the lead's ruling 12-14: the doors above are seen from the low road, out of his reach from it): each shelf
 *  `over` above the low road under it (the highest walk there), never under `min` (a double jump's flown climb, 214, and a margin), a
 *  step within a shelf at most `step` (the door kinds keep their own drops) */
export const WAY = { over: 300, min: 240, step: 100 } as const;
/** a low gust lane's box stops this far under the shelf over it, and never under LANE_UP_MIN tall (ENG-WIND: the check asks it to hold
 *  his jump from the lane's footing) */
export const LANE_CLEAR = 40;
export const LANE_UP_MIN = 138;
/** a gust door's lane: from this far before the near edge to this far past the far edge (the run-up and the landing), its chime this far
 *  before the lane (in the wind's way) */
export const LANE = { before: 300, past: 100, chime: 40 } as const;

export type DoorKind = 'fence' | 'gust' | 'plain' | 'spray';
export interface Door { kind: DoorKind; x0: number; w: number; /** its soft ground reaches this far on under the far shelf (default CATCH_PAST / BASIN_PAST) */ past?: number }

/**
 * The floors (y of a top). LOW: the low road; each hollow's far side STEP under its near side. The high path from H0 (the vine top; the
 * fence stands on it) west, each shelf set by its door. TOP: the top of the falls from its vine, each shelf set by its door. Every stretch
 * of the top stands at least 240 over whatever is under it (out of a double jump's flown climb, 214), the high path 600 over the low road
 * (out of every low gust lane's push: GUST.up 560). The keepsake's ledge is the highest
 */
export const Y = { low: 1980, top0: 560, keep: 300, height: 2600 } as const;

/** where each piece stands (x, Normal; Easy moves only what EASY names) */
export const X = {
  width: 15840, spawn: 1150, exit: 15400,
  /** 3: the keepsake's rock (its top the keepsake ledge), the basin, the rock column at the high path's west end (the low road's west
   *  wall), the vine back out of the basin up the column's face; the spray in the basin, the fall over it */
  keepRock: [0, 400] as const, basin: [400, 760] as const, column: [760, 900] as const, basinVine: 736, keepsake: 220,
  spray: [420, 710] as const, fall: [380, 780] as const,
  /** 4: the kids' vine up from the high path's west shelf to the top (24 before the top's west end) */
  topVine: 2400,
  /** 1: the leaf's lesson */
  teach: 1250,
  /** 1: the moss hollows (near edge, Normal width; the step-off 2,550 past the lesson: the lesson card holds Dot's next line until
   *  about x 3040, and at 3100 "I've got you." came after the step-off on the lines trace): the step-off, a wider one, a real gap, the real gap under the second gust, a last
   *  wider one (4-85's 260 / 360 / 480 less 20: the kid landed 20 short of 480 four times running from a hollow's vine top) */
  hollows: [{ at: 3800, w: 260 }, { at: 4920, w: 360 }, { at: 7810, w: 460 }, { at: 9420, w: 460 }, { at: 11020, w: 360 }] as const,
  /** 1: the feather: let go as he passes `let`, from over the step-off's near edge, `up` over his feet; it lands `land` past the far
   *  edge. Dot's line `got` before the edge */
  feather: { let: 3600, up: 200, land: 90 }, got: 150,
  /** Dot's warm-air line (the lead's words, hint.4-2.warm) on the way back's spray door's near shelf, from `warm` past its east edge to
   *  `warmTo` (met going west: beforeX). (The chimes are the kit's own: w4Play.ts says w4.chime as the first chimes ring, before the gust) */
  warm: 40, warmTo: 590,
  /** Dot's gust line (the lead's words, hint.4-2.gust): the gust's first appearance, taught on the low road from `gustSay` before the first
   *  chime, so it is on the card as the chime rings (the kit's chime tip, w4.chime, is info: Tips drops it; REL-42, 12-15) */
  gustSay: 450,
  /** two more flags (levels.test: no two flags over 2,300 apart in the order he meets them): on the low road before the step-off, and on
   *  the top before the rock's tailwind (clear of its chime and lane) */
  flagStepOff: 3100, flagRock: 13250,
  /** the panels: 'falls.feather' this far past where the feather lies (he beside it, never on it: 4-84's 130), 'falls.sovereign' further
   *  on, the fall behind it */
  beside: 130, sovereign: 4560, fall2: [4400, 4700] as const,
  /** 1: the low road's gusts (tailwinds, east): the first on flat moss (no gap), the second over hollow 4, the third on the run to the rock */
  gusts: [{ chime: 5950, lane: [5990, 7280] }, { chime: 8950, lane: [8990, 10270] }, { chime: 12050, lane: [12090, 13380] }] as const,
  /** 1: the rock where the low road ends (its top H0), the vine up its face */
  rock: 14230, vine: 14206,
  /** the fence: on H0 at gap A's east lip, this wide and this tall (waist-high; 4-1's painted curb is 50: the moss_stone painter draws
   *  1-50 and 90-420 tall, and an 80 tall fence drew as code: paintcheck) */
  fence: { w: 80, h: 50 },
  /** Dot's show: from the fence's top to this far short of gap A's west edge */
  showLand: 90,
  /** 2: the way back's doors, east to west (he comes from the east side; x0 the west edge): each over a hollow or a gust lane below */
  back: [
    { kind: 'fence', x0: 12630, w: 400 }, { kind: 'gust', x0: 10970, w: 420 }, { kind: 'plain', x0: 9470, w: 380 }, { kind: 'spray', x0: 7810, w: 400 },
    { kind: 'plain', x0: 6420, w: 380 }, { kind: 'gust', x0: 4870, w: 420 }, { kind: 'plain', x0: 3740, w: 380 },
  ] as readonly Door[],
  /** 4: the top's doors, west to east (he comes from the west side, x0), then the tailwind over the rock (its chime, its lane). The
   *  fourth's catch reaches on past the way-back spray door's column under it (a child overshot a 400 catch, fell into that spray and
   *  hovered at its top for good) */
  top: [
    { kind: 'plain', x0: 2890, w: 360 }, { kind: 'spray', x0: 4280, w: 400 }, { kind: 'gust', x0: 5780, w: 420 }, { kind: 'plain', x0: 7280, w: 360, past: 600 },
    { kind: 'spray', x0: 8670, w: 400 }, { kind: 'plain', x0: 10170, w: 360 }, { kind: 'gust', x0: 11660, w: 420 },
  ] as readonly Door[],
  rockGust: { chime: 13440, lane: [13480, 14980] as const },
  /** petals (x, how many, 170 apart) on each pass, on the walk under them: the low road, the way back's shelves, the top. EACH pass,
   *  end to end, runs no stretch over 2 screens + 400 px without one (petals.test 'spread out', Matt 10-30, kept per pass on a loop:
   *  directLevel42.test), clear of every door's edge, hollow, chime and the feather's and panels' ground, and 120+ px from every
   *  flag's heart. A low lane's petals lie on its flat moss, on his way with the wind; the top's last rides the rock's tailwind */
  petals: {
    low: [[2050, 2], [3300, 2], [5380, 1], [7000, 1], [8800, 1], [10700, 1], [12600, 1], [13850, 1]],
    back: [[13400, 2], [12300, 1], [10600, 1], [9100, 2], [7550, 1], [6150, 1], [4250, 1], [3100, 2], [1450, 1]],
    top: [[3900, 2], [5250, 1], [6850, 2], [8250, 2], [9700, 2], [10680, 1], [12300, 1], [12950, 2], [14200, 1]],
  } as Record<'low' | 'back' | 'top', ReadonlyArray<readonly [number, number]>>,
} as const;

/** Easy (never harder in any number): every gap narrower by its kind's number, the landing side wider by the same */
export const EASY = { hollow: 20, fence: 15, gust: 40, plain: 20, backPlain: 40, spray: 40 } as const;
// (a top plain door is 360 at STEP down: Easy takes 20, the way back's 380 takes 40 (a miss there costs the loop round: the kid on Easy
//  missed one three times), so each stays past a double jump, 332 px, physics.ts reachJump: the leaf's)

const ground = (x0: number, x1: number, y: number): Floor => ({ x0, x1, y, style: 'moss_stone' });
const shelf = (x0: number, x1: number, y: number): Floor => ({ x0, x1, y, style: 'moss_stone', thin: THIN });
const f = (x: number, floor: number) => ({ x, floor });

/** the hollows as laid on a setting: near edge, far edge, near floor, far floor, the hollow's floor */
export function hollows42(s: Setting): Array<{ x0: number; x1: number; near: number; far: number; hollow: number }> {
  const e = s === 'easy' ? EASY.hollow : 0;
  return X.hollows.map((h, i) => ({ x0: h.at, x1: h.at + h.w - e, near: Y.low + i * STEP, far: Y.low + (i + 1) * STEP, hollow: Y.low + (i + 1) * STEP + HOLLOW.deep }));
}

/** a door as laid: its kind, its edges (x0 < x1), the near and far floors (near: the side he comes from), the way he crosses it */
export interface LaidDoor { kind: DoorKind; x0: number; x1: number; near: number; far: number; dir: 1 | -1; past?: number; basin?: number }
const farOf = (kind: DoorKind, near: number, back = false) => (kind === 'spray' ? near - (back ? BACK_SPRAY_UP : SPRAY_UP) : kind === 'fence' ? near - X.fence.h + FENCE_DROP : near + STEP);
/** the low road's walks (not the hollows' floors), as laid on Normal (Easy's hollows only end a little sooner) */
function lowWalks(): Array<{ x0: number; x1: number; y: number }> {
  const H = hollows42('normal');
  return [{ x0: X.column[1], x1: H[0].x0, y: Y.low }, ...H.map((h, i) => ({ x0: h.x1, x1: i + 1 < H.length ? H[i + 1].x0 : X.rock, y: h.far }))];
}
/** the highest walk of the low road under x0..x1 (y) */
export function lowUnder(x0: number, x1: number): number {
  return Math.min(...lowWalks().filter((w) => w.x0 < x1 && w.x1 > x0).map((w) => w.y));
}
/** the way back as laid on a setting: its doors (east to west; Easy moves each west shelf's east end east, the landing wider), its
 *  shelves (each set WAY.over above the low road under it, a step mid-shelf where the door's drop and the low road's rise part), H0
 *  (the vine top's shelf: the fence stands on it) and the west end's height */
export function backPlan(s: Setting): { doors: LaidDoor[]; shelves: Floor[]; h0: number; west: number } {
  // (each shelf's span: west of door i, from the next door's east edge, or the column, to door i's west edge (Normal's))
  const spanOf = (i: number) => [i + 1 < X.back.length ? X.back[i + 1].x0 + X.back[i + 1].w : X.column[1], X.back[i].x0] as const;
  const lowOf = (i: number) => lowUnder(...spanOf(i));
  // (a door's drop, near to far: the shelf before it stands high enough that its far side is still WAY.min over the low road)
  const drop = (k: DoorKind) => farOf(k, 0, true);
  const h0 = Math.min(lowUnder(X.back[0].x0 + X.back[0].w, X.rock) - WAY.over, lowOf(0) - WAY.min - drop('fence'));
  const doors: LaidDoor[] = [], shelves: Floor[] = [];
  let near = h0;
  X.back.forEach((d, i) => {
    const e = s === 'easy' ? EASY[d.kind === 'plain' ? 'backPlain' : d.kind] : 0;
    const far = farOf(d.kind, near, true);
    doors.push({ kind: d.kind, x0: d.x0 + e, x1: d.x0 + d.w, near, far, dir: -1, ...(d.kind === 'spray' ? { basin: BASIN.backDeep } : {}) });
    const [xw, xe0] = spanOf(i), xe = xe0 + e;
    const low = lowOf(i);
    const next = X.back[i + 1];
    // (its west half: WAY.over over the low road, never under WAY.min, and high enough for the next door's drop to land WAY.min over it)
    // (a spray door's basin hangs BASIN.backDeep under its near side and BASIN_PAST on under its far shelf: thin shelves are jumped up
    //  through, so the basin too stays WAY.min over the low road under all of it, or a jump from the low road rides the spray up: r10)
    const basinCap = next?.kind === 'spray' ? lowUnder(next.x0 - BASIN_PAST, next.x0 + next.w) - WAY.min - BASIN.backDeep : Infinity;
    const cap = Math.min(low - WAY.min, next ? lowOf(i + 1) - WAY.min - drop(next.kind) : Infinity, basinCap);
    const west = Math.min(Math.max(far - WAY.step, Math.min(far + WAY.step, low - WAY.over)), cap);
    if (Math.abs(west - far) < 1) shelves.push(shelf(xw, xe, far));
    else {
      // (the higher half reaches down to the lower one's foot: a step, never a slot under a shelf)
      const mid = Math.round((xw + xe) / 2), rise = Math.abs(west - far);
      shelves.push({ ...shelf(mid, xe, far), ...(far < west ? { thin: THIN + rise } : {}) }, { ...shelf(xw, mid, west), ...(west < far ? { thin: THIN + rise } : {}) });
    }
    near = west;
  });
  return { doors, shelves, h0, west: near };
}
/** the way back's doors as laid on a setting (east to west) */
export function back42(s: Setting): LaidDoor[] {
  return backPlan(s).doors;
}
/** the top's doors as laid on a setting (west to east): Easy moves each east shelf's west end west (the landing wider) */
export function top42(s: Setting): LaidDoor[] {
  let near: number = Y.top0;
  return X.top.map((d) => {
    const e = s === 'easy' ? EASY[d.kind] : 0;
    const far = farOf(d.kind, near);
    const out: LaidDoor = { kind: d.kind, x0: d.x0, x1: d.x0 + d.w - e, near, far, dir: 1, ...(d.past ? { past: d.past } : {}) };
    near = far;
    return out;
  });
}
/** where a door's soft ground is: a top door's catch or any spray door's basin */
export function softUnder(d: LaidDoor): { x0: number; x1: number; y: number } {
  // (both reach CATCH_PAST on under the far shelf: a kid who crossed a spray without its lift slid under the thin far shelf, past a
  //  basin as wide as the gap, down to the low road)
  const past = d.past ?? (d.kind === 'spray' ? BASIN_PAST : CATCH_PAST);
  const [x0, x1] = d.dir > 0 ? [d.x0, d.x1 + past] : [d.x0 - past, d.x1];
  return { x0, x1, y: d.kind === 'spray' ? d.near + (d.basin ?? BASIN.deep) : d.far + CATCH };
}

type Rows = Required<Pick<Beat, 'floors' | 'climbs' | 'sprays' | 'cascades' | 'gusts'>>;
/** a door's rows: its soft ground (a top door's catch, any spray door's basin; the way back's other doors land soft on the low road under
 *  them), its climb back up the near wall, its spray and fall, its gust lane and chime */
function doorRows(d: LaidDoor, onTop: boolean): Rows {
  const nearX = d.dir > 0 ? d.x0 : d.x1;
  const rows: Rows = { floors: [], climbs: [], sprays: [], cascades: [], gusts: [] };
  if (d.kind === 'spray' || onTop) {
    const soft = softUnder(d);
    rows.floors.push(shelf(soft.x0, soft.x1, soft.y));
    rows.climbs.push({ x: nearX + d.dir * (d.kind === 'spray' ? BASIN.vineIn : HOLLOW.vineIn), top: d.near, bottom: soft.y });
  }
  if (d.kind === 'spray') {
    // (the spray from the far wall to BASIN.sprayIn short of the near wall, clear of the vine; a sky-tall fall over the basin)
    const [s0, s1] = d.dir > 0 ? [d.x0 + BASIN.sprayIn, d.x1] : [d.x0, d.x1 - BASIN.sprayIn];
    rows.sprays.push({ x0: s0, x1: s1, top: d.far - BASIN.over, floor: d.near + (d.basin ?? BASIN.deep) });
    rows.cascades.push({ x0: d.x0 - 20, x1: d.x1 + 20, top: 0, floor: d.near + (d.basin ?? BASIN.deep) });
  }
  if (d.kind === 'gust') {
    const lane: [number, number] = d.dir > 0 ? [d.x0 - LANE.before, d.x1 + LANE.past] : [d.x0 - LANE.past, d.x1 + LANE.before];
    rows.gusts.push({ x0: lane[0], x1: lane[1], floor: d.near, dir: d.dir, chimes: [d.dir > 0 ? lane[0] - LANE.chime : lane[1] + LANE.chime] });
  }
  return rows;
}
const merge = (rs: Rows[]): Rows => ({
  floors: rs.flatMap((r) => r.floors), climbs: rs.flatMap((r) => r.climbs), sprays: rs.flatMap((r) => r.sprays),
  cascades: rs.flatMap((r) => r.cascades), gusts: rs.flatMap((r) => r.gusts),
});

function layout(s: Setting): DirectLayout {
  const easy = s === 'easy';
  const H = hollows42(s);
  const P = backPlan(s);
  const B = P.doors;
  const T = top42(s);
  const N = { H: hollows42('normal'), B: back42('normal'), T: top42('normal') };
  const [h1, h2, h3, h4, h5] = H;
  const [g1, g2, g3] = X.gusts;
  const fenceTop = P.h0 - X.fence.h;
  const A = B[0];
  const sprayBack = B.find((d) => d.kind === 'spray')!;
  const westBack = P.west;
  /** the way back's walk at x (the top of the shelf under it) */
  const backAt = (x: number) => [...P.shelves, shelf(A.x1, X.rock, P.h0)].find((q) => q.x0 <= x && q.x1 >= x)!.y;
  const topAt = (x: number) => (x < T[0].x0 ? Y.top0 : T.filter((d) => d.x1 <= x).at(-1)!.far);
  const petals = (pass: 'low' | 'back' | 'top', x0: number, x1: number) =>
    X.petals[pass].filter(([x]) => x >= x0 && x < x1).map(([x, n]) => ({ x, floor: pass === 'low' ? lowUnder(x, x) : pass === 'back' ? backAt(x) : topAt(x), n, apart: 170 }));
  const basinY = westBack + BASIN.deep;
  const topEnd = T.at(-1)!.far;
  // (the flags, in the order he meets them, each where Normal's stands (Easy has every Normal flag) and clear of every gust lane; Easy: a
  //  heart by every flag, Normal: one at the vine top, one at the top's start)
  const flags = {
    low: [f(1500, Y.low), f(X.flagStepOff, Y.low), f(X.sovereign + 300, h1.far), f(N.H[1].x1 + 200, h2.far), f(g1.lane[1] + 200, h2.far), f(N.H[2].x1 + 300, h3.far), f(g2.lane[1] + 200, h4.far), f(N.H[4].x1 + 300, h5.far), f(g3.lane[1] + 200, h5.far)],
    vineTop: [f(X.rock - 400, P.h0)],
    // (one on each shelf of the way back, a little west of the door before it, past any gust lane there)
    back: N.B.slice(0, -1).map((_, i) => { const x = N.B[i + 1].x1 + (N.B[i + 1].kind === 'gust' ? LANE.before + 300 : 400); return f(x, backAt(x)); }),
    top: [f(X.topVine + 300, Y.top0), ...N.T.slice(0, -1).map((d, i) => f(d.x1 + (d.kind === 'gust' ? LANE.past + 200 : 300), T[i].far)), f(N.T.at(-1)!.x0 - LANE.before - 150, T.at(-1)!.near), f(N.T.at(-1)!.x1 + 400, topEnd), f(X.flagRock, topEnd), f(X.exit - 250, topEnd)],
  };
  const hearts = (q: Array<{ x: number; floor: number }>, normal = false) => (easy || normal ? q.map((h) => ({ x: h.x + 60, floor: h.floor })) : []);
  const hollowFloor = (h: (typeof H)[number]): Floor => ground(h.x0, h.x1, h.hollow);
  const hollowVine = (h: (typeof H)[number]) => ({ x: h.x0 + HOLLOW.vineIn, top: h.near, bottom: h.hollow });
  const lowGust = (g: { chime: number; lane: readonly [number, number] }, floor: number) => ({ x0: g.lane[0], x1: g.lane[1], floor, dir: 1 as const, chimes: [g.chime] });
  // (a low lane's box stops LANE_CLEAR short of the way back's shelf over it (ENG-WIND's own `up`): its push never reaches him up there)
  const overLane = (x0: number, x1: number, floor: number) => {
    const over = [...P.shelves, shelf(A.x1, X.rock, P.h0)].filter((q) => q.x0 < x1 && q.x1 > x0 && q.y < floor);
    return over.length ? Math.max(LANE_UP_MIN, floor - Math.max(...over.map((q) => q.y)) - LANE_CLEAR) : undefined;
  };
  const lowLane = (g: { chime: number; lane: readonly [number, number] }, floor: number) => {
    const up = overLane(g.lane[0], g.lane[1], floor);
    return { ...lowGust(g, floor), ...(up !== undefined ? { up } : {}) };
  };
  // (the way back's shelves: each from the next door's east edge (or the column) to its own door's west edge, at its own door's far side)
  const backShelves: Floor[] = P.shelves;
  const topShelves: Floor[] = [shelf(X.topVine + 24, T[0].x0, Y.top0), ...T.map((d, i) => shelf(d.x1, i + 1 < T.length ? T[i + 1].x0 : X.width, d.far))];
  const backRows = merge(B.map((d) => doorRows(d, false)));
  const topRows = merge(T.map((d) => doorRows(d, true)));
  return {
    // (the water line at the world's foot: every floor here is solid down to it and no fall goes past one, so it is never seen or met;
    //  levels.test's lives-safe spawn: water under the spawn, as every hand-made level lays it)
    width: X.width, height: Y.height, spawn: { x: X.spawn, floor: Y.low }, exit: { x: X.exit, floor: topEnd }, waterY: Y.height, flagsMet: true,
    beats: [
      {
        name: '1a the low path', x0: X.column[1], x1: h1.x0,
        floors: [ground(X.column[1], h1.x0, Y.low)],
        says: [{ x: X.teach, text: LINES_42.teach, teach: true }],
        petals: petals('low', X.column[1], h1.x0),
        flags: flags.low.slice(0, 2), hearts: hearts(flags.low.slice(0, 2)),
      },
      {
        name: '1b the feather and the step-off', x0: h1.x0, x1: h2.x0,
        floors: [hollowFloor(h1), ground(h1.x1, h2.x0, h1.far)],
        climbs: [hollowVine(h1)],
        feathers: [{ x: X.feather.let, from: { x: h1.x0, y: Y.low - X.feather.up }, to: { x: h1.x1 + X.feather.land, floor: h1.far } }],
        says: [{ x: h1.x0 - X.got, text: LINES_42.got, story: 'Dot' }],
        panels: [{ id: PANEL_IDS_42[0], x: h1.x1 + X.feather.land + X.beside, floor: h1.far }, { id: PANEL_IDS_42[1], x: X.sovereign, floor: h1.far }],
        cascades: [{ x0: X.fall2[0], x1: X.fall2[1], top: 0, floor: h1.far }],
        petals: petals('low', h1.x0, h2.x0),
        flags: flags.low.slice(2, 3), hearts: hearts(flags.low.slice(2, 3)),
      },
      {
        name: '1c the hollows and the gusts', x0: h2.x0, x1: X.rock,
        floors: [
          hollowFloor(h2), ground(h2.x1, h3.x0, h2.far), hollowFloor(h3), ground(h3.x1, h4.x0, h3.far), hollowFloor(h4),
          ground(h4.x1, h5.x0, h4.far), hollowFloor(h5), ground(h5.x1, X.rock, h5.far),
        ],
        climbs: [hollowVine(h2), hollowVine(h3), hollowVine(h4), hollowVine(h5)],
        gusts: [lowLane(g1, h2.far), lowLane(g2, h3.far), lowLane(g3, h5.far)],
        // (the first gust taught going east on the low road, before its chime; a teach line, so Tips (Normal's default) says it too; it
        //  names the thing it teaches, the chimes (`thing`, as 4-4's chime row): the kit's chime tip, which names them too, is then not said
        //  after it on Tips (dotTips.ts), so 4-2's chime teach is one card (the release brief, REL-44)
        says: [{ x: g1.chime - X.gustSay, beforeX: g1.chime, text: LINES_42.gust, teach: true, thing: 'chimes', band: [h2.far - 50, h2.far + 50] }],
        petals: petals('low', h2.x0, X.rock),
        flags: flags.low.slice(3), hearts: hearts(flags.low.slice(3)),
      },
      {
        name: '1d the vine up and the fence', x0: X.rock, x1: X.width,
        floors: [
          ground(X.rock, X.width, P.h0),
          // (the fence: a plain waist-high rock wall at gap A's east lip, standing on H0)
          { x0: A.x1, x1: A.x1 + X.fence.w, y: fenceTop, style: 'moss_stone', thin: X.fence.h },
        ],
        climbs: [{ x: X.vine, top: P.h0, bottom: h5.far }],
        flags: flags.vineTop, hearts: hearts(flags.vineTop, true),
      },
      {
        name: '2 the way back', x0: X.column[1], x1: X.rock,
        floors: [shelf(A.x1, X.rock, P.h0), ...backShelves, ...backRows.floors],
        climbs: backRows.climbs, sprays: backRows.sprays, cascades: backRows.cascades, gusts: backRows.gusts,
        // (Dot flies gap A ahead of him once, from the fence's top to where he will land)
        shows: [{ x: A.x1 + X.fence.w / 2, floor: fenceTop, to: { x: A.x0 - X.showLand, floor: A.far } }],
        // (warm air where he first meets it: the way back's spray door, met going west on its near shelf; never at the start. A stage's own
        //  teach line (StageHint.teach): said on Tips, Normal's default, as on Help; without it Tips drops it as chatter, dotGuideHelp.ts
        //  helpAllows: REL-42 found it never on the card, 12-15)
        says: [{ x: sprayBack.x1 + X.warm, beforeX: sprayBack.x1 + X.warmTo, text: LINES_42.warm, teach: true, band: [sprayBack.near - 50, sprayBack.near + 50] }],
        petals: petals('back', X.column[1], X.rock),
        flags: flags.back, hearts: hearts(flags.back),
      },
      {
        name: '3 the spray (the grown-up\'s route)', x0: 0, x1: X.column[1],
        floors: [ground(X.keepRock[0], X.keepRock[1], Y.keep), ground(X.basin[0], X.basin[1], basinY), ground(X.column[0], X.column[1], westBack)],
        climbs: [{ x: X.basinVine, top: westBack, bottom: basinY }],
        cascades: [{ x0: X.fall[0], x1: X.fall[1], top: 0, floor: basinY }],
        sprays: [{ x0: X.spray[0], x1: X.spray[1], top: Y.keep - BASIN.over, floor: basinY }],
        finds: [{ id: 'w4_keepsake', x: X.keepsake, floor: Y.keep }],
      },
      {
        name: '4 the top', x0: X.topVine, x1: X.width,
        floors: [...topShelves, ...topRows.floors],
        climbs: [{ x: X.topVine, top: Y.top0, bottom: backAt(X.topVine) }, ...topRows.climbs],
        sprays: topRows.sprays, cascades: topRows.cascades,
        gusts: [...topRows.gusts, lowGust(X.rockGust, topEnd)],
        petals: petals('top', X.topVine, X.width),
        flags: flags.top, hearts: hearts(flags.top, true).filter((_, i) => easy || i === 0),
      },
    ],
  };
}

export const LEVEL_42: DirectLevel = { id: '4-2', layouts: [{ normal: layout('normal'), easy: layout('easy') }] };
