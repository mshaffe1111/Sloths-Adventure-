/**
 * 4-1 "Out of the Gorge" (World 4's first stage; the lead's mix, reference/design/v2/w4-mix.md "4-1 Out of the Gorge"): the whole level,
 * hand-made. One idea: "the one where you climb out of the gorge with Dot hanging on to your claw, and the story happens on the ledges".
 * Danger comes from above (the loose rocks), never from a fall: under every climb lies the white mist with a soft catch ledge in it, so a
 * miss costs a little, never a life. It rises pitch by pitch, up and to the right:
 *
 *   1 the hang      he opens on the soft ledge at the vine's foot, the white below, Dot on his claw; the panel 'cost.hang' a step up the vine
 *   2 pitch 1      the first rest ledge: Dot's teach line on the vine's top, the first loose rock (shadow and grit first, her tug toward the
 *                  overhang a step past it, a long first warning), then two more rocks; a climb to the first ledge
 *   3 the ledge    the panel 'cost.ledge' near the cut ledge's broken end, over the drop
 *   4 pitch 2      the one creep: a root under the cut ledge's broken lip (two lips, their breaks meeting mid-creep), about 15 s; a catch
 *                  ledge in the mist under it with a vine back up
 *   5 pitch 3      hop gaps between the crack lines, a catch ledge under each; one crumbling ledge (whole again on every respawn)
 *   6 pitch 4      the master: four climbs, rocks on two rhythms, the overhang only half way up; the horn far above, once
 *   7 the top      the panels 'cost.top', 'cost.sorry', 'cost.horn'; the leaf's skill card at the clear (skills.ts newlyLearned('4-1'))
 *
 * This file IS the level: every floor, vine, root, rock, lip, flag, heart and line stands where it is written here, the same on every play.
 * direct/lay.ts turns the rows into the engine's stage; the mechanics are the engine's own FROZEN pieces (ENG-41A: the in-stage panel,
 * stagePanel.ts; Dot on his claw and her tug, clawHold.ts; the falling rock, rockfall.ts; the horn, hornPiece.ts; the painted gorge,
 * gorgeArt.ts). Its shapes are the toys', flown: the claw pitch (direct/clawHarness.ts, 4-82: the rock on a walked ledge with the
 * overhang a step past it, the creep under the lip, the hop gaps and their catch floors, the crumble over its catch) and the panel
 * ledge (direct/panelHarness.ts, 4-81: a panel on the climb, two at one spot at the top).
 *
 * Every overhang is drawn with the cut ledge's lip, out of a bot's reach (ENG-41A's Learned: 300 px over the floor); the rock a lip's root
 * end sits in (lay.ts LIP_ROOT) is a CHUNK, lipped on both its ends, so no edge of it shows as a straight cut in the air.
 *
 * The words: the five panels by id (storyStage.ts STAGE_PANELS, never retyped); Dot's teach line is ONE row in dotLinesData.ts
 * ('say.4-1.rock'), read here. directLevel41.test.ts holds them verbatim.
 */
import type { Beat, DirectLayout, DirectLevel, Floor, Setting } from './lay.ts';
import { GORGE_ART } from '../gorgeArt.ts';
import { DOT_LINES } from '../dotLinesData.ts';
import { typedSecs, PANEL } from '../stagePanel.ts';
import { PHYS } from '../physics.ts';
import { CLIMB_SPEED } from '../vinePair.ts';

/** the level's lines by their dotLinesData id (the lead's words, 12-14: a change is a text edit in that one row) */
export const LINE_IDS_41 = { rock: 'say.4-1.rock' } as const;
const line = (id: string): string => {
  const r = DOT_LINES.find((q) => q[0] === id);
  if (!r?.[5]) throw new Error(`4-1: no line '${id}' in dotLinesData.ts`);
  return r[5];
};
export const LINES_41 = Object.fromEntries(Object.entries(LINE_IDS_41).map(([k, id]) => [k, line(id)])) as Record<keyof typeof LINE_IDS_41, string>;

