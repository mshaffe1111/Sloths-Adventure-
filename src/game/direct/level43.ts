/**
 * 4-3 "Not in a Hurry" (World 4's third stage; the lead's mix, reference/design/v2/w4-mix.md "4-3 Not in a Hurry: Braid"): the whole level,
 * hand-made. One idea: "the one where the ferns only unroll into a bridge while you stand still". Eight rooms, left to right, each one
 * patience spot or two (patience.ts: a spot fills while he stands still on it, stops where it is if he moves, and what it has done stays):
 *
 *   1 one frond      one gap, nothing can hurt (a catch floor under it, a vine back up). Dot names the fern (Matt's teach-first rule),
 *                    never the trick: a puzzle never gives the answer
 *   2 somewhere else the gap's edge has no spot: the spot is up a little climb, on the shelf over the gap, and its frond bridges from there
 *   3 the bud        a face no jump climbs; a bud at its foot opens while he waits on it, then its pad lifts him one storey while he keeps
 *                    still (slow is not stopped; it never sinks)
 *   4 the mist       standing on the spot settles the mist and the hidden ledges show; once settled it stays settled (the lead, 12-17)
 *   5 Meeca's note   her broad leaf opens only while he stands before it, and Dot reads the note on it word for word (finds.ts w4_note,
 *                    never retyped); then a heart and a flag, and the panel 'bloom.hurry' past them, where he is safe (the pool is cut: the lead, 12-15)
 *   6 the order      bud B lifts him to a shelf of petals; frond A at the gap's edge is the way on. Grown, A's frond shades B (B stays
 *                    shut): B first, then A. A first loses the petals, never the way (the 4-31 toy's shape, shadeHarness.ts)
 *   7 the crumble    a crumbling ledge over the room below: crossed, never stood on (no spot on it, the lead's R6). A fall lands in the
 *                    room below, never a life, where the second spot waits: a bud against the far face lifts him up to the way on
 *   8 the exit       the great bud stands over the shrine's door: the shrine stays shut until it opens, while he stands before it
 *
 * This file IS the level: every floor, vine, spot, flag, heart and petal stands where it is written here, the same on every play.
 * direct/lay.ts turns the rows into the engine's stage; the mechanics are the engine's own FROZEN pieces (ENG-43A: patience.ts's frond,
 * bud, mist and leaf; the shade; puzzleCheck.ts patienceLocks, the no-soft-lock search; the bots' stillPlan). Its shapes are the toys',
 * flown: the frond, the bud, the mist and the great bud (direct/stillHarness.ts, 4-32), the shade order (shadeHarness.ts, 4-31) and the
 * leaf (noteHarness.ts, 4-33). ENG-43A's Learned, kept: every frond's gap is 700 px or more (a run-up leaf double jump crosses about
 * 420), every storey 260 (over the double jump's 214 flown climb), and no needed spot stands below a bud he has ridden up.
 *
 * The words: Meeca's note is finds.ts's own (FIND_BY_ID w4_note); the great bud's line (the stage rule: Dot explains any locked exit) is
 * the lead's, held here once; Dot's fern line in room 1 is ONE row in dotLinesData.ts ('say.4-3.fern'); the panel 'bloom.hurry' by id
 * (storyStage.ts STAGE_PANELS). Nothing else is said.
 * directLevel43.test.ts holds them verbatim.
 */
import type { Beat, DirectLayout, DirectLevel, Floor, PatienceRow, Setting, Spot } from './lay.ts';
import { FIND_BY_ID } from '../finds.ts';
import { DOT_LINES } from '../dotLinesData.ts';
import { ZONE_LINE } from '../dotTips.ts';

/** the level's own line by its dotLinesData id (the lead's words, 12-15: a change is a text edit in that one row) */
export const LINE_IDS_43 = { fern: 'say.4-3.fern', mist: 'say.4-3.mist' } as const;
const line = (id: string): string => {
  const r = DOT_LINES.find((q) => q[0] === id);
  if (!r?.[5]) throw new Error(`4-3: no line '${id}' in dotLinesData.ts`);
  return r[5];
};

