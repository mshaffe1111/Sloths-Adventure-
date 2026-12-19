/**
 * 4-8 "Her Cliff, Floor by Floor" (World 4's eighth stage; the lead's mix, reference/design/v2/w4-mix.md "4-8 Her Cliff, Floor by Floor:
 * Kung-Fu Master"): the whole level, hand-made. One idea: "you climb her cliff one floor at a time, and every floor has one of the
 * General's lookouts to get past". Five terraces climbing left to right (the lead's GO 12-17 4:05 PM: a switchback would stack a floor
 * over the horn lookout's stretch and the gate's headroom), each a run ending in a short climb, its number carved beside the stair (I-V):
 *
 *   I    THE COLLARED LOOKOUT  loose rocks off the cliff with an overhang to wait under (4-1's), then the collared lookout at the foot of
 *                              stair I: knock the fruit down, slip up while it eats. Dot, where he first sees it: "That collar. That's his."
 *   II   THE GUARD             the gust lane met on open floor first (its chimes, its push), then the same lane knocks the guard at the
 *                              stair-head aside along its ledge (never over a drop)
 *   III  THE WINCH-GATE        a headwind lane (go in its quiet spell), then the winch-gate on the horn clock: go under while it is up
 *   REST                       at the top of stair III: a flag, a heart, the panel 'cliff.rest' (storyStage.ts)
 *   IV   TWO ON ONE LEDGE      a guard and a lookout on one ledge: the gust for one, the fruit for the other, in that order
 *   V    THE HORN LOOKOUT      a long stretch watched from the top: three falling veils to hide behind while it looks; seen in the
 *                              open it blows and a rock comes down where he is heading. As he climbs stair V it fumbles its horn over
 *                              the far lip into the mist
 *   TOP                        Dot: "Her spire. That's where we're going, isn't it?"; the exit. Her spire stands across the gap
 *                              (the view: an engine row and the lead's painting, named in the REPORT; the lead's ruling 5)
 *
 * Easy (never harder in any number): floor IV keeps one gatekeeper (the lookout: no guard, no lane; the design's own), the pieces' own Easy
 * (a lookout's bristle twice as long, the horn's shadow 1.6x, the gate's warn and open spell doubled on a longer cycle), the rocks a second
 * slower and a second longer warned, and a heart at every flag.
 *
 * This file IS the level. The pieces are ENG-48A's, FROZEN (direct/cliffKeep.ts: the guard, the collared lookout, the horn lookout, the
 * veils, the winch-gate, the notches), with World 4's rocks (rockfall.ts), lips (gorgeArt.ts) and gust lanes and chimes (zones.ts). Every
 * gatekeeper is its toy's spacing moved (lookoutHarness 4-60, guardHarness 4-61, gateHarness 4-62, twoHarness 4-63, hornLookHarness 4-64,
 * notchHarness 4-65).
 *
 * The words: Dot's three lines are ONE row each in dotLinesData.ts (LINE_IDS_48); the gatekeepers' and the horn's lessons are the kit's own
 * (W4Host.tip must), never laid here; the panel by id (storyStage.ts STAGE_PANELS). directLevel48.test.ts holds them verbatim.
 */
import type { Beat, DirectLayout, DirectLevel, Floor, Setting, Spot } from './lay.ts';
import type { MonkeyRow, VeilRow } from './cliffKeep.ts';
import { GORGE_ART } from '../gorgeArt.ts';
import { ROCK as ROCK_FALL } from '../rockfall.ts';
import { ROCK_ROW } from './lay.ts';
import { DOT_LINES } from '../dotLinesData.ts';

/** the level's lines by their dotLinesData id (the lead's words, 12-17: a change is a text edit in that one row) */
export const LINE_IDS_48 = { rocks: 'say.4-8.rocks', collar: 'say.4-8.collar', spire: 'say.4-8.spire' } as const;
const line = (id: string): string => {
  const r = DOT_LINES.find((q) => q[0] === id);
  if (!r?.[5]) throw new Error(`4-8: no line '${id}' in dotLinesData.ts`);
  return r[5];
};
export const LINES_48 = Object.fromEntries(Object.entries(LINE_IDS_48).map(([k, id]) => [k, line(id)])) as Record<keyof typeof LINE_IDS_48, string>;
/** the panel at the rest (storyStage.ts STAGE_PANELS) */
export const PANEL_48 = 'cliff.rest' as const;