/** a climb's speed (px/s: vinePair.ts CLIMB_SPEED, a single vine) and a walk's (PHYS.maxRun): what the teach line's room is measured in */
const CLIMB_V = CLIMB_SPEED;
/** the rock's warning reaches him this far across, his feet within this far of its floor (w4Play.ts: the first warning near him) */
const WARN_REACH = { across: 520, feet: 160 } as const;

/** the rises (px): the hang's vine; a crack climb of pitch 1; a hop ledge over the one before; a climb of the master */
const RISE = { hang: 520, crack: 300, hop: 60, master: 240 } as const;
/** pitch 1's crack climbs above the teach ledge, each to a rest ledge this wide; `rock`: one of the two more loose rocks on it (its
 *  every), at the ledge's middle; the last climb is to the first ledge */
const CRACKS: ReadonlyArray<{ w: number; rock?: number }> = [{ w: 440 }, { w: 480, rock: 5 }, { w: 400 }, { w: 440 }, { w: 400 }, { w: 480, rock: 5.5 }, { w: 400 }];
/** pitch 3's hop ledges after the far ledge: each `w` wide over a gap of `gap` (SAFE.gap1 is 140), `up` the rise over the last */
const HOPS: ReadonlyArray<{ w: number; up: number; climb?: true }> = [
  { w: 300, up: 60 }, { w: 300, up: 0 }, { w: 300, up: 60 }, { w: 320, up: 0 }, { w: 300, up: 60 }, { w: 300, up: 0 }, { w: 380, up: 60 },
  // (half way, a crack climb up to the second run of hop ledges)
  { w: 360, up: RISE.crack, climb: true },
  { w: 300, up: 60 }, { w: 300, up: 0 }, { w: 320, up: 60 }, { w: 300, up: 0 }, { w: 300, up: 60 }, { w: 300, up: 0 }, { w: 320, up: 60 }, { w: 300, up: 0 }, { w: 340, up: 60 },
];
const HOP_GAP = 120;
/** the hop ledges a flag stands on (each stretch between flags under FLAG_SPAN): the first run's middle, the crack ledge, the second run's middle */
const HOP_FLAGS = [4, HOPS.findIndex((h) => h.climb), HOPS.findIndex((h) => h.climb) + 3, HOPS.findIndex((h) => h.climb) + 6] as const;
/** the master: its ledges (each a climb of RISE.master), how wide, and the rocks on each as [dx from its left end, every]: the 4 s rhythm
 *  and the 6 s rhythm. The overhang stands on the half-way ledge (`over`: dx of its shelf), a rock either side of it */
const MASTER_LEDGES: ReadonlyArray<{ w: number; rocks: ReadonlyArray<readonly [number, number]>; over?: number }> = [
  { w: 520, rocks: [[150, 4], [350, 6]] },
  { w: 520, rocks: [[150, 6], [350, 4]] },
  { w: 520, rocks: [[150, 4], [350, 6]] },
  { w: 760, rocks: [[130, 4], [640, 6]], over: 260 },
  { w: 520, rocks: [[150, 6], [350, 4]] },
  { w: 520, rocks: [[150, 4], [350, 6]] },
  { w: 520, rocks: [[150, 4], [350, 6]] },
  { w: 520, rocks: [[150, 6], [350, 4]] },
];
/** the gaps under the stretches between flags (x px): each under this */
export const FLAG_SPAN = 2300;

/** the floors (y of a top), from the top down: the top; the master's ledges under it; the hop ledges; the first ledge (the creep's line);
 *  the crack ledges; the teach ledge; the soft ledge he opens on. The world's foot is under the white */
const TOP_Y = 400;
const HOP_RISE = HOPS.reduce((a, h) => a + h.up, 0);
const R2_Y = TOP_Y + MASTER_LEDGES.length * RISE.master + RISE.master + HOP_RISE;
const R1_Y = R2_Y + CRACKS.length * RISE.crack + RISE.crack;
export const Y = { top: TOP_Y, r2: R2_Y, r1: R1_Y, low: R1_Y + RISE.hang, height: R1_Y + RISE.hang + 460 } as const;

