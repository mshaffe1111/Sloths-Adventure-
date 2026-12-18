/**
 * capuchin — World 4's cheeky monkeys (the Mist Cascades). Not hunters: they never hurt Pokey, they make trouble. Three jobs:
 *
 *   thief    (4-3) sits on a branch near a petal. When he comes close it grabs the petal and runs off along its path, stopping at each
 *            post to tease him. Catch up while it teases (or punch it) and it drops the petal and scampers away. Lose it and it keeps
 *            the petal in its den at the end of the path, where he can still fetch it: a chase, never a loss.
 *   lookout  (4-5, 4-8) sits watching a stretch. If it sees him out in the open it points and screeches, which calls the Sovereign
 *            (the engine starts her pass). The warning is fair: it stares and its fur bristles first. A fruit that lands near it
 *            (knocked down from a tree) draws it off to eat, and while it eats it sees nothing. Hiding (a bush, behind a fall) is hidden.
 *   guard    (4-8, 4-9) paces a ledge. A gust that blows across it knocks it off its feet: it tumbles aside along its own ledge (never
 *            over a drop: tumbleX), lies there dazed, and gets up after a while: read the chimes, wait for the wind, walk through. On the aerie's narrow ledges (4-9,
 *            `blowOff`) the gust blows it clean off the ledge, and it is back up in a couple of seconds: be right behind it as the gust
 *            hits.
 *
 * Pure (no canvas, no engine): the stage builder, the engine and the tests agree on what every monkey is doing.
 */

import { cyclePos } from './clock.ts';

export type CapJob = 'thief' | 'lookout' | 'guard';

export interface Capuchin {
  job: CapJob;
  /** where it sits (world px, its feet) */
  x: number;
  y: number;
  /** thief: the posts it runs to, in order (the last is its den), each with the ground y there */
  path?: Array<{ x: number; y: number }>;
  /** lookout: the stretch it watches (x range); guard: the ledge it paces (x range) */
  x0?: number;
  x1?: number;
  /**
   * guard (4-9): it paces a narrow ledge over a drop, and a gust blows it clean off: it tumbles down out of sight and climbs back up
   * onto its ledge this many seconds later (BLOW_OFF), much sooner than a 4-8 guard gets back up. So the wind only clears the way for
   * a sloth who is right behind it when the gust hits.
   */
  blowOff?: number;
  /**
   * lookout (4-8): a GATEKEEPER: it sits at the foot of the stair whose climb is at this x and will not let him by (capBlocks) unless it is
   * eating or off after a fruit; seen in the open it bristles, then screeches and shoos him back a step (w4Play.ts), never calling the
   * Sovereign. After eating it walks back to its post (the lead's ruling A, 12-15)
   */
  stair?: number;
  /** lookout: seconds it stares (its fur bristling: the fair warning) before it screeches; absent, CAP.stare (Easy's is laid twice as long) */
  stare?: number;
  /** the General's collar (4-8's capuchins): drawn on every pose at its neck (w4Play.ts) */
  collar?: true;
  /**
   * lookout (4-8's floor V): THE HORN LOOKOUT. A horn on its collar, and a look clock: it watches its stretch `look` s, then turns away to
   * the gorge `away` s (seeing nothing), the cycle placed by `offset`. Seen in the open while it watches, it stares (its bristle), then
   * blows the horn, and the soldiers above drop a rock where he is heading, `ground` being the stretch's floor, its shadow `warn` s first
   * (w4Play.ts). Behind a falling veil he is hidden. When he reaches `fumble` (x) it fumbles the horn, which falls into the mist: it never
   * blows again on this visit
   */
  horn?: { look: number; away: number; offset: number; ground: number; warn: number; fumble: number };
}