/** the floors' tops, I to V and the top (y grows down): each stair rises RISE (the toys' 280), the world's height under them */
export const RISE = 280;
export const Y = { I: 2000, II: 1720, III: 1440, IV: 1160, V: 880, top: 600, mist: 680, water: 2300, height: 2400 } as const;

/**
 * THE STAIRS: each stair's climb x (its floor's end is `in` past it, where the next floor starts; the toys' 30), and its notch carved
 * `carve` past the climb on the floor below (the toys' ledge0 + 60). Each floor's run is at most FLAG_GAP from the flag before it
 * (levels.test.ts: a flag every 2,300 px), its flag `flagIn` past its stair-head
 */
/** each floor's run: from the stair-head before it (the spawn's 0 on floor I) to its stair's climb (px) */
export const RUN = { I: 4330, II: 3500, III: 3600, IV: 2930, V: 3660 } as const;
const IN = 30;
const at = (...runs: number[]) => runs.reduce((x, r, i) => x + r + (i ? IN : 0), 0);
export const STAIR = {
  I: at(RUN.I), II: at(RUN.I, RUN.II), III: at(RUN.I, RUN.II, RUN.III), IV: at(RUN.I, RUN.II, RUN.III, RUN.IV),
  V: at(RUN.I, RUN.II, RUN.III, RUN.IV, RUN.V), in: IN, carve: 90, flagIn: 50,
} as const;
/** the top's lip (its far end over the gap, `lip` past stair V) and the world's width past it (the gap, her spire across it, the mist) */
export const TOP = { lip: STAIR.V + 380, gap: 900 } as const;
/** HER SPIRE across the gap (ENG-48C's far view, viewPiece.ts 'w4-48#spire-far'; the lead's ruling 5, 12-17): its foot's middle `dx` past
 *  the lip and `dy` under the top, at `scale`, the foot inside the mist band (the painting ends in a straight cut). The view toy's
 *  numbers from its ledge (viewHarness.ts 4-66: x lip + 250, y ledge + 610, scale 0.62, the mist 80 under the ledge) */
export const SPIRE = { dx: 550, dy: 540, scale: 0.62 } as const;

/**
 * EVERY FLOOR MEETS ITS GATEKEEPER TWICE (the lead's ruling, 12-17 4:55 PM: one KIND of gatekeeper a floor; first taught and safe, then
 * turned over that floor's own reprise, never a copy). The first guards an OUTCROP mid-floor: a climb RISE up a rock, `w` across its top,
 * and down again to the same floor (so the five floors and their notches stay the stairs I-V). Its climb `at` past the floor's start.
 */
export const OUTCROP = { w: 300, I: 3300, II: 2240, III: 2050, IV: 1600 } as const;
/**
 * THE BUD (4-3's patience piece, patience.ts; the lead's ruling 12-17 5:01 PM: a wait nobody walks through, the quick ones too): on II and III
 * the outcrop's way up is a bud, not a climb. Its pad `pad` wide at the outcrop's face opens once he has stood still on it `fill` s (Easy
 * `easyFill`) and lifts him the RISE. II's stands in the taught guard's lane (the gust pushes him off still: he waits on it in the quiet
 * spells, the floor's wind joined to it); III's between the taught gate and the pair
 */
export const BUD = { pad: 130, fill: 2.5, easyFill: 1.5 } as const;

/** I: the loose rocks (4-1's: A, the overhang a step past it, B past that), and the collared lookout at stair I (4-60's spacing from
 *  its climb: the tree 160 short, the lookout 40 short, its watch the last 140) */
/** I: the rocks on two rhythms (4-1's master: 4 s and 6 s), each pair split by an overhang to stand under; a flag past them; the collar's
 *  teach where the SECOND collared lookout (at stair I, KEEPER.monkey short of its climb) first shows whole on an upright screen as he
 *  walks on to it, after the first lookout's must (the lead's rulings 12-19 4:58 and 5:43 PM ET, REL-48: at x 2850 the must cut it
 *  0.23-0.5 s after it landed; inside the first watch it waited out the must and landed 724-903 px past its spot). REL-48's camera measure
 *  (reference/qa-reports/REL-48/tools/firstshow48.mts, the engine's own camera): upright from x 3962, sideways from x 3643; so STAIR.I - 370
 *  (3960), the lookout 330 px ahead; the second lookout at stair I with a rock between its tree and its stair (`rock` short of the climb:
 *  the floor's rocks joined to it) */