/** the teach line: said as he climbs the hang vine's top part (his feet over `band`'s foot, over the hang panel's spot), read in full
 *  (typedSecs + PANEL.read, and half a second spare) before any warning of the first rock can reach him at a run */
const HANG_PANEL_UP = 120;
export const TEACH = { x: 400, band: [Y.r1 - 40, Y.low - HANG_PANEL_UP - 30] as const } as const;
const readSecs = typedSecs({ speaker: 'Dot', text: LINES_41.rock }) + PANEL.read + 0.5;
const V1 = 536;
/** where he can first see rock A's warning (its floor within WARN_REACH.feet: on the vine, that far under the top) and the run to it */
const climbLeft = (TEACH.band[1] - (Y.r1 + WARN_REACH.feet)) / CLIMB_V;
const ROCK_A = V1 + Math.ceil(Math.max(0, readSecs - climbLeft) * PHYS.maxRun / 10) * 10 + WARN_REACH.across;

/** a ledge on the way: its left end, its right end, its floor */
export interface Ledge { x0: number; x1: number; y: number }
// (the way, laid left to right: each ledge's block runs to the world's foot; a climb's vine stands 24 before the next block's face)
const crackLedges: Ledge[] = [];
const R1_END = ROCK_A + 700;
{
  let x = R1_END, y = Y.r1;
  for (const c of CRACKS) { y -= RISE.crack; crackLedges.push({ x0: x, x1: x + c.w, y }); x += c.w; }
}
const R2_X = crackLedges[crackLedges.length - 1].x1;
const PIT: readonly [number, number] = [R2_X + 1100, R2_X + 2160];
const FAR_END = PIT[1] + 420;
const hopLedges: Ledge[] = [];
{
  let x = FAR_END, y = Y.r2;
  for (const h of HOPS) { const gap = h.climb ? 0 : HOP_GAP; y -= h.up; hopLedges.push({ x0: x + gap, x1: x + gap + h.w, y }); x += gap + h.w; }
}
const HOP_END = hopLedges[hopLedges.length - 1];
/** the crumble: its gap past the last hop ledge, its shelf in it (80 from each side), then the master's foot ledge at that height */
const CRUMBLE_GAP: readonly [number, number] = [HOP_END.x1, HOP_END.x1 + 300];
const CRUMBLE: readonly [number, number] = [CRUMBLE_GAP[0] + 80, CRUMBLE_GAP[1] - 80];
const FOOT: Ledge = { x0: CRUMBLE_GAP[1], x1: CRUMBLE_GAP[1] + 420, y: HOP_END.y };
const masterLedges: Ledge[] = [];
{
  let x = FOOT.x1, y = FOOT.y;
  for (const m of MASTER_LEDGES) { y -= RISE.master; masterLedges.push({ x0: x, x1: x + m.w, y }); x += m.w; }
}
const TOP_X = masterLedges[masterLedges.length - 1].x1;

/** where each piece stands (x): the tests and the stills read them here */
export const X = {
  width: TOP_X + 1800, spawn: 360, exit: TOP_X + 1500,
  /** 1: the soft ledge's end (the cliff up to the teach ledge), the vine 24 before it; the hang panel on the vine, a step up */
  cliff1: V1 + 24, v1: V1, hangFeet: Y.low - HANG_PANEL_UP,
  /** 2: the first loose rock (A), the tug 150 short of it, the overhang a step past it (100..280 on: close enough that the rock's shadow,
   *  the overhang and Pokey under it share one upright screen), its chunk; the teach ledge's end (the first crack climb) */
  rockA: ROCK_A, tug: ROCK_A - 150, over1: [ROCK_A + 100, ROCK_A + 280] as const, r1End: R1_END,
  /** 3: the first ledge (from the last crack climb to the cut ledge's broken end); its panel */
  r2: R2_X, ledgePanel: PIT[0] - 420,
  /** 4: the creep's pit; the far ledge's end */
  pit: PIT, farEnd: FAR_END,
  /** 5: the crumble's gap and shelf; the master's foot ledge */
  crumbleGap: CRUMBLE_GAP, crumble: CRUMBLE, foot: FOOT,
  /** 6: the top's left end (the master's last climb) */
  top: TOP_X,
} as const;
export const LEDGES = { cracks: crackLedges, hops: hopLedges, master: masterLedges } as const;
/** the master's overhang (on its half-way ledge) and the horn, heard there */
const HALF = MASTER_LEDGES.findIndex((m) => m.over !== undefined);
export const MASTER = {
  over: [masterLedges[HALF].x0 + MASTER_LEDGES[HALF].over!, masterLedges[HALF].x0 + MASTER_LEDGES[HALF].over! + 180] as const,
  horn: masterLedges[HALF].x0 + MASTER_LEDGES[HALF].over! + 90,
} as const;
/** 7: the top's panels (two at one spot, then the horn's) */
export const TOP = { flag: TOP_X + 100, panel: TOP_X + 350, horn: TOP_X + 850 } as const;

