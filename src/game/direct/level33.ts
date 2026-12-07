/**
 * 3-3 "In Its Footsteps": the whole level, hand-made (the board's page, reference/design/v2/3-3.md: Pitch 2's spine with Pitch 1's frog
 * line and rhythm break and Pitch 3's look-back; Matt's ruling 12-06: the giant's LAST STAMP BREAKS THE PACKED MUD WALL).
 * One rule, never said aloud: MOVE WHILE THE GIANT MOVES, BE STILL WHEN IT STOPS. The giant is an ancient giant ground sloth, gentle and
 * blind; it never hunts or chases. "The one where you walk under the giant step for step, and it turns out to be a sloth."
 *
 * This file IS the level: every floor, giant, thread, frog, flag, heart and the eye pair stands where it is written here, the same on every
 * play. direct/lay.ts turns the rows into the engine's stage; the mechanics are the engine's own, FROZEN pieces (the giant: gait.ts and
 * pieces/gaitPiece.ts; the frog line: frogLine.ts; the glowworm thread and its fuse: thread.ts; the eye pair: eyes.ts; the bodiless walker:
 * beatScript.ts). The giant's numbers are the toy row's, flown and bot-proven on both settings (direct/gaitHarness.ts NORMAL / EASY):
 * stride 84, 0.8 / 0.9 s a step; only each stretch's script and length are this level's.
 *
 * ONE CREATURE, A STRETCH EACH: the giants below share one beat's name. A giant that has finished its stretch stands where it stopped
 * (the piece draws it so), and the next stretch's giant waits about 1,500 px or more past its head, so two are not on one screen.
 *
 * The words are Matt's (LINES_33), verbatim; directLevel33.test.ts holds them.
 */
import type { Beat, DirectLayout, DirectLevel, Giant } from './lay.ts';
import { usedPrints, type GaitSet } from '../gait.ts';

/** heights (y of a floor's top): the gallery floor every giant walks, the watching ledge (out of its hearing), the world (1,000 px, as
 *  3-2's: the camera frames the floor like every other floor upright, and the giant's 445 px stand under the world's top) */
const FLOOR = 770, LEDGE = 590, HEIGHT = 1000;
/** its stride (px): the toy's, flown. Five of his heights tall (gait.ts TALL_UNSET), so 4 strides (336) are under its 445 */
export const STRIDE = 84;
/** the giants' one beat: one creature */
export const BEAT_33 = 'giant';
/** the far-off shift in the first chamber, heard and never seen (its own beat: one writer a beat) */
const FAR = 'far';

/** Matt's words for 3-3, verbatim (the board's six, Matt 6:56 PM 12-06 "U decide", the lead's ruling: all six). The third, "Its feet are
 *  loud. Ours can be loud at the same time.", is said after 3 misses in a stretch: no piece says a line on a miss count, so it is NOT laid
 *  (it is the engine line's; directLevel33.test.ts names it) */
export const LINES_33 = {
  threads: 'Look. When it walks, the threads swing.',
  warm: "I'm not hiding. I'm keeping you warm.",
  bigger: "It's bigger with my eyes open. I checked.",
  wall: "It's packed solid. We'd need something really, really heavy.",
  sloth: "Pokey... it's a sloth. A really, really big sloth.",
  family: 'Standing still runs in the family.',
} as const;
/** the line no piece can say yet (after 3 misses in one stretch) */
export const LINE_33_UNLAID = { loud: 'Its feet are loud. Ours can be loud at the same time.' } as const;

