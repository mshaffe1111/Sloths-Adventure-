/**
 * The walking giant's TOY ROW (a test HARNESS: tools/engine/generalitycheck.ts exempts *Harness.ts; it names a toy id, so it may not be
 * engine code). A hand-made direct level (direct/lay.ts) that is no stage of the game: one flat floor, a giant that walks a script on
 * the first stretch (a long listen, a short sniff, a look back and, on Normal, the half-step), a second that walks TOWARD him on the
 * next (the way on is under it, between its feet), then a third's CLOSING: it stands, he holds still, it sniffs, walks off and its last stamp breaks the packed wall before the exit.
 * Read by gaitRow.test.ts (the real engine, frame by frame), gaitFlight.test.ts (the flown fairness numbers), tools/inspect/gaitBots.test.ts
 * (the bots' "step when it steps"), each through gaitPlayHarness.ts withGaitToy, and by the page for the stills and the draw check
 * (tools/engine/gaitBoot.ts lends it a slot). Both settings; Easy is never harder (gait.ts checkGait).
 */
import type { DirectLayout, DirectLevel, Giant } from './lay.ts';
import { usedPrints, type GaitSet } from '../gait.ts';
import { cfg as toyCfg } from '../gen2/toyWorld.ts';
import type { LevelConfig } from '../types.ts';

// (3-95 is the frog line's page toy and 3-96 the thread's, threadFixtureStage.ts: this row keeps its own id)
export const GAIT_TOY = '3-94';
export const gaitCfg: LevelConfig = { ...toyCfg(GAIT_TOY, 'sprint'), unlocked: true };

/** the floor's top, the world's size */
/** (it stands five times his drawn height, gait.ts TALL_UNSET: no `tall` of its own. Its stride: four of them, one foot's own step,
 *  are three quarters of that, so its walk reads as a walk: gaitDraw.ts) */
export const TOY = { floor: 770, width: 7800, height: 1400, stride: 84, firmEvery: 2 } as const;
/** the first stretch (he travels right, behind it), the closing's stretch, the wall, the exit */
/** (its stretch ends where a follower behind its hindmost foot can still walk out as it marks time at its path's end) */
export const WALK = { from: 700, to: 3200, x: 1400, far: 31 * 84 } as const;
/** the second stretch: a giant walking TOWARD him (he travels right, it walks left): the only way on is under it, between its feet */
export const UNDER = { from: 3400, to: 5300, x: 4900, far: 15 * 84 } as const;
export const CLOSE = { from: 5700, to: 7000, x: 7000 - 4 * TOY.stride, wall: { x0: 7000, x1: 7056, top: TOY.floor - 420 } } as const;
/** the floor, in four pieces at one height: the draw check stands him in the middle of each (tools/perf/run.mjs: a spot a platform), so
 *  one spot is at the walker's heels as it sets off and one is under the closing giant where it stands */
export const FLOORS = [[0, 1500], [1500, 3900], [3900, 5700], [5700, TOY.width]] as const;

/** the settings' numbers (the board's lists, 3-3.md: grace 0.5 s Normal, 1.0 s Easy; a stop announced 0.5 / 0.8 s ahead; Easy's rhythm
 *  steady, with no half-step; the closing's hold 6 s Normal, 4 s Easy) */
export const NORMAL: GaitSet = {
  stepS: 0.8, announce: 0.5, grace: 0.5, tell: 0.5, shut: 0.2, shadow: 0.6, spare: 1, after: 1, hold: 6,
  beats: [{ steps: 4, stop: 2.4, kind: 'listen' }, { steps: 3, stop: 1.4, kind: 'sniff' }, { steps: 4, stop: 3, kind: 'look' }, { steps: 1, stop: 1.8, kind: 'listen', half: true }],
};
export const EASY: GaitSet = {
  stepS: 0.9, announce: 0.8, grace: 1, tell: 0.8, shut: 0.3, shadow: 0.9, spare: 1, after: 1.2, hold: 4,
  beats: [{ steps: 4, stop: 2.4, kind: 'listen' }, { steps: 3, stop: 1.8, kind: 'sniff' }, { steps: 4, stop: 2.8, kind: 'look' }],
};

