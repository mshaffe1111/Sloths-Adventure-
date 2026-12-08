/**
 * 3-3 "In Its Footsteps": the whole level, hand-made (the board's page, reference/design/v2/3-3.md: Pitch 2's spine with Pitch 1's frog
 * line and rhythm break and Pitch 3's look-back; Matt's ruling 12-06: the giant's LAST STAMP BREAKS THE PACKED MUD WALL).
 * One rule: MOVE WHILE THE GIANT MOVES, BE STILL WHEN IT STOPS. Dot says it in Matt's words on the ledge before the drop, on every
 * setting, and again after his 2nd put-back on a stretch and every 3rd more (ENG-33Q; gait.ts REMIND, GaitDef.remind). The giant is an ancient giant ground sloth, gentle and
 * blind; it never hunts or chases. "The one where you walk under the giant step for step, and it turns out to be a sloth."
 *
 * This file IS the level: every floor, giant, thread, frog, flag, heart and the eye pair stands where it is written here, the same on every
 * play. direct/lay.ts turns the rows into the engine's stage; the mechanics are the engine's own, FROZEN pieces (the giant: gait.ts and
 * pieces/gaitPiece.ts; the frog line: frogLine.ts; the glowworm thread and its fuse: thread.ts; the eye pair: eyes.ts; the bodiless walker:
 * beatScript.ts). The giant's numbers are the toy row's, flown and bot-proven on both settings (direct/gaitHarness.ts NORMAL / EASY):
 * stride 84, 0.8 / 0.9 s a step; only each stretch's script and length are this level's.
 *
 * ONE CREATURE: three bodies on one beat (STRETCH below).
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

/** Matt's words for 3-3, verbatim (the board's six, Matt 6:56 PM 12-06 "U decide", the lead's ruling: all six; the rule in Matt's words
 *  in place of the threads line, his pick 12:56 PM 12-07, ENG-33Q). "Its feet are loud. Ours can be loud at the same time." was to be said
 *  after 3 misses in a stretch: the line said on his put-backs is the rule itself (GaitDef.remind), so it is NOT laid
 *  (directLevel33.test.ts names it) */
export const LINES_33 = {
  /** the rule, Matt's words (his pick 12:56 PM 12-07): said on the ledge and again after his put-backs (ENG-33Q) */
  rule: 'When it walks, we walk. When it stops, we freeze.',
  warm: "I'm not hiding. I'm keeping you warm.",
  bigger: "It's bigger with my eyes open. I checked.",
  wall: "It's packed solid. We'd need something really, really heavy.",
  sloth: "Pokey... it's a sloth. A really, really big sloth.",
  family: 'Standing still runs in the family.',
} as const;
/** the line not laid (the rule is said again on his put-backs instead) */
export const LINE_33_UNLAID = { loud: 'Its feet are loud. Ours can be loud at the same time.' } as const;

/**
 * THREE BODIES, ONE CREATURE (ENG-33D's `then` and `sleeps`; the lead's ruling 7:15 PM: one body for every run of stretches the same way,
 * a second body only where the way changes and never in view with the first). The sideways view is about 1,970 px of world wide (measured
 * on the stills), so at every handover the two bodies' nearest edges stay 2,000 px or more apart (directLevel33.test.ts, played).
 */