export const CAP = {
  /** a thief grabs when he comes this close (px) */
  snatch: 150,
  /** how fast it runs (px/s): quicker than his walk, so he catches it at the posts, not on the way */
  run: 260,
  /** seconds it teases at each post before running on (long enough to catch it up after a stair: play-testers kept arriving as it left) */
  tease: 3.2,
  /** he catches it by touching it: his middle within this far of its middle sideways (px), his feet within `catchUp` above its feet or
   * `catchDown` below them (so touching it from a jump, or from the step under its post, counts as well) */
  catch: 58,
  catchUp: 90,
  catchDown: 30,
  /** at a post it waits until he is this close (px sideways) before its teasing clock starts */
  wait: 460,
  /** lookout: seconds it stares before screeching, once it sees him (time to duck back into a bush) */
  stare: 0.9,
  /** a gatekeeper's screech shoos him back: his speed away from it (px/s) for `shooFor` s (a step back) */
  shoo: 240,
  shooFor: 0.3,
  /** seconds after a screech before it can screech again */
  rest: 4,
  /** a fruit this close draws it (px), and it eats for this long (s) */
  lure: 260,
  eat: 6,
  /** guard: pacing speed, seconds it stays down after a gust, and the gust strength that knocks it over */
  pace: 45,
  down: 5,
  knock: 0.6,
  /**
   * guard (not blowOff): knocked over, it tumbles at most `roll` px (about 0.8 Pokey) in the wind's way over `tumble` s, never past the
   * end of its own beat (its ledge: the lay checks the beat is over floor), and lies there dazed until `down`; then it gets up and paces
   * on from where it lies. It never leaves its ledge (World 4's mix, 4-8: "it tumbles aside on its ledge, never over a drop")
   */
  roll: 70,
  tumble: 0.6,
} as const;

/** HORN: the horn lookout's numbers: its look clock's defaults (s), how high over the floor the soldiers' rock lets go (px), its shadow's
 *  warning (s, Easy longer: laid; never shorter than World 4's other falling rocks' 1.4 s, the lead's ruling 12-15, hornLookRow.test.ts), how far ahead of him it is aimed (his speed times the rock's warning and fall, at most `lead` px), and the
 *  fumble beat's length (s) */
export const HORN = { look: 3, away: 4, top: 560, warn: 1.4, lead: 640, fumble: 2.2, calm: 0.5, slow: 50, grace: 4 } as const;
/* (`slow`, `grace`, ENG-48F, the lead's ruling 7:07 PM 12-17: when it starts to bristle at him out in the open, its bristle is long
 *  enough for the slowest player (the child tier's stop-start thumb: 70 px/s left 3 of 12 child runs on 4-8 rescued, 50 none, logs/ENG-48F grace*) to reach the nearest
 *  water or the stretch's end, at most `grace` s more; the extra ends the moment he is in the water, so stopping there saves him and a
 *  dash through it does not) */
/* (`calm`, ENG-48F: once it bristles at him, only `calm` s still in the water settles it; a dash through a veil does not. Its bristle
 *  holds while he is in there and runs on when he comes out: on Easy's doubled bristle a walk veil to veil never stopping used to get
 *  across unseen, 4-8's kid bot hide OFF 129 s vs 160 s with it, ENG-48F logs/skills48-kid-probe.txt) */

/**
 * THE SEND-BACK (ENG-48F; the lead, 12-17: "the horn stretch must be a wall nobody walks through"). Caught in the open, the horn blows and
 * he scoots back behind the last veil he left (or out past the stretch's end he came in by), the way a gatekeeper's screech shoos him: no
 * life, no heart, a run he can follow at `speed` px/s (about three times his own), never longer than `most` s. Its look clock starts again
 * as he gets there: it watches a whole `look` (he waits in the water), then turns away (he goes). So walking on in its sight never gets
 * him further than the water he left: hiding is the only way across.
 */
export const SCOOT = { speed: 900, most: 1.2, outside: 40 } as const;

/** the horn lookout's place in its look clock at time t: from its laid offset, or from where a send-back started it again (`s.lookFrom`) */
const lookPos = (c: Capuchin, t: number, s?: CapState): number =>
  s?.lookFrom !== undefined ? cyclePos(t - s.lookFrom, 0, c.horn!.look + c.horn!.away) : cyclePos(t, c.horn!.offset, c.horn!.look + c.horn!.away);