export const ONE = {
  spawn: 160, flag: 260, rocksSay: 560, flag2: 2550, say: STAIR.I - 370, rock: 100,
  rocks: [{ x: 1100, every: 4, offset: 0 }, { x: 1600, every: 6, offset: 2 }, { x: 1850, every: 4, offset: 2 }, { x: 2400, every: 6, offset: 4 }] as const,
  overs: [[1200, 1380], [2000, 2180]] as const,
} as const;
/** rock A's first fall (s of game time, its start), the same on both settings (the lead's ruling B, 12-17 7:19 PM: stageStart.test.ts,
 *  nothing hurts a plain walk in the first 5 s): it falls in view at 2.16-2.90 s, before any Pokey can be under it (from spawn 160 at
 *  his top run, 285 px/s, he is first within its hit (36 px) of x 1100 at about 3.3 s), and next at 6.16 s, after a plain walk has
 *  gone by (x 1077 at 3.4 s). Its shadow shows from 0.56 s (Easy: from the start). The offset is worked out from the setting's own
 *  every and warn (rockfall.ts rockAt) */
export const ROCK_A = { fall: 2.16 } as const;
export const KEEPER = { tree: 160, monkey: 40, watch: 140 } as const;
/** a rock's cycle (s): every, warn; Easy a second slower and a second longer warned (4-1's own Easy) */
export const ROCK = { every: 5, warn: 1.6 } as const;
/** an overhang's shelf stands this far over its floor (4-1's OVER_UP: over a double jump's climb, its lip under the sideways HUD band) */
export const OVER_UP = 240;

/** II: the gust lane from `lane` short of the stair to `past` beyond it (met on open floor first), its chime `chime` into it; the guard
 *  at the stair-head (4-61's spacing from its climb: its beat 300..100 short, it paces at 200 short), the gust's cycle 9 s (4-61's) */
export const TWO = { lane: 740, past: 60, chime: 600, beat: [300, 100] as const, guard: 200, period: 9 } as const;
/** II: the wind WITH him over two rocks (the lead's B: its push carries him toward them, so he goes in its quiet spells), from `x0` to `x1`
 *  past the stair-head, its chime `chime` in, the rocks at `rocks`; the taught guard at the outcrop; the turned guard at stair II with a
 *  rock `rock` short of the climb (knocked over, it gets up again: he passes it and the rock inside CAP.down); a flag on the outcrop */
export const TWO_B = { x0: 340, x1: 1340, chime: 50, rocks: [790, 1090] as const, rock: 50, rockEvery: 6 } as const;

/** III: the headwind (dir -1) from `x0` to `x1` past the stair-head, its chime at its upwind end; the winch-gate `gate` short of stair
 *  III on 4-62's clock (Easy's cycle longer: the lay doubles its warn and its open spell) */
export const THREE = { x0: 470, x1: 1170, gate: 400, period: 8, easyPeriod: 11, warn: 1.5, open: 2.5 } as const;
/** III: the taught gate alone `taught` past the stair-head (after the headwind), a flag `flag2` past the stair-head; then TWO gates in a row
 *  short of stair III (4-4's two horns: one clock, the second `lag` s behind, so he waits between them) at `pair` short of the climb */
export const THREE_B = { taught: 1600, flag2: 1900, pair: [750, 400] as const, lag: 3 } as const;

/** THE REST at the top of stair III: its flag, its heart and the panel, past the stair-head */
export const REST = { flag: 50, heart: 190, panel: 390, find: 490 } as const;
/** the stage's find (finds.ts findForStage(4, 8)): Grandma's photo album, hidden in a fern */
export const FIND_48 = 'w4_book' as const;

/** IV: two on one ledge (4-63's spacing from its climb: the lane 730..370 short, its chime 690 short, the guard 550 short pacing 630..450
 *  short, the tree 150 short, the lookout 30 short watching the last 110) */
