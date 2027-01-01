/**
 * 4-4 "Both Hands" (World 4's fourth stage; the lead's mix, reference/design/v2/w4-mix.md "4-4 Both Hands: Bionic Commando"): the whole
 * level, hand-made. One idea: "the one where there's no ground at all, just the soldiers' ropes in a storm, and you don't let go". Left to
 * right, in the design's order:
 *
 *   1 THE WORKS      the soldiers' works at the cliff's end: a short line with ground under it (the catch is automatic, one tap lets go).
 *                    Dot: "Soldiers' ropes! Grab on. At the end, flick up and leap." (a teach)
 *   2 OFF THE EDGE   three lines over the white: a taut line, a hanging line on its pulley (the swing), a taut line
 *   3 BOTH HANDS     the long line: the hand-over-hand shimmy is his rest. A small soldiers' deck under it (a flag)
 *   4 THE STORM      a gust lane over two hops, its chime on the end post he lets go from: the chimes swing before each gust, a let-go
 *                    with the wind behind goes further, holding still on a line through a gust is safe. The kit says its own chime line
 *                    (dotTips ZONE_LINE.windChimes). A small deck after the lane (a flag)
 *   5 THE FIRST HORN the rest line, then the line on a winch: the horn, then it jerks and sags. Dot teaches it on the rest line ("Hear a
 *                    horn? Hang still till the rope settles."), and at its end, where the first horn sounds, "Somebody's on the other end
 *                    of that." (the story line: never the teach's moment)
 *   6 THE REST       the soldiers' platform hung under a line: a flag, a heart, the panel 'hands.rest' (Dot beside him on its card)
 *   7 THE BROKEN     a line ends short, frayed; the only way on is a long let-go with the gust behind, read from the chimes on the post of
 *                    the line he must reach (in one screen with it). A small deck under that line (the design's second flag)
 *   8 THE MASTER     a line on a winch, a hanging line (no gust over it: the design leaves a gust on a swing out), a line whose end post
 *                    has a chime and a lane over the hop, and the last line runs in over the far cliff
 *   9 THE FAR CLIFF  a flag and the exit. No words
 *
 * Easy (never harder in any number): the broken line's gap shorter, the horn warns twice as long (lay.ts winch: Easy doubles the warn), a
 * catch line under each long gap (the hanging lines' gaps: a hop off it catches the line ahead; the broken gap's hangs low and leads back
 * to the rest deck, so the gust is still the way on), and a heart on every deck.
 *
 * Left out, named (the lead, 12-15 5:26 PM): Dot landing on each chime post a beat before its gust (no piece), and his holding the last line
 * a beat too long at the far cliff (no piece). The flags: levels.test.ts needs one every 2,300 px; over the white the only floor is what
 * the soldiers hung, so three small decks (D1-D3, the rest deck's own piece) carry them (the lead's ruling 1).
 *
 * This file IS the level. The pieces are ENG-44A's, FROZEN: the soldiers' lines (LineRow), the hanging lines (a liana with `line`), the
 * winch (WinchRow), the broken line (LineRow.broken), the hung deck (HungRow), the gust and its chime on a line's post (CHIME_POST). Its
 * numbers are the toys' (linesHarness.ts 4-70 .. 4-74), flown.
 *
 * The words: Dot's three lines are ONE row each in dotLinesData.ts (LINE_IDS_44); the panel by id (storyStage.ts STAGE_PANELS);
 * directLevel44.test.ts holds them verbatim.
 */
import type { Beat, DirectLayout, DirectLevel, LineRow, Setting, Spot } from './lay.ts';
import type { LianaRow } from '../barRows.ts';
import type { TempoSpec } from '../tempo.ts';
import { DOT_LINES } from '../dotLinesData.ts';
import { ZONE_LINE } from '../dotTips.ts';