/** the two giants are one creature, a stretch each: one beat */
export const TOY_BEAT = 'giant';
/** (it walked in: the prints of its last six strides lie behind its stance, 16 strides of prints behind its lead in all) */
const walker: Giant = { beat: TOY_BEAT, x: WALK.x, floor: TOY.floor, dir: 1, stride: TOY.stride, far: WALK.far, firmEvery: TOY.firmEvery, trail: 6, from: WALK.from, to: WALK.to, normal: NORMAL, easy: EASY };
/** the frog line on the walker's beat: its seats ARE the giant's prints (gait.ts usedPrints: every second stride's place), from 16
 *  strides behind where its lead stands. Its newest print as it starts is the eighth; the frogs keep 5 and 7 prints behind its newest
 *  print, behind its hindmost foot, the 6th left empty for him ("a frog ahead, a frog behind") */
const SEATS = usedPrints({ x: WALK.x, dir: 1, stride: TOY.stride, far: WALK.far }, 16 * TOY.stride);
export const FROG = {
  prints: SEATS.map((x) => ({ x, y: TOY.floor })),
  from: SEATS.indexOf(WALK.x - TOY.stride), slots: [5, 7],
} as const;
/** the one that comes the other way */
const coming: Giant = { beat: TOY_BEAT, x: UNDER.x, floor: TOY.floor, dir: -1, stride: TOY.stride, far: UNDER.far, firmEvery: TOY.firmEvery, from: UNDER.from, to: UNDER.to, normal: NORMAL, easy: EASY };
/** the closing: it walks in two steps and stands; after his hold and its sniff, four footfalls to the wall, the fourth the stamp */
const closer: Giant = {
  beat: TOY_BEAT, x: CLOSE.x - 2 * TOY.stride, floor: TOY.floor, dir: 1, stride: TOY.stride, far: 2 * TOY.stride, from: CLOSE.from, to: CLOSE.to,
  normal: { ...NORMAL, beats: [{ steps: 2, stop: 0 }] }, easy: { ...EASY, beats: [{ steps: 2, stop: 0 }] },
  closing: { sniff: 1.6, steps: 4, out: 6, wall: CLOSE.wall },
};

const layout = (): DirectLayout => ({
  // (the shrine is past where the closing's walk off ends, x 7504: no giant walks on through the shrine, gait.ts walkOffFaults)
  width: TOY.width, height: TOY.height, spawn: { x: 300, floor: TOY.floor }, exit: { x: TOY.width - 250, floor: TOY.floor },
  beats: [
    {
      name: 'follow', x0: 0, x1: 3300, floors: FLOORS.map(([x0, x1]) => ({ x0, x1, y: TOY.floor })), giants: [walker],
      // (what moves on ITS beat, ENG-33A's pieces on the real giant: three threads over the stretch, and a frog line in its prints
      //  behind it, a place left empty in the line for him; the frogs go to their pool before the stretch ends)
      threads: [1700, 2300, 2900].map((x, i) => ({ x, top: TOY.floor - 620, bottom: TOY.floor - 470 + i * 12, look: 'lit' as const, beat: { foot: TOY_BEAT } })),
      frogLines: [{ beat: TOY_BEAT, prints: FROG.prints, slots: [...FROG.slots], from: FROG.from, scatter: { on: { past: WALK.x + 22 * TOY.stride }, pool: { x: 2950, y: TOY.floor }, stay: 0 } }],
    },
    { name: 'under', x0: 3300, x1: 5500, giants: [coming] },
    { name: 'closing', x0: 5500, x1: TOY.width, giants: [closer] },
  ],
});
export const GAIT_LEVEL: DirectLevel = { id: GAIT_TOY, layouts: [{ normal: layout(), easy: layout() }] };

/**
 * THE REST-AND-WAKE ROW (ENG-33D): ONE BODY walks three stretches of one flat floor (direct/lay.ts Giant.then). He follows it; past its
 * first stretch it walks to its path's end, LIES DOWN AND SLEEPS (the breather); as he comes on it GETS UP and walks its second
 * stretch, and stands at that path's end; its third is the CLOSING: it walks in, stands, he holds still, it sniffs, walks off and its
 * last stamp breaks the wall. Its first path is 22 strides, so its next stretch sets off on its third foot (gait.ts footOfStart).
 * A thread over each stretch and ONE frog line in its prints from its first stretch to its second: the frogs follow it to its bed,
 * sit behind it as it sleeps, and go on with it when it gets up.
 * Played under the toy's own id (gaitPlayHarness.ts withGaitToy(fn, REST_LEVEL)); the page is lent it by tools/engine/gaitBoot.ts.
 */
