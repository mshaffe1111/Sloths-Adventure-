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
 *   4 the mist       standing on the spot settles the mist and the hidden ledges show; moving brings it back, so the way is remembered
 *   5 Meeca's note   her broad leaf opens only while he stands before it, and Dot reads the note on it word for word (finds.ts w4_note,
 *                    never retyped); then a heart and a flag, and the panel 'bloom.hurry' past them, where he is safe (the pool is cut: the lead, 12-15)
 *   6 the order      bud B lifts him to a shelf of petals; frond A at the gap's edge is the way on. Grown, A's frond shades B (B stays
 *                    shut): B first, then A. A first loses the petals, never the way (the 4-31 toy's shape, shadeHarness.ts)
 *   7 the crumble    the lone frond spot stands on a crumbling ledge (Normal): it breaks under him before it fills. A fall lands in the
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
export const MIST_SAY_X = 6100;
/** the panel after the note (storyStage.ts STAGE_PANELS) */
export const PANEL_43 = 'bloom.hurry' as const;

/** the floors (y of a top: y grows down). G the first rooms' ground; S the shelf up the little climb; U one storey over S (the rest of
 *  the level); HIGH the order room's petal shelf, one storey over U */
export const STOREY = 260;
const G = 1500, S = 1340;
const U = S - STOREY, HIGH = U - STOREY;
/** a catch floor under a frond's gap or the mist this far under its stand (px: out of a double jump back up its far face) */
const CATCH = 300;
export const Y = { g: G, s: S, u: U, high: HIGH, height: 2000 } as const;

/** a frond's gap (px: ENG-43A's Learned, 600 or more; over the model's leaf double jump, physics.ts reachGlide 543, by 150) and the crumble room's */
export const GAP = 700, CRUMBLE_GAP = 700;
/** a spot's stand (px wide) */
const STAND = 120;

/** where each piece stands (x) */
export const X = {
  spawn: 200,
  /** 1: the first frond's edge; its gap */
  edge1: 1100,
  /** 2: the little climb's step and the shelf; the shelf's edge (the frond's spot) */
  step: 3300, shelf: 3500, edge2: 3900,
  /** 3: the face the bud lifts him up */
  face3: 5500,
  /** 4: the mist's stand ends here (the upper floor's end); its hidden ledges [x0, x1, y]; the far floor */
  edge4: 7000, far4: 8100,
  /** 5: the leaf's stand; the panel */
  leaf: [8500, 8620] as const, panel: 9700,
  /** 6: bud B's pad, its shelf's end; frond A's edge */
  padB: 10050, shelfB: 10600, edgeA: 10900,
  /** 7: the crumbling shelf; bud r7b's pad (against the far face) */
  crumble: [12400, 12560] as const, far7: 12400 + 160 + CRUMBLE_GAP,
  /** 8: the exit */
  exit: 15700, width: 16000,
} as const;
/** the mist's hidden ledges [x0, x1, y]: 220 wide, 110 apart (the 4-32 toy's short hops: a jump he makes from memory, never a long one),
 *  the whole span 1220 (over any leaf crossing) */
const HIDDEN: ReadonlyArray<readonly [number, number, number]> = [[7110, 7330, U], [7440, 7660, U], [7770, 7990, U]];
export const MIST_LEDGES = HIDDEN;

/** fills (s of stillness): Normal; Easy is faster (never harder in any number) */
const FILL = { frond: { normal: 3, easy: 2 }, bud: { normal: 2.5, easy: 1.5 }, great: { normal: 3, easy: 2 } } as const;

/**
 * THE PETALS: twos and threes on the floors, 170 apart, clear of every stand, flag, heart and panel; the order room's three on B's shelf
 * (the prize). [x of the first, how many, floor]
 */
export const PETALS: ReadonlyArray<readonly [number, number, number]> = [
  [400, 2, G], [2200, 2, G],
  [2600, 2, G], [3540, 1, S], [4950, 2, S],
  [5700, 2, U],
  [6100, 3, U],
  [8260, 1, U], [9020, 2, U],
  [10220, 3, HIGH], [10650, 1, U],
  [11800, 2, U], [12880, 2, S],
  [13700, 3, U], [14300, 3, U], [14900, 2, U],
];

const ground = (x0: number, x1: number, y: number): Floor => ({ x0, x1, y, style: 'moss_stone' });
const f = (x: number, floor: number): Spot => ({ x, floor });

function layout(s: Setting): DirectLayout {
  const easy = s === 'easy';
  const fill = (k: keyof typeof FILL) => FILL[k][s];
  const r7 = X.crumble, far7 = X.far7;
  const flags = {
    r1: [...(easy ? [f(700, G)] : []), f(2000, G)],
    r2: [f(4700, S)],
    r4: [f(6600, U)],
    r5: [f(9400, U)],
    r6: easy ? [f(9900, U)] : [],
    r7: [f(11650, U)],
    r8: [f(13450, U), ...(easy ? [f(15350, U)] : [])],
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
      name: '2 the spot is somewhere else', x0: X.edge1 + GAP, x1: X.edge2 + GAP,
      floors: [
        ground(X.edge1 + GAP, X.step, G), ground(X.step, X.shelf, G - 80), ground(X.shelf, X.edge2, S),
        ground(X.edge2, X.edge2 + GAP, S + CATCH + 80),
      ],
      climbs: [{ x: X.edge2 + 24, top: S, bottom: S + CATCH + 80 }],
      patience: [spot({ id: 'r2', kind: 'frond', x0: X.edge2 - STAND, x1: X.edge2, floor: S, fill: fill('frond'), span: GAP })],
      flags: flags.r2, hearts: hearts(flags.r2),
    },
    {
      name: '3 the bud', x0: X.edge2 + GAP, x1: X.face3,
      floors: [ground(X.edge2 + GAP, X.face3, S)],
      patience: [spot({ id: 'r3', kind: 'bud', x0: X.face3 - 150, x1: X.face3, floor: S, fill: fill('bud'), rise: STOREY })],
    },
    {
      name: '4 the mist', x0: X.face3, x1: X.far4,
      floors: [ground(X.face3, X.edge4, U), ground(X.edge4, X.far4, U + CATCH)],
      climbs: [{ x: X.edge4 + 24, top: U, bottom: U + CATCH }, ...[HIDDEN[0], HIDDEN[2]].map(([x0, x1]) => ({ x: (x0 + x1) / 2, top: U, bottom: U + CATCH }))],
      // (the first mist taught by name, never the trick: the lead's words, 12-15 4:51 PM; a teach line, so Tips shows it)
      says: [{ x: MIST_SAY_X, text: LINES_43.mist, teach: true, story: 'Dot' }],
      patience: [spot({
        id: 'r4', kind: 'mist', x0: X.edge4 - STAND, x1: X.edge4, floor: U, fill: fill('bud'),
        hides: HIDDEN.map(([x0, x1, y]) => ({ x0, x1, y })),
        // (one bank over the whole room, ledges and vines in it, so it never gives a ledge away; the view drifts to the way's middle, so the
        //  whole way fits one upright screen while he stands: ENG-43A's mist row a20a39071)
        area: { top: U - 220, bottom: U + CATCH + 40, x0: X.edge4 - 200, x1: X.far4 + 150 }, view: { x: (X.edge4 + X.far4) / 2, y: U - 40 },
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
        ground(r7[0], far7, S),
      ],
      patience: [
        ...(easy ? [] : [spot({ id: 'r7', kind: 'frond', x0: r7[0] + 20, x1: r7[1] - 20, floor: U, fill: fill('frond'), span: far7 - (r7[1] - 20) })]),
        spot({ id: 'r7b', kind: 'bud', x0: far7 - 150, x1: far7, floor: S, fill: fill('bud'), rise: STOREY }),
      ],
      flags: flags.r7, hearts: hearts(flags.r7),
    },
    {
      name: '8 the exit', x0: far7, x1: X.width,
      floors: [ground(far7, X.width, U)],
      patience: [spot({ id: 'great', kind: 'bud', exit: true, x0: X.exit - 130, x1: X.exit - 20, floor: U, fill: fill('great'), say: LINES_43.shut })],
      flags: flags.r8, hearts: hearts(flags.r8),
    },
  ];
  for (const [x, n, floor] of PETALS) {
    const b = beats.find((q) => x >= q.x0 && x < q.x1);
    if (!b) throw new Error(`4-3: no beat under the petal at x ${x}`);
    (b.petals ??= []).push({ x, floor, n, apart: floor === HIGH ? 110 : 170 });
  }
  return { width: X.width, height: Y.height, spawn: f(X.spawn, G), exit: f(X.exit, U), beats };
}

export const LEVEL_43: DirectLevel = { id: '4-3', layouts: [{ normal: layout('normal'), easy: layout('easy') }] };