/** is the horn lookout watching its stretch at time t (not turned away to the gorge)? A lookout with no horn always watches. `s`: its
 *  state this visit, whose send-back may have started its clock again */
export function looking(c: Capuchin, t: number, s?: CapState): boolean {
  if (!c.horn) return true;
  return lookPos(c, t, s) < c.horn.look;
}
/** the extra bristle a horn lookout gives him at px when it starts to bristle: time for the slowest player to reach the nearest cover
 *  (`covers`: each a span he is hidden in, or past), less its own bristle, at most HORN.grace (s) */
export function bristleGrace(c: Capuchin, px: number, covers: ReadonlyArray<readonly [number, number]>): number {
  const d = Math.min(...covers.map(([a, b]) => (px < a ? a - px : px > b ? px - b : 0)));
  return Number.isFinite(d) ? Math.max(0, Math.min(HORN.grace, d / HORN.slow - (c.stare ?? CAP.stare))) : 0;
}
/** seconds left of the horn lookout's watch at time t (0 while it is turned away) */
export function watchLeft(c: Capuchin, t: number, s?: CapState): number {
  if (!c.horn) return Infinity;
  const u = lookPos(c, t, s);
  return u < c.horn.look ? c.horn.look - u : 0;
}
/** seconds left of the horn lookout's turn-away at time t (0 while it watches) */
export function awayLeft(c: Capuchin, t: number, s?: CapState): number {
  if (!c.horn) return 0;
  const u = lookPos(c, t, s);
  return u < c.horn.look ? 0 : c.horn.look + c.horn.away - u;
}

/**
 * 4-9: seconds a guard blown off its ledge takes to climb back up. From right behind it the far end of its beat is half a second's
 * run away; from the chimes it is about two seconds, so he has to be close when the gust hits (or set off as the chimes ring)
 */
export const BLOW_OFF = 1.8;

/** the horn lookout fumbles its horn now (he has reached its `fumble` x): the beat starts; it never blows again */
export function fumbleHorn(s: CapState): void {
  s.fumbled = true;
  go(s, 'fumble');
}

export type CapMode = 'sit' | 'flee' | 'tease' | 'dropped' | 'stare' | 'screech' | 'lured' | 'eat' | 'pace' | 'blown' | 'fumble';

export interface CapState {
  mode: CapMode;
  x: number;
  y: number;
  /** seconds in this mode */
  t: number;
  /** thief: the post it is running to; carrying the petal */
  post: number;
  carrying: boolean;
  /** lookout: seconds until it may screech again; the fruit it is after */
  cool: number;
  fruit?: { x: number; y: number };
  /** guard: which way it paces */
  dir: 1 | -1;
  /** guard: the way the gust that knocked it blew (it tumbles that way), and where it stood when it was knocked over */
  fell?: 1 | -1;
  from?: number;
  /** the horn lookout: it has fumbled its horn (never blows again this visit) */
  fumbled?: boolean;
  /** the horn lookout: the game time its look clock started again (a send-back: he got back behind the water); absent, its laid offset */
  lookFrom?: number;
  /** the horn lookout: seconds he has been hidden while it bristles (HORN.calm settles it) */
  hid?: number;
  /** the horn lookout: seconds added to this bristle so a slow player can reach the nearest cover (HORN.slow, HORN.grace); 0 once in it */
  grace?: number;
}

export function newCapuchin(c: Capuchin): CapState {
  return { mode: c.job === 'guard' ? 'pace' : 'sit', x: c.x, y: c.y, t: 0, post: 0, carrying: false, cool: 0, dir: 1 };
}

const go = (s: CapState, mode: CapMode): void => {
  s.mode = mode;
  s.t = 0;
  s.hid = 0;
  s.grace = 0;
};

// ───────────────────────────── thief ─────────────────────────────

/** is he touching it? (his middle x and feet y against its middle and feet) */
export const caught = (s: { x: number; y: number }, px: number, py: number): boolean =>
  Math.abs(px - s.x) < CAP.catch && py > s.y - CAP.catchUp && py < s.y + CAP.catchDown;