export const REST = {
  width: 5900,
  /** the first stretch: followed, and it sleeps at its path's end (x 3248) */
  one: { from: 700, to: 2440, x: 1400, far: 22 * TOY.stride },
  /** the second: he comes up behind its rump as it sleeps, it gets up and walks on (to x 4592) and stands */
  two: { from: 2560, to: 3790, far: 16 * TOY.stride },
  /** the third, the closing: two steps in (to x 4760), then four to the wall */
  three: { from: 3870, to: 5096, far: 2 * TOY.stride, wall: { x0: 5096, x1: 5152, top: TOY.floor - 420 } },
  /** the floor, in four pieces at one height: the draw check stands him in the middle of each (tools/perf/run.mjs), so one spot is
   *  in the breather, between its first stretch's end and its second's start, where it lies */
  floors: [[0, 1500], [1500, 2400], [2400, 2600], [2600, 5900]],
} as const;
const sleeper: Giant = {
  beat: TOY_BEAT, x: REST.one.x, floor: TOY.floor, dir: 1, stride: TOY.stride, far: REST.one.far, firmEvery: TOY.firmEvery, trail: 6, from: REST.one.from, to: REST.one.to, normal: NORMAL, easy: EASY,
  sleeps: true,
  then: [
    { from: REST.two.from, to: REST.two.to, far: REST.two.far, firmEvery: TOY.firmEvery },
    {
      from: REST.three.from, to: REST.three.to, far: REST.three.far, normal: { ...NORMAL, beats: [{ steps: 2, stop: 0 }] }, easy: { ...EASY, beats: [{ steps: 2, stop: 0 }] },
      closing: { sniff: 1.6, steps: 4, out: 6, wall: REST.three.wall },
    },
  ],
};
/** where its second stretch starts: where its first ends */
export const REST_X2 = REST.one.x + REST.one.far;
/** its frog line: the seats are the body's one line of prints, from the trail it walked in by, along its first path and on along its
 *  second; two frogs, 5 and 7 prints behind its newest print, the 6th his. `wake`: the print it stands on as its second stretch starts */
const REST_SEATS = usedPrints({ x: REST.one.x, dir: 1, stride: TOY.stride, far: REST.one.far + REST.two.far }, 16 * TOY.stride);
export const REST_FROG = { prints: REST_SEATS.map((x) => ({ x, y: TOY.floor })), from: REST_SEATS.indexOf(REST.one.x - TOY.stride), wake: REST_SEATS.indexOf(REST_X2 - TOY.stride), slots: [5, 7] } as const;
const restLayout = (): DirectLayout => ({
  // (the shrine is past where the closing's walk off ends, x 5600)
  width: REST.width, height: TOY.height, spawn: { x: 300, floor: TOY.floor }, exit: { x: REST.width - 250, floor: TOY.floor },
  beats: [
    {
      name: 'follow, and it sleeps', x0: 0, x1: 2500, floors: REST.floors.map(([x0, x1]) => ({ x0, x1, y: TOY.floor })), giants: [sleeper],
      threads: [1900, 3500].map((x, i) => ({ x, top: TOY.floor - 620, bottom: TOY.floor - 470 + i * 12, look: 'lit' as const, beat: { foot: TOY_BEAT } })),
      frogLines: [{ beat: TOY_BEAT, prints: REST_FROG.prints, slots: [...REST_FROG.slots], from: REST_FROG.from, scatter: { on: { past: REST_X2 + 12 * TOY.stride }, pool: { x: 4250, y: TOY.floor }, stay: 0 } }],
    },
    { name: 'it wakes, and on', x0: 2500, x1: 3830 },
    { name: 'closing', x0: 3830, x1: REST.width },
  ],
});
export const REST_LEVEL: DirectLevel = { id: GAIT_TOY, layouts: [{ normal: restLayout(), easy: restLayout() }] };

/**
 * THE SAYS ROW (ENG-33H): the rest-and-wake row with WORDS laid in its closing, as a level lays them: its own teach line where he sets
 * off once the wall is down, and two story lines past the wall, one after the other (the shape of a level's payoff: a reveal said after
 * the stamp, while the card before it is still up).
 * Fixture words, no line of the game's. Read by storySeen.test.ts through tools/engine/storySeen.ts (the real engine, the guide's
 * queue as the phone runs it).
 */
export const SAYS = {
  teach: { x: REST.three.from + 120, text: 'Toy row: the level\'s own teach line.' },
  dot: { x: 5250, text: 'Toy row: the first story line, said past the wall.' },
  pokey: { x: 5330, text: 'Toy row: the second story line, right after it.' },
} as const;
const saysLayout = (): DirectLayout => {
  const L = restLayout();
  L.beats[2] = { ...L.beats[2], says: [{ x: SAYS.teach.x, text: SAYS.teach.text, teach: true }, { x: SAYS.dot.x, text: SAYS.dot.text, story: 'Dot' }, { x: SAYS.pokey.x, text: SAYS.pokey.text, story: 'Pokey' }] };
  return L;
};
export const SAYS_LEVEL: DirectLevel = { id: GAIT_TOY, layouts: [{ normal: saysLayout(), easy: saysLayout() }] };