export const FOUR = { lane: [730, 370] as const, chime: 690, guard: 550, beat: [630, 450] as const, tree: 150, monkey: 30, watch: 110, period: 9 } as const;
/** IV: the taught pair at the outcrop, the turned pair at stair IV with a rock `rock` short of the climb between the guard and the tree
 *  (the rocks joined to it); a flag on the outcrop */
export const FOUR_B = { rock: 300, rockEvery: 6 } as const;

/** V: the horn lookout's stretch from `x0` past the stair-head to `end` short of stair V; three veils (VEIL.w 90 or more wide, `top` over
 *  the floor) at `veils` past the stretch's start; the lookout sits on the top `monkey` past stair V, and fumbles its horn as he climbs
 *  stair V (`fumble` at the climb: within 306 px of it, hornFaults' upright frame) */
export const FIVE = { x0: 370, end: 20, veils: [350, 800, 1250, 1700, 2300, 2900] as const, veilW: 120, veilUp: 500, monkey: 290, fumble: 0, flagIn: [2, 5] as const } as const;
// (the stretch doubled (the lead's D, at most six veils: 5:01 PM): three walks cover to cover of 330 px, the taught rhythm (the toy's),
//  then the turn, a new rhythm: three of 480, each nearer the end of its turn-away. Not wider: at 580, inside hornFaults' 680, every bot
//  was held in cover till rescued (its hide skill plans a dash at 170 px/s with 0.4 s spare, castBots 4:58 PM; the lead carries that
//  mismatch). A flag inside the third veil and the last (`flagIn`: levels.test.ts keeps the last flag within 2,000 px of the exit))
/** the top: Dot's ending line `say` past stair V (once the horn has gone: it tumbles 2.2 s, about his climb), the exit `exit` past it */
export const END = { say: 60, exit: 180 } as const;

/** the petal rows, each `apart` px (a row every stretch of open floor: petals.test.ts holds every stage to two screens without one) */
export const PETAL_APART = 90;

const ground = (x0: number, x1: number, y: number): Floor => ({ x0, x1, y, style: 'moss_stone' });
const LIP = GORGE_ART.lip;
/** an OVERHANG (4-1's): its thin shelf OVER_UP over the floor x0..x1, and the chunk of rock at its open end whose two lips cover the
 *  whole shelf, its break past `x0` (`past`) */
function overhang(x0: number, x1: number, floor: number, past = 110): { floors: Floor[]; lips: NonNullable<Beat['lips']> } {
  const y = floor - OVER_UP, mid = x1 + 30, top = y - 12;
  return {
    floors: [{ x0, x1, y, thin: 30, style: 'moss_stone' }, { x0: mid - 30, x1: mid + 30, y: top + 6, thin: LIP.h - 16, style: 'moss_stone' }],
    lips: [{ x: x0 - past, y: top, w: mid - x0 + past, flip: true }, { x: mid, y: top, w: 120 }],
  };
}