/**
 * THE PETALS (petals.test 'spread out', Matt 10-30: no stretch over two screens without one; pickupCheck: no rows, no clumps, at most
 * PER_SCREEN to a screen): twos and threes on the ledges, 170 apart, clear of every rock's column, flag, heart and panel, and along the
 * creep's root. [x of the first, how many]; each stands on the ledge under its x (ledgeY)
 */
const ROOT_PETALS = 4;
export const PETALS: ReadonlyArray<readonly [number, number]> = [
  [760, 2], [1250, 2],
  ...[0, 2, 4, 6].map((i) => [crackLedges[i].x0 + 80, 2] as const),
  [R2_X + 260, 2],
  [FAR_END - 140, 1],
  ...[2, 5, 8, 11, 14, 16].map((i) => [hopLedges[i].x0 + 60, 2] as const),
  [FOOT.x0 + 300, 1],
  ...[0, 1, 3, 6, 7].map((i) => [masterLedges[i].x0 + 250, 1] as const),
  [masterLedges[HALF].x0 + MASTER_LEDGES[HALF].over! + 90, 1],
  [TOP_X + 550, 2], [TOP_X + 1050, 2],
];
/** the top of the ledge he walks at x (the way's own ledges, never a catch in a gap) */
export function ledgeY(x: number): number {
  const ways: Ledge[] = [{ x0: 0, x1: X.cliff1, y: Y.low }, { x0: X.cliff1, x1: R1_END, y: Y.r1 }, ...crackLedges, { x0: R2_X, x1: PIT[0], y: Y.r2 },
    { x0: PIT[1], x1: FAR_END, y: Y.r2 }, ...hopLedges, FOOT, ...masterLedges, { x0: TOP_X, x1: TOP_X + 1800, y: Y.top }];
  const l = ways.find((w) => x >= w.x0 && x < w.x1);
  if (!l) throw new Error(`4-1: no ledge under the petal at x ${x}`);
  return l.y;
}

/** the root of the creep (170 over the ledge's line on both: the child's short hop missed 180 and 190 from the edge; 160 over each ledge, room to stand under it and hop straight up) and the catch ledges' depths */
const ROOT = { over: 160, up: { normal: 170, easy: 170 } } as const;
const CATCH = { hop: { normal: 100, easy: 80 }, crumble: { normal: 120, easy: 100 }, creep: { normal: 230, easy: 210 } } as const;
/** a chunk's rock stands this far past the root's end (px: 4-82's cut ledge, 18) */
const LIP_CLEAR = 18;
/** the white's top under the creep and on (px under the first ledge's line): his body shows over it when he stands on the creep's
 *  catch (its feet in the white: a player sees what caught him), and the stair back shows (50 hid him in the catch, the round-6 stills) */
const MIST_DOWN = 150;
/** the creep catch's stair back to the near lip: two steps, a third of the drop each (under a single jump's safe rise, SAFE.rise1:
 *  the child's short hop missed one step of 115 and was rescued, castBots seed 14), each this wide, against the near face */
const CREEP_STEP = 120;
/** the curb at the cut ledge's end (px): under a single jump's safe rise, under his feet as he hangs from the root (170 - 86) */
const CURB = { w: 40, h: 50 } as const;
/** the first rock's cycle (its long first warning) */
const ROCK_A_CYCLE = { every: 6.5, warn: 2.4 } as const;