/**
 * One frame of a thief. `px, py` = his middle x and feet y; `punched` = his punch landed on it this frame.
 * Returns `grabbed` the frame it takes the petal and `dropped` the frame it lets go of it (the engine puts the petal back where it fell).
 */
export function stepThief(c: Capuchin, s: CapState, px: number, py: number, punched: boolean, dt: number): { grabbed?: boolean; dropped?: boolean } {
  s.t += dt;
  const path = c.path ?? [];
  const near = Math.hypot(px - s.x, py - s.y);
  if (s.mode === 'sit') {
    if (near < CAP.snatch && path.length) {
      s.carrying = true;
      s.post = 0;
      go(s, 'flee');
      return { grabbed: true };
    }
    return {};
  }
  if (s.mode === 'dropped') return {};
  if (s.carrying && (punched || caught(s, px, py))) {
    s.carrying = false;
    go(s, 'dropped');
    return { dropped: true };
  }
  if (s.mode === 'flee') {
    const to = path[s.post];
    const dx = to.x - s.x;
    const step = CAP.run * dt;
    if (Math.abs(dx) <= step) {
      s.x = to.x;
      s.y = to.y;
      go(s, 'tease');
    } else {
      s.x += Math.sign(dx) * step;
      s.y += (to.y - s.y) * Math.min(1, step / Math.abs(dx));
    }
    return {};
  }
  // teasing at a post: it waits for him to come in sight (its teasing clock only runs while he is within CAP.wait), teases a while,
  // then runs on (and at its den it stays put, holding the petal). So it always stops where he can see it, long enough to catch
  if (s.mode === 'tease' && Math.abs(px - s.x) > CAP.wait) s.t = 0;
  if (s.mode === 'tease' && s.t >= CAP.tease && s.post < path.length - 1) {
    s.post++;
    go(s, 'flee');
  }
  return {};
}

// ───────────────────────────── lookout ─────────────────────────────

/**
 * One frame of a lookout. `hidden` = he is in a hiding place; `fruits` = fruit lying on the ground now.
 * Returns `screech` the frame it calls the Sovereign, and `ate` with the fruit it finished (the engine removes it).
 */
export function stepLookout(
  c: Capuchin,
  s: CapState,
  px: number,
  hidden: boolean,
  fruits: ReadonlyArray<{ x: number; y: number }>,
  dt: number,
  /** the game's time: the horn lookout's look clock reads it */
  t = 0,
): { screech?: boolean; ate?: { x: number; y: number } } {
  s.t += dt;
  // (the horn lookout fumbling its horn: the played beat, then it sits, seeing nothing, for the rest of the visit)
  if (s.mode === 'fumble') {
    if (s.t >= HORN.fumble) go(s, 'sit');
    return {};
  }
  s.cool = Math.max(0, s.cool - dt);
  // a fruit nearby wins over everything but a screech already under way
  if (s.mode !== 'lured' && s.mode !== 'eat' && s.mode !== 'screech') {
    const f = fruits.find((f) => Math.abs(f.x - s.x) < CAP.lure);
    if (f) {
      s.fruit = { x: f.x, y: f.y };
      go(s, 'lured');
    }
  }
  if (s.mode === 'lured' && s.fruit) {
    const dx = s.fruit.x - s.x;
    const step = CAP.run * 0.6 * dt;
    if (Math.abs(dx) <= step) {
      s.x = s.fruit.x;
      go(s, 'eat');
    } else s.x += Math.sign(dx) * step;
    return {};
  }
  if (s.mode === 'eat') {
    if (s.t >= CAP.eat) {
      const ate = s.fruit;
      s.fruit = undefined;
      go(s, 'sit');
      return ate ? { ate } : {};
    }
    return {};
  }
  // (the horn lookout bristling at him that has seen him dash through its water does not turn away mid-bristle: its watch lasts until the
  //  bristle is settled. Seen out in the open only, the turn-away still comes on its clock, as before)
  if (c.horn && s.mode === 'stare' && (s.hid ?? 0) > 0 && !looking(c, t, s)) s.lookFrom = t - c.horn.look + 1e-3;
  const sees = !hidden && !s.fumbled && looking(c, t, s) && px >= (c.x0 ?? c.x - 300) && px <= (c.x1 ?? c.x + 300);
  // (a gatekeeper away from its post, after a fruit, walks back to it, watching as it goes)
  if (c.stair !== undefined && (s.mode === 'sit' || s.mode === 'stare') && s.x !== c.x) {
    const step = CAP.run * 0.6 * dt;
    s.x = Math.abs(c.x - s.x) <= step ? c.x : s.x + Math.sign(c.x - s.x) * step;
  }
  if (s.mode === 'sit') {
    if (sees && s.cool === 0) go(s, 'stare');
    return {};
  }
  if (s.mode === 'stare') {
    // (the horn lookout: hidden in its sight, its bristle holds until he has been still in there HORN.calm s; out again sooner, it runs on)
    const hiding = !!c.horn && hidden && !s.fumbled && looking(c, t, s) && px >= (c.x0 ?? c.x - 300) && px <= (c.x1 ?? c.x + 300);
    if (hiding) s.grace = 0;
    if (hiding && (s.hid = (s.hid ?? 0) + dt) < HORN.calm) s.t -= dt;
    else if (!sees) go(s, 'sit'); // he got back under cover in time
    else if (s.t >= (c.stare ?? CAP.stare) + (s.grace ?? 0)) {
      go(s, 'screech');
      s.cool = CAP.rest;
      return { screech: true };
    }
    return {};
  }
  if (s.mode === 'screech' && s.t >= 1.2) go(s, 'sit');
  return {};
}