/** the level's lines by their dotLinesData id (the lead's words, 12-15: a change is a text edit in that one row) */
export const LINE_IDS_44 = { ropes: 'say.4-4.ropes', horn: 'say.4-4.horn', somebody: 'say.4-4.somebody' } as const;
const line = (id: string): string => {
  const r = DOT_LINES.find((q) => q[0] === id);
  if (!r?.[5]) throw new Error(`4-4: no line '${id}' in dotLinesData.ts`);
  return r[5];
};
/** the level's words: Dot's three rows, and the chimes' line, the World 4 kit's own (dotTips.ts ZONE_LINE.windChimes, never retyped) */
export const LINES_44 = { ...(Object.fromEntries(Object.entries(LINE_IDS_44).map(([k, id]) => [k, line(id)])) as Record<keyof typeof LINE_IDS_44, string>), chimes: ZONE_LINE.windChimes };
/** the chimes' teach: this far before the first chimed gust's chime (px; the lead's ruling C: on the card as the chimes ring) */
export const CHIME_SAY = 450;
/** the panel on the rest deck (storyStage.ts STAGE_PANELS) */
export const PANEL_44 = 'hands.rest' as const;

/** heights (y of a top; y grows down): the ledges, the lines (ROPE_RISE 146 over a ledge: a plain jump puts his hands on one), a hung
 *  deck (166 under its line: he stands under it, a jump from it catches the line), the white's top, the water under it, the world */
export const Y = { floor: 700, line: 554, deck: 720, mist: 820, water: 1000, height: 1100 } as const;

/** the toys' gaps (linesHarness.ts): a tapped hop line to line (a tap reaches 170, flown: lineReach.ts), a line's end to a hanging line's
 *  pulley and on to the next line, the hanging line's anchor and foot */
export const GAP = { hop: 90, swing: 200 } as const;
export const SWING = { top: 150, bottom: 590 } as const;
/** the broken gap, per setting: past every calm hop (a held hop with the leaf open reaches 290, flown), inside the gust's carry (400,
 *  brokenFaults), as short as that allows: at 310 his far line's post stands at the upright screen's edge (the chime on it in view) */
export const BROKEN_GAP: Record<Setting, number> = { normal: 310, easy: 300 };
/** a soldiers' deck (HungRow) this wide; the small decks D1-D3 carry a flag (and on Easy a heart) */
export const DECK_W = 240;
/** Easy's catch lines: under a hanging line's gaps this far under the lines (a hop off its end catches the line ahead: up to 66 under,
 *  flown), and under the broken gap this far (from there no hop reaches the far line: the gust is still the way on; at 146 a hop back
 *  missed the rest deck, brokenFaults) */
export const CATCH = { swing: 66, broken: 130 } as const;

/** the lines' lengths (px; ROPE_SPEED 120 px/s). No line longer than L3's (the lead, 12-15 5:29 PM: the time comes as new beats of the
 *  level's own taught pieces, never plain shimmy). A line on a winch stays the horn toy's 450: crossed in one quiet spell (Easy's 5.7 s; at
 *  800 the bots hung at its start with no way on, castBots). The second broken line's chime stands on its own start post, behind him at
 *  its broken end (in a sideways view; upright it is heard, and seen as he passes it) */
export const LEN = {
  teach: 320, l1: 520, l2: 500, l3: 1300, l4: 600, l5: 600, l6: 700, l7: 1100, l8: 450, l9: 800, l10: 310, l11: 800,
  /** 8 the horn into the swing: a plain line, the winch line, the hanging line, a plain line */
  a1: 500, aw: 450, a2: 700,
  /** 9 the chime behind: the broken line (as long as the first: at 160 a held hop flew over it into the gap, castBots), the line he must
   *  reach */
  b1: 480, b2: 700,
  /** 10 two horns: a plain line, a winch line, a short plain line to wait on (off a winch line before its jerk: waiting for the second
   *  horn on the first winch line, every bot tier was shaken off it, castBots), the second winch line, a plain line */
  c1: 500, cw: 450, cs: 240, c2: 700,
  /** (L13 1000: the small deck under it stands past the swing's reach, SMALL.ahead, and clear of the lane over its end hop) */
  l12: 450, l12b: 360, l13: 1000, l14: 900,
} as const;
/** the longest a line may be (px: the plan's long line, the lead's ruling) */
export const LINE_MAX = 1300;