export const STRETCH = {
  /** body 1, beats 2-5: it sets off as he comes to the ledge's lip, its hind legs 144 px past it; he watches from the ledge (out of its
   *  band), drops into its trail, joins the frog line, reads it alone. 44 strides (EVEN: a stretch follows it), then it LIES DOWN at 6896 */
  follow: { x: 3200, far: 44 * STRIDE, from: 2250, to: 5950 },
  /** body 1 again, beat 7: it gets up where it slept as he comes up behind its rump (~700 px short of where it lies, ENG-33D's
   *  rule; 6050, 150 px behind it), the rhythm breaks once (Normal's half-step) and it looks back along its path; past his stretch it
   *  walks on INTO THE DARK ahead of him and is gone (ENG-33J `intoDark`). His stretch ends 50 px behind its hindmost foot's last place (the toy's margin). Tried and
   *  refused: 160 px short (more feet on the middle bot in its walk home); past its head, 9750 (four tiers stuck 20 s under it as it
   *  marked time); woken from 5800 (feet on the kid and the child). Logs: reference/qa-reports/DIRECT-33G/logs/rhythm-end-tries.txt */
  rhythm: { from: 6050, to: 8610, far: 30 * STRIDE },
  /** body 2, beat 8: it comes OUT OF THE DARK toward him and goes back into it behind him; the way on is under its belly (the toy's
   *  UNDER shape: from x - 1500, to x + 400). Its stretch starts 1,100 px past body 1's `to`: body 1's path ends at 9416, a little
   *  past where it is as he passes its `to`, and the dark closes over it about 2 s after it gets there (PIECES.md 1e rule 1, ENG-33L);
   *  body 2 comes on the step body 1 is gone (DIRECT-33S2: the old 3,300 px walk, ENG-33J's rule, shrunk 2,200 px; the lead's GO) */
  under: { x: 11210, far: 15 * STRIDE, from: 9710, to: 11610 },
} as const;
/** body 1's path's end, where it sleeps, and where it gets up */
export const SLEEP_X = STRETCH.follow.x + STRETCH.follow.far;
/** body 3, beat 9, the closing NOSE TO NOSE (ENG-33I `nose`; the toy's NOSE row), and IT COMES TO HIM (ENG-33R; Matt, 10:11 PM 12-07:
 *  "I can't finish the level. I'm stuck on a wall."): it comes out of the dark from BEHIND him as he passes `from` and walks no script:
 *  it comes to him wherever he is, from `from` to the wall's face, and stands with its head over him (gait.ts comeOn). He holds still
 *  under its nose; it sniffs; it walks on over him and its stamp breaks the wall (with him under its belly, if he waited at the wall);
 *  it walks on into the dark. Its `x`, `far` and `steps` say only where the stamp at the wall lands (gait.ts wallLead: 12 strides past
 *  where it stood when it walked to the old fixed mark) */
const C_X = 12164, C_FAR = 3, C_STEPS = 12;
export const CLOSE = {
  from: C_X + (C_FAR + 1) * STRIDE - 20, x: C_X, far: C_FAR * STRIDE, steps: C_STEPS,
  /** the middle of the closing's floor, where the old fixed mark was: the threads and their fuse hang there (it comes to him anywhere) */
  mark: C_X + (C_FAR + 1) * STRIDE,
  wallX: C_X + (C_FAR + C_STEPS) * STRIDE, wallW: 56, wallTall: 420,
  /** footfalls it walks on past the wall before the dark closes over it: he follows it out and it is still walking away ahead of
   *  him, on screen, when he passes Dot's reveal line (DIRECT-33S2) */
  out: 16,
} as const;
/** the reveal past the broken wall (PIECES.md 1d: the second line is on the card ~8-12 s after the first; 1,600-2,400 px of quiet floor
 *  after the first before the shrine) */
export const REVEAL = { dot: CLOSE.wallX + CLOSE.wallW + 10, pokey: CLOSE.wallX + CLOSE.wallW + 110 } as const;
/** the last flag, before the wall; the shrine 1,610 px of quiet floor past Dot's line (PIECES.md 1d: 1,600-2,400), 1,990 px past that
 *  flag (levels.test.ts: under 2,000) */
export const LAST_FLAG = CLOSE.wallX - 314;
export const EXIT_X = REVEAL.dot + 1610;
export const WIDTH = EXIT_X + 400;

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
  /** beat 9's set: the closing, nose to nose; no beats (it walks no script: it comes to him, ENG-33R) */
  close: GaitSet;
  /** a heart by every flag (Easy's rule in this game) */
  flagHearts: boolean;
}