const ground = (x0: number, x1: number, y: number): Floor => ({ x0, x1, y, style: 'moss_stone' });
const LIP = GORGE_ART.lip;
/**
 * A CHUNK of the cut ledge: a rock 60 wide holding two lips' root ends at its middle (LIP_ROOT): a mirrored lip running `left` px to its
 * left (its break there) and a lip running `right` px to its right (its break there). Both lips cover the rock's ends, so it shows as one
 * broken ledge, never a block with straight sides. `top` is the lips' top
 */
function chunk(mid: number, top: number, left: number, right: number): { floors: Floor[]; lips: NonNullable<Beat['lips']> } {
  return {
    floors: [{ x0: mid - 30, x1: mid + 30, y: top + 6, thin: LIP.h - 16, style: 'moss_stone' }],
    lips: [{ x: mid - left, y: top, w: left, flip: true }, { x: mid, y: top, w: right }],
  };
}
/** an overhang's shelf stands this far over its floor (px): over a double jump's flown climb (214: physics.ts DOUBLE_RISE's note), so no bot
 *  reads it as the way on, and low enough that its lip shows under the HUD band on a sideways screen (300 hid it there) */
export const OVER_UP = 240;
/** an OVERHANG: the thin shelf (OVER_UP over `floor`: out of every jump's reach) x0..x1 and its chunk at x1, lipped over the whole shelf
 *  (`past` beyond its open end: the painted break starts about 110 inside the picture; never over a rock's column) and a little past the
 *  chunk */
function overhang(x0: number, x1: number, floor: number, past = 110): { floors: Floor[]; lips: NonNullable<Beat['lips']> } {
  const y = floor - OVER_UP;
  const c = chunk(x1 + 30, y - 12, x1 + 30 - x0 + past, 120);
  return { floors: [{ x0, x1, y, thin: 30, style: 'moss_stone' }, ...c.floors], lips: c.lips };
}
/** a climb up to a ledge: its vine 24 before the ledge's face, from the ledge's top down to the floor under it */
const climbTo = (l: Ledge, from: number) => ({ x: l.x0 - 24, top: l.y, bottom: from });