/** Meeca's note on her broad leaf, read word for word as it opens: the find's own page (finds.ts), never retyped */
const note = (): string => {
  const t = FIND_BY_ID.w4_note?.pages[0]?.text;
  if (!t) throw new Error("4-3: no note 'w4_note' in finds.ts");
  return t;
};
/** the level's words: the note (the find's) and the great bud's (the lead's, 12-15 3:34 PM: Dot explains the shut shrine) */
export const LINES_43 = { note: note(), shut: "A Heartbloom! And it's sitting right on the shrine door.", fern: line(LINE_IDS_43.fern), mist: line(LINE_IDS_43.mist) } as const;
/** where Dot names the fern in room 1 (x): past the opening seconds, on safe ground, a read before the first frond's stand */
export const FERN_SAY_X = 620;
/** where Dot names the mist (x): on the upper floor after the bud's storey, well before the mist's stand (6880), over 10 s of walking after
 *  the fern's line (the lead's ruling 12-15 4:51 PM) */
export const MIST_SAY_X = 7400;
/** the panel after the note (storyStage.ts STAGE_PANELS) */
export const PANEL_43 = 'bloom.hurry' as const;

/** the floors (y of a top: y grows down). G the first rooms' ground; S the shelf up the little climb; M one storey over S (the bud's
 *  first lift); U one storey over M (the rest of the level, from the bud's second lift); HIGH the order room's petal shelf over U */
export const STOREY = 260;
const G = 1500, S = 1340;
const M = S - STOREY, U = M - STOREY, HIGH = U - STOREY;
/** a catch floor under a frond's gap this far under its stand (px: out of a double jump back up its far face) */
const CATCH = 300;
/** the soft water's surface under the mist (lay.ts softWater: a splash that costs nothing and sets him back at the mist's stand), under
 *  every floor of the level (levelCheck: no floor under the waterline) */
const WATER = G + CATCH + 80;
export const Y = { g: G, s: S, m: M, u: U, high: HIGH, height: 2000 } as const;

/** a frond's gap (px: ENG-43A's Learned, 600 or more; over the model's leaf double jump, physics.ts reachGlide 543, by 150) and the crumble room's */
export const GAP = 700, CRUMBLE_GAP = 700;
/** the chimes' line stands this far before the first chime (px: 4-4's CHIME_SAY, the card read as the first chimes ring) */
export const CHIME_SAY = 450;
/** a spot's stand (px wide) */
const STAND = 120;

/** where each piece stands (x) */
export const X = {
  spawn: 200,
  /** 1: the first frond's edge; its gap */
  edge1: 1100,
  /** 2: the little climb's step and the shelf; the shelf's edge (the first frond's spot); the mid ledge the first frond lands on (the
   *  second frond's spot at its end): the two-frond chain (the lead's ruling 12-15 5:58 PM: each room used, then turned) */
  step: 3300, shelf: 3500, edge2: 3900, mid2: [4600, 4820] as const,
  /** 2: the gust lane on the ground before the step (World 4's wind, zones.test), its chime just before it */
  gust: [2500, 3200] as const,
  /** 3: the face the bud lifts him up, two storeys (S to U) */
  face3: 7100,
  /** 4: the mist's stand ends here (the upper floor's end); its hidden ledges [x0, x1, y]; the far floor */
  edge4: 8700, far4: 10280,
  /** 5: the leaf's stand; the panel */
  leaf: [10860, 10980] as const, panel: 12060,
  /** 6: bud B's pad, its shelf's end; frond A's edge */
  padB: 12410, shelfB: 12960, edgeA: 13260,
  /** 7: the crumbling shelf; bud r7b's pad (against the far face) */
  crumble: [14760, 14920] as const, far7: 14920 + CRUMBLE_GAP,
  /** 8: the finale, the idea asked for in full (the lead's bar 12-15: 2:20 on the quickest runs): the mist's stand at the floor's end
   *  (`edge8`), its three hidden ledges, the landing with the frond's stand at its end (`land8`), the frond's far floor (`far8`), the exit */
  edge8: 16700, land8: [17680, 18100] as const, far8: 18800,
  /** 8: the headwind lane on the last floor (World 4's second wind, its 4-3 recipe: one with him, one against): its far end clear of the
   *  great bud's stand, its near end far enough past the frond's water (18800) that a whole gust (110 px/s, 2.2 s) never blows him back in */
  head8: [19500, 20100] as const,
  exit: 20700, width: 21000,
} as const;
/** the mist's hidden ledges [x0, x1, y]: five, 220 wide, 80 apart (short hops he makes from memory, never a long one; kinder than the
 *  4-32 toy's 110, the lead's ruling 12-15 6:07 PM: the child fell in at 110), with one turn up (the middle two 50 higher), the whole span
 *  1580 (over any leaf crossing) */
