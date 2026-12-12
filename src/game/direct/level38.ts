/**
 * 3-8 "Throw the Light" (the map's "throw the glow-bead up, then follow the light"): the whole level, hand-made (the board's
 * recommendation, reference/design/v2/3-8.md section 6, with the lead's cut, 12-11: Pitch 1's spine, Pitch 3's cradle and the miss that
 * rolls back). One idea: "the one where you throw the glow-bead up into the dark, it lands on a ledge only its light shows, and you follow
 * it up". One glow-bead in his hands, a new job for it each beat.
 *
 * This file IS the level: every floor, light-only ledge, cradle, gate, eye pair, flag, heart and line stands where it is written here, the
 * same on every play. direct/lay.ts turns the rows into the engine's stage; the mechanics are the engine's own, FROZEN pieces (the
 * glow-bead, its toss and throw, the roll home: puzzleKit.ts ITEM.bead, puzzlePlay.ts; the cradle and its latching gate; the light-only
 * ledge; the eye pairs that leave in a kit light: eyes.ts `lit`; the builder's toss check: beadCheck.ts). Its geometry is the toys',
 * flown: the bead hall's stair and pit (direct/beadHarness.ts, 3-83), the shaft hall's eight ledges (direct/shaftHarness.ts, 3-82).
 *
 * ONE bead room from the drip to the shaft's top gate (the lead's ruling 1, DIRECT-38 plan): the bead is the same bead all the way, and a
 * respawn at any flag rolls it home to him (puzzlePlay.ts onRespawn: every flag is inside the room).
 *
 * The words are the lead's (decided under Matt's 12-11 hand-over): each is ONE row in dotLinesData.ts (by id, LINE_IDS_38), read here;
 * directLevel38.test.ts holds them verbatim.
 */
import type { Beat, DirectLayout, DirectLevel, Floor, Setting } from './lay.ts';
import { DOT_LINES } from '../dotLinesData.ts';

/** the floors (y of a top): the drip's ground; the shelf (a toss stair up, 280); the shelf past pit D (50 over the first, its ledges'
 *  height: a throw never has to come DOWN off a ledge onto a lower lip, and he never carries the bead down a step); the high shelf, the
 *  shaft's foot (a second toss stair, 280); the shaft's top (nine rises over it); the last shelf past pit F (140 over the top). No solid
 *  step on the way is one he can double-jump: he would leave the bead below him (a bead under him never rolls home: BEAD.high is over him) */
export const Y = { low: 2900, sh1: 2620, sh2: 2570, sh2b: 2290, sh3: 2010, top: 2010 - 9 * 140, top2: 2010 - 10 * 140, height: 3200 } as const;
/** the shaft's ledges: each RISE over the last (a double jump; a toss lands +111 ahead at this rise), STEP across, W wide (3-82's) */
export const SHAFT = { base: 13790, rise: 140, step: 150, w: 140 } as const;
const COLS = [0, -1, -2, -3, -2, -1, 0, 1].map((k) => SHAFT.base + k * SHAFT.step);

/** the level's lines by their dotLinesData id (the lead's words, 12-11: a change is a text edit in that one row) */
export const LINE_IDS_38 = {
  start: 'say.3-8.start', bead: 'say.3-8.bead', cradle: 'say.3-8.cradle', toss: 'say.3-8.toss',
  throw: 'say.3-8.throw', miss: 'say.3-8.miss', blink: 'say.3-8.blink', shaft: 'say.3-8.shaft', shaftPokey: 'say.3-8.shaft.pokey', out: 'say.3-8.out',
} as const;
const line = (id: string): string => {
  const r = DOT_LINES.find((q) => q[0] === id);
  if (!r?.[5]) throw new Error(`3-8: no line '${id}' in dotLinesData.ts`);
  return r[5];
};
export const LINES_38 = Object.fromEntries(Object.entries(LINE_IDS_38).map(([k, id]) => [k, line(id)])) as Record<keyof typeof LINE_IDS_38, string>;

