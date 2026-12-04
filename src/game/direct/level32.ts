/**
 * 3-2 Glowworm Path, "Prowlers Never Look Up": the whole level, hand-made (reference/design/3-2.md, its 12 beats in order).
 * One idea: hang under the roof roots and creep over the prowlers' heads; they never look up, but they see you in the glow.
 *
 * This file IS the level: every floor, root, ocelot, lit patch, fern, flag, heart and line stands where it is written here, the same on
 * every play. Easy and Normal are the two sets of numbers below (Easy is never harder in any of them). direct/lay.ts turns the rows into
 * the engine's stage; the mechanics are the engine's own (the root: rope.ts; the prowler: predators/world3.ts; the dark and its lights:
 * zones.ts; stillness and ferns: stillness.ts).
 *
 * THE ROOF IS THE ROAD (the lead's ruling, 12-03): each prowler's floor is an ISLAND between two channels of dark water no jump crosses
 * (CHANNEL), and its root runs bank to bank over channel, island, channel. So the root is the only way on, a fall is a splash and back
 * on the bank, and from an island he can always jump back up to the root. (With the prowlers on plain walkable floors a player who never
 * took a root walked the level in 84-106 s, on Easy unhurt: reference/qa-reports/DIRECT-32/floorRun.txt.)
 */
import type { Beat, DirectLayout, DirectLevel, Prowler } from './lay.ts';

/** the words, exactly as the story keeper wrote them (the same lines World 3's kit holds: directLevel32.test.ts holds the two together) */
export const LINES_32 = {
  hang: 'Jump up, grab a root, and creep along!',
  still: 'Prowlers on the floor! Hold still, they lose you!',
  glow: 'Mind the glow! In the light, they see you.',
  note: 'Her note! Too dark for me. You read it.',
} as const;

/** heights (y of a floor's top): the low world, the high world after the 180 px climb (its banks and islands all at one height, so every
 *  root hangs the same 190 / 170 over whatever he stands on), a plain step, the water under every gap */
const LOW = 770, UP = 590, STEP = 54, WATER = LOW + 50;
/** a channel's width (px): the longest double jump at a full run is 341 px (flown on the real engine, both settings) */
export const CHANNEL = 440;
/** a root's end lies this far over the ledge it joins (rope.ts ROPE_OVERLAP: what the game's level check reads as a root joining two ledges) */
const OVER = 44;

const ocelot = (x: number, min: number, max: number, facing: 1 | -1, floor = UP): Prowler => ({ kind: 'ocelot', x, floor, min, max, facing });
/** the glow pools on a prowler's island, every 130 px from x0 to x1: what walks there shows as it passes through them, and they never
 *  light a sloth on the root (lay.ts POOL) */
const pools = (x0: number, x1: number): number[] => Array.from({ length: Math.floor((x1 - x0) / 130) + 1 }, (_, i) => x0 + i * 130);
/** the glow on a channel's water, in its middle: he sees what he is creeping over (and the level check's rule for a gap in the dark, a
 *  light of 150+ px within 120 px of its middle). At the water, it never reaches a sloth on the root */
const shine = (x0: number) => ({ x: x0 + CHANNEL / 2, y: WATER - 20, r: 160 });

/** everything that differs by setting, each number flown in the design (3-2.md "The numbers, FLOWN") */
export interface Numbers32 {
  /** a root's height over its floor (px): Normal a held jump catches it, Easy a tap */
  rootUp: number;
  /** a glowworm patch's lit ring (px) */
  ring: number;
  /** a heart by every flag (Easy's rule in this game: easyMode.test.ts) */
  flagHearts: boolean;
  /** beat 9: where the lit patches hang on the long root, and the prowlers under it */
  combine: { patches: number[]; prowlers: Prowler[] };
  /** beat 10: the den's patch and its prowlers */
  den: { patches: number[]; prowlers: Prowler[] };
}