function layout(s: Setting): DirectLayout {
  const easy = s === 'easy';
  const rock = (x: number, floor: number, e: number, w: number, offset = 0) => ({ x, floor, every: e + (easy ? 1 : 0), warn: w + (easy ? 1 : 0), offset });
  const rootUp = ROOT.up[s];
  const rootY = Y.r2 - rootUp;
  /** the cut ledge's lips over the creep: their undersides 8 px over the root; they break where they meet, mid-creep */
  const lipTop = rootY - 8 - LIP.h;
  const [p0, p1] = PIT;
  const half = (p1 - p0) / 2;
  // (each chunk's rock ends LIP_CLEAR short of the root's end, as 4-82's cut ledge does: nothing over his head as he jumps up to it)
  const reach = ROOT.over + LIP_CLEAR + 30;
  const left = chunk(p0 - reach, lipTop, 260, Math.round(half + reach - 20));
  const right = chunk(p1 + reach, lipTop, Math.round(half + reach - 20), 260);
  // (the first overhang's lip stops 18 px short of rock A's column)
  const over1 = overhang(X.over1[0], X.over1[1], Y.r1, X.over1[0] - X.rockA - 22 - 18);
  const mh = masterLedges[HALF];
  const over2 = overhang(MASTER.over[0], MASTER.over[1], mh.y);
  const hop = CATCH.hop[s], crumbleDown = CATCH.crumble[s], creepDown = CATCH.creep[s];
  // (the two more rocks of pitch 1 on their crack ledges; Easy keeps the second, the halves of each rhythm in the master)
  const crackRocks = CRACKS.map((c, i) => (c.rock ? rock(Math.round((crackLedges[i].x0 + crackLedges[i].x1) / 2), crackLedges[i].y, c.rock, 1.4, i) : null))
    .filter((r): r is NonNullable<typeof r> => !!r).filter((_, i) => !easy || i === 1);
  let k = 0;
  const masterRocks = MASTER_LEDGES.flatMap((m, i) => m.rocks.map(([dx, e]) => {
    const keep = !easy || k++ % 2 === i % 2;
    return keep ? [rock(masterLedges[i].x0 + dx, masterLedges[i].y, e, 1.4, (i * 1.3 + dx / 200) % e)] : [];
  }).flat());
  const f = (x: number, floor: number) => ({ x, floor });
  // (a flag at the start of every pitch, and between, so no stretch between two is FLAG_SPAN or more; Easy: one at every panel too)
  const flags = {
    hang: easy ? [f(X.spawn - 80, Y.low)] : [],
    p1: [f(X.cliff1 + 80, Y.r1), f(crackLedges[0].x0 + 120, crackLedges[0].y), f(crackLedges[3].x0 + 120, crackLedges[3].y)],
    ledge: [f(R2_X + 100, Y.r2), ...(easy ? [f(X.ledgePanel - 100, Y.r2)] : []), f(p0 - 140, Y.r2)],
    hops: [f(FAR_END - 300, Y.r2), ...HOP_FLAGS.map((i) => f(hopLedges[i].x0 + 120, hopLedges[i].y))],
    master: [f(FOOT.x0 + 150, FOOT.y), ...[2, 5].map((i) => f(masterLedges[i].x0 + 60, masterLedges[i].y))],
    top: [f(TOP.flag, Y.top), ...(easy ? [f(TOP.panel - 100, Y.top), f(TOP.horn - 100, Y.top)] : [])],
  };
  // (Easy: a heart beside every flag; Normal: one on the first ledge, one at the master's foot)
  const hearts = (q: Array<{ x: number; floor: number }>, normal = false) => (easy || normal ? q.map((h) => ({ x: h.x + 60, floor: h.floor })) : []);
  const hopFloors: Floor[] = [];
  {
    let prev: Ledge = { x0: p1, x1: FAR_END, y: Y.r2 };
    for (const l of hopLedges) {
      // (the catch under a gap: `hop` under the HIGHER of its two ledges, so the way on is never more than `hop` up out of it)
      if (l.x0 > prev.x1) hopFloors.push(ground(prev.x1, l.x0, Math.min(prev.y, l.y) + hop));
      hopFloors.push(ground(l.x0, l.x1, l.y));
      prev = l;
    }
  }
  const beats: Beat[] = [
      {
        name: '1 the hang', x0: 0, x1: X.cliff1,
        floors: [ground(0, X.cliff1, Y.low)],
        climbs: [{ x: X.v1, top: Y.r1, bottom: Y.low }],
        panels: [{ id: 'cost.hang', x: X.v1, floor: X.hangFeet }],
        says: [{ x: TEACH.x, text: LINES_41.rock, teach: true, story: 'Dot', band: TEACH.band }],
        claw: { x0: 0 },
        face: { x0: 0, x1: X.width, top: 0 },
        mist: { x0: 0, x1: p0, top: Y.low + 40 },
        flags: flags.hang, hearts: hearts(flags.hang),
      },
      {
        name: '2 pitch 1, the first loose rock and the crack climbs', x0: X.cliff1, x1: R2_X,
        floors: [ground(X.cliff1, R1_END, Y.r1), ...over1.floors, ...crackLedges.map((l) => ground(l.x0, l.x1, l.y))],
        lips: over1.lips,
        tug: { x: X.tug, toward: (X.over1[0] + X.over1[1]) / 2 },
        rocks: [rock(X.rockA, Y.r1, ROCK_A_CYCLE.every, ROCK_A_CYCLE.warn), ...crackRocks],
        climbs: crackLedges.map((l, i) => climbTo(l, i ? crackLedges[i - 1].y : Y.r1)),
        flags: flags.p1, hearts: hearts(flags.p1),
      },
      {
        name: '3 the first ledge', x0: R2_X, x1: p0,
        // (a low rock CURB at the cut ledge's broken end, under the root's start: a walk ends at it, so the way on is up onto the root,
        //  never a walk off down the catch's stair)
        floors: [ground(R2_X, p0, Y.r2), { x0: p0 - CURB.w, x1: p0, y: Y.r2 - CURB.h, style: 'moss_stone' }, ...left.floors],
        climbs: [climbTo({ x0: R2_X, x1: p0, y: Y.r2 }, crackLedges[crackLedges.length - 1].y)],
        lips: left.lips,
        panels: [{ id: 'cost.ledge', x: X.ledgePanel, floor: Y.r2 }],
        flags: flags.ledge, hearts: hearts(flags.ledge, true),
      },
      {
        name: '4 pitch 2, the creep', x0: p0, x1: FAR_END,
        roots: [{ x0: p0 - ROOT.over, x1: p1 + ROOT.over, floor: Y.r2, up: rootUp, required: true, bare: true, petals: ROOT_PETALS }],
        // (the catch ledge in the white under the whole pit, out of a double jump's reach of the far side; two steps against the near
        //  face: the stair back to the near lip)
        floors: [
          ground(p0, p0 + CREEP_STEP, Y.r2 + Math.round(creepDown / 3)), ground(p0 + CREEP_STEP, p0 + 2 * CREEP_STEP, Y.r2 + Math.round((2 * creepDown) / 3)),
          ground(p0 + 2 * CREEP_STEP, p1, Y.r2 + creepDown), ground(p1, FAR_END, Y.r2), ...right.floors,
        ],
        lips: right.lips,
        // (one band from the creep's pit to the world's end: two bands side by side showed a seam where their clouds restart)
        mist: { x0: p0, x1: X.width, top: Y.r2 + MIST_DOWN },
      },
      {
        name: '5 pitch 3, the hop gaps and the crumble', x0: FAR_END, x1: FOOT.x1,
        floors: [
          ...hopFloors,
          ground(CRUMBLE_GAP[0], CRUMBLE_GAP[1], HOP_END.y + crumbleDown),
          { x0: CRUMBLE[0], x1: CRUMBLE[1], y: HOP_END.y, thin: 30, style: 'moss_stone', crumble: true },
          ground(FOOT.x0, FOOT.x1, FOOT.y),
        ],
        climbs: hopLedges.flatMap((l, i) => (HOPS[i].climb ? [climbTo(l, hopLedges[i - 1].y)] : [])),
        flags: [...flags.hops, flags.master[0]], hearts: [...hearts(flags.hops), ...hearts([flags.master[0]], true)],
      },
      {
        name: '6 pitch 4, the master', x0: FOOT.x1, x1: TOP_X,
        floors: [...masterLedges.map((l) => ground(l.x0, l.x1, l.y)), ...over2.floors],
        lips: over2.lips,
        climbs: masterLedges.map((l, i) => climbTo(l, i ? masterLedges[i - 1].y : FOOT.y)),
        rocks: masterRocks,
        horns: [{ x: MASTER.horn }],
        flags: flags.master.slice(1), hearts: hearts(flags.master.slice(1)),
      },
      {
        name: '7 the top', x0: TOP_X, x1: X.width,
        floors: [ground(TOP_X, X.width, Y.top)],
        climbs: [climbTo({ x0: TOP_X, x1: X.width, y: Y.top }, masterLedges[masterLedges.length - 1].y)],
        panels: [{ id: 'cost.top', x: TOP.panel, floor: Y.top }, { id: 'cost.sorry', x: TOP.panel, floor: Y.top }, { id: 'cost.horn', x: TOP.horn, floor: Y.top }],
        flags: flags.top, hearts: hearts(flags.top),
      },
  ];
  // (the petals, each in the beat its x is in, on the ledge under it)
  for (const [x, n] of PETALS) {
    const b = beats.find((q) => x >= q.x0 && x < q.x1)!;
    (b.petals ??= []).push({ x, floor: ledgeY(x), n, apart: 170 });
  }
  return { width: X.width, height: Y.height, spawn: { x: X.spawn, floor: Y.low }, exit: { x: X.exit, floor: Y.top }, beats };
}

export const LEVEL_41: DirectLevel = { id: '4-1', layouts: [{ normal: layout('normal'), easy: layout('easy') }] };
