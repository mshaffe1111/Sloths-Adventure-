/**
 * 3-2 Glowworm Path, "Prowlers Never Look Up": the whole level, hand-made (reference/design/3-2.md, its 12 beats in order).
 * One idea: hang under the roof roots and creep over the prowlers' heads; they never look up, but they see you in the glow.
 *
 * This file IS the level: every floor, root, ocelot, lit patch, fern, flag, heart and line stands where it is written here, the same on
 * every play. Easy and Normal are the two sets of numbers below (Easy is never harder in any of them). direct/lay.ts turns the rows into
 * the engine's stage; the mechanics are the engine's own (the root: rope.ts; the prowler: predators/world3.ts; the dark and its lights:
 * zones.ts; stillness and ferns: stillness.ts).
 *
 * Heights (y of a floor's top): the low world 640, the high world 460 after the climb, each prowler's floor one plain step (54) under
 * its banks, so a bank is always a safe place to stand and a flag never stands on a prowler's floor.
 */
import type { Beat, DirectLayout, DirectLevel, Prowler } from './lay.ts';

/** the words, exactly as the story keeper wrote them (the same lines World 3's kit holds: level32.test.ts holds the two together) */
export const LINES_32 = {
  hang: 'Jump up, grab a root, and creep along!',
  still: 'Prowlers on the floor! Hold still, they lose you!',
  glow: 'Mind the glow! In the light, they see you.',
  note: 'Her note! Too dark for me. You read it.',
} as const;

const LOW = 640, HIGH = 460, STEP = 54;
/** a prowler's floor: one plain step under the high world's banks */
const DEN = HIGH + STEP;

/** the glowworm over a step down into the dark, awake from the start: he always sees where he lands (STAGE-RULES §4's dark rule), and its
 *  ring ends before the prowler's watch begins */
const stepGlow = (x0: number, floor = DEN) => ({ x: x0 + 120, y: floor - 90, awake: true });

/** the glow pools along a prowler's floor, one every 250 px over its round and a little past each end: what walks there shows as it
 *  passes through them, and the dark between them is still dark (the pools never light a sloth on the root: lay.ts POOL) */
const pools = (...rounds: Array<Pick<Prowler, 'min' | 'max'>>): number[] =>
  rounds.flatMap((r) => Array.from({ length: Math.floor((r.max - r.min + 200) / 250) + 1 }, (_, i) => r.min - 100 + i * 250));

const ocelot = (x: number, min: number, max: number, facing: 1 | -1, floor = DEN): Prowler => ({ kind: 'ocelot', x, floor, min, max, facing });

/** everything that differs by setting, each number flown in the design (3-2.md "The numbers, FLOWN") */
export interface Numbers32 {
  /** a root's height over its floor (px): Normal a held jump catches it, Easy a tap */
  rootUp: number;
  /** a glowworm patch's lit ring (px) */
  ring: number;
  /** beat 9: where the lit patches hang on the long root, and the prowlers under it */
  combine: { patches: number[]; prowlers: Prowler[] };
  /** beat 10: the den's patches and its prowlers */
  den: { patches: number[]; prowlers: Prowler[] };
}

