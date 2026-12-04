/**
 * 3-2 Glowworm Path, "Prowlers Never Look Up": the whole level, hand-made (reference/design/3-2.md, its 12 beats in order).
 * One idea: hang under the roof roots and creep over the prowlers' heads; they never look up, but they see you in the glow.
 *
 * This file IS the level: every floor, root, ocelot, lit patch, fern, flag, heart and line stands where it is written here, the same on
 * every play. Easy and Normal are the two sets of numbers below (Easy is never harder in any of them). direct/lay.ts turns the rows into
 * the engine's stage; the mechanics are the engine's own (the root: rope.ts; the prowler: predators/world3.ts; the dark and its lights:
 * zones.ts; stillness and ferns: stillness.ts).
 *
 * Heights (y of a floor's top): the low world 730, the high world 550 after the climb, each prowler's floor one plain step (54) under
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

/** heights: the low world, the high world after the 180 px climb, a plain step. The prowlers' floors lie at 604, the height the upright
 *  screen frames best (the camera cannot look above the top of the world, so a higher floor only left the bottom of the screen empty) */
const LOW = 730, HIGH = 550, STEP = 54;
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

// (a root is sized by its SECONDS at the engine's creep, 85 px/s (rope.ts ROOT_SPEED): the teach 7 s, the first prowler 12 s, the long
//  ones 18-19 s. A lit patch hangs 60 px past the far end of a prowler's round: he waits in the dark for it to turn its back there)
export const NORMAL_32: Numbers32 = {
  rootUp: 190,
  ring: 90,
  combine: { patches: [13260, 13960], prowlers: [ocelot(13050, 12900, 13200, -1), ocelot(13750, 13600, 13900, 1)] },
  // (the den: three rounds side by side under the dark of the root, and ONE patch past the last one's far end. A patch between two
  //  rounds was flown and has no clean crossing at all, 0 of 48 starts: reference/qa-reports/DIRECT-32/patchFlight-den-first-try.txt)
  den: { patches: [16840], prowlers: [ocelot(15900, 15760, 16000, 1), ocelot(16240, 16120, 16360, -1), ocelot(16630, 16480, 16780, 1)] },
};
export const EASY_32: Numbers32 = {
  rootUp: 170,
  ring: 60,
  combine: { patches: [13260], prowlers: [ocelot(13050, 12900, 13200, -1)] },
  // (Easy keeps the den's LAST prowler, the one the patch belongs to)
  den: { patches: [16840], prowlers: [ocelot(16630, 16480, 16780, 1)] },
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
      // (a soft dip, nothing below: the first root cannot fail, and the floor under it is walkable. 600 px: 7 s of creep)
      floors: [{ x0: 1000, x1: 2000, y: LOW + STEP }],
      roots: [{ x0: 1200, x1: 1800, floor: LOW + STEP, up: n.rootUp, petals: 2 }],
    },
    {
      name: '2 floor', x0: 2000, x1: 2856,
      floors: [{ x0: 2000, x1: 2900, y: LOW }],
      petals: [{ x: 2100, floor: LOW, n: 2 }],
      flags: [{ x: 2480, floor: LOW }],
    },
    {
      name: '3 the root over the stream', x0: 2856, x1: 3544,
      // (the 1-3 kind: a root over a gap, each end 44 px over its bank (rope.ts ROPE_OVERLAP: what the level check reads as a root that
      //  joins two ledges); the stream costs a splash and a walk back, never a heart. 688 px: 8 s)
      roots: [{ x0: 2856, x1: 3544, floor: LOW, up: n.rootUp, required: true, petals: 3 }],
      softWater: { x0: 2900, x1: 3500, back: { x: 2800, floor: LOW } },
      // (the near bank's glowworm is awake; the far bank's wakes for a sloth who stops and listens, as 3-1 taught)
      dark: [{ x0: 2700, x1: 3800, floor: LOW, glows: [{ x: 2830, y: LOW - 90, awake: true }, { x: 3570, y: LOW - 90 }],
        // (the dark water catches the glow in mid-stream, so he sees what he is creeping over: the level check's rule for a gap in the
        //  dark, a light of 150+ px within 120 px of its middle)
        shine: [{ x: 3200, y: LOW + 50, r: 160 }] }],
    },
    {
      name: '4 the climb', x0: 3544, x1: 4700,
      floors: [{ x0: 3500, x1: 4120, y: LOW }, { x0: 4120, x1: 4700, y: HIGH }],
      climbs: [{ x: 4094, top: HIGH, bottom: LOW }],
      // (Meeca's note, in the dark at the stream's far bank, in plain sight)
      finds: [{ x: 3700, floor: LOW, id: 'w3_note' }],
      says: [
        { x: 3600, text: LINES_32.note, story: 'Dot' },
        // (the prowlers' teach, at the top of the climb: 940 px before the first prowler's watch, nothing that hurts between)
        { x: 4160, text: LINES_32.still, teach: true },
      ],
      petals: [{ x: 3860, floor: LOW, n: 1 }, { x: 4460, floor: HIGH, n: 2 }],
      flags: [{ x: 4340, floor: HIGH }],
    },
    {
      name: '5 test: the first prowler', x0: 4700, x1: 6280,
      floors: [{ x0: 4700, x1: 6280, y: DEN }],
      // (all dark, no patch: it cannot see him on the root. It starts out walking AWAY. The root (1,020 px: 12 s) begins and ends
      //  outside its watch of the floor: its round and its sight ahead, 240, past each end)
      roots: [{ x0: 4980, x1: 6000, floor: DEN, up: n.rootUp, petals: 4 }],
      dark: [{ x0: 4700, x1: 6280, floor: DEN, glows: [stepGlow(4700)], pools: pools({ min: 5340, max: 5700 }) }],
      animals: [ocelot(5450, 5340, 5700, 1)],
    },
    {
      name: 'rest', x0: 6280, x1: 6780,
      floors: [{ x0: 6280, x1: 6780, y: HIGH }],
      petals: [{ x: 6370, floor: HIGH, n: 1 }],
      flags: [{ x: 6540, floor: HIGH }],
    },
    {
      name: '6 stone ledges', x0: 6780, x1: 7476,
      // (hops in the dark over shallow hollows: a miss is a 90 px step he jumps back out of, never a fall)
      floors: [
        { x0: 6780, x1: 6872, y: HIGH + 90, style: 'moss_stone' }, { x0: 6872, x1: 7082, y: HIGH, style: 'moss_stone' },
        { x0: 7082, x1: 7174, y: HIGH + 90, style: 'moss_stone' }, { x0: 7174, x1: 7384, y: HIGH, style: 'moss_stone' },
        { x0: 7384, x1: 7476, y: HIGH + 90, style: 'moss_stone' },
      ],
      dark: [{ x0: 6740, x1: 7520, floor: HIGH, glows: [{ x: 6977, y: HIGH - 90, awake: true }, { x: 7279, y: HIGH - 90 }, { x: 7540, y: HIGH - 90 }] }],
      petals: [{ x: 6977, floor: HIGH, n: 1 }, { x: 7279, floor: HIGH, n: 1 }],
    },
    {
      name: '7 twist: drop behind him', x0: 7476, x1: 9780,
      floors: [{ x0: 7476, x1: 7880, y: HIGH }, { x0: 7880, x1: 9780, y: DEN }],
      // (the first root ENDS over the middle of the prowler's round, a fern under its end: he waits on the root until it has walked
      //  under him and on, lets go into the fern behind it, and walks the other way to the second fern, which stands just outside its
      //  turning point: there he holds still while it comes, turns and goes, then jumps to the next root over that fern)
      roots: [{ x0: 8140, x1: 8780, floor: DEN, up: n.rootUp, petals: 3 }, { x0: 9150, x1: 9530, floor: DEN, up: n.rootUp, petals: 1 }],
      dark: [{ x0: 7880, x1: 9780, floor: DEN, glows: [stepGlow(7880)], pools: pools({ min: 8480, max: 9080 }) }],
      animals: [ocelot(8700, 8480, 9080, 1)],
      ferns: [{ x: 8695, floor: DEN }, { x: 9100, floor: DEN }],
    },
    {
      name: 'rest', x0: 9780, x1: 10280,
      floors: [{ x0: 9780, x1: 10280, y: HIGH }],
      petals: [{ x: 9880, floor: HIGH, n: 1 }],
      flags: [{ x: 10020, floor: HIGH }],
    },
    {
      name: '8 fern floor', x0: 10280, x1: 11680,
      // (lit: no root, no dark. A fern just outside each end of its round, where it turns, and one where he is when it turns back
      //  toward him: each fern is the right place to hold still)
      floors: [{ x0: 10280, x1: 11680, y: DEN }],
      animals: [ocelot(11000, 10700, 11300, 1)],
      ferns: [{ x: 10510, floor: DEN }, { x: 10980, floor: DEN }, { x: 11320, floor: DEN }],
      petals: [{ x: 10800, floor: DEN, n: 1 }, { x: 11220, floor: DEN, n: 1 }],
    },
    {
      name: 'rest', x0: 11680, x1: 12280,
      floors: [{ x0: 11680, x1: 12280, y: HIGH }],
      // (the glow's teach: 1,440 px before the first lit patch's ring)
      says: [{ x: 11730, text: LINES_32.glow, teach: true }],
      flags: [{ x: 11900, floor: HIGH }],
      petals: [{ x: 12060, floor: HIGH, n: 1 }],
    },
    {
      name: '9 combine: the glow patches', x0: 12280, x1: 14440,
      floors: [{ x0: 12280, x1: 14440, y: DEN }],
      // (1,560 px: 18 s of creep, the waits in the dark on top)
      roots: [{ x0: 12600, x1: 14160, floor: DEN, up: n.rootUp, petals: 6 }],
      dark: [{ x0: 12280, x1: 14440, floor: DEN, glows: [stepGlow(12280)], pools: pools(...n.combine.prowlers), patches: n.combine.patches.map((x) => ({ x, root: roof(DEN), r: n.ring })) }],
      animals: n.combine.prowlers,
    },
    {
      name: 'rest', x0: 14440, x1: 15140,
      floors: [{ x0: 14440, x1: 15140, y: HIGH }],
      hearts: [{ x: 14680, floor: HIGH }],
      flags: [{ x: 14920, floor: HIGH }],
    },
    {
      name: '10 signature: over the den', x0: 15140, x1: 17320,
      floors: [{ x0: 15140, x1: 17320, y: DEN }],
      // (the longest root, 1,580 px: 19 s, one slow creep over all of them to the shrine ledge)
      roots: [{ x0: 15460, x1: 17040, floor: DEN, up: n.rootUp, petals: 6 }],
      dark: [{ x0: 15140, x1: 17320, floor: DEN, glows: [stepGlow(15140)], pools: pools(...n.den.prowlers), patches: n.den.patches.map((x) => ({ x, root: roof(DEN), r: n.ring })) }],
      animals: n.den.prowlers,
    },
    {
      name: '11 exit: the shrine ledge', x0: 17320, x1: 18020,
      floors: [{ x0: 17320, x1: 18020, y: HIGH }],
      petals: [{ x: 17420, floor: HIGH, n: 2 }],
    },
  ];
  // (1,000 px tall: the camera can then sit low enough to frame the low world's floor like every other floor)
  return { width: 18020, height: 1000, spawn: { x: 140, floor: LOW }, exit: { x: 17770, floor: HIGH }, waterY: LOW + 50, beats };
}

export const LEVEL_32: DirectLevel = { id: '3-2', layouts: [{ normal: glowwormPath(NORMAL_32), easy: glowwormPath(EASY_32) }] };