/** where each piece stands (x), beat by beat: the tests and the stills read them here */
export const X = {
  width: 17240, spawn: 160, exit: 16940,
  /** beat 1: the dark starts; one eye pair, far back; the drip */
  dark: 500, sayStart: 450, eyes1: 1000, drip: 1250,
  /** beat 2: the cradle on flat moss (the bead SET DOWN into it latches it) and its gate, the way on; her line before it */
  sayCradle: 2250, cradle1: 2600, gate1: 2800,
  /** beat 3: the cliff to the shelf, the one ledge on its face (a toss from the floor, a toss from the ledge onto the shelf) */
  sayToss: 3050, cliff1: 3400, tossLedge: { x: 3290, y: Y.low - 140 },
  /** beat 4: the soft dip (soft water, one ledge); pit A (deadly, two ledges: the bead hall's pit); pit B (one ledge, 130 px gaps); pit D,
   *  the rising pit (three ledges 50 over the shelf, its far lip the next shelf at their height: a throw lands +230 up onto the first,
   *  +286 along them) */
  sayThrow: 3650, soft1: [4100, 4380] as const, soft1Ledge: 4240, pitA: [5200, 5840] as const, pitALedges: [5400, 5640] as const,
  pitB: [6400, 6780] as const, pitBLedge: 6590,
  pitD: [7900, 8680] as const, pitDLedges: [{ x: 8020, y: Y.sh2 }, { x: 8260, y: Y.sh2 }, { x: 8500, y: Y.sh2 }] as const,
  /** beat 5: the breather: a heart after the pits, a flag; a soft dip whose one ledge lies under an eye pair (a bead there sends it away);
   *  her line past it */
  /** World 3's book (finds.ts w3_book, hidden: a photo album in a fern): in the breather, by a fern, past the heart */
  fern: 9800, book: 9880,
  /** pit J, the climb over the pit (the end of beat 4): from the lip a toss up onto a ledge hung 140 over the pit, a toss up again onto
   *  one 140 higher, then a throw across to the far shelf at that height (sh2b): two rises a double jump each, over a deadly pit */
  pitJ: [8900, 9340] as const, pitJLedges: [{ x: 9000, y: Y.sh2 - 140 }, { x: 9150, y: Y.sh2 - 280 }] as const,
  heart: 8790, soft2: [10500, 10760] as const, soft2Ledge: 10630, eyes2: { x: 10630, y: Y.sh2b - 190 }, sayBlink: 10860,
  /** beat 6, every job once more in a new order. The twist: pit C, 400 px (past any jump), the cradle on a rock island in it (only a
   *  throw reaches it: from the near lip a throw comes down through its mouth, ENG-38B's ~263 px at mouth height; a throw past it falls in
   *  the pit and rolls home), one light-only ledge between the lip and the island (shown by a landed bead, and by the cradle's own glow
   *  once it is latched), the island 120 wide (the cradle on its left part: a kid lands beside it), the far floor 55 past it, the cradle's gate on it (the way on). Then the second toss stair (a ledge on
   *  the cliff's face, then the high shelf) and pit E on the high shelf (three ledges) */
  pitC: [11000, 11400] as const, island: [11225, 11345] as const, cradle2: 11265,
  pitCLedge: 11140, gate2: 11490,
  cliff2: 12050, tossLedge2: { x: 11940, y: Y.sh2b - 140 }, pitE: [12450, 13170] as const, pitELedges: [12570, 12810, 13050] as const,
  /** beat 7: the shaft: Dot's line at its foot, Pokey's after; the eight ledges (SHAFT); the top's rock from shelf0; two eye pairs on
   *  its dark left side (each leaves as the bead lights the span under it: ledge 3, ledge 5); the painted shaft behind it */
  sayShaft: 13350, sayShaftPokey: 13450, shelf0: SHAFT.base + SHAFT.step + SHAFT.w / 2 + 20,
  eyesShaft: [{ x: 13240, y: Y.sh3 - 380 }, { x: 13360, y: Y.sh3 - 980 }] as const, shaftWall: 13640,
  /** beat 8: the top: pit F, two jobs at once: a toss up onto the ledge hung over it (140 over the top), then a throw across from that
   *  ledge to the last shelf (as high as the ledge); the last cradle and its gate (the room's way on). Beat 9: Pokey's line, the exit */
  /** beat 8, pit H, the long ledge: one ledge 300 wide in it: a throw out onto it, carried along it (a shown ledge stays under his feet),
   *  a throw on from its far end */
  pitH: [14290, 14790] as const, pitHLedge: { x: 14540, w: 300 },
  pitF: [15290, 15590] as const, pitFLedge: 15410, cradle3: 16090, gate3: 16340, sayOut: 16640,
  /** flags every 1,500-1,900 px of path (a climb counts as path: pathLen), each by a hard part; one just before the shaft, one at its
   *  top. Easy: a heart by each, on a floor (120 past it, or 120 before where past it is a pit or a gate) */
  flags: [1500, 3200, 4600, 6200, 7840, 9400, 10920, 12390, 13900, 14200, 15700] as const,
  easyHearts: [1620, 3080, 4480, 6080, 7720, 9520, 10800, 12270, 13780, 14100, 15820] as const,
  /** PETAL ROWS (x of the first, how many; 170 apart) on the main floors only: never over a pit, a soft dip or a ledge only a bead throw
   *  shows; clear of every flag, heart, cradle, gate and the drip; no petal-free stretch over ~1,500 px (petals.test 'spread out': two
   *  screens). A small reward on the breather and on the shrine's shelf */
  petals: [[400, 1], [700, 3], [1850, 3], [2950, 1], [3550, 3], [4760, 3], [5950, 1], [6300, 1], [6900, 3], [7450, 2], [8710, 1],
    [9650, 1], [10100, 3], [11600, 3], [12150, 1], [13250, 3], [14850, 3], [15960, 1], [16450, 3]] as const,
} as const;