function layout(setting: Setting): DirectLayout {
  const easy = setting === 'easy';
  const only = <T,>(xs: T[]): T[] => (easy ? xs : []);
  const S = STAIR;
  const head = (s: number) => s + S.in;
  const climb = (s: number, top: number, bottom: number) => ({ x: s, top, bottom });
  const notch = (s: number, floor: number, n: 1 | 2 | 3 | 4 | 5) => ({ x: s + S.carve, floor, n });
  const flag = (x: number, floor: number): Spot => ({ x, floor });
  /** Easy: a heart beside every flag (easyMode.test.ts), just past it */
  const heartBy = (f: Spot): Spot[] => only([{ x: f.x + 70, floor: f.floor }]);
  const petals = (x0: number, x1: number, floor: number): NonNullable<Beat['petals']> => {
    const n = Math.max(1, Math.floor((x1 - x0) / PETAL_APART));
    return [{ x: x0, floor, n, apart: PETAL_APART }];
  };
  const keeper = (s: number, floor: number): { fruit: NonNullable<Beat['fruit']>; monkey: MonkeyRow } => ({
    fruit: [{ x: s - KEEPER.tree, floor }],
    monkey: { job: 'lookout', x: s - KEEPER.monkey, floor, x0: s - KEEPER.watch, x1: s, stair: s },
  });

  /** an outcrop at climb x on a floor: the climb, its top (RISE up, OUTCROP.w across) and the ground either side, x0..x1 */
  const outcrop = (x: number, floor: number, x0: number, x1: number, bud?: string) => ({
    floors: [ground(x0, head(x), floor), ground(head(x), head(x) + OUTCROP.w, floor - RISE), ground(head(x) + OUTCROP.w, x1, floor)],
    climbs: bud ? [] : [climb(x, floor - RISE, floor)],
    patience: bud ? [{ id: bud, kind: 'bud' as const, x0: head(x) - BUD.pad, x1: head(x), floor, fill: easy ? BUD.easyFill : BUD.fill, rise: RISE }] : [],
  });
  const rockRow = (x: number, floor: number, every: number, offset = 0) => ({ x, floor, every: every + (easy ? 1 : 0), warn: ROCK.warn + (easy ? 1 : 0), offset });
  /** the offset that starts a row's first fall at `fall` s (rockfall.ts: a cycle falls from every - shatter - fallT to every - shatter) */
  const fallOffset = (every: number, fall: number) => {
    const e = every + (easy ? 1 : 0), c = e - ROCK_FALL.shatter - ROCK_ROW.top / ROCK_FALL.speed;
    return (((c - fall) % e) + e) % e;
  };
  /** a guard at stair x with its lane (4-61's spacing) */
  const guardAt = (x: number, floor: number) => ({
    gust: { x0: x - TWO.lane, x1: x + TWO.past, floor, dir: 1 as const, chimes: [x - TWO.chime], period: TWO.period },
    guard: { job: 'guard' as const, x: x - TWO.guard, floor, x0: x - TWO.beat[0], x1: x - TWO.beat[1] },
  });

  // I
  const overs = ONE.overs.map(([a, b]) => overhang(a, b, Y.I));
  const p1 = OUTCROP.I;
  const o1 = outcrop(p1, Y.I, 0, head(S.I));
  const k0 = keeper(p1, Y.I), k1 = keeper(S.I, Y.I);
  const flagI = flag(ONE.flag, Y.I), flagI2 = flag(ONE.flag2, Y.I);
  // II
  const flagII = flag(head(S.I) + S.flagIn, Y.II);
  const p2 = head(S.I) + OUTCROP.II;
  const o2 = outcrop(p2, Y.II, head(S.I), head(S.II), 'bud.II');
  const flagII2 = flag(head(p2) + 70, Y.II - RISE);
  const laneB = { x0: head(S.I) + TWO_B.x0, x1: head(S.I) + TWO_B.x1 };
  const g0 = guardAt(p2, Y.II), g1 = guardAt(S.II, Y.II);
  // III
  const flagIII = flag(head(S.II) + S.flagIn, Y.III), flagIII2 = flag(head(S.II) + THREE_B.flag2, Y.III);
  const lane3 = { x0: head(S.II) + THREE.x0, x1: head(S.II) + THREE.x1 };
  const p3 = head(S.II) + OUTCROP.III;
  const o3 = outcrop(p3, Y.III, head(S.II), head(S.III), 'bud.III');
  const gate = (x: number, offset: number) => ({ x, floor: Y.III, period: easy ? THREE.easyPeriod : THREE.period, warn: THREE.warn, open: THREE.open, offset });
  /** a guard and a lookout on one ledge at stair x (4-63's spacing); Easy: the lookout alone (the design's one gatekeeper where there are two) */
  const pairAt = (x: number, floor: number) => ({
    gusts: easy ? [] : [{ x0: x - FOUR.lane[0], x1: x - FOUR.lane[1], floor, dir: 1 as const, chimes: [x - FOUR.chime], period: FOUR.period }],
    fruit: [{ x: x - FOUR.tree, floor }],
    monkeys: [
      ...(easy ? [] : [{ job: 'guard' as const, x: x - FOUR.guard, floor, x0: x - FOUR.beat[0], x1: x - FOUR.beat[1] }]),
      { job: 'lookout' as const, x: x - FOUR.monkey, floor, x0: x - FOUR.watch, x1: x, stair: x },
    ] as MonkeyRow[],
  });
  // the rest, IV
  const flagIV = flag(head(S.III) + REST.flag, Y.IV);
  const p4 = head(S.III) + OUTCROP.IV, iv0 = head(S.III) + REST.panel + 150;
  const o4 = outcrop(p4, Y.IV, iv0, head(S.IV));
  const flagIV2 = flag(head(p4) + 70, Y.IV - RISE);
  const q0 = pairAt(p4, Y.IV), q1 = pairAt(S.IV, Y.IV);
  // V and the top
  const flagV = flag(head(S.IV) + S.flagIn, Y.V);
  const x0V = head(S.IV) + FIVE.x0, x1V = S.V - FIVE.end;
  const veils: VeilRow[] = FIVE.veils.map((dx) => ({ x: x0V + dx, width: FIVE.veilW, top: Y.V - FIVE.veilUp, floor: Y.V }));
  const veilFlags = FIVE.flagIn.map((i) => flag(veils[i].x + FIVE.veilW / 2, Y.V));
  const horn: MonkeyRow = { job: 'horn', x: S.V + FIVE.monkey, floor: Y.top, x0: x0V, x1: x1V, ground: Y.V, fumble: S.V + FIVE.fumble };
  const width = TOP.lip + TOP.gap;

  const beats: Beat[] = [
    {
      name: 'I the collared lookout', x0: 0, x1: head(S.I),
      floors: [...o1.floors, ...overs.flatMap((o) => o.floors)], lips: overs.flatMap((o) => o.lips),
      // (the cliff's face behind the first overhang down to the floor: the shelf reads as a ledge of the cliff he stands in under, an alcove,
      //  not a rock in the sky (the stills, 4:45 PM); art only, behind him)
      face: { x0: ONE.overs[0][0] - 110, x1: ONE.overs[0][1] + 60, top: Y.I - OVER_UP - 12, bottom: Y.I },
      rocks: [...ONE.rocks.map((r, i) => rockRow(r.x, Y.I, r.every, i === 0 ? fallOffset(r.every, ROCK_A.fall) : r.offset)), rockRow(S.I - ONE.rock, Y.I, ROCK.every)],
      climbs: [...o1.climbs, climb(S.I, Y.II, Y.I)], notches: [notch(S.I, Y.I, 1)],
      flags: [flagI, flagI2], hearts: [...heartBy(flagI), ...heartBy(flagI2)],
      // (three in the opening row (petals.ts ROW_GAP: a row of four is a solid row), one under the first ledge: waiting is paid, as in V's veils)
      petals: [...petals(420, 700, Y.I), { x: (ONE.overs[0][0] + ONE.overs[0][1]) / 2, floor: Y.I, n: 1 }, ...petals(2700, 2900, Y.I), ...petals(head(p1) + OUTCROP.w + 80, S.I - KEEPER.tree - 120, Y.I)],
      fruit: [...k0.fruit, ...k1.fruit], monkeys: [k0.monkey, k1.monkey],
      // (the rocks' teach (the lead's words, 12-17 4:46 PM: the rocks have no kit line before the first one) a read before rock A, past
      //  the stage's opening card; the collar's where the second lookout first shows on an upright screen, after the first's must (REL-48))
      says: [{ x: ONE.rocksSay, text: LINES_48.rocks, teach: true }, { x: ONE.say, text: LINES_48.collar, teach: true }],
    },
    {
      name: 'II the guard', x0: head(S.I), x1: head(S.II),
      floors: o2.floors, patience: o2.patience,
      climbs: [...o2.climbs, climb(S.II, Y.III, Y.II)], notches: [notch(S.II, Y.II, 2)],
      flags: [flagII, flagII2], hearts: [...heartBy(flagII), ...heartBy(flagII2)],
      // (one between the wind lane and the first guard's gust: petals.test.ts holds a floor to two screens without one)
      petals: [...petals(head(S.I) + 260, laneB.x0 - 60, Y.II), ...petals(laneB.x1 + 60, g0.gust.x0 - 60, Y.II), ...petals(head(p2) + OUTCROP.w + 60, g1.gust.x0 - 60, Y.II)],
      gusts: [{ x0: laneB.x0, x1: laneB.x1, floor: Y.II, dir: 1, chimes: [laneB.x0 + TWO_B.chime], period: TWO.period }, g0.gust, g1.gust],
      rocks: [...TWO_B.rocks.map((dx, i) => rockRow(head(S.I) + dx, Y.II, ROCK.every, i * 2.5)), rockRow(S.II - TWO_B.rock, Y.II, TWO_B.rockEvery)],
      monkeys: [g0.guard, g1.guard],
    },
    {
      name: 'III the winch-gate', x0: head(S.II), x1: head(S.III),
      floors: o3.floors, patience: o3.patience,
      climbs: [climb(S.III, Y.IV, Y.III)], notches: [notch(S.III, Y.III, 3)],
      flags: [flagIII, flagIII2], hearts: [...heartBy(flagIII), ...heartBy(flagIII2)],
      petals: [...petals(head(S.II) + 260, lane3.x0 - 40, Y.III), ...petals(lane3.x1 + 120, head(S.II) + THREE_B.taught - 120, Y.III),
        ...petals(head(p3) + OUTCROP.w + 60, S.III - THREE_B.pair[0] - 120, Y.III)],
      gusts: [{ x0: lane3.x0, x1: lane3.x1, floor: Y.III, dir: -1, chimes: [lane3.x1], period: TWO.period }],
      winchGates: [gate(head(S.II) + THREE_B.taught, 0), gate(S.III - THREE_B.pair[0], 0), gate(S.III - THREE_B.pair[1], THREE_B.lag)],
    },
    {
      name: 'REST between III and IV', x0: head(S.III), x1: head(S.III) + REST.panel + 150,
      floors: [ground(head(S.III), head(S.III) + REST.panel + 150, Y.IV)],
      flags: [flagIV], hearts: [{ x: head(S.III) + REST.heart, floor: Y.IV }],
      panels: [{ id: PANEL_48, x: head(S.III) + REST.panel, floor: Y.IV }],
      // (the stage's find (finds.ts findForStage: World 4's photo album, in a fern) at the calm rest, past the panel)
      finds: [{ x: head(S.III) + REST.find, floor: Y.IV, id: FIND_48 }],
    },
    {
      name: 'IV two on one ledge', x0: iv0, x1: head(S.IV),
      floors: o4.floors,
      climbs: [...o4.climbs, climb(S.IV, Y.V, Y.IV)], notches: [notch(S.IV, Y.IV, 4)],
      flags: [flagIV2], hearts: heartBy(flagIV2),
      petals: [...petals(iv0 + 100, p4 - FOUR.lane[0] - 60, Y.IV), ...petals(head(p4) + OUTCROP.w + 60, S.IV - FOUR.lane[0] - 60, Y.IV)],
      gusts: [...q0.gusts, ...q1.gusts],
      rocks: [rockRow(S.IV - FOUR_B.rock, Y.IV, FOUR_B.rockEvery)],
      fruit: [...q0.fruit, ...q1.fruit],
      monkeys: [...q0.monkeys, ...q1.monkeys],
    },
    {
      name: 'V the horn lookout', x0: head(S.IV), x1: head(S.V),
      floors: [ground(head(S.IV), head(S.V), Y.V)],
      climbs: [climb(S.V, Y.top, Y.V)], notches: [notch(S.V, Y.V, 5)],
      flags: [flagV, ...veilFlags], hearts: [flagV, ...veilFlags].flatMap(heartBy),
      // (a petal row before the stretch, and one inside each veil: hiding is paid)
      petals: [...petals(head(S.IV) + 260, x0V - 60, Y.V), ...veils.map((v) => ({ x: v.x + v.width / 2, floor: Y.V, n: 1 }))],
      veils,
    },
    {
      name: 'TOP her spire across the gap', x0: head(S.V), x1: width,
      floors: [ground(head(S.V), TOP.lip, Y.top)],
      monkeys: [horn],
      says: [{ x: S.V + END.say, text: LINES_48.spire, story: 'Dot' }],
      mist: { x0: TOP.lip, x1: width, top: Y.mist },
      views: [{ art: 'w4-48#spire-far', x: TOP.lip + SPIRE.dx, y: Y.top + SPIRE.dy, scale: SPIRE.scale }],
    },
  ];
  return {
    width, height: Y.height, spawn: { x: ONE.spawn, floor: Y.I }, exit: { x: S.V + END.exit, floor: Y.top }, waterY: Y.water, beats,
  };
}

export const LEVEL_48: DirectLevel = { id: '4-8', layouts: [{ normal: layout('normal'), easy: layout('easy') }] };