/** the stretches (x of where its lead foot stands as it starts, how far it walks, HIS stretch from..to) */
export const STRETCH = {
  /** beats 2-5: it sets off as he comes to the ledge's lip, its hind legs 144 px past it (upright he sees about 390 px of the world);
   *  he watches from the ledge (out of its band), drops into its trail, joins the frog line, then reads it alone */
  follow: { x: 3200, far: 51 * STRIDE, from: 2250, to: 6600 },
  /** beat 7: the rhythm breaks once (Normal's half-step) and it looks back along its path */
  rhythm: { x: 10080, far: 26 * STRIDE, from: 9300, to: 11400 },
  /** beat 8: it walks TOWARD him; the way on is under its belly, between its feet (the toy's UNDER shape: from x - 1500, to x + 400) */
  under: { x: 15300, far: 15 * STRIDE, from: 13800, to: 15700 },
} as const;
/** beat 9: it walks in two strides and stands; he holds still; it sniffs; four footfalls to the wall, the fourth the stamp (the toy's) */
export const CLOSE = { from: 16800, start: 17596, wallX: 17596 + 6 * STRIDE, wallW: 56, wallTall: 420 } as const;
export const WIDTH = 19600;
export const EXIT_X = 19200;

/** the giant's numbers, one setting each (the toy's proven sets, gaitHarness.ts:35/:39: grace 0.5 / 1.0 s, a stop announced 0.5 / 0.8 s
 *  ahead, the tell 0.5 / 0.8 s, Easy's rhythm steady with no half-step, the closing's hold 6 s Normal, 4 s Easy) */
const BASE_N: Omit<GaitSet, 'beats'> = { stepS: 0.8, announce: 0.5, grace: 0.5, tell: 0.5, shut: 0.2, shadow: 0.6, spare: 1, after: 1, hold: 6 };
const BASE_E: Omit<GaitSet, 'beats'> = { stepS: 0.9, announce: 0.8, grace: 1, tell: 0.8, shut: 0.3, shadow: 0.9, spare: 1, after: 1.2, hold: 4 };

/** everything that differs by setting */
export interface Numbers33 {
  /** beats 2-5's script: listens and sniffs of different lengths, no half-step, no look (those are beat 7's) */
  follow: GaitSet;
  /** beat 7's: the toy's walker script (Normal: a long listen, a sniff, the look back, the half-step; Easy: steady) */
  rhythm: GaitSet;
  /** beat 8's: walking toward him */
  under: GaitSet;
  /** beat 9's set: its two strides in, then the closing */
  close: GaitSet;
  /** a heart by every flag (Easy's rule in this game) */
  flagHearts: boolean;
}

export const NORMAL_33: Numbers33 = {
  follow: { ...BASE_N, beats: [{ steps: 4, stop: 2.4, kind: 'listen' }, { steps: 3, stop: 1.4, kind: 'sniff' }, { steps: 5, stop: 3.4, kind: 'listen' }, { steps: 2, stop: 1.2, kind: 'sniff' }, { steps: 4, stop: 2, kind: 'listen' }] },
  rhythm: { ...BASE_N, beats: [{ steps: 4, stop: 2.4, kind: 'listen' }, { steps: 3, stop: 1.4, kind: 'sniff' }, { steps: 4, stop: 3, kind: 'look' }, { steps: 1, stop: 1.8, kind: 'listen', half: true }] },
  under: { ...BASE_N, beats: [{ steps: 4, stop: 2.4, kind: 'listen' }, { steps: 3, stop: 1.4, kind: 'sniff' }, { steps: 4, stop: 3, kind: 'look' }, { steps: 1, stop: 1.8, kind: 'listen', half: true }] },
  close: { ...BASE_N, beats: [{ steps: 2, stop: 0 }] },
  flagHearts: false,
};
export const EASY_33: Numbers33 = {
  follow: { ...BASE_E, beats: [{ steps: 4, stop: 2.4, kind: 'listen' }, { steps: 3, stop: 1.8, kind: 'sniff' }, { steps: 5, stop: 2.8, kind: 'listen' }, { steps: 2, stop: 1.6, kind: 'sniff' }, { steps: 4, stop: 2, kind: 'listen' }] },
  rhythm: { ...BASE_E, beats: [{ steps: 4, stop: 2.4, kind: 'listen' }, { steps: 3, stop: 1.8, kind: 'sniff' }, { steps: 4, stop: 2.8, kind: 'look' }] },
  under: { ...BASE_E, beats: [{ steps: 4, stop: 2.4, kind: 'listen' }, { steps: 3, stop: 1.8, kind: 'sniff' }, { steps: 4, stop: 2.8, kind: 'look' }] },
  close: { ...BASE_E, beats: [{ steps: 2, stop: 0 }] },
  flagHearts: true,
};

