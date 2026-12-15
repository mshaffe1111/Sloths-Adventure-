/**
 * 4-2 "First Glide" (The Falls; World 4's second stage; the lead's mix, reference/design/v2/w4-mix.md "4-2 The Falls", Matt's pick): the
 * whole level, hand-made. One idea: "the one where you walk past the gaps you can't cross, a feather shows you how, and then every gap you
 * walked past is a way across". A loop (DirectLayout.flagsMet: the flags carry the order he meets them in):
 *
 *   1 the low path   east along the foot of the sky-tall falls, under the high path and its three gaps (too wide for any jump); the
 *                    kit's own leaf lesson on screen long before the first gap
 *   2 the feather    as he nears the first moss hollow a feather lets go ahead of him and drifts down across it onto the far side; Dot:
 *                    "I've got you."; the step-off, the leaf's first time; 'falls.feather' where the feather lies, he beside it, and
 *                    'falls.sovereign' on, a fall behind
 *   3 the hollows    a wider one, then a real gap, each over soft moss with a vine back up (never a life)
 *   4 the first gust a tailwind on flat moss, its chime swinging first; no gap
 *   5 the vine up    the low road ends at rock; a vine up to the high path, where a plain rock fence stands at the first gap's lip
 *   6 the way back   west along the high path: every gap he walked under is now a door; Dot flies the first one ahead of him, once, from
 *                    the fence (the launch); a miss lands soft on the low road and goes round by the vine
 *   7 the spray      (optional, the grown-up's route) at the high path's west end a fall lands in a moss basin; spray off its foot lifts a
 *                    held leaf to the highest ledge: World 4's keepsake, half a pink ribbon; a vine back out of the basin
 *   8 the top        a vine up to the top of the falls, and east along it over more doors to the last gap and the exit
 *
 * This file IS the level. The mechanics are the engine's own FROZEN pieces (ENG-42A, ENG-W4): the drifting feather
 * (pieces/featherPiece.ts), the falls and the spray lift (pieces/fallsPiece.ts), the gust and its chimes (zones.ts, w4Kit.ts), Dot's show
 * (pieces/showPiece.ts), the in-stage panel (stagePanel.ts). Its shapes are the toys', flown: the feather and the panels (4-84,
 * featherHarness.ts), the leaf over moss hollows (4-85, leafHarness.ts: every far side 60 px under its near side, the bots read it), the
 * spray lift (4-86), the first gust (4-87) and the way back (4-89, backHarness.ts: the shelves stepping 60 down westward, a miss down onto
 * the low road).
 *
 * The words: the two panels by id (storyStage.ts STAGE_PANELS, never retyped); Dot's line is ONE row in dotLinesData.ts ('say.4-2.got');
 * the leaf's lesson is the kit's own (leafHarness.ts LEAF_TEACH, the game's 'Learn: the leaf' touch wording). directLevel42.test.ts holds
 * them verbatim.
 */
import type { Beat, DirectLayout, DirectLevel, Floor, Setting } from './lay.ts';
import { DOT_LINES } from '../dotLinesData.ts';
import { LEAF_TEACH } from './leafHarness.ts';

/** the level's lines by their dotLinesData id (the lead's words, 12-14: a change is a text edit in that one row) */
export const LINE_IDS_42 = { got: 'say.4-2.got' } as const;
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
const HOLLOW = { deep: 250, vineIn: 30 } as const;
/** a top door's soft catch: this far under its far side (past a double jump up: the door still needs the leaf), its vine back up the near wall;
 *  it reaches TOP_CATCH_PAST beyond the far edge (a glide that just misses the far shelf drops past the edge: the kid fell to the low road) */
export const TOP_CATCH = 220;
export const TOP_CATCH_PAST = 120;

/**
 * The floors (y of a top). LOW: the low road; its hollows' far sides step 60 down each. The high path, east to west, H[0] (the vine top)
 * to H[3], each under the last (the leaf's gaps are crossed going west): H[1] 190 under the fence's top (gap A is launched from it), then 60
 * a step. TOP: the top of the falls, its doors stepping 60 down going
 * east; every stretch of it at least 240 over what stands under it (the fence's top included: over a double jump's flown climb, 214, the
 * first probe's skip). Its doors step 60 down (4-85's step), each over a soft catch TOP_CATCH under its far side (a vine back up its near wall), every
 * catch at least 230 over the high path under it, and no door east of 12,500 (over the rock and the vine top a catch would be in a
 * jump's reach from below; a catch over gap A's landing on H[1] drew every tier bot into jumping for it). The keepsake's ledge is the highest, 120 over the top's west end (out of a jump and a glide from it)
 */
