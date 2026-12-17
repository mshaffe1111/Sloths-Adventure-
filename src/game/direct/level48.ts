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
export const Y = { I: 2000, II: 1720, III: 1440, IV: 1160, V: 880, top: 600, mist: 1000, water: 2300, height: 2400 } as const;

/**
 * THE STAIRS: each stair's climb x (its floor's end is `in` past it, where the next floor starts; the toys' 30), and its notch carved
 * `carve` past the climb on the floor below (the toys' ledge0 + 60). Each floor's run is at most FLAG_GAP from the flag before it
 * (levels.test.ts: a flag every 2,300 px), its flag `flagIn` past its stair-head
 */
export const STAIR = { I: 2400, II: 4650, III: 6880, IV: 8700, V: 10700, in: 30, carve: 90, flagIn: 50 } as const;
/** the top's lip (its far end over the gap) and the world's width past it (the gap, her spire across it, the mist in it) */
export const TOP = { lip: 11080, gap: 900 } as const;

/** I: the loose rocks (4-1's: A, the overhang a step past it, B past that), and the collared lookout at stair I (4-60's spacing from
 *  its climb: the tree 160 short, the lookout 40 short, its watch the last 140) */
export const ONE = { spawn: 160, flag: 260, rocksSay: 560, rockA: 1100, over: [1200, 1380] as const, rockB: 1600, say: 1950 } as const;
export const KEEPER = { tree: 160, monkey: 40, watch: 140 } as const;
/** a rock's cycle (s): every, warn; Easy a second slower and a second longer warned (4-1's own Easy) */
export const ROCK = { every: 5, warn: 1.6, offsetB: 2.5 } as const;
/** an overhang's shelf stands this far over its floor (4-1's OVER_UP: over a double jump's climb, its lip under the sideways HUD band) */
export const OVER_UP = 240;

/** II: the gust lane from `lane` short of the stair to `past` beyond it (met on open floor first), its chime `chime` into it; the guard
 *  at the stair-head (4-61's spacing from its climb: its beat 300..100 short, it paces at 200 short), the gust's cycle 9 s (4-61's) */
export const TWO = { lane: 1550, past: 60, chime: 50, beat: [300, 100] as const, guard: 200, period: 9 } as const;

/** III: the headwind (dir -1) from `x0` to `x1` past the stair-head, its chime at its upwind end; the winch-gate `gate` short of stair
 *  III on 4-62's clock (Easy's cycle longer: the lay doubles its warn and its open spell) */
export const THREE = { x0: 470, x1: 1170, gate: 400, period: 8, easyPeriod: 11, warn: 1.5, open: 2.5 } as const;

/** THE REST at the top of stair III: its flag, its heart and the panel, past the stair-head */
export const REST = { flag: 50, heart: 190, panel: 390, find: 490 } as const;
/** the stage's find (finds.ts findForStage(4, 8)): Grandma's photo album, hidden in a fern */
export const FIND_48 = 'w4_book' as const;

/** IV: two on one ledge (4-63's spacing from its climb: the lane 730..370 short, its chime 690 short, the guard 550 short pacing 630..450
 *  short, the tree 150 short, the lookout 30 short watching the last 110) */
export const FOUR = { lane: [730, 370] as const, chime: 690, guard: 550, beat: [630, 450] as const, tree: 150, monkey: 30, watch: 110, period: 9 } as const;

/** V: the horn lookout's stretch from `x0` past the stair-head to `end` short of stair V; three veils (VEIL.w 90 or more wide, `top` over
 *  the floor) at `veils` past the stretch's start; the lookout sits on the top `monkey` past stair V, and fumbles its horn as he climbs
 *  stair V (`fumble` at the climb: within 306 px of it, hornFaults' upright frame) */
