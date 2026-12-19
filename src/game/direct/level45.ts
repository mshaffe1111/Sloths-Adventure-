/**
 * 4-5 "Together" (World 4's fifth stage; the lead's mix, reference/design/v2/w4-mix.md "4-5 Together: Shadow Dancer"): the whole level,
 * hand-made. One idea: "you climb the soldiers' nets, Dot unpicks the knots you can't reach, and once you go back for her". Left to
 * right, in the design's order:
 *
 *   1 THE START      plain ground; Dot names the nets before the first one: "A net! Climb it any way: up, down or across." (a teach)
 *   2 THE FIRST NET  strung over SOLID ground up a rock too tall to jump: climbed any way, slow; a fall costs nothing
 *   3 THE FIRST KNOT he hangs still on a net under a knot; Dot flies up and picks it; the bundle beside him unrolls the way on (the knot's
 *                    teach is the kit's own, said by the engine at the knot: nothing laid here)
 *   4 THE CASCADE    two nets across a waterfall, a torn hole in each; they reach the basin under it, so a fall is a climb back
 *   5 SHE SCOUTS     a tall net with torn holes; Dot sits on the next hold he needs, hop by hop to the top. "I'll sit on the next hold.
 *                    Follow me up!" (a teach)
 *   6 HOLD IT OPEN   a slit torn in a net, too tight for her: he hangs still at its near edge and holds it wide; she slips through to a far
 *                    knot and the net past it unrolls. "Too tight for me! Hang still by the tear and hold it." (a teach)
 *   7 TIMED TRIPS    down two steps to the trips' floor. A rock falls across her way to the first knot (send her between the rocks: "Rocks! Wait
 *                    till they stop, then hang still. I'll go.", a teach), then a gust lane over the second (after the chimes go quiet;
 *                    the kit says its own chime line). A rock or a gust turns her back; she is never struck
 *   8 THE REST       a ledge, a flag, a heart, the panel 'together.rest' (Dot close on its card)
 *   9 THE TANGLE     ONCE: she picks a high knot and catches in old netting; he climbs to her and hangs still beside her until she is free
 *                    (the engine says its two lines); the net she freed unrolls down to the next ledge
 *  10 THE LAST NET   three knots, sends and climbs taking turns: from the ground, then from each net he has just been given
 *  11 THE EXIT       a flag and the exit. No words
 *
 * Easy (never harder in any number): the engine's own Easy (she picks faster, frees sooner, the slit wider: w4Kit.ts DOT_HELP_EASY,
 * w4Net.ts SLIT_EASY), the tangle's climb one turn shorter (no hole on the way up to her), the gust gentler (less push, a shorter gust),
 * a heart by every flag.
 *
 * Left out (the brief): the last knot picked by his own claw (no piece), R2's barbs, any halfway scene, a slower Dot after the tangle.
 *
 * This file IS the level. The pieces are ENG-45A's, FROZEN: the net (net.ts; NetRow), the knot on a net (KnotRow, w4Kit.ts DotKnot), the
 * slit (SlitRow, w4Net.ts), her scouting (NetRow.scout), timed trips (KnotRow.timed, w4Net.ts tripHazard), the tangle (KnotRow.snag). Their
 * numbers are the toys' (netHarness.ts .. netCaughtHarness.ts, 4-50 .. 4-54), flown.
 *
 * The words: Dot's four teach lines are ONE row each in dotLinesData.ts (LINE_IDS_45); the panel by id (storyStage.ts STAGE_PANELS);
 * directLevel45.test.ts holds them verbatim.
 */
import type { Beat, DirectLayout, DirectLevel, Floor, Setting } from './lay.ts';
import type { NetRow } from './netLay.ts';
import { DOT_LINES } from '../dotLinesData.ts';

/** the level's lines by their dotLinesData id (the lead's words, 12-15: a change is a text edit in that one row) */
export const LINE_IDS_45 = { net: 'say.4-5.net', scout: 'say.4-5.scout', slit: 'say.4-5.slit', rocks: 'say.4-5.rocks' } as const;
const line = (id: string): string => {
  const r = DOT_LINES.find((q) => q[0] === id);
  if (!r?.[5]) throw new Error(`4-5: no line '${id}' in dotLinesData.ts`);
  return r[5];
};
export const LINES_45 = Object.fromEntries(Object.entries(LINE_IDS_45).map(([k, id]) => [k, line(id)])) as Record<keyof typeof LINE_IDS_45, string>;
/** the panel on the rest ledge (storyStage.ts STAGE_PANELS) */
export const PANEL_45 = 'together.rest' as const;