/**
 * THE DARK ROW (ENG-33J): ONE creature walking a circle, laid as three bodies of one beat, only one of them ever there (gait.ts
 * GaitDef.fromDark, intoDark). The first walks his way and he follows it; past its stretch it walks on INTO THE DARK and is gone. The
 * second comes back OUT OF THE DARK toward him (the way on is under it), walks on behind him and is gone. The third comes out of the
 * dark for the CLOSING: it stands, he holds still, it sniffs, walks off and its last stamp breaks the wall.
 * Played under the toy's own id (gaitPlayHarness.ts withGaitToy(fn, DARK_LEVEL)); the page is lent it by tools/engine/gaitBoot.ts.
 */
export const DARK = {
  /** (wide enough for the shrine to stand past where the closing's walk off ends as the dark closes over it, x 11556) */
  width: 12100,
  /** the first: followed (the rest-and-wake row's first stretch), then it walks on into the dark */
  away: { from: 700, to: 2440, x: 1400, far: 22 * TOY.stride },
  /** the second: out of the dark toward him and on past him into the dark (the first row's UNDER stretch, 2340 px further on: its
   *  `x` is 1500 px past where he is as it sets off, outside a sideways view at its widest: it sets off from there). Its stretch
   *  starts 3300 px past the end of the first one's: a player who runs on UNDER the first as it walks off the way he goes leaves
   *  it behind only slowly (it comes on after him at its own pace: flown sideways, he is 2900 px on before it is out of his view),
   *  and the second does not come while the first is still about */
  back: { from: UNDER.from + 2340, to: UNDER.to + 2340, x: UNDER.x + 2340, far: UNDER.far },
  /** the third, the closing: its stretch starts two sideways screens before where it stands (x 10296), so it sets off from there,
   *  out of every view, and is standing when he comes to it (two steps in, then four to the wall) */
  close: { from: 8000, to: 10800, far: 2 * TOY.stride, wall: { x0: 10800, x1: 10856, top: TOY.floor - 420 } },
  floors: [[0, 1500], [1500, 5740], [5740, 8000], [8000, 12100]],
} as const;
const goer: Giant = { beat: TOY_BEAT, x: DARK.away.x, floor: TOY.floor, dir: 1, stride: TOY.stride, far: DARK.away.far, firmEvery: TOY.firmEvery, trail: 6, from: DARK.away.from, to: DARK.away.to, normal: NORMAL, easy: EASY, intoDark: true };
const comer: Giant = { beat: TOY_BEAT, x: DARK.back.x, floor: TOY.floor, dir: -1, stride: TOY.stride, far: DARK.back.far, firmEvery: TOY.firmEvery, from: DARK.back.from, to: DARK.back.to, normal: NORMAL, easy: EASY, fromDark: true, intoDark: true };
const darkCloser: Giant = {
  beat: TOY_BEAT, x: DARK.close.wall.x0 - 6 * TOY.stride, floor: TOY.floor, dir: 1, stride: TOY.stride, far: DARK.close.far, from: DARK.close.from, to: DARK.close.to,
  normal: { ...NORMAL, beats: [{ steps: 2, stop: 0 }] }, easy: { ...EASY, beats: [{ steps: 2, stop: 0 }] },
  closing: { sniff: 1.6, steps: 4, out: 6, wall: DARK.close.wall }, fromDark: true, intoDark: true,
};
const darkLayout = (): DirectLayout => ({
  width: DARK.width, height: TOY.height, spawn: { x: 300, floor: TOY.floor }, exit: { x: DARK.width - 400, floor: TOY.floor },
  beats: [
    { name: 'follow, and it goes into the dark', x0: 0, x1: 5600, floors: DARK.floors.map(([x0, x1]) => ({ x0, x1, y: TOY.floor })), giants: [goer] },
    { name: 'it comes back out of the dark', x0: 5600, x1: 7800, giants: [comer] },
    { name: 'closing', x0: 7800, x1: DARK.width, giants: [darkCloser] },
  ],
});
export const DARK_LEVEL: DirectLevel = { id: GAIT_TOY, layouts: [{ normal: darkLayout(), easy: darkLayout() }] };