const HIDDEN: ReadonlyArray<readonly [number, number, number]> = [[8780, 9000, U], [9080, 9300, U], [9380, 9600, U - 50], [9680, 9900, U - 50], [9980, 10200, U]];
export const MIST_LEDGES = HIDDEN;
/** the finale's mist ledges: three, as the mist room's spacing (80 apart) */
const HIDDEN8: ReadonlyArray<readonly [number, number, number]> = [[16780, 17000, U], [17080, 17300, U], [17380, 17600, U]];

/** fills (s of stillness): Normal; Easy is faster (never harder in any number) */
/** (the last top-up to the 2:00 floor, the lead's 12-15 5:58 PM: Normal +1 s, Easy +0.5 s on every spot; the length is the beats') */
const FILL = { frond: { normal: 4, easy: 2.5 }, bud: { normal: 3.5, easy: 2 }, great: { normal: 4, easy: 2.5 } } as const;

/**
 * THE PETALS: twos and threes on the floors, 170 apart, clear of every stand, flag, heart and panel; the order room's three on B's shelf
 * (the prize). [x of the first, how many, floor]
 */
export const PETALS: ReadonlyArray<readonly [number, number, number]> = [
  [400, 2, G], [2200, 2, G],
  [2600, 2, G], [3420, 1, G - 80], [4640, 1, S], [5950, 2, S],
  [6200, 2, S],
  [7600, 2, U], [8350, 1, U],
  [10330, 1, U], [11380, 2, U],
  [12580, 3, HIGH], [13010, 1, U],
  [14160, 2, U], [15240, 2, M],
  [16060, 2, U], [17720, 1, U], [18900, 2, U], [19700, 2, U],
];

const ground = (x0: number, x1: number, y: number): Floor => ({ x0, x1, y, style: 'moss_stone' });
const f = (x: number, floor: number): Spot => ({ x, floor });