export const NORMAL_32: Numbers32 = {
  rootUp: 190,
  ring: 90,
  combine: { patches: [14600, 15300], prowlers: [ocelot(14300, 14060, 14700, -1), ocelot(15100, 14800, 15400, 1)] },
  den: { patches: [17800, 18400, 19000], prowlers: [ocelot(17500, 17360, 17900, 1), ocelot(18300, 18000, 18500, -1), ocelot(18800, 18600, 19100, 1)] },
};
export const EASY_32: Numbers32 = {
  rootUp: 170,
  ring: 60,
  combine: { patches: [14600], prowlers: [ocelot(14300, 14060, 14700, -1)] },
  den: { patches: [17800, 19000], prowlers: [ocelot(17500, 17360, 17900, 1)] },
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
      petals: [{ x: 420, floor: LOW, n: 3 }],
    },
    {
      name: '1 teach: hang and creep', x0: 1000, x1: 2000,
      // (a soft dip, nothing below: the first root cannot fail, and the floor under it is walkable)
      floors: [{ x0: 1000, x1: 2000, y: LOW + STEP }],
      roots: [{ x0: 1200, x1: 1800, floor: LOW + STEP, up: n.rootUp, petals: 4 }],
    },
    {
      name: '2 floor', x0: 2000, x1: 2750,
      floors: [{ x0: 2000, x1: 2900, y: LOW }],
      petals: [{ x: 2140, floor: LOW, n: 3 }],
      flags: [{ x: 2480, floor: LOW }],
    },
    {
      name: '3 the root over the stream', x0: 2750, x1: 3650,
      // (the 1-3 kind: a root over a gap, its ends over the banks; the stream costs a splash and a walk back, never a heart)
      roots: [{ x0: 2750, x1: 3650, floor: LOW, up: n.rootUp, required: true, petals: 4 }],
      softWater: { x0: 2900, x1: 3500, back: { x: 2800, floor: LOW } },
      // (the near bank's glowworm is awake; the far bank's wakes for a sloth who stops and listens, as 3-1 taught)
      dark: [{ x0: 2700, x1: 3800, floor: LOW, glows: [{ x: 2830, y: LOW - 90, awake: true }, { x: 3570, y: LOW - 90 }],
        // (the dark water catches a little glow, so he sees what he is creeping over)
        shine: [{ x: 3060, y: LOW + 60, r: 110 }, { x: 3340, y: LOW + 60, r: 110 }] }],
    },
    {
      name: '4 the climb', x0: 3650, x1: 4700,
      floors: [{ x0: 3500, x1: 4120, y: LOW }, { x0: 4120, x1: 4700, y: HIGH }],
      climbs: [{ x: 4094, top: HIGH, bottom: LOW }],
      // (Meeca's note, in the dark at the stream's far bank, in plain sight)
      finds: [{ x: 3700, floor: LOW, id: 'w3_note' }],
      says: [
        { x: 3600, text: LINES_32.note, story: 'Dot' },
        // (the prowlers' teach, at the top of the climb: 1,180 px before the first prowler's stretch, nothing that hurts between)
        { x: 4160, text: LINES_32.still, teach: true },
      ],
      petals: [{ x: 3860, floor: LOW, n: 2 }, { x: 4440, floor: HIGH, n: 3 }],
      flags: [{ x: 4340, floor: HIGH }],
    },
    {
      name: '5 test: the first prowler', x0: 4700, x1: 6700,
      floors: [{ x0: 4700, x1: 6700, y: DEN }],
      // (all dark, no patch: it cannot see him on the root. It starts out walking AWAY. The root begins and ends outside its watch
      //  of the floor: its round less its sight ahead, 240)
      roots: [{ x0: 4980, x1: 6420, floor: DEN, up: n.rootUp, petals: 6 }],
      dark: [{ x0: 4700, x1: 6700, floor: DEN, glows: [stepGlow(4700)], pools: pools({ min: 5340, max: 6100 }) }],
      animals: [ocelot(5500, 5340, 6100, 1)],
    },
    {
      name: 'rest', x0: 6700, x1: 7200,
      floors: [{ x0: 6700, x1: 7200, y: HIGH }],
      petals: [{ x: 6790, floor: HIGH, n: 2 }],
      flags: [{ x: 6960, floor: HIGH }],
    },
    {
      name: '6 stone ledges', x0: 7200, x1: 7896,
      // (hops in the dark over shallow hollows: a miss is a 90 px step he jumps back out of, never a fall)
      floors: [
        { x0: 7200, x1: 7292, y: HIGH + 90, style: 'moss_stone' }, { x0: 7292, x1: 7502, y: HIGH, style: 'moss_stone' },
        { x0: 7502, x1: 7594, y: HIGH + 90, style: 'moss_stone' }, { x0: 7594, x1: 7804, y: HIGH, style: 'moss_stone' },
        { x0: 7804, x1: 7896, y: HIGH + 90, style: 'moss_stone' },
      ],
      dark: [{ x0: 7160, x1: 7940, floor: HIGH, glows: [{ x: 7397, y: HIGH - 90, awake: true }, { x: 7699, y: HIGH - 90 }, { x: 7960, y: HIGH - 90 }] }],
      petals: [{ x: 7397, floor: HIGH, n: 1 }, { x: 7699, floor: HIGH, n: 1 }],
    },
    {
      name: '7 twist: drop behind him', x0: 7896, x1: 10700,
      floors: [{ x0: 7896, x1: 8300, y: HIGH }, { x0: 8300, x1: 10700, y: DEN }],
      // (the first root ENDS over the prowler's round: he lets go into the fern under its end while its back is turned, crosses to the
      //  second fern past its round, and goes up the next root from there)
      roots: [{ x0: 8560, x1: 9500, floor: DEN, up: n.rootUp, petals: 4 }, { x0: 10100, x1: 10560, floor: DEN, up: n.rootUp, petals: 2 }],
      dark: [{ x0: 8300, x1: 10700, floor: DEN, glows: [stepGlow(8300)], pools: pools({ min: 9100, max: 9900 }) }],
      animals: [ocelot(9300, 9100, 9900, 1)],
      ferns: [{ x: 9415, floor: DEN }, { x: 9990, floor: DEN }],
    },
    {
      name: 'rest', x0: 10700, x1: 11200,
      floors: [{ x0: 10700, x1: 11200, y: HIGH }],
      petals: [{ x: 10780, floor: HIGH, n: 2 }],
      flags: [{ x: 10940, floor: HIGH }],
    },
    {
      name: '8 fern floor', x0: 11200, x1: 12800,
      // (lit: no root, no dark. Fern to fern while its back is turned)
      floors: [{ x0: 11200, x1: 12800, y: DEN }],
      animals: [ocelot(12000, 11500, 12500, 1)],
      ferns: [{ x: 11420, floor: DEN }, { x: 11840, floor: DEN }, { x: 12260, floor: DEN }],
      petals: [{ x: 11680, floor: DEN, n: 2 }, { x: 12100, floor: DEN, n: 2 }],
    },
    {
      name: 'rest', x0: 12800, x1: 13400,
      floors: [{ x0: 12800, x1: 13400, y: HIGH }],
      // (the glow's teach: 1,750 px before the first lit patch)
      says: [{ x: 12850, text: LINES_32.glow, teach: true }],
      flags: [{ x: 13020, floor: HIGH }],
      petals: [{ x: 13160, floor: HIGH, n: 2 }],
    },
    {
      name: '9 combine: the glow patches', x0: 13400, x1: 16000,
      floors: [{ x0: 13400, x1: 16000, y: DEN }],
      roots: [{ x0: 13700, x1: 15700, floor: DEN, up: n.rootUp, petals: 8 }],
      // (each patch hangs over the far end of a prowler's round, so the first try is readable: wait in the dark, cross while it walks away)
      dark: [{ x0: 13400, x1: 16000, floor: DEN, glows: [stepGlow(13400)], pools: pools(...n.combine.prowlers), patches: n.combine.patches.map((x) => ({ x, root: roof(DEN), r: n.ring })) }],
      animals: n.combine.prowlers,
    },
    {
      name: 'rest', x0: 16000, x1: 16700,
      floors: [{ x0: 16000, x1: 16700, y: HIGH }],
      hearts: [{ x: 16240, floor: HIGH }],
      flags: [{ x: 16480, floor: HIGH }],
    },
    {
      name: '10 signature: over the den', x0: 16700, x1: 19700,
      floors: [{ x0: 16700, x1: 19700, y: DEN }],
      // (the longest root, one slow creep over all of them to the shrine ledge)
      roots: [{ x0: 17000, x1: 19400, floor: DEN, up: n.rootUp, petals: 9 }],
      dark: [{ x0: 16700, x1: 19700, floor: DEN, glows: [stepGlow(16700)], pools: pools(...n.den.prowlers), patches: n.den.patches.map((x) => ({ x, root: roof(DEN), r: n.ring })) }],
      animals: n.den.prowlers,
    },
    {
      name: '11 exit: the shrine ledge', x0: 19700, x1: 20400,
      floors: [{ x0: 19700, x1: 20400, y: HIGH }],
      petals: [{ x: 19820, floor: HIGH, n: 3 }],
    },
  ];
  return { width: 20400, spawn: { x: 140, floor: LOW }, exit: { x: 20150, floor: HIGH }, waterY: LOW + 50, beats };
}

export const LEVEL_32: DirectLevel = { id: '3-2', layouts: [{ normal: glowwormPath(NORMAL_32), easy: glowwormPath(EASY_32) }] };