/** the shaft's ledges (middle x, top y), from the foot */
export const SHAFT_LEDGES = COLS.map((x, k) => ({ x, y: Y.sh3 - SHAFT.rise * (k + 1), w: SHAFT.w }));

/** how far along his path x is (px): across, plus every climb before it (the two toss stairs, the shaft) */
export function pathLen(x: number): number {
  return x + (x >= X.cliff1 ? Y.low - Y.sh1 : 0) + (x >= X.pitD[1] ? Y.sh1 - Y.sh2 : 0) + (x >= X.pitJ[1] ? Y.sh2 - Y.sh2b : 0) + (x >= X.cliff2 ? Y.sh2b - Y.sh3 : 0) + (x >= X.shelf0 ? Y.sh3 - Y.top : 0) + (x >= X.pitF[1] ? Y.top - Y.top2 : 0);
}

/** the floor under x on the main path (y): what the flags, hearts and petals stand on */
export function pathY(x: number): number {
  if (x < X.cliff1) return Y.low;
  if (x < X.pitD[1]) return Y.sh1;
  if (x < X.pitJ[1]) return Y.sh2;
  if (x < X.cliff2) return Y.sh2b;
  if (x < X.shelf0) return Y.sh3;
  if (x < X.pitF[1]) return Y.top;
  return Y.top2;
}