/** the soldiers' bar (a hanging line swings the bar; a winch is held to it): the toys' (linesHarness.ts LINE_TEMPO), its own copy */
export const TEMPO_44: TempoSpec = { beats: 4, bar: 2.85, easyStretch: 3.3 / 2.85, lock: 0 };
/** the winches: every 3 bars, the horn 1.5 s (3 s on Easy), the jerk 1.2 s (the horn toy's, 4-71) */
export const WINCH = { every: 3, warn: 1.5, jerk: 1.2 } as const;

/** the works' ledge, the spawn, the teach line, where Dot says the ropes line: past the opening seconds (her card waits for the stage's
 *  intro card; with the line at 240 the real page showed it at x 600-740, on or past the teach line), a read before the teach line. L1
 *  starts `l1` short of the ledge's end, over it (he jumps up to it) */
export const WORKS = { ledge: 1460, spawn: 140, teach: 860, say: 760, l1: 120 } as const;

/**
 * THE SMALL DECKS (the lead's ruling 1, 12-15 5:26 PM, and its numbers 5:52 PM): levels.test.ts needs a flag under every 2,300 px, and over
 * the white the only floor is a soldiers' deck. The fewest that keep every flag within `reach` of the last, spread evenly, each under a plain taut line (never the broken one, never one on a winch), `inset` in from its ends, and `clear` of every gust lane (the
 * wind pushes him on a deck) and of every hanging line's swing
 */
export const SMALL = { reach: 2250, inset: 30, clear: 60, swing: 500, ahead: 720, flagIn: 50 } as const;
// (`ahead`: no small deck starts within this of a hanging line's x on its far side: vineSelfSwing.test.ts judges every ledge whose left
//  end is under 700 px past a liana as a landing off it (on Easy a 300 ms window, which a deck under the next line never gives: 67 ms at
//  18791, the lead 12-17 1:07 PM), and the engine hangs the liana up to 20 px right of its row's x; `free` adds `clear` past it. The back deck, a fixed
//  deck 330 px past its swing, keeps its place: the same test passes its window)

/** the petals (the lead 12-17 1:07 PM: petals.test.ts holds every stage to at most two screens without one): a row under each line he
 *  shimmies along (never a broken line, a winch line or an Easy catch line), `hang` under it where his paws pass (as lay.ts hangs a root's
 *  petals), one per `each` px of line, evenly, at least one. A beat's petal row stands on a floor: lay.ts lifts a petal PETAL_UP (34) over
 *  it, so the row's floor is `hang + up` under the line (directLevel44.test.ts pins the laid petals' height) */
export const PETALS = { hang: 56, up: 34, each: 400, land: 450 } as const;
// (`land`: on a line he comes to off a hanging line, the row starts this far in, past where the swing's let-go lands him (the page plays
//  on c8b282eb4: at a2 + 350 and l13 + 333 he was still in the air, y 450-470, and every play took 23 of 26); a line too short for that
//  (`land` + 150) keeps its row even. The works' teach line keeps its petal though the bots walk under it: it asks him up onto the line
//  Dot is teaching)

type Span = { x0: number; x1: number };
/** the small decks between the fixed flags (the works, the rest, the far cliff): the FEWEST that keep every flag gap within SMALL.reach,
 *  each as near its even share of the stretch as a free spot allows (a deck where a lane or a swing stands moves to the nearest free spot) */