/**
 * THE NOSE ROW (ENG-33I): the closing NOSE TO NOSE (gait.ts GaitClosing.nose), alone on one flat floor. The giant comes OUT OF THE
 * DARK from BEHIND him and, walking no script, comes TO HIM wherever he waits (ENG-33R) and stands with a front foot a stride short of
 * him and its head over him. NOSE.mark is the old fixed mark (one stride past where it stood when it walked a script to its path's end):
 * the tests' honest thumb still waits there, so that place has the whole walk over him. He holds still under its nose; it lowers its nose to him, walks on OVER him (no foot comes down within a stride of the mark),
 * and when its hindmost foot has passed him its last stamp breaks the wall beyond; he follows its prints out, and it goes into the dark.
 * Its path is 3 strides: it stands with its FAR front foot leading, so its near front leg stands back from its head.
 * Played under the toy's own id (gaitPlayHarness.ts withGaitToy(fn, NOSE_LEVEL)); the page is lent it by tools/engine/gaitBoot.ts.
 */
const NOSE_X = 1580, NOSE_FAR = 3 * TOY.stride, NOSE_STEPS = 12;
export const NOSE = {
  width: 4200, from: 1300, to: NOSE_X + NOSE_FAR + NOSE_STEPS * TOY.stride, x: NOSE_X, far: NOSE_FAR, steps: NOSE_STEPS,
  /** where its lead stands for the closing, and the mark he waits at */
  stand: NOSE_X + NOSE_FAR, mark: NOSE_X + NOSE_FAR + TOY.stride,
  wall: { x0: NOSE_X + NOSE_FAR + NOSE_STEPS * TOY.stride, x1: NOSE_X + NOSE_FAR + NOSE_STEPS * TOY.stride + 56, top: TOY.floor - 420 },
  /** the floor, in four pieces at one height: the draw check stands him in the middle of each (tools/perf/run.mjs), so one spot is
   *  the mark itself */
  floors: [[0, 1716], [1716, 2116], [2116, 2900], [2900, 4200]],
} as const;
const noser: Giant = {
  beat: TOY_BEAT, x: NOSE.x, floor: TOY.floor, dir: 1, stride: TOY.stride, far: NOSE.far, firmEvery: TOY.firmEvery, from: NOSE.from, to: NOSE.to,
  normal: { ...NORMAL, beats: [] }, easy: { ...EASY, beats: [] },
  closing: { sniff: 1.6, steps: NOSE.steps, out: 6, wall: NOSE.wall, nose: true }, fromDark: true, intoDark: true,
};
const noseLayout = (): DirectLayout => ({
  width: NOSE.width, height: TOY.height, spawn: { x: 300, floor: TOY.floor }, exit: { x: NOSE.width - 400, floor: TOY.floor },
  beats: [{ name: 'closing, nose to nose', x0: 0, x1: NOSE.width, floors: NOSE.floors.map(([x0, x1]) => ({ x0, x1, y: TOY.floor })), giants: [noser] }],
});
export const NOSE_LEVEL: DirectLevel = { id: GAIT_TOY, layouts: [{ normal: noseLayout(), easy: noseLayout() }] };

/**
 * THE NOSE ROW WITH WORDS (ENG-33I): the nose row as a level lays its end: its own teach line before the mark, and two story lines
 * past the wall, one after the other (the reveal, said only once the hold is held and the stamp has broken the wall). Fixture words,
 * no line of the game's. Played on the real page by `node tools/engine/sayspage.mjs <a free stage id> toy=nose`.
 */
export const NOSE_SAYS = {
  teach: { x: NOSE.from + 60, text: 'Toy row: the level\'s own teach line, before the mark.' },
  dot: { x: NOSE.wall.x1 + 90, text: 'Toy row: the first story line, said past the wall.' },
  pokey: { x: NOSE.wall.x1 + 190, text: 'Toy row: the second story line, right after it.' },
} as const;
const noseSaysLayout = (): DirectLayout => {
  const L = noseLayout();
  L.beats[0] = { ...L.beats[0], says: [{ x: NOSE_SAYS.teach.x, text: NOSE_SAYS.teach.text, teach: true }, { x: NOSE_SAYS.dot.x, text: NOSE_SAYS.dot.text, story: 'Dot' }, { x: NOSE_SAYS.pokey.x, text: NOSE_SAYS.pokey.text, story: 'Pokey' }] };
  return L;
};
export const NOSE_SAYS_LEVEL: DirectLevel = { id: GAIT_TOY, layouts: [{ normal: noseSaysLayout(), easy: noseSaysLayout() }] };