export const Y = {
  low: 1620, far: [1680, 1740, 1800, 1860, 1920] as const,
  high: [1100, 1210, 1270, 1330] as const,
  top: [460, 520, 580, 640, 700, 760] as const,
  keep: 340, basin: 1580, height: 2400,
} as const;

/** where each piece stands (x, Normal; Easy moves only what EASY names) */
export const X = {
  width: 14500, spawn: 1150, exit: 14150,
  /** 7: the keepsake's rock (its top the keepsake ledge), the basin, the rock column at the high path's west end (the low road's west wall),
   *  the vine back out of the basin up the column's face */
  keepRock: [0, 400] as const, basin: [400, 760] as const, column: [760, 900] as const, basinVine: 736, keepsake: 220,
  /** the spray: its column in the basin (clear of both walls), its top this far over the keepsake ledge (4-86: 140); the fall over it */
  spray: [420, 710] as const, sprayOver: 140, fall: [380, 780] as const,
  /** 8: the kids' vine up from the high path's west end to the top (24 before the top's west end) */
  topVine: 1000,
  /** 1: the leaf's lesson */
  teach: 1250,
  /** the three gaps above, west to east: C (H[3]..H[2]), B (H[2]..H[1]), A (H[1]..H[0]); each [west edge, east edge] on Normal */
  gapC: [1700, 2100] as const, gapB: [7600, 8000] as const, gapA: [13200, 13600] as const,
  /** 2-3: the moss hollows (near edge, Normal width): the step-off, a wider one, a real gap (4-85's 260 / 360, and its 480 less 20:
   *  the kid landed 20 short of 480 four times running from the vine's top), and one more real
   *  gap the second gust carries him over, and a last wider one before the rock */
  hollows: [{ at: 2700, w: 260 }, { at: 4600, w: 360 }, { at: 6200, w: 460 }, { at: 9600, w: 460 }, { at: 11600, w: 360 }] as const,
  /** 2: the feather: let go as he passes `let`, from over the step-off's near edge, `up` over his feet; it lands `land` past the far
   *  edge. Dot's line `got` before the edge */
  feather: { let: 2500, up: 200, land: 90 }, got: 150,
  /** the panels: 'falls.feather' this far past where the feather lies (he beside it, never on it: 4-84's 130), 'falls.sovereign' further
   *  on, the fall behind it */
  beside: 130, sovereign: 3500, fall2: [3650, 3950] as const,
  /** 4: the gusts (tailwinds, east), each its chime 40 before its lane: the first on flat moss (no gap), the second over hollow 4, the
   *  third on the run to the rock */
  gusts: [{ chime: 7160, lane: [7200, 8400] }, { chime: 9160, lane: [9200, 10400] }, { chime: 12360, lane: [12400, 13600] }] as const,
  /** 5: the rock where the low road ends (its top the high path's east end), the vine up its face */
  rock: 14000, vine: 13976,
  /** the fence: on H[0] at gap A's east lip, this wide and this tall (waist-high) */
  fence: { w: 80, h: 80 },
  /** Dot's show: from the fence's top to this far short of gap A's west edge, on H[1] */
  showLand: 90,
  /** 8: the top's doors going east (near edge, Normal width), the last one the last gap; a tailwind between the second and the third */
  topGaps: [{ at: 3400, w: 340 }, { at: 5400, w: 340 }, { at: 7800, w: 340 }, { at: 10000, w: 340 }, { at: 12000, w: 380 }] as const,
  topGust: { chime: 6260, lane: [6300, 7400] },
} as const;

/** Easy (never harder in any number): every gap narrower by this, the landing side wider by the same (the shelf he lands on reaches further) */
export const EASY = { gap: 40, gapA: 15, hollow: 20, top: 40 } as const;
// (gap A is crossed from the fence's top, 190 over the far shelf: a double jump reaches 377 px there (physics.ts reachJump), so Easy takes
//  only 15 off its 400 and it stays the leaf's; a step off the fence's edge with the leaf open sinks about 0.45 px a px (the bots' flown
//  glides), so its 190 carries him about 420 px: the far shelf is H[1], 110 under H[0], for that)

const ground = (x0: number, x1: number, y: number): Floor => ({ x0, x1, y, style: 'moss_stone' });
const shelf = (x0: number, x1: number, y: number): Floor => ({ x0, x1, y, style: 'moss_stone', thin: THIN });
const f = (x: number, floor: number) => ({ x, floor });