function smallDecks(lines: readonly LineRow[], nope: readonly Span[], flags: readonly number[]): Span[] {
  const free = (x0: number) => lines.some((l) => x0 >= l.x0 + SMALL.inset && x0 + DECK_W <= l.x1 - SMALL.inset) && !nope.some((n) => x0 < n.x1 + SMALL.clear && x0 + DECK_W > n.x0 - SMALL.clear);
  const out: Span[] = [];
  const fixed = [...flags].sort((p, q) => p - q);
  for (let i = 1; i < fixed.length; i++) {
    const a = fixed[i - 1], b = fixed[i];
    // (every free deck spot in the stretch, as its flag's x)
    const spots: number[] = [];
    for (let x0 = a; x0 + SMALL.flagIn < b; x0 += 10) if (free(x0)) spots.push(x0 + SMALL.flagIn);
    // (the fewest: the furthest spot each step reaches from `a` (fwd), and from `b` back (bwd); each deck then as near its even share as the
    //  window those leave it allows)
    const fwd: number[] = [a];
    while (b - fwd[fwd.length - 1] > SMALL.reach) {
      const f = spots.filter((x) => x > fwd[fwd.length - 1] && x - fwd[fwd.length - 1] <= SMALL.reach).pop();
      if (f === undefined) throw new Error(`4-4: no small deck fits after the flag at ${fwd[fwd.length - 1]} (before ${b})`);
      fwd.push(f);
    }
    const k = fwd.length - 1, bwd: number[] = [];
    bwd[k + 1] = b;
    for (let j = k; j >= 1; j--) bwd[j] = spots.find((x) => bwd[j + 1] - x <= SMALL.reach)!;
    const laid: number[] = [];
    for (let j = 1; j <= k; j++) {
      const prev = laid[j - 2] ?? a, want = a + ((b - a) * j) / (k + 1);
      const ok = spots.filter((x) => x >= bwd[j] && x <= fwd[j] && x > prev && x - prev <= SMALL.reach);
      laid.push(ok.sort((p, q) => Math.abs(p - want) - Math.abs(q - want))[0]);
    }
    out.push(...laid.map((f) => ({ x0: f - SMALL.flagIn, x1: f - SMALL.flagIn + DECK_W })));
  }
  return out;
}

/** the second of two horns in a row: its cycle this many bars after the first's, so the two horns sound apart (he waits out each at the
 *  end of the line before it) */
export const TWO_HORNS = { lag: 1.1 } as const;