function layout(s: Setting): DirectLayout {
  const fl = (x0: number, x1: number, y: number, more: Partial<Floor> = {}): Floor => ({ x0, x1, y, style: 'moss_stone', ...more });
  const at = (x: number) => ({ x, floor: pathY(x) });
  const ledge = (x: number, y: number, w = 120) => ({ x, y, w });
  const beats: Beat[] = [
    {
      name: '1 lights out', x0: 0, x1: 1500,
      // (one ground from the start to the first cliff: the drip and the first cradle stand on it)
      floors: [fl(0, X.cliff1, Y.low)],
      dark: [
        { x0: X.dark, x1: X.cliff1, floor: Y.low },
        { x0: X.cliff1 - 400, x1: X.pitD[1] + 100, floor: Y.sh1 },
        { x0: X.pitD[1] - 100, x1: X.pitJ[1] + 100, floor: Y.sh2 },
        { x0: X.pitJ[0] - 100, x1: X.pitJ[1] + 100, floor: Y.sh2 - 300 },
        { x0: X.pitJ[1] - 100, x1: X.cliff2 + 100, floor: Y.sh2b },
        { x0: X.cliff2 - 100, x1: X.shelf0 + 100, floor: Y.sh3 },
        { x0: X.cliff2 - 100, x1: X.shelf0 + 100, floor: Y.sh3 - 520 },
        { x0: X.cliff2 - 100, x1: X.shelf0 + 100, floor: Y.sh3 - 1040 },
        { x0: X.shelf0 - 100, x1: X.width, floor: Y.top },
        { x0: X.pitF[0], x1: X.width, floor: Y.top2 },
      ],
      eyes: [{ x: X.eyes1, y: Y.low - 250 }],
      // (ONE room, the whole level (the lead's ruling 1): the drip, every light-only ledge, the three cradles; the way on is the last gate.
      //  Its box holds every floor, the water under the pits, and every flag, so a respawn anywhere rolls the bead home to him)
      beads: [{
        drip: { x: X.drip, floor: Y.low }, x0: 300, x1: X.width - 100, up: Y.low - Y.top2 + 280, down: 200,
        say: LINES_38.bead,
        // (the first time a bead he threw or tossed is lost and rolls home: the kit's RoomTips.roll, ENG-38B; the lead's ruling 2)
        rolled: LINES_38.miss,
        ledges: [
          ledge(X.tossLedge.x, X.tossLedge.y),
          ledge(X.soft1Ledge, Y.sh1), ...X.pitALedges.map((x) => ledge(x, Y.sh1)), ledge(X.pitBLedge, Y.sh1), ...X.pitDLedges.map((q) => ledge(q.x, q.y)), ...X.pitJLedges.map((q) => ledge(q.x, q.y)),
          ledge(X.soft2Ledge, Y.sh2b), ledge(X.pitCLedge, Y.sh2b, 100), ledge(X.tossLedge2.x, X.tossLedge2.y), ...X.pitELedges.map((x) => ledge(x, Y.sh3)),
          ...SHAFT_LEDGES,
          ledge(X.pitHLedge.x, Y.top, X.pitHLedge.w), ledge(X.pitFLedge, Y.top2),
        ],
        cradles: [
          { x: X.cradle1, floor: Y.low, gate: { x: X.gate1 } },
          { x: X.cradle2, floor: Y.sh2b, gate: { x: X.gate2 } },
          { x: X.cradle3, floor: Y.top2, gate: { x: X.gate3 } },
        ],
      }],
      says: [{ x: X.sayStart, text: LINES_38.start, story: 'Dot' }],
    },
    {
      name: '2 set it down', x0: 1500, x1: 3000,
      // (the opening's lines, the lead's ruling 5:11 PM: one card each, so her queue says each before its thing)
      says: [{ x: X.sayCradle, text: LINES_38.cradle, story: 'Dot' }],
    },
    {
      name: '3 toss up', x0: 3000, x1: 3700,
      floors: [fl(X.cliff1, X.soft1[0], Y.sh1)],
      says: [{ x: X.sayToss, text: LINES_38.toss, story: 'Dot' }],
    },
    {
      name: '4 throw forward', x0: 3700, x1: 9500,
      floors: [fl(X.soft1[1], X.pitA[0], Y.sh1), fl(X.pitA[1], X.pitB[0], Y.sh1), fl(X.pitB[1], X.pitD[0], Y.sh1)],
      softWater: [{ x0: X.soft1[0], x1: X.soft1[1], back: { x: X.soft1[0] - 100, floor: Y.sh1 } }],
      says: [{ x: X.sayThrow, text: LINES_38.throw, story: 'Dot' }],
    },
    {
      name: '5 breather', x0: 9500, x1: 10950,
      floors: [fl(X.pitD[1], X.pitJ[0], Y.sh2), fl(X.pitJ[1], X.soft2[0], Y.sh2b), fl(X.soft2[1], X.pitC[0], Y.sh2b)],
      hearts: [{ x: X.heart, floor: Y.sh2 }],
      ferns: [{ x: X.fern, floor: Y.sh2b }],
      finds: [{ x: X.book, floor: Y.sh2b, id: 'w3_book' }],
      softWater: [{ x0: X.soft2[0], x1: X.soft2[1], back: { x: X.soft2[0] - 100, floor: Y.sh2b } }],
      eyes: [{ x: X.eyes2.x, y: X.eyes2.y, lit: 160 }],
      says: [{ x: X.sayBlink, text: LINES_38.blink, story: 'Dot' }],
    },
    {
      name: '6 the twist', x0: 10950, x1: 13290,
      floors: [fl(X.island[0], X.island[1], Y.sh2b), fl(X.pitC[1], X.cliff2, Y.sh2b), fl(X.cliff2, X.pitE[0], Y.sh3), fl(X.pitE[1], X.shelf0, Y.sh3)],
    },
    {
      name: '7 the shaft', x0: 13290, x1: X.shelf0,
      eyes: X.eyesShaft.map((e) => ({ x: e.x, y: e.y, lit: 160 })),
      // (the painted shaft's back wall, its foot on the shaft's floor, behind the eight ledges: backdrop.ts 'shaft', SHAFT_PLACE)
      backdrops: [{ kind: 'shaft', x: X.shaftWall, floor: Y.sh3 }],
      says: [{ x: X.sayShaft, text: LINES_38.shaft, story: 'Dot' }, { x: X.sayShaftPokey, text: LINES_38.shaftPokey, story: 'Pokey' }],
    },
    {
      name: '8 the top', x0: X.shelf0, x1: 16490,
      // (the top's rock is the shaft's right wall, down to the bed; pit F cut in it; the last shelf past it)
      floors: [fl(X.shelf0, X.pitH[0], Y.top), fl(X.pitH[1], X.pitF[0], Y.top), fl(X.pitF[1], X.width, Y.top2)],
    },
    {
      name: '9 out', x0: 16490, x1: X.width,
      says: [{ x: X.sayOut, text: LINES_38.out, story: 'Pokey' }],
    },
  ];
  const beatAt = (x: number) => beats.find((b) => x >= b.x0 && x < b.x1)!;
  for (const x of X.flags) (beatAt(x).flags ??= []).push(at(x));
  for (const [x, n] of X.petals) (beatAt(x).petals ??= []).push({ ...at(x), n, apart: 170 });
  // (Easy: a heart by every flag (easyMode.test), on a floor: X.easyHearts)
  if (s === 'easy') for (const x of X.easyHearts) (beatAt(x).hearts ??= []).push(at(x));
  return {
    width: X.width, height: Y.height, spawn: { x: X.spawn, floor: Y.low }, exit: { x: X.exit, floor: Y.top2 }, waterY: Y.low + 56, beats,
  };
}

export const LEVEL_38: DirectLevel = { id: '3-8', layouts: [{ normal: layout('normal'), easy: layout('easy') }] };