/** heights (y of a top; y grows down), the level climbing from the ground to the top. A ledge a knot opens stands at least 180 over the top
 *  of the net he waits on (a leap off a net and the double jump rise about 200 with the hoist): the knot is the only way on. A ledge he
 *  vaults onto off a net's top stands NET.hands (70) under that top, as the toys' (his feet at the top are there: at 60 the bots climbed
 *  for it and never got there, castBots r2). A ledge he TAKES a net from stands out of that net's top vault (more than 12 under his feet at
 *  its top, net.ts netVault): else pressing up as he takes it vaulted him straight back onto the ledge, and on over its edge (L2, L4, L6) */
export const Y = {
  ground: 4200, rock: 3720, l2: 3180, l3: 3120, l4: 2600, l5: 2320, trips: 3100, l6: 2580, l7: 2300, l8: 1820, l9: 280, height: 4400,
} as const;

/** the gust over the second trip, per setting (Easy gentler: less push, a shorter gust, the same clock) */
export const GUST_45: Record<Setting, { force: number; active: number }> = { normal: { force: 120, active: 2.2 }, easy: { force: 80, active: 1.6 } };

/** a tied net's bundle is drawn with its top on the net's top, its knot at its top centre (netArt.ts): the knot over a net laid `off` */
const knotOf = (n: { x0: number; x1: number; top: number }) => ({ x: (n.x0 + n.x1) / 2, y: n.top + 22 });