export const NORMAL_33: Numbers33 = {
  follow: { ...BASE_N, beats: [{ steps: 4, stop: 2.4, kind: 'listen' }, { steps: 3, stop: 1.4, kind: 'sniff' }, { steps: 5, stop: 3.4, kind: 'listen' }, { steps: 2, stop: 1.2, kind: 'sniff' }, { steps: 4, stop: 2, kind: 'listen' }] },
  rhythm: { ...BASE_N, beats: [{ steps: 4, stop: 2.4, kind: 'listen' }, { steps: 3, stop: 1.4, kind: 'sniff' }, { steps: 4, stop: 3, kind: 'look' }, { steps: 1, stop: 1.8, kind: 'listen', half: true }] },
  under: { ...BASE_N, beats: [{ steps: 4, stop: 2.4, kind: 'listen' }, { steps: 3, stop: 1.4, kind: 'sniff' }, { steps: 4, stop: 3, kind: 'look' }, { steps: 1, stop: 1.8, kind: 'listen', half: true }] },
  // (the closing at Easy's flown pace on both settings, 0.9 s a footfall: walking off it stays in view for the slowest follower when Dot
  //  says the reveal, DIRECT-33S2; Easy is never harder: equal)
  close: { ...BASE_N, stepS: 0.9, beats: [] },
  flagHearts: false,
};
export const EASY_33: Numbers33 = {
  follow: { ...BASE_E, beats: [{ steps: 4, stop: 2.4, kind: 'listen' }, { steps: 3, stop: 1.8, kind: 'sniff' }, { steps: 5, stop: 2.8, kind: 'listen' }, { steps: 2, stop: 1.6, kind: 'sniff' }, { steps: 4, stop: 2, kind: 'listen' }] },
  rhythm: { ...BASE_E, beats: [{ steps: 4, stop: 2.4, kind: 'listen' }, { steps: 3, stop: 1.8, kind: 'sniff' }, { steps: 4, stop: 2.8, kind: 'look' }] },
  under: { ...BASE_E, beats: [{ steps: 4, stop: 2.4, kind: 'listen' }, { steps: 3, stop: 1.8, kind: 'sniff' }, { steps: 4, stop: 2.8, kind: 'look' }] },
  close: { ...BASE_E, beats: [] },
  flagHearts: true,
};

/** a glowworm thread on the giant's beat: from 520 over the gallery floor down to 300 over it (the toy's hung from 620 to 470: upright
 *  that was half behind the HUD; this one hangs to the middle of the screen, the cue in view when the giant is not); over the ledge too */
const thread = (x: number, i = 0) => ({ x, top: FLOOR - 520, bottom: FLOOR - 300 + (i % 3) * 12, look: 'lit' as const, beat: { foot: BEAT_33 } });

/** the frog line over body 1's two stretches: its seats ARE the body's one line of prints (it walked in: 6 strides of trail, 16 strides
 *  of prints behind its lead; `far` the two stretches' sum, ENG-33D section 3); a frog 5 and 7 prints behind its newest print, the 6th his */
const F = STRETCH.follow, R = STRETCH.rhythm, U = STRETCH.under;
const SEATS = usedPrints({ x: F.x, dir: 1, stride: STRIDE, far: F.far + R.far }, 16 * STRIDE);
export const FROGS = { prints: SEATS.map((x) => ({ x, y: FLOOR })), from: SEATS.indexOf(F.x - STRIDE), slots: [5, 7] } as const;
/** they scatter as its landing reaches here (about where beat 5, "read it alone", begins for him), to a pool under its belly */
export const SCATTER = { past: F.x + 30 * STRIDE, pool: { x: F.x + 26 * STRIDE, y: FLOOR } } as const;