/** a glowworm thread on the giant's beat: from 520 over the gallery floor down to 300 over it (the toy's hung from 620 to 470: upright
 *  that was half behind the HUD; this one hangs to the middle of the screen, the cue in view when the giant is not); over the ledge too */
const thread = (x: number, i = 0) => ({ x, top: FLOOR - 520, bottom: FLOOR - 300 + (i % 3) * 12, look: 'lit' as const, beat: { foot: BEAT_33 } });

/** the frog line on the first stretch: its seats ARE the giant's prints (it walked in: 6 strides of trail, 16 strides of prints behind its
 *  lead); a frog 5 and 7 prints behind its newest print, the 6th his */
const F = STRETCH.follow;
const SEATS = usedPrints({ x: F.x, dir: 1, stride: STRIDE, far: F.far }, 16 * STRIDE);
export const FROGS = { prints: SEATS.map((x) => ({ x, y: FLOOR })), from: SEATS.indexOf(F.x - STRIDE), slots: [5, 7] } as const;
/** they scatter as its landing reaches here (about where beat 5, "read it alone", begins for him), to a pool under its belly */
export const SCATTER = { past: F.x + 30 * STRIDE, pool: { x: F.x + 26 * STRIDE, y: FLOOR } } as const;

/** (a giant carries BOTH settings' sets, and the piece plays the one the game is on: the layouts differ only in what is not the giant's) */
function footsteps(n: Numbers33): DirectLayout {
  const follow: Giant = { beat: BEAT_33, x: F.x, floor: FLOOR, dir: 1, stride: STRIDE, far: F.far, firmEvery: 2, trail: 6, from: F.from, to: F.to,
    // (heard only with his feet on the gallery floor: the ledge over it is the safe place to watch from)
    band: [FLOOR - 70, FLOOR + 30], normal: NORMAL_33.follow, easy: EASY_33.follow };
  const R = STRETCH.rhythm, U = STRETCH.under;
  const rhythm: Giant = { beat: BEAT_33, x: R.x, floor: FLOOR, dir: 1, stride: STRIDE, far: R.far, firmEvery: 2, trail: 6, from: R.from, to: R.to, normal: NORMAL_33.rhythm, easy: EASY_33.rhythm };
  const under: Giant = { beat: BEAT_33, x: U.x, floor: FLOOR, dir: -1, stride: STRIDE, far: U.far, firmEvery: 2, from: U.from, to: U.to, normal: NORMAL_33.under, easy: EASY_33.under };
  const closer: Giant = {
    beat: BEAT_33, x: CLOSE.start, floor: FLOOR, dir: 1, stride: STRIDE, far: 2 * STRIDE, from: CLOSE.from, to: CLOSE.wallX, normal: NORMAL_33.close, easy: EASY_33.close,
    closing: { sniff: 1.6, steps: 4, out: 6, wall: { x0: CLOSE.wallX, x1: CLOSE.wallX + CLOSE.wallW, top: FLOOR - CLOSE.wallTall } },
  };
  const beats: Beat[] = [
    {
      name: '1 the circle', x0: 0, x1: 1300,
      // (the first chamber, on the ledge's height: far off, something heavy shifts its weight; every thread here swings once)
      floors: [{ x0: 0, x1: 1300, y: LEDGE }],
      walkers: [{ beat: FAR, prints: [-900, -816, -732], every: 0.9, easy: 1, moves: [{ stop: 3.5 }, { steps: 2 }, { stamp: true }] }],
      threads: [420, 820, 1180].map((x, i) => ({ ...thread(x, i), beat: { foot: FAR } })),
      flags: [{ x: 1000, floor: LEDGE }],
      // (the first chamber is dark: one glowworm awake, the rest wake for a sloth who stands still, as 3-1 taught; the game's World 3 zones)
      dark: [{ x0: 0, x1: 1300, floor: LEDGE, glows: [{ x: 250, y: LEDGE - 110, awake: true }, { x: 650, y: LEDGE - 130 }, { x: 1050, y: LEDGE - 110 }] }],
      petals: [{ x: 500, floor: LEDGE, n: 2 }],
    },
    {
      name: '2 watch from the ledge', x0: 1300, x1: 2300,
      // (it sets off as he comes to the ledge's lip; he is out of its hearing up here. Dot teaches the rule as he gets there, the threads
      //  beside him, 100 px before it sets off and 100 before the drop: nothing on the ledge can hear him)
      says: [{ x: 2150, text: LINES_33.threads, teach: true }],
      // (a thin shelf over the gallery floor: the giant's prints and the frogs' first seats lie on the floor under it)
      floors: [{ x0: 1300, x1: 2300, y: LEDGE, thin: 40 }, { x0: 1300, x1: 2300, y: FLOOR }],
      threads: [1650, 2050].map((x, i) => thread(x, i)),
      flags: [{ x: 2200, floor: LEDGE }],
      petals: [{ x: 1600, floor: LEDGE, n: 2 }],
      giants: [follow],
      frogLines: [{ beat: BEAT_33, prints: FROGS.prints, slots: [...FROGS.slots], from: FROGS.from, scatter: { on: { past: SCATTER.past }, pool: SCATTER.pool, stay: 0 } }],
    },
    {
      name: '3 first follow', x0: 2300, x1: 3700,
      // (he drops into its trail: the first miss on a stretch is spared, a rumble and the threads flash. Dot dives into his fur)
      says: [{ x: 2450, text: LINES_33.warm, story: 'Dot' }],
      floors: [{ x0: 2300, x1: 3700, y: FLOOR }],
      threads: [2700, 3300].map((x, i) => thread(x, i)),
      petals: [{ x: 2600, floor: FLOOR, n: 2 }, { x: 3300, floor: FLOOR, n: 1 }],
    },
    {
      name: '4 the frog line', x0: 3700, x1: 5000,
      floors: [{ x0: 3700, x1: 5000, y: FLOOR }],
      threads: [4100, 4600].map((x, i) => thread(x, i + 1)),
      flags: [{ x: 4300, floor: FLOOR }],
      petals: [{ x: 4000, floor: FLOOR, n: 2 }, { x: 4700, floor: FLOOR, n: 1 }],
    },
    {
      name: '5 read it alone', x0: 5000, x1: 6600,
      floors: [{ x0: 5000, x1: 6600, y: FLOOR }],
      threads: [5400, 5900, 6350].map((x, i) => thread(x, i)),
      flags: [{ x: 6400, floor: FLOOR }],
      petals: [{ x: 5300, floor: FLOOR, n: 1 }, { x: 5900, floor: FLOOR, n: 2 }],
    },
    {
      name: '6 breather', x0: 6600, x1: 9300,
      // (it has stopped where its stretch ends and stands asleep; he walks on under it to a heart and a flag, and Dot's joke)
      says: [{ x: 7900, text: LINES_33.bigger, story: 'Dot' }],
      floors: [{ x0: 6600, x1: 9300, y: FLOOR }],
      hearts: [{ x: 8200, floor: FLOOR }],
      flags: [{ x: 8000, floor: FLOOR }],
      // (the snail, in plain sight among its prints: "Some of those prints are very slow", finds.ts w3_snail)
      finds: [{ x: 6900, floor: FLOOR, id: 'w3_snail' }],
      // (a glowworm hollow past where it sleeps: the heart and the flag in its light, clear of both giants' bodies)
      dark: [{ x0: 7750, x1: 9100, floor: FLOOR, glows: [{ x: 8050, y: FLOOR - 120, awake: true }, { x: 8450, y: FLOOR - 140, awake: true }, { x: 8850, y: FLOOR - 120 }] }],
      petals: [{ x: 7200, floor: FLOOR, n: 2 }, { x: 8500, floor: FLOOR, n: 2 }],
    },
    {
      name: '7 the rhythm breaks', x0: 9300, x1: 12900,
      floors: [{ x0: 9300, x1: 12900, y: FLOOR }],
      giants: [rhythm],
      threads: [9700, 10300, 10900, 11500].map((x, i) => thread(x, i)),
      flags: [{ x: 10100, floor: FLOOR }, { x: 12300, floor: FLOOR }],
      petals: [{ x: 9500, floor: FLOOR, n: 2 }, { x: 10400, floor: FLOOR, n: 1 }, { x: 11200, floor: FLOOR, n: 1 }, { x: 11900, floor: FLOOR, n: 2 }],
    },
    {
      name: '8 under its belly', x0: 12900, x1: 16300,
      floors: [{ x0: 12900, x1: 16300, y: FLOOR }],
      giants: [under],
      threads: [13600, 14300, 15000, 15800].map((x, i) => thread(x, i)),
      flags: [{ x: 14500, floor: FLOOR }],
      petals: [{ x: 13200, floor: FLOOR, n: 1 }, { x: 13900, floor: FLOOR, n: 1 }, { x: 14800, floor: FLOOR, n: 1 }, { x: 15300, floor: FLOOR, n: 1 }, { x: 16000, floor: FLOOR, n: 1 }],
    },
    {
      name: '9 the circle closes', x0: 16300, x1: WIDTH,
      // (the packed mud wall stands at its last footfall; the long hold; the threads round them wake while he holds still; its last
      //  stamp breaks the wall and he follows its prints out. Dot explains the locked wall as he comes to the closing, before the hold;
      //  the reveal is said past the wall, so only after the hold, the threads waking and the stamp; 900 px of walk before the shrine)
      says: [
        { x: 16600, text: LINES_33.wall, teach: true },
        { x: 18300, text: LINES_33.sloth, story: 'Dot' },
        { x: 18450, text: LINES_33.family, story: 'Pokey' },
      ],
      floors: [{ x0: 16300, x1: WIDTH, y: FLOOR }],
      giants: [closer],
      // (the last flag past the wall: only reached once the stamp has broken it)
      flags: [{ x: 16700, floor: FLOOR }, { x: 18250, floor: FLOOR }],
      petals: [{ x: 16400, floor: FLOOR, n: 1 }, { x: 17000, floor: FLOOR, n: 1 }, { x: 17600, floor: FLOOR, n: 1 }, { x: 18500, floor: FLOOR, n: 2 }, { x: 18950, floor: FLOOR, n: 1 }],
      threads: [16900, 17350, 17800].map((x, i) => ({ ...thread(x, i), look: 'dark' as const, fuse: 'wake', to: 'lit' as const })),
      fuses: [{ id: 'wake', x: 17350, y: FLOOR - 620, speed: 260, easy: 1.5, on: { near: 900, still: 1.5 } }],
      // (far back over the way out: two amber eyes open as he comes, and blink)
      eyes: [{ x: 19300, y: FLOOR - 330, pose: 'half', every: 3.4, appear: 1400 }],
    },
  ];
  // (flags by the hand-built rule, levels.test.ts: under 2,300 px apart from the start, the last under 2,000 from the shrine. On a giant's
  //  stretch a flag is only where he comes back after a lost life: nothing on this level takes one, and its firm prints are his respawns)
  // (Easy: a heart by every flag that has none within reach already)
  if (n.flagHearts) for (const b of beats) for (const f of b.flags ?? []) if (!(b.hearts ?? []).some((h) => Math.abs(h.x - f.x) < 260)) (b.hearts ??= []).push({ x: f.x + 70, floor: f.floor });
  // (the water line under the floors, the game's rule for every level: no gap shows it)
  return { width: WIDTH, height: HEIGHT, spawn: { x: 250, floor: LEDGE }, exit: { x: EXIT_X, floor: FLOOR }, waterY: FLOOR + 50, beats };
}

export const LEVEL_33: DirectLevel = { id: '3-3', layouts: [{ normal: footsteps(NORMAL_33), easy: footsteps(EASY_33) }] };