/** the hollows as laid on a setting: near edge, far edge, near floor, far floor, the hollow's floor */
export function hollows42(s: Setting): Array<{ x0: number; x1: number; near: number; far: number; hollow: number }> {
  const e = s === 'easy' ? EASY.hollow : 0;
  return X.hollows.map((h, i) => ({ x0: h.at, x1: h.at + h.w - e, near: i ? Y.far[i - 1] : Y.low, far: Y.far[i], hollow: Y.far[i] + HOLLOW.deep }));
}
/** the three gaps above as laid on a setting (west edge, east edge), C, B, A: Easy moves each west shelf's east end east (a wider landing) */
export function gaps42(s: Setting): { C: [number, number]; B: [number, number]; A: [number, number] } {
  const e = s === 'easy' ? EASY.gap : 0;
  const a = s === 'easy' ? EASY.gapA : 0;
  return { C: [X.gapC[0] + e, X.gapC[1]], B: [X.gapB[0] + e, X.gapB[1]], A: [X.gapA[0] + a, X.gapA[1]] };
}
/** the top's gaps as laid on a setting (near edge, far edge, near floor, far floor): Easy moves each far shelf's west end west */
export function topGaps42(s: Setting): Array<{ x0: number; x1: number; near: number; far: number }> {
  const e = s === 'easy' ? EASY.top : 0;
  return X.topGaps.map((g, i) => ({ x0: g.at, x1: g.at + g.w - e, near: Y.top[i], far: Y.top[i + 1] }));
}

