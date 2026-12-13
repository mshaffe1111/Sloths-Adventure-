/**
 * predators/world3 — the animals the game first meets in this world, as kit data (reference/design/PREDATORS.md §2, §3): the quiet dark: the ocelot and the jaguar.
 * FIRST-DRAFT numbers, taken from what each does today (enemyBrain.ts PERSONALITY, predatorAI.ts, w5Kit.ts SPIDER5); the world tunes
 * its own when its first cast stage is laid. Held fair by predatorCasts.test.ts; registry.ts hands each to the stages that may name it.
 */
import { NOISE } from '../noise.ts';
import type { PredatorDef } from './types.ts';

const EASY = { tell: 1.3, cool: 1.5, speed: 0.85 } as const;

/**
 * Ocelot (the prowler): creeps while his back is turned, crawls when faced, loses a still sloth, comes to noise. It never looks up
 * (3-2.md NEW 1 ENG-PROWL: a sloth hanging from a root more than 40 px over its feet is out of its sight; Easy's root hangs him 74 px
 * up); one it does see hanging, it leaps at, from its ground, where he hung when it told
 */
export const OCELOT: PredatorDef = {
  kind: 'ocelot', habit: 'stalk', sight: { ahead: 240, behind: 150, tall: 80, up: 40 }, hears: NOISE.dur, speed: { rest: 55, hunt: 95 }, watched: 0.3,
  // today's windup is 0.38 s (predatorAI.ts): the kit's floor is 0.5
  engage: 150, tell: 0.5, callsOff: true, act: { aim: 'ahead', seconds: 0.36, speed: 400, reach: 44, tall: 28 }, recover: 0.4, cool: 1.6, giveUp: 3,
  // the leap: 3-2.md's aim 'up' and tall 130; its time, speed and reach are its pounce's (no number of its own until 3-2 tunes it)
  leap: { aim: 'up', seconds: 0.36, speed: 400, reach: 44, tall: 130 },
  fears: ['spore'],
  easy: EASY,
  beatenBy: {
    still: { ends: 'flees', seconds: 5 }, trap: { ends: 'chasedOff' }, lure: { ends: 'chasedOff' }, drum: { ends: 'stunned', seconds: 3 },
    punch: { ends: 'stunned', seconds: 1.5 }, light: { ends: 'flees', seconds: 6 },
  },
  first: 'still',
};

/** Jaguar: waits above and comes down where he was when it growled, then climbs all the way back */
export const JAGUAR: PredatorDef = {
  kind: 'jaguar', habit: 'drop', sight: { ahead: 60, behind: 60, tall: 340 }, speed: { rest: 70, hunt: 0 },
  engage: 60, tell: 0.65, act: { aim: 'below', seconds: 2, speed: 700, reach: 60, tall: 38 }, recover: 0.95, cool: 2.2, giveUp: 4, easy: EASY,
  beatenBy: {
    trap: { ends: 'chasedOff' }, drum: { ends: 'stunned', seconds: 3 }, punch: { ends: 'stunned', seconds: 2, when: 'open' },
    light: { ends: 'flees', seconds: 6 }, geyser: { ends: 'chasedOff' },
  },
  first: 'trap',
};

/**
 * The Old Thorn (3-5; ENG-35H, predators/rail.ts): a great vine's head that moves only along its own roof. Asleep it drifts and sees
 * nothing; a noise wakes it wary (one eye: it goes to the spot and looks with its eye-light); moving in its light it hunts (both eyes: the
 * tell, then the chase); still in cover, or in a lantern's light, it loses him, searches, and goes back to sleep. While it hunts its
 * feeling tip finds a sloth still in the open. Its numbers are Pitch 3's (3-5.md §4 f), FLOWN on the toy (direct/railHarness.ts)
 */
export const OLD_THORN: PredatorDef = {
  kind: 'oldThorn', habit: 'seek',
  // (its eye-light is its sight: rail.ts inLight reads `rail.cone`; these boxes are core.ts's, unused by its step)
  sight: { ahead: 200, behind: 200, tall: 420 },
  // (the seconds it looks at a noise's spot before it sleeps again)
  hears: 2.5,
  // (asleep it drifts 40 px/s; the chase, Normal: 300, a little faster than his 285 run, the lead's ruling 3:43 PM ET 12-09 after the flight
  //  (railFlight.test.ts); Easy x easy.speed: 170, slower than him)
  speed: { rest: 40, hunt: 300 },
  engage: 60, tell: 1.0,
  // (the act is the feeling tip: it touches for 0.8 s, 56 px wide, down from the rail rail.tip px)
  act: { aim: 'below', seconds: 0.8, speed: 0, reach: 56, tall: 220 },
  recover: 0.8, cool: 1, giveUp: 3,
  easy: { tell: 1.6, cool: 1, speed: 170 / 300 },
  fears: ['lantern'],
  catch: 'tangle',
  rail: {
    wary: 120,
    cone: { deep: 420, wide: 170, near: 30 },
    search: { normal: 3, easy: 2 },
    shadow: { normal: 0.6, easy: 1.0 },
    // (2.5 Pokey heights is 222.75 px: his drawn 89.1, rail.ts POKEY_H)
    tip: 220,
    easyHear: 0.75,
    pulse: { normal: 900, easy: 1100 },
  },
  beatenBy: {
    still: { ends: 'dozes' }, lure: { ends: 'flees', seconds: 2 }, drum: { ends: 'stunned', seconds: 3 },
  },
  first: 'still',
};

/**
 * The pangolin mum (3-9, ENG-39B B1): while she sees him (her whole lane and more) she rolls her lane END TO END (PredatorDef.lane):
 * she curls (her tell), rolls to the far end, is winded there, and rolls back; a timed hazard he crosses by jumping her ball. Her ball is
 * low (her act's box 30 px tall): a plain jump clears it. Standing still does not stop her (seesStill): her lane is a hazard, not a hunt. Laid free (Post.free, direct/lay.ts Prowler.free) her first roll is slow and harmless (core.ts sparedPass, FREE_RUN).
 * Nothing beats her: she is calmed only by her want, her pup carried down to her (wants/kinds.ts)
 */
export const PANGOLIN_MUM: PredatorDef = {
  kind: 'pangolinMum', habit: 'charge', lane: true, sight: { ahead: 1500, behind: 1500, tall: 60, seesStill: true }, speed: { rest: 0, hunt: 0 },
  engage: 1400, tell: 0.7, act: { aim: 'ahead', seconds: 8, speed: 300, reach: 40, tall: 30 }, recover: 0.6, cool: 0.3, giveUp: 4, easy: EASY,
  beatenBy: { want: { ends: 'calmed' } },
  first: 'want',
};

export const WORLD3: readonly PredatorDef[] = [OCELOT, JAGUAR, OLD_THORN, PANGOLIN_MUM];