// (a lit patch hangs 60 px past the far end of a prowler's round: he waits in the dark for it to turn its back there. The den has ONE
//  patch, past its last prowler: a patch between two rounds was flown and has no clean crossing at all, patchFlight-den-first-try.txt)
export const NORMAL_32: Numbers32 = {
  rootUp: 190,
  ring: 90,
  flagHearts: false,
  combine: { patches: [12690, 13360], prowlers: [ocelot(12500, 12350, 12630, -1), ocelot(13150, 13020, 13300, 1)] },
  den: { patches: [15960], prowlers: [ocelot(15040, 14920, 15160, 1), ocelot(15380, 15260, 15500, -1), ocelot(15750, 15600, 15900, 1)] },
};
export const EASY_32: Numbers32 = {
  rootUp: 170,
  ring: 60,
  flagHearts: true,
  combine: { patches: [12690], prowlers: [ocelot(12500, 12350, 12630, -1)] },
  // (Easy keeps the den's LAST prowler, the one the patch belongs to)
  den: { patches: [15960], prowlers: [ocelot(15750, 15600, 15900, 1)] },
};

/** the glowworm path, beat by beat */
function glowwormPath(n: Numbers32): DirectLayout {
  const roof = (floor: number) => floor - n.rootUp;
  const beats: Beat[] = [
    {
      name: '0 arrive', x0: 0, x1: 1000,
      floors: [{ x0: 0, x1: 1000, y: LOW }],
      // (Dot's teach, said as he arrives: 1,040 px before the first root)
      says: [{ x: 160, text: LINES_32.hang, teach: true }],
      petals: [{ x: 420, floor: LOW, n: 2 }],
      flags: [{ x: 900, floor: LOW }],
    },
    {
      name: '1 teach: hang and creep', x0: 1000, x1: 2000,
      // (a soft dip, nothing below: the first root cannot fail, and the floor under it is walkable. 600 px: 7 s of creep)
      floors: [{ x0: 1000, x1: 2000, y: LOW + STEP }],
      roots: [{ x0: 1200, x1: 1800, floor: LOW + STEP, up: n.rootUp, petals: 2 }],
    },
    {
      name: '2 floor', x0: 2000, x1: 2900 - OVER,
      floors: [{ x0: 2000, x1: 2900, y: LOW }],
      petals: [{ x: 2100, floor: LOW, n: 2 }],
      flags: [{ x: 2480, floor: LOW }],
    },
    {
      name: '3 the root over the stream', x0: 2900 - OVER, x1: 3500 + OVER,
      // (the 1-3 kind: the first root that is the only way; the stream costs a splash and a walk back, never a heart. 688 px: 8 s)
      roots: [{ x0: 2900 - OVER, x1: 3500 + OVER, floor: LOW, up: n.rootUp, required: true, petals: 3 }],
      softWater: [{ x0: 2900, x1: 3500, back: { x: 2800, floor: LOW } }],
      // (the near bank's glowworm is awake; the far bank's wakes for a sloth who stops and listens, as 3-1 taught)
      dark: [{ x0: 2700, x1: 3800, floor: LOW, glows: [{ x: 2830, y: LOW - 90, awake: true }, { x: 3570, y: LOW - 90 }], shine: [{ x: 3200, y: WATER - 20, r: 160 }] }],
    },
    {
      name: '4 the climb', x0: 3500 + OVER, x1: 4700 - OVER,
      floors: [{ x0: 3500, x1: 4120, y: LOW }, { x0: 4120, x1: 4700, y: UP }],
      climbs: [{ x: 4094, top: UP, bottom: LOW }],
      // (Meeca's note, in the dark at the stream's far bank, in plain sight)
      finds: [{ x: 3700, floor: LOW, id: 'w3_note' }],
      says: [
        { x: 3600, text: LINES_32.note, story: 'Dot' },
        // (the prowlers' teach, at the top of the climb: 800 px before the first prowler's watch, nothing that hurts between)
        { x: 4160, text: LINES_32.still, teach: true },
      ],
      petals: [{ x: 3860, floor: LOW, n: 1 }, { x: 4460, floor: UP, n: 1 }],
      flags: [{ x: 4340, floor: UP }],
    },
    {
      name: '5 test: the first prowler', x0: 4700 - OVER, x1: 5960 + OVER,
      // (its island, 380 px, between two channels; all dark, no patch: it cannot see him on the root, and it starts out walking AWAY.
      //  The banks at both ends lie outside its watch: its round and its sight ahead, 240, past each end. 1,348 px: 16 s)
      floors: [{ x0: 5140, x1: 5520, y: UP }],
      roots: [{ x0: 4700 - OVER, x1: 5960 + OVER, floor: UP, up: n.rootUp, required: true, petals: 5 }],
      softWater: [{ x0: 4700, x1: 5140, back: { x: 4640, floor: UP } }, { x0: 5520, x1: 5960, back: { x: 4640, floor: UP } }],
      dark: [{ x0: 4700, x1: 5960, floor: UP, pools: pools(5200, 5460), shine: [shine(4700), shine(5520)] }],
      animals: [ocelot(5300, 5200, 5480, 1)],
    },
    {
      name: 'rest', x0: 5960 + OVER, x1: 6460,
      floors: [{ x0: 5960, x1: 6460, y: UP }],
      petals: [{ x: 6070, floor: UP, n: 1 }],
      flags: [{ x: 6200, floor: UP }],
    },
    {
      name: '6 stone ledges', x0: 6460, x1: 7156,
      // (hops in the dark over shallow hollows: a miss is a 90 px step he jumps back out of, never a fall)
      floors: [
        { x0: 6460, x1: 6552, y: UP + 90, style: 'moss_stone' }, { x0: 6552, x1: 6762, y: UP, style: 'moss_stone' },
        { x0: 6762, x1: 6854, y: UP + 90, style: 'moss_stone' }, { x0: 6854, x1: 7064, y: UP, style: 'moss_stone' },
        { x0: 7064, x1: 7156, y: UP + 90, style: 'moss_stone' },
      ],
      dark: [{ x0: 6420, x1: 7200, floor: UP, glows: [{ x: 6657, y: UP - 90, awake: true }, { x: 6959, y: UP - 90 }, { x: 7220, y: UP - 90 }] }],
      petals: [{ x: 6657, floor: UP, n: 1 }, { x: 6959, floor: UP, n: 1 }],
    },
    {
      name: '7 twist: drop behind him', x0: 7156, x1: 9390 + OVER,
      // (the first root ENDS at the near edge of the prowler's island, over a fern just outside its near turning point: he lets go into
      //  that fern, in the dark (no pool reaches it), when it has turned its back. Then fern to fern: the middle one is where he is when
      //  it turns back toward him, the last stands just outside its far turning point, and the next root starts over that fern's end)
      floors: [{ x0: 7156, x1: 7560, y: UP }, { x0: 8000, x1: 8950, y: UP }],
      flags: [{ x: 7400, floor: UP }],
      roots: [
        { x0: 7560 - OVER, x1: 8000 + OVER, floor: UP, up: n.rootUp, required: true, petals: 2 },
        { x0: 8950 - OVER, x1: 9390 + OVER, floor: UP, up: n.rootUp, required: true, petals: 2 },
      ],
      // (a fall into the far channel sets him back in the last fern, the safe place beside it)
      softWater: [{ x0: 7560, x1: 8000, back: { x: 7500, floor: UP } }, { x0: 8950, x1: 9390, back: { x: 8845, floor: UP } }],
      dark: [{ x0: 7560, x1: 9390, floor: UP, pools: pools(8300, 8690), shine: [shine(7560), shine(8950)] }],
      animals: [ocelot(8500, 8220, 8740, 1)],
      ferns: [{ x: 8030, floor: UP }, { x: 8420, floor: UP }, { x: 8760, floor: UP }],
    },
    {
      name: 'rest', x0: 9390 + OVER, x1: 9890,
      floors: [{ x0: 9390, x1: 9890, y: UP }],
      petals: [{ x: 9500, floor: UP, n: 1 }],
      flags: [{ x: 9640, floor: UP }],
    },
    {
      name: '8 fern floor', x0: 9890, x1: 11290,
      // (a WALK, lit: no root, no dark, its floor one plain step down. A fern just outside each end of its round, where it turns, and
      //  one where he is when it turns back toward him: each fern is the right place to hold still)
      floors: [{ x0: 9890, x1: 11290, y: UP + STEP }],
      animals: [ocelot(10610, 10310, 10910, 1, UP + STEP)],
      ferns: [{ x: 10120, floor: UP + STEP }, { x: 10590, floor: UP + STEP }, { x: 10930, floor: UP + STEP }],
      petals: [{ x: 10400, floor: UP + STEP, n: 1 }, { x: 10840, floor: UP + STEP, n: 1 }],
    },
    {
      name: 'rest', x0: 11290, x1: 11890 - OVER,
      floors: [{ x0: 11290, x1: 11890, y: UP }],
      // (the glow's teach: 1,260 px before the first lit patch's ring)
      says: [{ x: 11340, text: LINES_32.glow, teach: true }],
      petals: [{ x: 11560, floor: UP, n: 1 }],
      flags: [{ x: 11830, floor: UP }],
    },
    {
      name: '9 combine: the glow patches', x0: 11890 - OVER, x1: 13760 + OVER,
      // (one island, two rounds 390 px apart, a lit patch past the far end of each. 1,958 px: 23 s of creep, the waits on top)
      floors: [{ x0: 12330, x1: 13320, y: UP }],
      roots: [{ x0: 11890 - OVER, x1: 13760 + OVER, floor: UP, up: n.rootUp, required: true, petals: 7 }],
      softWater: [{ x0: 11890, x1: 12330, back: { x: 11830, floor: UP } }, { x0: 13320, x1: 13760, back: { x: 11830, floor: UP } }],
      dark: [{ x0: 11890, x1: 13760, floor: UP, pools: n.combine.prowlers.flatMap((p) => pools(p.min + 10, p.max - 10)), shine: [shine(11890), shine(13320)],
        patches: n.combine.patches.map((x) => ({ x, root: roof(UP), r: n.ring })) }],
      animals: n.combine.prowlers,
    },
    {
      name: 'rest', x0: 13760 + OVER, x1: 14460 - OVER,
      floors: [{ x0: 13760, x1: 14460, y: UP }],
      // (a flag at each end of this bank: the one after the glow, the one before the den)
      hearts: [{ x: 14110, floor: UP }],
      flags: [{ x: 13820, floor: UP }, { x: 14400, floor: UP }],
    },
    {
      name: '10 signature: over the den', x0: 14460 - OVER, x1: 16360 + OVER,
      // (the longest root, 1,988 px: 23 s, one slow creep over the den's island and all three of them to the shrine ledge)
      floors: [{ x0: 14900, x1: 15920, y: UP }],
      roots: [{ x0: 14460 - OVER, x1: 16360 + OVER, floor: UP, up: n.rootUp, required: true, petals: 7 }],
      softWater: [{ x0: 14460, x1: 14900, back: { x: 14400, floor: UP } }, { x0: 15920, x1: 16360, back: { x: 14400, floor: UP } }],
      dark: [{ x0: 14460, x1: 16360, floor: UP, pools: n.den.prowlers.flatMap((p) => pools(p.min + 10, p.max - 10)), shine: [shine(14460), shine(15920)],
        patches: n.den.patches.map((x) => ({ x, root: roof(UP), r: n.ring })) }],
      animals: n.den.prowlers,
    },
    {
      name: '11 exit: the shrine ledge', x0: 16360 + OVER, x1: 17060,
      floors: [{ x0: 16360, x1: 17060, y: UP }],
      // (the last flag stands on the shrine ledge: the den is never crept twice)
      flags: [{ x: 16440, floor: UP }],
      petals: [{ x: 16600, floor: UP, n: 1 }],
    },
  ];
  // (Easy: a heart by every flag that has none within reach already)
  if (n.flagHearts) for (const b of beats) for (const f of b.flags ?? []) if (!(b.hearts ?? []).some((h) => Math.abs(h.x - f.x) < 260)) (b.hearts ??= []).push({ x: f.x + 70, floor: f.floor });
  // (1,000 px tall: the camera can then sit low enough to frame the low world's floor like every other floor)
  return { width: 17060, height: 1000, spawn: { x: 140, floor: LOW }, exit: { x: 16810, floor: UP }, waterY: WATER, beats };
}

export const LEVEL_32: DirectLevel = { id: '3-2', layouts: [{ normal: glowwormPath(NORMAL_32), easy: glowwormPath(EASY_32) }] };