/** the level's lines, lanes and spots on a setting (Easy's broken gaps are shorter: everything past each sits that much nearer) */
function geometry(setting: Setting) {
  const at = (x0: number, len: number, extra: Partial<LineRow> = {}): LineRow => ({ x0, x1: x0 + len, y: Y.line, ...extra });
  const next = (l: LineRow, len: number, extra: Partial<LineRow> = {}) => at(l.x1 + GAP.hop, len, extra);
  const deckAt = (x0: number): Span => ({ x0, x1: x0 + DECK_W });
  // 1 the works
  const teach = at(WORKS.teach, LEN.teach, { foot: Y.floor });
  // 2 off the edge: L1 starts over the ledge's end (he jumps up to it), the hanging line, L2
  const l1 = at(WORKS.ledge - WORKS.l1, LEN.l1, { foot: Y.floor });
  const h1 = l1.x1 + GAP.swing;
  const l2 = at(h1 + GAP.swing, LEN.l2);
  // 3 both hands
  const l3 = next(l2, LEN.l3);
  // 4 the storm: the lane over L4's and L5's end hops, its chime on L4's end post
  const l4 = next(l3, LEN.l4), l5 = next(l4, LEN.l5), l6 = next(l5, LEN.l6);
  const lane1 = { x0: l4.x1 - 100, x1: l5.x1 + 150 };
  // 5 the first horn: the rest line, the winch line
  const l7 = next(l6, LEN.l7), l8 = next(l7, LEN.l8);
  // 6 the rest, straight after the winch line ("taught on a line with a rest after it")
  const l9 = next(l8, LEN.l9);
  const rest = deckAt(l9.x0 + 80);
  // 7 the broken line, its gap, the line he must reach (the chime on its start post)
  const l10 = next(l9, LEN.l10, { broken: 'right' });
  const l11 = at(l10.x1 + BROKEN_GAP[setting], LEN.l11);
  const lane2 = { x0: l10.x1 - 100, x1: l11.x0 + 100 };
  // 8 the horn into the swing: off the winch line straight onto a hanging line
  const a1 = next(l11, LEN.a1), aw = next(a1, LEN.aw);
  const h3 = aw.x1 + GAP.swing;
  const a2 = at(h3 + GAP.swing, LEN.a2);
  // 9 the chime behind: a soldiers' deck under A2's end (the second broken gap's Easy catch line leads back to it), the short broken line
  //  whose chime stands on its own start post behind him, the gap, the line he must reach
  const back = deckAt(a2.x1 - DECK_W - 330);
  const b1 = next(a2, LEN.b1, { broken: 'right' });
  const b2 = at(b1.x1 + BROKEN_GAP[setting], LEN.b2);
  const lane4 = { x0: b1.x1 - 100, x1: b2.x0 + 100 };
  // 10 two horns: a plain line, two winch lines in a row, a plain line
  const c1 = next(b2, LEN.c1), cw1 = next(c1, LEN.cw), cs = next(cw1, LEN.cs), cw2 = next(cs, LEN.cw), c2 = next(cw2, LEN.c2);
  // 11 the master: a winch line, a short plain line (he leaves the winch line before its jerk and waits there for the swing's moment), a
  //  hanging line, a line with the chime on its end post and a lane over the hop, the last line
  const l12 = next(c2, LEN.l12), l12b = next(l12, LEN.l12b);
  const h2 = l12b.x1 + GAP.swing;
  const l13 = at(h2 + GAP.swing, LEN.l13);
  const lane3 = { x0: l13.x1 - 100, x1: l13.x1 + GAP.hop + 150 };
  // (the last line runs in over the far cliff: its end over the ledge, where Down lets go onto it)
  const l14 = next(l13, LEN.l14, { foot: Y.floor });
  const cliff = l14.x1 - 260;
  const width = cliff + 1100, exit = cliff + 800;
  const firstFlag = WORKS.ledge - 40, lastFlag = cliff + 120;
  /** the lines a small deck may hang under, in order (never a broken line or one on a winch) */
  const plain = [l3, l4, l5, l6, l7, l9, l11, a1, a2, b2, c1, c2, l12b, l13];
  /** where no small deck goes: the lanes (the wind pushes him on a deck), the swings, the fixed decks */
  const nope: Span[] = [lane1, lane2, lane3, lane4, ...[h1, h2, h3].map((x) => ({ x0: x - SMALL.swing, x1: x + SMALL.ahead })), rest, back];
  /** the lines that carry petals: every line he shimmies along (not the broken ones, not the winch lines) */
  const petalled = [teach, l1, l2, l3, l4, l5, l6, l7, l9, l11, a1, a2, b2, c1, cs, c2, l12b, l13, l14];
  /** the lines he comes to off a hanging line */
  const landed = [l2, a2, l13];
  return { teach, l1, h1, l2, l3, l4, l5, l6, lane1, l7, l8, l9, rest, l10, l11, lane2, a1, aw, h3, a2, back, b1, b2, lane4, c1, cw1, cs, cw2, c2, l12, l12b, h2, l13, lane3, l14, cliff, width, exit, firstFlag, lastFlag, plain, nope, petalled, landed };
}