function layout(s: Setting): DirectLayout {
  const easy = s === 'easy';
  const H = hollows42(s);
  const G = gaps42(s);
  const T = topGaps42(s);
  const [h1, h2, h3, h4, h5] = H;
  // (the flags stand where Normal's do on both settings: Easy has every Normal flag)
  const N = hollows42('normal');
  const fenceTop = Y.high[0] - X.fence.h;
  const [g1, g2, g3] = X.gusts;
  // (the flags, in the order he meets them; Easy: a heart by every flag, Normal: one at the vine top and one at the top's start)
  const flags = {
    low: [f(1500, Y.low)],
    panels: [f(X.sovereign + 300, h1.far)],
    hollows: [f(N[1].x1 + 200, h2.far), f(N[2].x1 + 200, h3.far)],
    gusts: [f(g1.lane[1] + 200, h3.far), f(N[3].x1 + 300, h4.far), f(N[4].x1 + 300, h5.far), f(g3.lane[1] + 150, h5.far)],
    vineTop: [f(X.rock + 150, Y.high[0])],
    back: [f(X.gapA[0] - 400, Y.high[1]), f(X.gapA[0] - 2200, Y.high[1]), f(X.gapB[1] + 2000, Y.high[1]), f(X.gapB[1] + 300, Y.high[1]), f(X.gapB[0] - 400, Y.high[2]), f(X.gapB[0] - 2200, Y.high[2]), f(X.gapC[1] + 1500, Y.high[2]), f(X.gapC[1] + 300, Y.high[2]), f(X.gapC[0] - 200, Y.high[3])],
    top: [f(X.topVine + 300, Y.top[0]), ...X.topGaps.slice(0, -1).map((g, i) => f(g.at + g.w + 300, T[i].far)), f(T.at(-1)!.x0 - 250, T.at(-1)!.near), f(X.exit - 250, T.at(-1)!.far)],
  };
  const hearts = (q: Array<{ x: number; floor: number }>, normal = false) => (easy || normal ? q.map((h) => ({ x: h.x + 60, floor: h.floor })) : []);
  const hollowFloor = (h: (typeof H)[number]): Floor => ground(h.x0, h.x1, h.hollow);
  const hollowVine = (h: (typeof H)[number]) => ({ x: h.x0 + HOLLOW.vineIn, top: h.near, bottom: h.hollow });
  const gust = (g: { chime: number; lane: readonly [number, number] }, floor: number) => ({ x0: g.lane[0], x1: g.lane[1], floor, dir: 1 as const, chimes: [g.chime] });
  const topAt = (x: number) => { let y: number = Y.top[0]; for (const g of T) if (x >= g.x1) y = g.far; return y; };
  return {
    width: X.width, height: Y.height, spawn: { x: X.spawn, floor: Y.low }, exit: { x: X.exit, floor: T.at(-1)!.far }, flagsMet: true,
    beats: [
      {
        name: '1 the low path', x0: X.column[1], x1: h1.x0,
        floors: [ground(X.column[1], h1.x0, Y.low)],
        says: [{ x: X.teach, text: LINES_42.teach, teach: true }],
        flags: flags.low, hearts: hearts(flags.low),
      },
      {
        name: '2 the feather and the step-off', x0: h1.x0, x1: h2.x0,
        floors: [hollowFloor(h1), ground(h1.x1, h2.x0, h1.far)],
        climbs: [hollowVine(h1)],
        feathers: [{ x: X.feather.let, from: { x: h1.x0, y: Y.low - X.feather.up }, to: { x: h1.x1 + X.feather.land, floor: h1.far } }],
        says: [{ x: h1.x0 - X.got, text: LINES_42.got, story: 'Dot' }],
        panels: [{ id: PANEL_IDS_42[0], x: h1.x1 + X.feather.land + X.beside, floor: h1.far }, { id: PANEL_IDS_42[1], x: X.sovereign, floor: h1.far }],
        cascades: [{ x0: X.fall2[0], x1: X.fall2[1], top: 0, floor: h1.far }],
        flags: flags.panels, hearts: hearts(flags.panels),
      },
      {
        name: '3 the hollows', x0: h2.x0, x1: h3.x1,
        floors: [hollowFloor(h2), ground(h2.x1, h3.x0, h2.far), hollowFloor(h3)],
        climbs: [hollowVine(h2), hollowVine(h3)],
        flags: flags.hollows, hearts: hearts(flags.hollows),
      },
      {
        name: '4 the gusts and the last hollow', x0: h3.x1, x1: X.rock,
        floors: [ground(h3.x1, h4.x0, h3.far), hollowFloor(h4), ground(h4.x1, h5.x0, h4.far), hollowFloor(h5), ground(h5.x1, X.rock, h5.far)],
        climbs: [hollowVine(h4), hollowVine(h5)],
        gusts: [gust(g1, h3.far), gust(g2, h3.far), gust(g3, h5.far)],
        flags: flags.gusts, hearts: hearts(flags.gusts),
      },
      {
        name: '5 the vine up and the fence', x0: X.rock, x1: X.width,
        floors: [
          ground(X.rock, X.width, Y.high[0]),
          shelf(G.A[1], X.rock, Y.high[0]),
          // (the fence: a plain waist-high rock wall at gap A's east lip, standing on the shelf)
          { x0: G.A[1], x1: G.A[1] + X.fence.w, y: fenceTop, style: 'moss_stone', thin: X.fence.h },
        ],
        climbs: [{ x: X.vine, top: Y.high[0], bottom: h5.far }],
        flags: flags.vineTop, hearts: hearts(flags.vineTop, true),
      },
      {
        name: '6 the way back', x0: X.column[1], x1: G.A[1],
        floors: [shelf(G.B[1], G.A[0], Y.high[1]), shelf(G.C[1], G.B[0], Y.high[2]), shelf(X.column[1], G.C[0], Y.high[3])],
        // (Dot flies gap A ahead of him once, from the fence's top to where he will land)
        shows: [{ x: G.A[1] + X.fence.w / 2, floor: fenceTop, to: { x: G.A[0] - X.showLand, floor: Y.high[1] } }],
        flags: flags.back, hearts: hearts(flags.back),
      },
      {
        name: '7 the spray (the grown-up\'s route)', x0: 0, x1: X.column[1],
        floors: [ground(X.keepRock[0], X.keepRock[1], Y.keep), ground(X.basin[0], X.basin[1], Y.basin), ground(X.column[0], X.column[1], Y.high[3])],
        climbs: [{ x: X.basinVine, top: Y.high[3], bottom: Y.basin }],
        cascades: [{ x0: X.fall[0], x1: X.fall[1], top: 0, floor: Y.basin }],
        sprays: [{ x0: X.spray[0], x1: X.spray[1], top: Y.keep - X.sprayOver, floor: Y.basin }],
        finds: [{ id: 'w4_keepsake', x: X.keepsake, floor: Y.keep }],
      },
      {
        name: '8 the top', x0: X.topVine, x1: X.width,
        floors: [
          shelf(X.topVine + 24, T[0].x0, Y.top[0]),
          ...T.map((g, i) => shelf(g.x1, i + 1 < T.length ? T[i + 1].x0 : X.width, g.far)),
          // (a soft catch under every door, a vine back up its near wall: a miss costs a climb, never the way round)
          ...T.map((g) => shelf(g.x0, g.x1 + TOP_CATCH_PAST, g.far + TOP_CATCH)),
        ],
        climbs: [{ x: X.topVine, top: Y.top[0], bottom: Y.high[3] }, ...T.map((g) => ({ x: g.x0 + HOLLOW.vineIn, top: g.near, bottom: g.far + TOP_CATCH }))],
        gusts: [gust(X.topGust, topAt(X.topGust.chime))],
        flags: flags.top, hearts: hearts(flags.top, true).filter((_, i) => easy || i === 0),
      },
    ],
  };
}

export const LEVEL_42: DirectLevel = { id: '4-2', layouts: [{ normal: layout('normal'), easy: layout('easy') }] };