export const FIVE = { x0: 370, end: 20, veils: [350, 800, 1250] as const, veilW: 120, veilUp: 500, monkey: 290, fumble: 0 } as const;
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
  const rock = (x: number, floor: number, offset = 0) => ({ x, floor, every: ROCK.every + (easy ? 1 : 0), warn: ROCK.warn + (easy ? 1 : 0), offset });
  const petals = (x0: number, x1: number, floor: number): NonNullable<Beat['petals']> => {
    const n = Math.max(1, Math.floor((x1 - x0) / PETAL_APART));
    return [{ x: x0, floor, n, apart: PETAL_APART }];
  };
  const keeper = (s: number, floor: number): { fruit: NonNullable<Beat['fruit']>; monkey: MonkeyRow } => ({
    fruit: [{ x: s - KEEPER.tree, floor }],
    monkey: { job: 'lookout', x: s - KEEPER.monkey, floor, x0: s - KEEPER.watch, x1: s, stair: s },
  });

  // I
  const over = overhang(ONE.over[0], ONE.over[1], Y.I);
  const k1 = keeper(S.I, Y.I);
  const flagI = flag(ONE.flag, Y.I);
  // II
  const flagII = flag(head(S.I) + S.flagIn, Y.II);
  const lane2 = { x0: S.II - TWO.lane, x1: S.II + TWO.past };
  // III
  const flagIII = flag(head(S.II) + S.flagIn, Y.III);
  const lane3 = { x0: head(S.II) + THREE.x0, x1: head(S.II) + THREE.x1 };
  // the rest, IV
  const flagIV = flag(head(S.III) + REST.flag, Y.IV);
  // V and the top
  const flagV = flag(head(S.IV) + S.flagIn, Y.V);
  const x0V = head(S.IV) + FIVE.x0, x1V = S.V - FIVE.end;
  const veils: VeilRow[] = FIVE.veils.map((dx) => ({ x: x0V + dx, width: FIVE.veilW, top: Y.V - FIVE.veilUp, floor: Y.V }));
  const horn: MonkeyRow = { job: 'horn', x: S.V + FIVE.monkey, floor: Y.top, x0: x0V, x1: x1V, ground: Y.V, fumble: S.V + FIVE.fumble };
  const width = TOP.lip + TOP.gap;

  const beats: Beat[] = [
    {
      name: 'I the collared lookout', x0: 0, x1: head(S.I),
      floors: [ground(0, head(S.I), Y.I), ...over.floors], lips: over.lips,
      // (the cliff's face behind the overhang down to the floor: the shelf reads as a ledge of the cliff he stands in under, an alcove, not a
      //  rock in the sky (the stills, 4:45 PM); art only, behind him)
      face: { x0: ONE.over[0] - 110, x1: ONE.over[1] + 60, top: Y.I - OVER_UP - 12, bottom: Y.I },
      rocks: [rock(ONE.rockA, Y.I), rock(ONE.rockB, Y.I, ROCK.offsetB)],
      climbs: [climb(S.I, Y.II, Y.I)], notches: [notch(S.I, Y.I, 1)],
      flags: [flagI], hearts: heartBy(flagI),
      petals: [...petals(420, 820, Y.I), ...petals(1720, 2000, Y.I)],
      fruit: k1.fruit, monkeys: [k1.monkey],
      // (the rocks' teach (the lead's words, 12-17 4:46 PM: the rocks have no kit line before the first one) a read before rock A, past
      //  the stage's opening card; the collar's where the first lookout comes into an upright view)
      says: [{ x: ONE.rocksSay, text: LINES_48.rocks, teach: true }, { x: ONE.say, text: LINES_48.collar, teach: true }],
    },
    {
      name: 'II the guard', x0: head(S.I), x1: head(S.II),
      floors: [ground(head(S.I), head(S.II), Y.II)],
      climbs: [climb(S.II, Y.III, Y.II)], notches: [notch(S.II, Y.II, 2)],
      flags: [flagII], hearts: heartBy(flagII),
      petals: [...petals(head(S.I) + 260, lane2.x0 - 60, Y.II), ...petals(lane2.x0 + 200, S.II - TWO.beat[0] - 120, Y.II)],
      gusts: [{ x0: lane2.x0, x1: lane2.x1, floor: Y.II, dir: 1, chimes: [lane2.x0 + TWO.chime], period: TWO.period }],
      monkeys: [{ job: 'guard', x: S.II - TWO.guard, floor: Y.II, x0: S.II - TWO.beat[0], x1: S.II - TWO.beat[1] }],
    },
    {
      name: 'III the winch-gate', x0: head(S.II), x1: head(S.III),
      floors: [ground(head(S.II), head(S.III), Y.III)],
      climbs: [climb(S.III, Y.IV, Y.III)], notches: [notch(S.III, Y.III, 3)],
      flags: [flagIII], hearts: heartBy(flagIII),
      petals: [...petals(head(S.II) + 260, lane3.x0 - 40, Y.III), ...petals(lane3.x1 + 120, S.III - THREE.gate - 120, Y.III)],
      gusts: [{ x0: lane3.x0, x1: lane3.x1, floor: Y.III, dir: -1, chimes: [lane3.x1], period: TWO.period }],
      winchGates: [{ x: S.III - THREE.gate, floor: Y.III, period: easy ? THREE.easyPeriod : THREE.period, warn: THREE.warn, open: THREE.open, offset: 0 }],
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
      name: 'IV two on one ledge', x0: head(S.III) + REST.panel + 150, x1: head(S.IV),
      floors: [ground(head(S.III) + REST.panel + 150, head(S.IV), Y.IV)],
      climbs: [climb(S.IV, Y.V, Y.IV)], notches: [notch(S.IV, Y.IV, 4)],
      petals: petals(head(S.III) + REST.panel + 250, S.IV - FOUR.lane[0] - 60, Y.IV),
      ...(easy ? {} : { gusts: [{ x0: S.IV - FOUR.lane[0], x1: S.IV - FOUR.lane[1], floor: Y.IV, dir: 1 as const, chimes: [S.IV - FOUR.chime], period: FOUR.period }] }),
      fruit: [{ x: S.IV - FOUR.tree, floor: Y.IV }],
      monkeys: [
        ...(easy ? [] : [{ job: 'guard' as const, x: S.IV - FOUR.guard, floor: Y.IV, x0: S.IV - FOUR.beat[0], x1: S.IV - FOUR.beat[1] }]),
        { job: 'lookout', x: S.IV - FOUR.monkey, floor: Y.IV, x0: S.IV - FOUR.watch, x1: S.IV, stair: S.IV },
      ],
    },
    {
      name: 'V the horn lookout', x0: head(S.IV), x1: head(S.V),
      floors: [ground(head(S.IV), head(S.V), Y.V)],
      climbs: [climb(S.V, Y.top, Y.V)], notches: [notch(S.V, Y.V, 5)],
      flags: [flagV], hearts: heartBy(flagV),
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
    },
  ];
  return {
    width, height: Y.height, spawn: { x: ONE.spawn, floor: Y.I }, exit: { x: S.V + END.exit, floor: Y.top }, waterY: Y.water, beats,
  };
}

export const LEVEL_48: DirectLevel = { id: '4-8', layouts: [{ normal: layout('normal'), easy: layout('easy') }] };