function layout(setting: Setting): DirectLayout {
  const easy = setting === 'easy';
  const hung = (d: Span) => ({ ...d, y: Y.deck, line: Y.line });
  const mid = (d: Span) => Math.round((d.x0 + d.x1) / 2);
  const swing = (x: number): LianaRow => ({ x, top: SWING.top, bottom: SWING.bottom, line: true });
  const G = geometry(setting);
  const { teach, l1, h1, l2, l3, l4, l5, l6, lane1, l7, l8, l9, rest, l10, l11, lane2, a1, aw, h3, a2, back, b1, b2, lane4, c1, cw1, cs, cw2, c2, l12, l12b, h2, l13, lane3, l14, cliff, width, exit, firstFlag, lastFlag } = G;
  const flagOn = (d: Span): Spot => ({ x: d.x0 + SMALL.flagIn, floor: Y.deck });
  const heart = (d: Span): Spot => ({ x: d.x1 - 50, floor: Y.deck });

  // the small decks: laid on Normal's lines and carried to this setting at the same place under the same line (Easy's broken gaps are
  // shorter), so Easy has every deck and flag Normal has (Easy never harder: its own spacing laid one deck fewer)
  const N = geometry('normal');
  const small = smallDecks(N.plain, N.nope, [N.firstFlag, flagOn(N.rest).x, flagOn(N.back).x, N.lastFlag]).map((d) => {
    const i = N.plain.findIndex((l) => d.x0 >= l.x0 && d.x1 <= l.x1);
    const dx = G.plain[i].x0 - N.plain[i].x0;
    return { x0: d.x0 + dx, x1: d.x1 + dx };
  });
  const inBeat = (b: Span) => small.filter((d) => d.x0 >= b.x0 && d.x0 < b.x1);

  // Easy's catch lines: under each hanging line's two gaps, and low under each broken gap, its left end beside the deck behind it
  const swingCatch = (a: LineRow, b: LineRow): LineRow => ({ x0: a.x1 - 20, x1: b.x0 + 40, y: Y.line + CATCH.swing });
  const brokenCatch = (d: Span, far: LineRow): LineRow => ({ x0: d.x1 + 20, x1: far.x0 + 200, y: Y.line + CATCH.broken });
  const only = <T,>(xs: T[]): T[] => (easy ? xs : []);
  /** a beat's petal rows: one under each of its lines that carries petals (PETALS) */
  const petalsOn = (ls: readonly LineRow[]): NonNullable<Beat['petals']> => ls.filter((l) => G.petalled.includes(l)).map((l) => {
    const x0 = G.landed.includes(l) && l.x1 - l.x0 > PETALS.land + 150 ? l.x0 + PETALS.land : l.x0;
    const n = Math.max(1, Math.floor((l.x1 - x0) / PETALS.each)), apart = Math.round((l.x1 - x0) / (n + 1));
    return { x: x0 + apart, floor: l.y + PETALS.hang + PETALS.up, n, apart };
  });
  /** a beat's small decks: hung, each a flag, and on Easy a heart */
  const decks = (b: Span): Partial<Beat> => {
    const ds = inBeat(b);
    return { hung: ds.map(hung), flags: ds.map(flagOn), hearts: only(ds.map(heart)) };
  };
  /** a fixed deck's rows (the rest's, the one behind the second broken line) and the beat's small decks with them */
  const withDeck = (b: Span, d: Span, easyHeart: boolean): Partial<Beat> => {
    const s = decks(b);
    return { hung: [hung(d), ...s.hung!], flags: [flagOn(d), ...s.flags!], hearts: [...(easyHeart ? only([heart(d)]) : [heart(d)]), ...s.hearts!] };
  };

  const B = {
    edge: { x0: WORKS.ledge, x1: l2.x1 }, hands: { x0: l2.x1, x1: l3.x1 }, storm: { x0: l3.x1, x1: l6.x1 }, horn: { x0: l6.x1, x1: l8.x1 },
    rest: { x0: l8.x1, x1: l9.x1 }, broken: { x0: l9.x1, x1: l11.x1 }, swingHorn: { x0: l11.x1, x1: a2.x1 }, behind: { x0: a2.x1, x1: b2.x1 },
    twoHorns: { x0: b2.x1, x1: c2.x1 }, master: { x0: c2.x1, x1: cliff },
  };
  const beats: Beat[] = [
    {
      name: '1 the works', x0: 0, x1: WORKS.ledge,
      floors: [{ x0: 0, x1: WORKS.ledge, y: Y.floor, style: 'moss_stone' }],
      lines: [teach], petals: petalsOn([teach]),
      flags: [{ x: firstFlag, floor: Y.floor }],
      // (Easy: a heart at every flag, easyMode.test.ts; the works' beside its flag)
      hearts: only([{ x: firstFlag - 120, floor: Y.floor }]),
      says: [{ x: WORKS.say, text: LINES_44.ropes, teach: true }],
      mist: { x0: 0, x1: width, top: Y.mist },
    },
    { name: '2 off the edge', ...B.edge, ...decks(B.edge), lines: [l1, l2, ...only([swingCatch(l1, l2)])], petals: petalsOn([l1, l2]), lianas: [swing(h1)] },
    { name: '3 both hands', ...B.hands, ...decks(B.hands), lines: [l3], petals: petalsOn([l3]) },
    {
      name: '4 the storm', ...B.storm, ...decks(B.storm), lines: [l4, l5, l6], petals: petalsOn([l4, l5, l6]),
      gusts: [{ x0: lane1.x0, x1: lane1.x1, floor: Y.mist, dir: 1, chimes: [l4.x1] }],
      // (the kit's own chime line, laid as this stage's teach so it is on the card as the first chimes ring (the lead's ruling C, 12-15):
      //  read from dotTips, never retyped; it names the thing it teaches, 'chimes' (ENG-CHIME: the kit's own chime tip, which names it too, then
      //  stays quiet: one card), and the zone's own line stays quiet, FIRST_OF)
      says: [{ x: l4.x1 - CHIME_SAY, text: LINES_44.chimes, teach: true, thing: 'chimes' }],
    },
    {
      name: '5 the first horn', ...B.horn, ...decks(B.horn), lines: [l7, l8], petals: petalsOn([l7, l8]),
      winches: [{ x: mid(l8), y: Y.line, ...WINCH }],
      says: [{ x: l7.x0 + 60, text: LINES_44.horn, teach: true }, { x: l7.x1 - 80, text: LINES_44.somebody, story: 'Dot' }],
    },
    {
      name: '6 the rest', ...B.rest, ...withDeck(B.rest, rest, false), lines: [l9], petals: petalsOn([l9]),
      panels: [{ id: PANEL_44, x: mid(rest), floor: Y.deck }],
    },
    {
      name: '7 the broken line', ...B.broken, ...decks(B.broken), lines: [l10, l11, ...only([brokenCatch(rest, l11)])], petals: petalsOn([l10, l11]),
      gusts: [{ x0: lane2.x0, x1: lane2.x1, floor: Y.mist, dir: 1, chimes: [l11.x0] }],
    },
    {
      name: '8 the horn into the swing', ...B.swingHorn, ...decks(B.swingHorn), lines: [a1, aw, a2, ...only([swingCatch(aw, a2)])], petals: petalsOn([a1, aw, a2]),
      winches: [{ x: mid(aw), y: Y.line, ...WINCH }], lianas: [swing(h3)],
    },
    {
      name: '9 the chime behind', ...B.behind, ...withDeck(B.behind, back, true), lines: [b1, b2, ...only([brokenCatch(back, b2)])], petals: petalsOn([b1, b2]),
      gusts: [{ x0: lane4.x0, x1: lane4.x1, floor: Y.mist, dir: 1, chimes: [b1.x0] }],
    },
    {
      name: '10 two horns', ...B.twoHorns, ...decks(B.twoHorns), lines: [c1, cw1, cs, cw2, c2], petals: petalsOn([c1, cw1, cs, cw2, c2]),
      winches: [{ x: mid(cw1), y: Y.line, ...WINCH }, { x: mid(cw2), y: Y.line, ...WINCH, shift: TWO_HORNS.lag }],
    },
    {
      name: '11 the master', ...B.master, ...decks(B.master),
      lines: [l12, l12b, l13, l14, ...only([swingCatch(l12b, l13)])], petals: petalsOn([l12, l12b, l13, l14]),
      lianas: [swing(h2)],
      winches: [{ x: mid(l12), y: Y.line, ...WINCH }],
      gusts: [{ x0: lane3.x0, x1: lane3.x1, floor: Y.mist, dir: 1, chimes: [l13.x1] }],
    },
    {
      name: '12 the far cliff', x0: cliff, x1: width,
      floors: [{ x0: cliff, x1: width, y: Y.floor, style: 'moss_stone' }],
      flags: [{ x: lastFlag, floor: Y.floor }],
      hearts: only([{ x: lastFlag + 120, floor: Y.floor }]),
    },
  ];
  return {
    width, height: Y.height, spawn: { x: WORKS.spawn, floor: Y.floor }, exit: { x: exit, floor: Y.floor }, sky: 'storm', tempo: TEMPO_44,
    waterY: Y.water, beats,
  };
}

export const LEVEL_44: DirectLevel = { id: '4-4', layouts: [{ normal: layout('normal'), easy: layout('easy') }] };