// ───────────────────────────── guard ─────────────────────────────

/** one frame of a guard: `gust` = the wind's strength (0..1) across its ledge, signed by the way it blows */
export function stepGuard(c: Capuchin, s: CapState, gust: number, dt: number): { knocked?: boolean } {
  s.t += dt;
  const x0 = c.x0 ?? c.x - 80;
  const x1 = c.x1 ?? c.x + 80;
  if (s.mode === 'blown') {
    if (c.blowOff) {
      // (4-9: blown clean off; it climbs back up onto its post)
      if (s.t >= c.blowOff) {
        s.x = c.x;
        s.y = c.y;
        s.fell = undefined;
        go(s, 'pace');
      }
      return {};
    }
    s.x = tumbleX(c, s);
    if (s.t >= CAP.down) {
      s.fell = undefined;
      s.from = undefined;
      go(s, 'pace');
    }
    return {};
  }
  if (Math.abs(gust) >= CAP.knock) {
    go(s, 'blown');
    s.fell = gust > 0 ? 1 : -1;
    s.from = s.x;
    return { knocked: true };
  }
  s.x += s.dir * CAP.pace * dt;
  if (s.x > x1) {
    s.x = x1;
    s.dir = -1;
  } else if (s.x < x0) {
    s.x = x0;
    s.dir = 1;
  }
  return {};
}

/** a knocked-over guard's x `s.t` s into its tumble: eased out along its beat the wind's way, at most CAP.roll, never past its beat's end */
export function tumbleX(c: Capuchin, s: Pick<CapState, 't' | 'x' | 'fell' | 'from'>): number {
  const from = s.from ?? s.x, dir = s.fell ?? 1;
  const room = dir > 0 ? (c.x1 ?? c.x + 80) - from : from - (c.x0 ?? c.x - 80);
  const u = Math.min(1, s.t / CAP.tumble);
  return from + dir * Math.max(0, Math.min(CAP.roll, room)) * (1 - (1 - u) * (1 - u));
}

/** does a monkey block the way? (a guard on its feet does, and a gatekeeper lookout unless it is off after a fruit or eating: he cannot
 *  walk through it; anything else never does) */
export const capBlocks = (c: Capuchin, s: CapState, px: number): boolean =>
  Math.abs(px - s.x) < 30 && (c.job === 'guard' ? s.mode === 'pace' : c.job === 'lookout' && c.stair !== undefined && s.mode !== 'eat' && s.mode !== 'lured');