/** where each piece stands (x; y where it is not a ledge). Every hole and slit on its net's 32 px cell lines (netLay.ts checks it) */
export const X = {
  width: 17570, spawn: 200, exit: 17270,
  /** 1: the nets' teach, before the first net */
  netSay: 760,
  /** 2: the first net, up the rock (480 over the ground: past any jump) */
  n1: { x0: 1300, x1: 1660, top: 3650, bottom: Y.ground }, rock: [1660, 2400] as const,
  /** 3: the net he hangs on (his spot at its top right), the bundle beside it, the ledge it leads to */
  n2: { x0: 2400, x1: 2720, top: 3360, bottom: Y.ground }, k1Spot: { x0: 2640, x1: 2720, feet: 3430 },
  n3: { x0: 2720, x1: 3040, top: 3110, bottom: 3740 }, l2: [3040, 3800] as const,
  /** 4: the cascade, its two nets (a torn hole in each, under the way across: climbed round, never through, as the toy's), the far ledge */
  fall1: [3900, 5700] as const,
  n4: { x0: 3800, x1: 4760, top: 3080, bottom: Y.ground }, h4: { x0: 4184, x1: 4376, y0: 3272, y1: 3464 },
  n5: { x0: 4760, x1: 5720, top: 3050, bottom: Y.ground }, h5: { x0: 5208, x1: 5368, y0: 3274, y1: 3434 },
  l3: [5720, 6400] as const, scoutSay: 5900,
  /** 5: the scouted net (three holes in the way up), its holds (his hands' points) in order, the ledge at its top */
  n6: { x0: 6400, x1: 7200, top: 2530, bottom: Y.ground },
  h6: [{ x0: 6400, x1: 6592, y0: 2722, y1: 2914 }, { x0: 6720, x1: 6880, y0: 2882, y1: 3042 }, { x0: 6912, x1: 7104, y0: 2530, y1: 2722 }],
  scout: [{ x: 6640, y: 3050 }, { x: 6640, y: 2790 }, { x: 6900, y: 2790 }, { x: 7150, y: 2650 }, { x: 7160, y: 2560 }],
  l4: [7200, 7900] as const, slitSay: 7400,
  /** 6: the slit's net, the slit (its patch box's left at x0 + 32 x 14, top at top + 32: two cells of net past it, so it is a tear IN
   *  the net, not its edge), the far knot's bundle (200 wide: the knot in one upright screen with him at the slit's near edge), the ledge */
  n7: { x0: 7900, x1: 8540, top: 2500, bottom: Y.ground }, slit: { x: 8412, y: 2612, side: -1 as const },
  n8: { x0: 8540, x1: 8740, top: 2250, bottom: 2900 }, l5: [8740, 9500] as const,
  /** 7: down two steps to the trips' floor (a walk off each); trip A (rocks): its net, spot, bundle, rock, the ledge past it */
  step: [9500, 9800, 2700] as const, rocksSay: 9960,
  n10: { x0: 10300, x1: 10600, top: 2760, bottom: Y.trips }, k3Spot: { x0: 10520, x1: 10600, feet: 2830 },
  n11: { x0: 10600, x1: 10920, top: 2510, bottom: Y.trips }, stone: { x: 10690, top: 2000, every: 7.6, warn: 1.2, offset: 3.1 },
  l6: [10920, 11500] as const,
  /** trip B (the chimes): its net, spot, bundle, the gust lane (its floor L6, its chime on L6's end), the rest ledge past it */
  n12: { x0: 11500, x1: 11800, top: 2480, bottom: Y.trips }, k4Spot: { x0: 11720, x1: 11800, feet: 2550 },
  n13: { x0: 11800, x1: 12120, top: 2230, bottom: 2900 }, lane: { x0: 11700, x1: 12120, chime: 11440 },
  /** 8: the rest (on L7): its flag, heart, panel */
  l7: [12120, 13000] as const, restFlag: 12200, restHeart: 12320, panel: 12560,
  /** 9: the tangle: the old netting he climbs to her (a torn hole on his way up, Normal), his spot on the ledge under her knot, which is
   *  in the old netting's top; the net she frees (its bundle above) and the ledge it leads to */
  n14: { x0: 12600, x1: 13000, top: 2020, bottom: Y.l7 }, h14: { x0: 12856, x1: 12984, y0: 2084, y1: 2212 },
  k5: { x: 12960, y: 2060 }, k5Spot: { x0: 12900, x1: 12980, feet: Y.l7 },
  n15: { x0: 13000, x1: 13320, top: 1750, bottom: 2400 }, l8: [13320, 16790] as const,
  /** 10: the last net: three knots, sends and climbs taking turns: M0 from the ledge; her knot frees B1 up to M1; from M1 the next frees
   *  B2 up to M2; from M2 the last frees B3 up to the top. Each net he waits on stands out of a leap's reach of the next. M1 and M2 are
   *  wide (704): his climb across each, to the spot at its far corner, is the time the level needed (castBots r4: the expert 149 s) */
  m0: { x0: 14100, x1: 14420, top: 1420, bottom: Y.l8 }, k6Spot: { x0: 14340, x1: 14420, feet: 1490 },
  b1: { x0: 14420, x1: 14740, top: 1060, bottom: 1620 },
  m1: { x0: 14740, x1: 15444, top: 940, bottom: 1160 }, k7Spot: { x0: 15364, x1: 15444, feet: 1010 },
  b2: { x0: 15444, x1: 15764, top: 580, bottom: 1120 },
  m2: { x0: 15764, x1: 16468, top: 460, bottom: 680 }, k8Spot: { x0: 16388, x1: 16468, feet: 530 },
  b3: { x0: 16468, x1: 16788, top: 210, bottom: 720 },
  /** a catch shelf on the top's cliff face under B3, at its foot, reaching on under M2's end: a slip back off the top's lip after the
   *  vault lands here (a child's leap back with the leaf open came down 40 px short of B3's end, castBots r5), and he takes B3 again
   *  (STAGE-RULES' catch under a high climb: without it the fall was to L8, 1,540 px, castBots r4: 19 of 23 misses). Out of a leap off
   *  M1 (its top's leap reaches 810): B2's knot is still the only way to M2 */
  catch: { x0: 16148, x1: 16788, y: 720 },
  l9: [16788, 17570] as const,
  /** the flags (levels.test: none over 2,300 apart): the rock, L2, L3, L4, the step down, L6, the rest, before the last net, under its
   *  middle (a fall off M1 or M2 lands there), the top */
  flags: [1800, 3700, 5800, 7300, 9600, 11100, 12200, 14000, 15600, 16900],
  /** petals (x, how many, the floor they float over) along the way he goes (petals.test 'spread out': no stretch over 2 screens + 400
   *  without one). On a ledge, or on a net's top corner beside the ledge he takes it from or vaults onto (the level check counts a pickup
   *  by a ledge, levelCheck.ts nearReachable). Never on the cascade's basin, the rock's lane, the gust lane, the tangle's old netting, the
   *  catch shelf or a torn hole. The last net's climb has no ledge beside it: its one is on L8 under its middle, by the flag a fall finds */
  petals: [
    [500, 2, Y.ground], [1650, 1, Y.rock + 14], [2000, 2, Y.rock], [3250, 2, Y.l2], [3900, 1, Y.l2], [5700, 1, Y.l3], [6050, 2, Y.l3],
    [7550, 2, Y.l4], [8900, 2, Y.l5], [10100, 1, Y.trips], [10970, 1, Y.l6], [12440, 1, Y.l7], [13450, 2, Y.l8], [15480, 1, Y.l8],
    [16830, 1, Y.l9], [17090, 1, Y.l9],
  ] as ReadonlyArray<readonly [number, number, number]>,
} as const;