function layout(s: Setting): DirectLayout {
  const easy = s === 'easy';
  const fill = (k: keyof typeof FILL) => FILL[k][s];
  const r7 = X.crumble, far7 = X.far7;
  const flags = {
    r1: [...(easy ? [f(700, G)] : []), f(2000, G)],
    // (no two flags over 2300 apart, levels.test: the shelf before the chain, the mist's near and far ends)
    r2: [f(3560, S), f(5700, S)],
    r4: [f(7250, U), f(8500, U)],
    r5: [f(10400, U), f(11760, U)],
    r6: easy ? [f(12260, U)] : [],
    r7: [f(14010, U)],
    r8: [f(15810, U), f(17830, U), f(19400, U), ...(easy ? [f(20300, U)] : [])],
  };
  const hearts = (q: Spot[], always = false) => (easy || always ? q.map((h) => ({ x: h.x + 80, floor: h.floor })) : []);
  const spot = (r: PatienceRow): PatienceRow => r;
  const beats: Beat[] = [
    {
      name: '1 one frond', x0: 0, x1: X.edge1 + GAP,
      floors: [ground(0, X.edge1, G), ground(X.edge1, X.edge1 + GAP, G + CATCH)],
      climbs: [{ x: X.edge1 + 24, top: G, bottom: G + CATCH }],
      patience: [spot({ id: 'r1', kind: 'frond', x0: X.edge1 - STAND, x1: X.edge1, floor: G, fill: fill('frond'), span: GAP })],
      // (Matt's rule, the first of everything taught: Dot names the fern, never the trick; the lead's ruling 12-15 4:16 PM)
      says: [{ x: FERN_SAY_X, text: LINES_43.fern, teach: true, story: 'Dot' }],
      flags: flags.r1, hearts: hearts(flags.r1),
    },
    {
      name: '2 the spot is somewhere else, then a chain', x0: X.edge1 + GAP, x1: X.mid2[1] + GAP,
      floors: [
        ground(X.edge1 + GAP, X.step, G), ground(X.step, X.shelf, G - 80), ground(X.shelf, X.edge2, S),
        ground(X.edge2, X.mid2[0], S + CATCH + 80), ground(X.mid2[0], X.mid2[1], S), ground(X.mid2[1], X.mid2[1] + GAP, S + CATCH + 80),
      ],
      // (a slip from either frond: a vine back up to that frond's own stand, never past it)
      climbs: [{ x: X.edge2 + 24, top: S, bottom: S + CATCH + 80 }, { x: X.mid2[1] + 24, top: S, bottom: S + CATCH + 80 }],
      // (World 4's own wind (taught in 4-2, so no line): one chimed lane on the quiet ground before the little climb, both settings, clear
      //  of every spot; with the wind, so a gust only hurries him toward the step (the lead's ruling 12-17 4:44 PM, zones.test))
      gusts: [{ x0: X.gust[0], x1: X.gust[1], floor: G, dir: 1, chimes: [X.gust[0] - 60] }],
      // (the kit's own chime line, laid as this stage's teach so it is on the card as the first chimes ring (the lead's ruling C, 12-15, as
      //  4-4 lays it, level44.ts): read from dotTips, never retyped; it names the thing it teaches, 'chimes' (said once per save on Tips),
      //  CHIME_SAY before the first chime, past the first frond's landing (the lead 12-17 6:20 PM, w4Runtime 'Dot explains each World 4 piece'))
      says: [{ x: X.gust[0] - 60 - CHIME_SAY, text: ZONE_LINE.windChimes, teach: true, thing: 'chimes' }],
      patience: [
        spot({ id: 'r2', kind: 'frond', x0: X.edge2 - STAND, x1: X.edge2, floor: S, fill: fill('frond'), span: X.mid2[0] - X.edge2 }),
        spot({ id: 'r2b', kind: 'frond', x0: X.mid2[1] - STAND, x1: X.mid2[1], floor: S, fill: fill('frond'), span: GAP }),
      ],
      flags: flags.r2, hearts: hearts(flags.r2),
    },
    {
      name: '3 the bud, two storeys', x0: X.mid2[1] + GAP, x1: X.face3,
      floors: [ground(X.mid2[1] + GAP, X.face3, S)],
      // (one bud lifts him the two storeys up the face, S to U: two buds stacked made the soft-lock search read a walk back off the lower
      //  one's risen pad as a lock, so the lift is one bud's, twice the rise)
      patience: [spot({ id: 'r3', kind: 'bud', x0: X.face3 - 150, x1: X.face3, floor: S, fill: fill('bud'), rise: 2 * STOREY })],
    },
    {
      name: '4 the mist', x0: X.face3, x1: X.far4,
      floors: [ground(X.face3, X.edge4, U)],
      // (no catch floor: a slip splashes into soft water and he is set back on the mist's stand, the room's START, never past the mist and
      //  never at a dead wall (the lead's ruling 12-15 5:58 PM))
      softWater: [{ x0: X.edge4, x1: X.far4, back: f(X.edge4 - STAND / 2, U) }],
      // (the first mist taught by name, never the trick: the lead's words, 12-15 4:51 PM; a teach line, so Tips shows it)
      says: [{ x: MIST_SAY_X, text: LINES_43.mist, teach: true, story: 'Dot' }],
      patience: [spot({
        id: 'r4', kind: 'mist', x0: X.edge4 - STAND, x1: X.edge4, floor: U, fill: fill('bud'),
        hides: HIDDEN.map(([x0, x1, y]) => ({ x0, x1, y })),
        // (one bank over the whole room, ledges and vines in it, so it never gives a ledge away; the view drifts to the way's middle, so the
        //  whole way fits one upright screen while he stands: ENG-43A's mist row a20a39071)
        // (the band starts just past his stand, so the rock he stands on and the near cliff stay plain; it runs from the world's top to its
        //  foot, so no straight band edge is on any screen: the lead's look at the stills, 12-15)
        area: { top: 0, bottom: Y.height, x0: X.edge4 + 20, x1: X.far4 - 20 }, view: { x: (X.edge4 + X.far4) / 2, y: U - 60 },
      })],
      flags: flags.r4, hearts: hearts(flags.r4),
    },
    {
      name: "5 Meeca's note", x0: X.far4, x1: X.padB - 250,
      floors: [ground(X.far4, X.edgeA, U)],
      // (Grandma's note: kept silently into the satchel as the leaf opens, its words read once by Dot off the leaf, no bell, no card: ENG-43A's
      //  find 8f0e4c1f0; the lead's ruling Q4)
      patience: [spot({ id: 'r5', kind: 'bud', look: 'leaf', x0: X.leaf[0], x1: X.leaf[1], floor: U, fill: fill('bud'), say: LINES_43.note, find: 'w4_note' })],
      panels: [{ id: PANEL_43, x: X.panel, floor: U }],
      flags: flags.r5, hearts: hearts(flags.r5, true),
    },
    {
      name: '6 the order', x0: X.padB - 250, x1: X.edgeA + GAP,
      floors: [{ x0: X.padB + 120, x1: X.shelfB, y: HIGH, style: 'branch', thin: 24 }, ground(X.edgeA, X.edgeA + GAP, U + CATCH)],
      climbs: [{ x: X.edgeA + 24, top: U, bottom: U + CATCH }],
      patience: [
        spot({ id: 'B', kind: 'bud', x0: X.padB, x1: X.padB + 120, floor: U, fill: fill('bud'), rise: STOREY }),
        spot({ id: 'A', kind: 'frond', x0: X.edgeA - STAND, x1: X.edgeA, floor: U, fill: fill('frond'), span: GAP, shades: ['B'] }),
      ],
      flags: flags.r6, hearts: hearts(flags.r6),
    },
    {
      name: '7 the crumble', x0: X.edgeA + GAP, x1: far7,
      floors: [
        ground(X.edgeA + GAP, r7[0], U), { x0: r7[0], x1: r7[1], y: U, thin: 30, style: 'moss_stone', crumble: true },
        ground(r7[0], far7, U + STOREY),
      ],
      patience: [
        // (no frond on the crumbling ledge, on either setting (the lead's R6, 12-17): a spot that breaks under him before it fills asked
        //  him to stop where Dot says never to; the shaky branch is crossed, never stood on, and the second spot below is the way)
        spot({ id: 'r7b', kind: 'bud', x0: far7 - 150, x1: far7, floor: U + STOREY, fill: fill('bud'), rise: STOREY }),
      ],
      flags: flags.r7, hearts: hearts(flags.r7),
    },
    {
      name: '8 the finale and the exit', x0: far7, x1: X.width,
      floors: [ground(far7, X.edge8, U), ground(X.land8[0], X.land8[1], U), ground(X.far8, X.width, U)],
      // (a slip from the mist or the frond: soft water, back on that spot's own stand)
      softWater: [{ x0: X.edge8, x1: X.land8[0], back: f(X.edge8 - STAND / 2, U) }, { x0: X.land8[1], x1: X.far8, back: f(X.land8[1] - STAND / 2, U) }],
      // (the second wind (the lead's ruling 12-17 4:44 PM, zones.test: World 4's 4-3 recipe asks two lanes): against him on the run in,
      //  its chime just past its far end in the wind's way)
      gusts: [{ x0: X.head8[0], x1: X.head8[1], floor: U, dir: -1, force: 110, chimes: [X.head8[1] + 60] }],
      patience: [
        spot({
          id: 'r8m', kind: 'mist', x0: X.edge8 - STAND, x1: X.edge8, floor: U, fill: fill('bud'), hides: HIDDEN8.map(([x0, x1, y]) => ({ x0, x1, y })),
          area: { top: 0, bottom: Y.height, x0: X.edge8 + 20, x1: X.land8[0] - 20 }, view: { x: (X.edge8 + X.land8[0]) / 2, y: U - 60 },
        }),
        spot({ id: 'r8f', kind: 'frond', x0: X.land8[1] - STAND, x1: X.land8[1], floor: U, fill: fill('frond'), span: X.far8 - X.land8[1] }),
        spot({ id: 'great', kind: 'bud', exit: true, x0: X.exit - 130, x1: X.exit - 20, floor: U, fill: fill('great'), say: LINES_43.shut }),
      ],
      flags: flags.r8, hearts: hearts(flags.r8),
    },
  ];
  for (const [x, n, floor] of PETALS) {
    const b = beats.find((q) => x >= q.x0 && x < q.x1);
    if (!b) throw new Error(`4-3: no beat under the petal at x ${x}`);
    (b.petals ??= []).push({ x, floor, n, apart: floor === HIGH ? 110 : 170 });
  }
  return { width: X.width, height: Y.height, spawn: f(X.spawn, G), exit: f(X.exit, U), waterY: WATER, beats };
}

export const LEVEL_43: DirectLevel = { id: '4-3', layouts: [{ normal: layout('normal'), easy: layout('easy') }] };