/** (a giant carries BOTH settings' sets, and the piece plays the one the game is on: the layouts differ only in what is not the giant's) */
function footsteps(n: Numbers33): DirectLayout {
  /** body 1: follow, sleep, get up, the rhythm breaks, it walks on into the dark */
  const body1: Giant = { beat: BEAT_33, remind: LINES_33.rule, x: F.x, floor: FLOOR, dir: 1, stride: STRIDE, far: F.far, firmEvery: 2, trail: 6, from: F.from, to: F.to,
    // (heard only with his feet on the gallery floor: the ledge over it is the safe place to watch from)
    band: [FLOOR - 70, FLOOR + 30], normal: NORMAL_33.follow, easy: EASY_33.follow,
    // (it lies down at the breather)
    sleeps: true,
    // (past the rhythm stretch it walks on ahead of him into the dark and is gone: ENG-33J)
    then: [{ from: R.from, to: R.to, far: R.far, firmEvery: 2, normal: NORMAL_33.rhythm, easy: EASY_33.rhythm, intoDark: true }] };
  /** body 2: out of the dark toward him, and back into it behind him */
  const body2: Giant = { beat: BEAT_33, remind: LINES_33.rule, x: U.x, floor: FLOOR, dir: -1, stride: STRIDE, far: U.far, firmEvery: 2, from: U.from, to: U.to, normal: NORMAL_33.under, easy: EASY_33.under, fromDark: true, intoDark: true };
  /** body 3: the closing, nose to nose, out of the dark from behind him */
  const body3: Giant = {
    beat: BEAT_33, remind: LINES_33.rule, x: CLOSE.x, floor: FLOOR, dir: 1, stride: STRIDE, far: CLOSE.far, firmEvery: 2, from: CLOSE.from, to: CLOSE.wallX, normal: NORMAL_33.close, easy: EASY_33.close,
    closing: { sniff: 1.6, steps: CLOSE.steps, out: CLOSE.out, wall: { x0: CLOSE.wallX, x1: CLOSE.wallX + CLOSE.wallW, top: FLOOR - CLOSE.wallTall }, nose: true },
    fromDark: true, intoDark: true,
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
      // (it sets off as he comes to the ledge's lip; he is out of its hearing up here. Dot says the rule as he gets there, 100 px before
      //  it sets off and 100 before the drop: nothing on the ledge can hear him. A lesson he needs to pass: a must on every setting)
      says: [{ x: 2150, text: LINES_33.rule, teach: true, warn: true }],
      // (a thin shelf over the gallery floor: the giant's prints and the frogs' first seats lie on the floor under it)
      floors: [{ x0: 1300, x1: 2300, y: LEDGE, thin: 40 }, { x0: 1300, x1: 2300, y: FLOOR }],
      threads: [1650, 2050].map((x, i) => thread(x, i)),
      flags: [{ x: 2200, floor: LEDGE }],
      petals: [{ x: 1600, floor: LEDGE, n: 2 }],
      giants: [body1],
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
      name: '5 read it alone', x0: 5000, x1: 5900,
      floors: [{ x0: 5000, x1: 5900, y: FLOOR }],
      threads: [5300, 5750].map((x, i) => thread(x, i)),
      petals: [{ x: 5200, floor: FLOOR, n: 1 }, { x: 5600, floor: FLOOR, n: 1 }],
    },
    {
      name: '6 breather', x0: 5900, x1: 6050,
      // (past his stretch's end it walks on to 6896 and LIES DOWN; he rests behind its rump, a heart, a flag, the snail and Dot's joke in a
      //  glowworm hollow; it gets up only when he comes up behind it, 6050)
      says: [{ x: 5960, text: LINES_33.bigger, story: 'Dot' }],
      floors: [{ x0: 5900, x1: 6050, y: FLOOR }],
      hearts: [{ x: 6010, floor: FLOOR }],
      flags: [{ x: 5980, floor: FLOOR }],
      // (the snail, in plain sight among its prints: "Some of those prints are very slow", finds.ts w3_snail)
      finds: [{ x: 5920, floor: FLOOR, id: 'w3_snail' }],
      dark: [{ x0: 5550, x1: 6250, floor: FLOOR, glows: [{ x: 5700, y: FLOOR - 140, awake: true }, { x: 6000, y: FLOOR - 160, awake: true }, { x: 6230, y: FLOOR - 140 }] }],
    },
    {
      name: '7 the rhythm breaks', x0: 6050, x1: 9600,
      floors: [{ x0: 6050, x1: 9600, y: FLOOR }],
      threads: [6600, 7100, 7600, 8100, 8550].map((x, i) => thread(x, i)),
      flags: [{ x: 8000, floor: FLOOR }],
      petals: [{ x: 6900, floor: FLOOR, n: 1 }, { x: 7400, floor: FLOOR, n: 1 }, { x: 8300, floor: FLOOR, n: 1 }, { x: 9000, floor: FLOOR, n: 2 }],
    },
    {
      name: '8 under its belly', x0: 9600, x1: 11700,
      // (the way changes, so a second body: body 1 walks off ahead into the dark and is gone; body 2 comes out of the dark toward him
      //  only then (ENG-33J: one body about at a time). It goes about 2 s after its path's end, 9416 (ENG-33L))
      floors: [{ x0: 9600, x1: 11700, y: FLOOR }],
      giants: [body2],
      // (a thread every 400 px over its walk toward him: one is in the upright view at each of its stops)
      threads: [9810, 10210, 10610, 11010, 11410].map((x, i) => thread(x, i)),
      flags: [{ x: 10000, floor: FLOOR }],
      petals: [{ x: 10200, floor: FLOOR, n: 1 }, { x: 10500, floor: FLOOR, n: 2 }, { x: 10900, floor: FLOOR, n: 1 }, { x: 11300, floor: FLOOR, n: 1 }],
    },
    {
      name: '9 the circle closes', x0: 11700, x1: WIDTH,
      // (the packed mud wall stands ahead; Dot explains it as he comes to the closing, before the giant comes. It comes out of the dark
      //  from behind him, to him, wherever he is, and stands with its head over him (ENG-33R: no fixed place to wait); the long hold; the
      //  threads round the middle of the floor wake while he holds still; it sniffs, walks on over him and its stamp breaks the wall; he
      //  follows it out. The reveal is said past the wall, so only after the hold and the stamp, with 1,950 px of quiet floor
      //  after Dot's line before the shrine)
      says: [
        { x: CLOSE.from - 50, text: LINES_33.wall, teach: true },
        { x: REVEAL.dot, text: LINES_33.sloth, story: 'Dot' },
        { x: REVEAL.pokey, text: LINES_33.family, story: 'Pokey' },
      ],
      floors: [{ x0: 11700, x1: WIDTH, y: FLOOR }],
      giants: [body3],
      // (the flag before the closing, and the last one past the wall: only reached once the stamp has broken it)
      // (no checkpoint pops while a reveal card is up (the lead's bar 8:14 AM 12-07): one flag before the wall, where he follows the giant
      //  out, about 4 s before Dot's line (its CHECKPOINT text lasts 0.8 s, engine.ts addFloatingText): the last one, under 2,000 px
      //  from the shrine (levels.test.ts). A flag past the wall is reached while Pokey's card is up (the played test))
      flags: [{ x: 11750, floor: FLOOR }, { x: LAST_FLAG, floor: FLOOR }],
      petals: [{ x: 12200, floor: FLOOR, n: 1 }, { x: REVEAL.pokey + 500, floor: FLOOR, n: 2 }, { x: REVEAL.pokey + 1100, floor: FLOOR, n: 1 }, { x: EXIT_X - 300, floor: FLOOR, n: 1 }],
      threads: [CLOSE.mark - 450, CLOSE.mark, CLOSE.mark + 450].map((x, i) => ({ ...thread(x, i), look: 'dark' as const, fuse: 'wake', to: 'lit' as const })),
      fuses: [{ id: 'wake', x: CLOSE.mark, y: FLOOR - 520, speed: 260, easy: 1.5, on: { near: 900, still: 1.5 } }],
      // (far back over the way out: two amber eyes open as he comes, and blink)
      eyes: [{ x: EXIT_X + 100, y: FLOOR - 330, pose: 'half', every: 3.4, appear: 1400 }],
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