function layout(setting: Setting): DirectLayout {
  const easy = setting === 'easy';
  const ground = (x0: number, x1: number, y: number): Floor => ({ x0, x1, y, style: 'moss_stone' });
  const flagsIn = (x0: number, x1: number, y: number) => X.flags.filter((f) => f >= x0 && f < x1).map((x) => ({ x, floor: y }));
  const net = (r: { x0: number; x1: number; top: number; bottom: number }, more: Partial<NetRow> = {}): NetRow => ({ x0: r.x0, x1: r.x1, top: r.top, bottom: r.bottom, ...more });
  const petalsIn = (x0: number, x1: number) => X.petals.filter(([x]) => x >= x0 && x < x1).map(([x, n, floor]) => ({ x, floor, n, apart: 170 }));
  const beats: Beat[] = [
    {
      name: '1 the start', x0: 0, x1: X.n1.x0,
      petals: petalsIn(0, X.n1.x0),
      floors: [ground(0, X.n1.x0, Y.ground)],
      says: [{ x: X.netSay, text: LINES_45.net, teach: true }],
    },
    {
      name: '2 the first net', x0: X.n1.x0, x1: X.rock[1],
      petals: petalsIn(X.n1.x0, X.rock[1]),
      floors: [ground(X.n1.x0, X.n1.x1, Y.ground), ground(X.rock[0], X.rock[1], Y.rock)],
      nets: [net(X.n1)],
      flags: flagsIn(X.rock[0], X.rock[1], Y.rock),
    },
    {
      name: '3 the first knot', x0: X.rock[1], x1: X.l2[1],
      petals: petalsIn(X.rock[1], X.l2[1]),
      floors: [ground(X.rock[1], X.l2[0], Y.ground), ground(X.l2[0], X.l2[1], Y.l2)],
      nets: [net(X.n2), net(X.n3, { off: true })],
      // (named: its freeing is the moment World 4's wayside line for 4-5 waits on, wayside.ts)
      knots: [{ ...knotOf(X.n3), spot: { ...X.k1Spot }, frees: 1, mesh: true, id: 'first' }],
      flags: flagsIn(X.l2[0], X.l2[1], Y.l2),
    },
    {
      name: '4 the cascade', x0: X.l2[1], x1: X.l3[1],
      petals: petalsIn(X.l2[1], X.l3[1]),
      floors: [ground(X.l2[1], X.l3[0], Y.ground), ground(X.l3[0], X.l3[1], Y.l3)],
      nets: [net(X.n4, { holes: [{ ...X.h4 }] }), net(X.n5, { holes: [{ ...X.h5 }] })],
      cascades: [{ x0: X.fall1[0], x1: X.fall1[1], top: 0, floor: Y.ground }],
      says: [{ x: X.scoutSay, text: LINES_45.scout, teach: true }],
      flags: flagsIn(X.l3[0], X.l3[1], Y.l3),
    },
    {
      name: '5 she scouts', x0: X.l3[1], x1: X.l4[1],
      petals: petalsIn(X.l3[1], X.l4[1]),
      floors: [ground(X.l3[1], X.l4[0], Y.ground), ground(X.l4[0], X.l4[1], Y.l4)],
      nets: [net(X.n6, { holes: X.h6.map((h) => ({ ...h })), scout: X.scout.map((q) => ({ ...q })) })],
      says: [{ x: X.slitSay, text: LINES_45.slit, teach: true }],
      flags: flagsIn(X.l4[0], X.l4[1], Y.l4),
    },
    {
      name: '6 hold it open', x0: X.l4[1], x1: X.l5[1],
      petals: petalsIn(X.l4[1], X.l5[1]),
      floors: [ground(X.l4[1], X.l5[0], Y.ground), ground(X.l5[0], X.l5[1], Y.l5)],
      nets: [net(X.n7), net(X.n8, { off: true })],
      knots: [{ ...knotOf(X.n8), frees: 1, via: 0 }],
      slits: [{ x: X.slit.x, y: X.slit.y, side: X.slit.side, knot: 0 }],
    },
    {
      name: '7 timed trips', x0: X.l5[1], x1: X.l7[0],
      petals: petalsIn(X.l5[1], X.l7[0]),
      floors: [ground(X.step[0], X.step[1], X.step[2]), ground(X.step[1], X.l6[0], Y.trips), ground(X.l6[0], X.l6[1], Y.l6), ground(X.l6[1], X.l7[0], Y.trips)],
      nets: [net(X.n10), net(X.n11, { off: true }), net(X.n12), net(X.n13, { off: true })],
      knots: [
        { ...knotOf(X.n11), spot: { ...X.k3Spot }, frees: 1, mesh: true, timed: true },
        { ...knotOf(X.n13), spot: { ...X.k4Spot }, frees: 3, mesh: true, timed: true },
      ],
      rocks: [{ x: X.stone.x, floor: Y.trips, top: X.stone.top, every: X.stone.every, warn: X.stone.warn, offset: X.stone.offset }],
      gusts: [{ x0: X.lane.x0, x1: X.lane.x1, floor: Y.l6, dir: 1, chimes: [X.lane.chime], ...GUST_45[setting] }],
      says: [{ x: X.rocksSay, text: LINES_45.rocks, teach: true }],
      flags: [...flagsIn(X.step[0], X.step[1], X.step[2]), ...flagsIn(X.l6[0], X.l6[1], Y.l6)],
      hearts: [{ x: X.l6[0] + 260, floor: Y.l6 }],
    },
    {
      name: '8 the rest', x0: X.l7[0], x1: X.n14.x0,
      petals: petalsIn(X.l7[0], X.n14.x0),
      floors: [ground(X.l7[0], X.n14.x0, Y.l7)],
      flags: [{ x: X.restFlag, floor: Y.l7 }], hearts: [{ x: X.restHeart, floor: Y.l7 }],
      panels: [{ id: PANEL_45, x: X.panel, floor: Y.l7 }],
    },
    {
      name: '9 the tangle', x0: X.n14.x0, x1: X.l8[0],
      petals: petalsIn(X.n14.x0, X.l8[0]),
      floors: [ground(X.n14.x0, X.l8[0], Y.l7)],
      nets: [net(X.n14, easy ? {} : { holes: [{ ...X.h14 }] }), net(X.n15, { off: true })],
      // (`mesh`: his spot is the old netting's foot (on L7, inside N14's box), so the knot is a NET knot and asks with the net knot's teach,
      //  already said at the first knot: one knot card a stage. As a ground knot it said the vine's 'Tied too high for you!', lines trace run2)
      knots: [{ x: X.k5.x, y: X.k5.y, spot: { ...X.k5Spot }, frees: 1, snag: true, mesh: true, id: 'tangle' }],
    },
    {
      name: '10 the last net', x0: X.l8[0], x1: X.l8[1],
      petals: petalsIn(X.l8[0], X.l8[1]),
      floors: [ground(X.l8[0], X.l8[1], Y.l8), { x0: X.catch.x0, x1: X.catch.x1, y: X.catch.y, style: 'moss_stone', thin: 40 }],
      nets: [net(X.m0), net(X.b1, { off: true }), net(X.m1), net(X.b2, { off: true }), net(X.m2), net(X.b3, { off: true })],
      knots: [
        { ...knotOf(X.b1), spot: { ...X.k6Spot }, frees: 1, mesh: true },
        { ...knotOf(X.b2), spot: { ...X.k7Spot }, frees: 3, mesh: true },
        { ...knotOf(X.b3), spot: { ...X.k8Spot }, frees: 5, mesh: true },
      ],
      flags: flagsIn(X.l8[0], X.l8[1], Y.l8), hearts: [{ x: X.l8[0] + 400, floor: Y.l8 }],
    },
    {
      name: '11 the exit', x0: X.l9[0], x1: X.width,
      petals: petalsIn(X.l9[0], X.width),
      floors: [ground(X.l9[0], X.l9[1], Y.l9)],
      flags: flagsIn(X.l9[0], X.l9[1], Y.l9),
    },
  ];
  // (Easy: a heart by every flag that has none near it, easyMode.test.ts, as 4-2's)
  if (easy) for (const b of beats) for (const f of b.flags ?? []) {
    if (!(b.hearts ?? []).some((h) => Math.abs(h.x - f.x) < 200 && h.floor === f.floor)) b.hearts = [...(b.hearts ?? []), { x: f.x + 110, floor: f.floor }];
  }
  return { width: X.width, height: Y.height, spawn: { x: X.spawn, floor: Y.ground }, exit: { x: X.exit, floor: Y.l9 }, beats };
}

export const LEVEL_45: DirectLevel = { id: '4-5', layouts: [{ normal: layout('normal'), easy: layout('easy') }] };
