/**
 * predators/core — the one state machine every predator runs (types.ts has the picture; reference/design/PREDATORS.md the design).
 *
 * The fairness rules live here, as `checkClock` holds the clock's:
 *   - 'act' is the only phase with a hurt box (`hurt`), and it is entered in ONE place: out of a tell that ran `tellOf` seconds.
 *   - a kind is refused (`checkPredator`) unless its tell is at least TELL_MIN, it has two ways or more to beat it and never only the
 *     stomp, every way ends stunned / fleeing / dozing / chased off, and its Easy is not harder than its Normal in any number.
 *   - a still sloth is lost by everything that looks for movement (stillness.ts `watcherSees`), and never wakes anything.
 *
 * Pure: no canvas, no engine, no rolls. One fixed step at a time, no garbage but the small event record.
 */
import { checkClock } from '../clock.ts';
import { hears as reaches, sound, stunned as isStunned, type Sound } from '../heroNoise.ts';
import { ROOT_SPEED, ROPE_SPEED } from '../rope.ts';
import { watcherSees } from '../stillness.ts';
import type { ClockDef } from '../stageKit.types.ts';
import type { Act, Box, Glance, Outcome, Phase, Post, PredatorDef, PredatorEvents, PredatorState, Prey, Scene, Way } from './types.ts';
import { checkRail } from './rail.ts';

/** the shortest tell any kind may have (s): R-159.1's "0.5 s warning" */
export const TELL_MIN = 0.5;
/** a chased-off animal is out of the stage this long after it turns to run (s) */
export const GONE_AFTER = 1.2;
/** a woken sleeper cannot tell for this long (s): the drowsy moment the snake has today (predatorAI.ts wakeT) */
export const DROWSY = 1.1;
/** close enough to a spot to be at it (px) */
const AT = 6;
/** an IMMOBILE animal (immobile(), below) beaten into a flee slides this far past its ground's end, out of sight, before it comes back (px).
 *  ENG-19c (1-9's "Don't move, and it slides off!"): before, a posted boa's flee walked it 'home' where it already lay, so it sat coiled
 *  on its post for its whole 4 s and he walked through it */
export const FLEE_OFF = 140;
/** a chased-off animal leaves AWAY from him when its way out runs into him this close, at its height (px). ENG-19c: 1-9's roost boa
 *  bolted from the nest straight through him, reading as an attack */
export const LEAVE_CLEAR = 320;
/** it never walks (no speed of its own, not a sweeper): its post is its place (a boa on its bough) */
export const immobile = (def: PredatorDef): boolean => def.habit !== 'sweep' && !def.rides && !(def.speed.rest > 0) && !(def.speed.hunt > 0);

const clamp = (v: number, a: number, b: number): number => Math.max(a, Math.min(b, v));
const toward = (from: number, to: number, step: number): number => (Math.abs(to - from) <= step ? to : from + Math.sign(to - from) * step);
const enter = (s: PredatorState, phase: Phase): void => {
  s.phase = phase;
  s.t = 0;
};

// ───────────────────────────── Easy: never harder ─────────────────────────────

/** the tell on a setting (s). Easy is never shorter, whatever the data says */
export const tellOf = (def: PredatorDef, easy: boolean): number => def.tell * (easy ? Math.max(1, def.easy.tell) : 1);
/** how near he must move for it to start its tell, on a setting (px): Easy's never nearer than Normal's */
export const engageOf = (def: PredatorDef, easy: boolean): number => def.engage * (easy ? Math.max(1, def.easy.engage ?? 1) : 1);
/** the beat between attacks on a setting (s) */
export const coolOf = (def: PredatorDef, easy: boolean, own?: number): number => (own ?? def.cool) * (easy ? Math.max(1, def.easy.cool) : 1);

/** a sweeper's pass over him that cannot hurt: its first over its stretch when it was laid free, and on Easy always (watcher.ts freeFirst).
 *  A charger laid free (Post.free), and every lane roller (PredatorDef.lane; 3-9's pangolin mum, ENG-39B B1): its first run, on both
 *  settings, slow (FREE_RUN) and harmless; a charger neither is unchanged (World 6's tayra) */
export const sparedPass = (def: PredatorDef, s: PredatorState, easy: boolean): boolean =>
  s.passes === 0 && ((def.habit === 'sweep' && (s.free || easy)) || (def.habit === 'charge' && (s.free || !!def.lane)));
/** a charger's free first run goes at this share of its speed: it shows the lane, and there is time to watch it pass */
export const FREE_RUN = 0.6;
/** every speed's multiple on a setting: 1 on Normal, never over 1 on Easy */
export const speedOf = (def: PredatorDef, easy: boolean): number => (easy ? Math.min(1, def.easy.speed) : 1);
/** Easy has fewer: the posts a setting uses */
export const postsFor = (posts: readonly Post[], easy: boolean): Post[] => posts.filter((p) => !(easy && p.normalOnly));

// ───────────────────────────── the fairness check ─────────────────────────────

/** what is wrong with a kind, in words (none = it may be used) */
export function checkPredator(def: PredatorDef): string[] {
  const bad: string[] = [];
  const say = (m: string) => bad.push(`${def.kind}: ${m}`);
  const real = (n: number) => Number.isFinite(n) && n > 0;
  if (!(def.tell >= TELL_MIN) || !Number.isFinite(def.tell)) say(`its tell is ${def.tell} s; no tell is under ${TELL_MIN} s`);
  const ways = Object.keys(def.beatenBy) as Way[];
  // the noise lure (`hears`) is a way too, but it never stands in for a way that ends the fight
  // (a WANT-ONLY kind (the want kit, ENG-39A: 3-9's pangolin mum, the cub) is beaten by nothing: helped, its want met is its one way,
  //  and that way is never a hit. Every other kind still needs two ways or more)
  const wantOnly = ways.length === 1 && ways[0] === 'want';
  if (!wantOnly && ways.length + (def.hears ? 1 : 0) < 2) say('it needs two ways or more to beat it');
  if (def.beatenBy.want && def.beatenBy.want.ends !== 'calmed') say("its want met ends it calmed, never another way ('want' ends 'calmed')");
  for (const w of ways) if (w !== 'want' && (def.beatenBy[w] as Outcome).ends === 'calmed') say(`only its want calms it (${w} ends 'calmed')`);
  if (ways.every((w) => w === 'stomp')) say('it is beaten by only the stomp');
  if (!def.beatenBy[def.first]) say(`the first way its world teaches (${def.first}) is not on its list`);
  for (const w of ways) {
    const o = def.beatenBy[w] as Outcome;
    if ((o.ends === 'stunned' || o.ends === 'flees') && !real(o.seconds)) say(`${w} ends ${o.ends} and needs seconds above 0`);
  }
  if (!(def.easy.tell >= 1) || !(def.easy.cool >= 1) || !(def.easy.speed <= 1) || !real(def.easy.speed)) {
    say('Easy is never harder: easy.tell and easy.cool at least 1, easy.speed above 0 and at most 1');
  }
  if (!real(def.act.seconds) || !real(def.act.reach) || !real(def.act.tall) || !(def.act.speed >= 0)) say('its act needs seconds, reach and tall above 0');
  if (!real(def.sight.ahead) || !(def.sight.behind >= 0) || !real(def.sight.tall)) say('its sight needs ahead and tall above 0');
  if (def.sight.up !== undefined && !(def.sight.up >= 0)) say('its sight up is how far above its feet it sees: 0 or more');
  if (def.leap) {
    const l = def.leap;
    if (l.aim !== 'up' || !real(l.seconds) || !real(l.reach) || !real(l.tall) || !(l.speed >= 0)) say("its leap aims 'up' and needs seconds, reach and tall above 0");
    // (the tell's two escapes for a sloth hanging over it, Easy first (3-2.md NEW 1 ENG-PROWL): FREEZE on the rope, and the tell is called
    // off when it ends (Easy's calm-in is under every tell: STILLNESS.easy.calmIn 0.35 s < TELL_MIN), or CREEP ON along the rope away from
    // it: the leap goes where he hung when the tell began, so the creep must carry his body clear of its box in the Easy tell)
    if (!def.callsOff) say('a leaper calls its tell off when it no longer sees him: freezing on the rope must stop the leap');
    // (held to the SLOWEST creep a rope has: a root's, ROOT_SPEED, is under every shipped rope's ROPE_SPEED)
    const creep = Math.min(ROPE_SPEED, ROOT_SPEED) * tellOf(def, true), clear = l.reach / 2 + HERO_HALF_W;
    if (!(creep >= clear)) say(`creeping on along the rope for its Easy tell (${Math.round(creep)} px) does not clear its leap (${Math.round(clear)} px from where he hung)`);
  }
  if (!real(def.giveUp) || !(def.recover >= 0) || !(def.cool >= 0) || !real(def.engage)) say('giveUp and engage above 0; recover and cool not below 0');
  if (def.habit === 'guard' && (def.beatenBy.stomp || def.beatenBy.punch)) say('a guard cannot be stomped or punched: give it a tool of its world');
  if (def.habit === 'sweep' && (!real(def.warn ?? 0) || !real(def.speed.rest))) say('a sweeper needs a warn before its eye starts across, and an eye speed');
  if (def.habit === 'drop' && def.act.aim !== 'below') say("a dropper's act aims 'below'");
  if (def.lane && (def.habit !== 'charge' || def.act.aim !== 'ahead')) say("a lane roller is a charger whose act aims 'ahead'");
  if ((def.habit === 'stalk' || def.habit === 'seek') && !real(def.speed.hunt)) say(`a ${def.habit} kind needs a hunt speed`);
  if (def.habit === 'seek' && !real(def.hears ?? 0)) say('a seek kind needs hears: the seconds it looks at a noise');
  if (def.gait && !(real(def.gait.go) && real(def.gait.pause))) say('its gait needs go and pause above 0');
  if (def.rides && def.habit !== 'sweep') say('only a sweeper rides its eye');
  if (def.passAt && def.habit !== 'sweep') say('only a sweeper has a pass to start (passAt)');
  if (def.fears?.length && !def.beatenBy.lure) say('it fears something, so it needs a lure outcome');
  if (def.glance) for (const m of checkGlance(def.glance)) say(m);
  if (def.glance && def.habit !== 'sweep') say('only a sweeper glances between its passes');
  // (a roof-rail hunter's own rules: predators/rail.ts checkRail, which says its own kind's name)
  bad.push(...checkRail(def));
  return bad;
}

/** what is wrong with a glance's dials (none = they may be used): every range above 0 and in order, a fake share under 1, a reach */
export function checkGlance(g: Glance): string[] {
  const bad: string[] = [];
  const range = (r: readonly [number, number], name: string) => {
    if (!(r[0] > 0) || !(r[1] >= r[0]) || !Number.isFinite(r[1])) bad.push(`its glance's ${name} is [${r[0]}, ${r[1]}] s: above 0, low to high`);
  };
  range(g.away, 'away');
  range(g.look, 'look');
  range(g.recheck, 'recheck');
  if (g.recheck[1] > g.away[0]) bad.push(`its glance's re-check runs to ${g.recheck[1]} s: a re-check is quick, no longer than its shortest away (${g.away[0]} s)`);
  if (!(g.fake >= 0 && g.fake < 1)) bad.push(`its glance's fake-out share is ${g.fake}: at least 0, under 1`);
  if (!(g.reach > 0)) bad.push(`its glance's reach is ${g.reach} px: above 0`);
  return bad;
}

/** what is wrong with keeping a kind on a clock (none = it may): the clock is fair, and its warn is at least the kind's tell */
export function checkOnClock(def: PredatorDef, clock: ClockDef): string[] {
  const bad = checkClock(clock);
  if (!def.onBeat) bad.push(`${def.kind}: not an onBeat kind`);
  const warns = clock.phases.filter((p) => p.name === 'warn');
  if (!warns.length || !clock.phases.some((p) => p.name === 'on')) bad.push(`${def.kind}: clock ${clock.id} needs a warn and an on`);
  if (def.habit !== 'sweep' && warns.some((p) => p.seconds < def.tell)) bad.push(`${def.kind}: clock ${clock.id}'s warn is shorter than its ${def.tell} s tell`);
  return bad;
}

// ───────────────────────────── a predator in a stage ─────────────────────────────

/** THE CALL's plant (test-only): the call clamped to the animal's round, as before ENG-LINE31-k */
export const CALL = { toRound: false };

export function newPredator(def: PredatorDef, post: Post): PredatorState {
  const facing = post.facing ?? 1;
  const eyeX = def.habit === 'sweep' ? (facing > 0 ? post.minX : post.maxX) : post.x;
  return {
    // (a sweeper that rides its eye starts where its eye does: its body IS its shadow's bird, never flying in from where it was laid)
    x: def.rides && !post.perched ? eyeX : post.x, y: post.y, asleep: !!post.asleep, stunUntil: 0,
    phase: 'rest', t: 0, facing, homeX: post.x, homeY: post.y, minX: post.minX, maxX: post.maxX,
    ...(post.floorMinX !== undefined && post.floorMaxX !== undefined ? { floorMinX: post.floorMinX, floorMaxX: post.floorMaxX } : {}),
    eyeX,
    aimX: post.x, aimY: post.y, goalX: post.x, drawn: false, look: 0, knows: false, leaving: false,
    lost: 0, cool: 0, awayUntil: 0, saw: false, beatenBy: null, ownCool: post.cool, passes: 0, free: !!post.free,
    ...(post.perched ? { perched: true } : {}),
    ...(post.passes !== undefined ? { passesLeft: post.passes } : {}),
    ...glanceOf(def, post),
  };
}

// ───────────────────────────── the glance (red light, green light) ─────────────────────────────

/** a number in [0, 1) for a post's seed and a count: the same every run of a seed (no Math.random in the kit) */
export function glanceRoll(seed: number, n: number): number {
  let h = (seed ^ Math.imul(n + 1, 0x9e3779b1)) >>> 0;
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

const inRange = (r: readonly [number, number], u: number): number => r[0] + (r[1] - r[0]) * u;
/** the while its head stays away, its n-th time: rolled in its range, slower on Easy (x easy.cool, never faster) */
const awayFor = (def: PredatorDef, g: Glance, seed: number, n: number, easy: boolean, re = false): number =>
  inRange(re ? g.recheck : g.away, glanceRoll(seed, n * 4)) * (easy ? Math.max(1, def.easy.cool) : 1);

/** its head turns away for a quick re-check (after a look that saw nobody, and after a pass): Glance.recheck */
export function recheckAway(def: PredatorDef, s: PredatorState, easy: boolean): void {
  const g = s.glance, gl = s.gl;
  if (!g || !gl) return;
  Object.assign(gl, { phase: 'away', t: 0, dur: awayFor(def, g, gl.seed, gl.n, easy, true), re: true });
}

/** a sweeper's glance from its kind and its post (Post.glance over PredatorDef.glance; false: none) */
function glanceOf(def: PredatorDef, post: Post): Pick<PredatorState, 'glance' | 'gl'> {
  const g = post.glance === false ? undefined : post.glance ?? def.glance;
  if (!g || def.habit !== 'sweep') return {};
  const seed = (Math.imul(Math.round(post.x), 73856093) ^ Math.imul(Math.round(post.minX), 19349663) ^ Math.imul(Math.round(post.maxX), 83492791)) >>> 0;
  return { glance: g, gl: { phase: 'away', t: 0, dur: awayFor(def, g, seed, 0, false), n: 0, seed, at: post.x } };
}

/** does its glance see him from where it is? A perched one: within its reach of its post; one that flies: anywhere in its stretch */
export const glanceView = (s: PredatorState, hero: { x: number }): boolean =>
  !!s.glance && hero.x >= s.minX && hero.x <= s.maxX && (!s.perched || Math.abs(hero.x - s.homeX) <= s.glance.reach);

/** is its head turned toward him now (its tell, a fake-out, or its look)? For the art, the bots and the tests */
export const glancing = (s: PredatorState): boolean => !!s.gl && s.gl.phase !== 'away';

/**
 * One step of its glance, between its passes (rest). Returns true when its head is away (a pass may be called). Away a rolled while,
 * then its head turns (the tell, tellOf; a fake-out stops short and turns away again), then it looks a rolled while: he MOVING in its
 * view then is seen, and its dive's tell begins (startTell: hiding before it ends calls it off). Out of its stretch, its head stays away.
 */
function stepGlance(def: PredatorDef, s: PredatorState, sc: Scene, ev: PredatorEvents, home: boolean): boolean {
  const g = s.glance, gl = s.gl;
  // (a sweeper that has spent its pass budget rests for good, its head away: endPass)
  if (!g || !gl || s.passesLeft === 0) return true;
  const { hero, easy, dt } = sc;
  const away = () => {
    gl.phase = 'away';
    gl.t = 0;
    gl.dur = awayFor(def, g, gl.seed, gl.n, easy);
    gl.re = false;
  };
  if (s.drawn || hero.x < s.minX || hero.x > s.maxX) {
    if (gl.phase !== 'away') away();
    gl.t = 0;
    return true;
  }
  gl.t += dt;
  switch (gl.phase) {
    case 'away': {
      if (gl.t < gl.dur) return true;
      // (a re-check is always a real look, never a fake-out: the quick second look is what meets him walking out on the first green)
      const fake = !easy && !gl.re && glanceRoll(gl.seed, gl.n * 4 + 1) < g.fake;
      gl.phase = fake ? 'fake' : 'cock';
      gl.t = 0;
      // (a fake-out is a half-turn: it starts as a real turn does and stops short of the look, so it is never mistaken for safety)
      gl.dur = tellOf(def, easy) * (fake ? 0.4 + 0.3 * glanceRoll(gl.seed, gl.n * 4 + 2) : 1);
      gl.n++;
      ev.glance = true;
      return false;
    }
    case 'fake':
      if (gl.t < gl.dur) return false;
      away();
      return true;
    case 'cock':
      if (gl.t >= gl.dur) {
        gl.phase = 'look';
        gl.t = 0;
        gl.dur = inRange(g.look, glanceRoll(gl.seed, gl.n * 4 + 3));
        gl.at = hero.x;
      }
      return false;
    case 'look': {
      if (home && glanceView(s, hero) && (hero.moving ?? !hero.still)) {
        // seen moving: its dive's tell, from where it is looking (a perched one's gaze; one that flies hangs over that spot)
        s.saw = true;
        s.knows = true;
        s.eyeX = clamp(hero.x, s.minX, s.maxX);
        if (def.rides && !s.perched) s.x = s.eyeX;
        away();
        startTell(def, s, hero, ev);
        return false;
      }
      if (gl.t < gl.dur) return false;
      // (it saw nobody: a quick re-check follows, unless this look WAS the re-check: then a full away)
      if (gl.re) away();
      else recheckAway(def, s, easy);
      return true;
    }
  }
  return true;
}

/** where it looks from: a sweeper's eye is its shadow, its gaze, its ripple */
export const eyeOf = (def: PredatorDef, s: PredatorState): number => (def.habit === 'sweep' ? s.eyeX : s.x);

/**
 * How far ABOVE its feet it sees him (px): its `sight.up`, else its `tall` (every kind before ENG-PROWL: unchanged).
 * THE 'LIT = SEEN' SEAM, for ENG-DARK (3-2.md NEW 1: "inside a light's ring, as ENG-DARK reports it, up reaches any height"): when Prey
 * carries ENG-DARK's report that he is inside a light's ring, this returns Infinity for him. Not built here (D40: ENG-DARK defines how a
 * ring is reported); the one place `up` is read is this function, so ENG-DARK changes only it (and Prey, and castPlay's prey fill)
 */
export const upOf = (def: PredatorDef, hero?: Pick<Prey, 'lit'>): number => (hero?.lit ? Infinity : def.sight.up ?? def.sight.tall);

const inSight = (def: PredatorDef, s: PredatorState, hero: Prey): boolean => {
  const dx = hero.x - eyeOf(def, s);
  // (above its feet up to `up`, below them down to `tall`: the y axis points down, so he is above when his feet are under its y)
  const over = s.y - hero.y;
  return Math.abs(dx) <= (dx * s.facing >= 0 ? def.sight.ahead : def.sight.behind) && (over > 0 ? over <= upOf(def, hero) : -over <= def.sight.tall);
};

/** does it see him this frame? Its own box, then stillness.ts's rule */
export const sees = (def: PredatorDef, s: PredatorState, hero: Prey): boolean =>
  watcherSees({ seesStill: def.sight.seesStill || (def.sight.remembers && s.knows) }, inSight(def, s, hero), hero.still, hero.covered);

/**
 * Its act just took a heart: one act, one heart. It pulls up (recover) there, never chasing on to take a second when his shield runs out
 * (ENG-WATCH, eagleProbe.ts: a dive that aims 'him' for 3 s took 2 hearts 1.2 s apart, the second with no tell of its own)
 */
export function landed(s: PredatorState): void {
  if (s.phase === 'act') enter(s, 'recover');
}

/** the act it runs (or tells) now: its leap when its tell began on a sloth hanging over it (PredatorDef.leap), else its act */
export const actOf = (def: PredatorDef, s: PredatorState): Act => (s.leaping && def.leap) || def.act;

/** the box its act hurts from where it stands now, whatever its phase (its strike's reach: what a freeze inside it beat, castPlay.ts) */
export function reachBox(def: PredatorDef, s: PredatorState): Box {
  const a = actOf(def, s);
  if (a.aim === 'ahead') return { x: s.facing > 0 ? s.x : s.x - a.reach, y: s.y - a.tall, w: a.reach, h: a.tall };
  return { x: s.x - a.reach / 2, y: s.y - a.tall, w: a.reach, h: a.tall };
}

/** the box that hurts this frame: its strike's while it acts; its coil's (PredatorDef.coil) while it watches or rears */
export function hurt(def: PredatorDef, s: PredatorState): Box | null {
  // (the want kit's taught act hurts nobody: tellAt)
  if (s.phase === 'act') return s.taught ? null : reachBox(def, s);
  const c = def.coil;
  return c && !s.leaving && (s.phase === 'rest' || s.phase === 'hunt' || s.phase === 'tell') ? { x: s.x, y: s.y - c.tall, w: c.w, h: c.tall } : null;
}

/** half his body's width (px): a hurt box touches him this far either side of his middle */
export const HERO_HALF_W = 14;

/** a hurt box against his body (feet at hero.y) */
export const touches = (b: Box | null, hero: { x: number; y: number }, halfW = HERO_HALF_W, tall = 44): boolean =>
  !!b && hero.x + halfW > b.x && hero.x - halfW < b.x + b.w && hero.y > b.y && hero.y - tall < b.y + b.h;

/** does it stand in his way right now? (a guard, while it is up) */
export const blocks = (def: PredatorDef, s: PredatorState): boolean =>
  !!def.blocks && !s.asleep && s.phase !== 'stunned' && s.phase !== 'flee' && s.phase !== 'gone';

// ───────────────────────────── being beaten ─────────────────────────────

/** in the pause between two bursts of its gait */
const paused = (def: PredatorDef, s: PredatorState): boolean =>
  !!def.gait && s.phase === 'hunt' && s.t % (def.gait.go + def.gait.pause) >= def.gait.go;

const open = (def: PredatorDef, s: PredatorState): boolean => s.asleep || s.phase === 'recover' || s.phase === 'stunned' || paused(def, s);

/**
 * Try a way on it at game time t. True when it worked: the kind lists the way, and an 'open' way found it open. It then ends as the
 * data says. `fromX`: where the thing that beat it is, so a chased-off animal runs the other way. A way that does not work changes
 * nothing (what the hero gets for trying is the stage's business).
 */
export function beat(def: PredatorDef, s: PredatorState, way: Way, t: number, fromX?: number): boolean {
  const o = def.beatenBy[way];
  if (!o || s.phase === 'gone' || s.phase === 'calm' || s.leaving) return false;
  if (o.when === 'open' && !open(def, s)) return false;
  if (o.when === 'behind' && !(fromX !== undefined && (fromX - s.x) * s.facing < 0)) return false;
  s.beatenBy = way;
  s.asleep = false;
  s.drawn = false;
  s.lost = 0;
  s.look = 0;
  if (o.ends === 'stunned') {
    // a blow that shoves: along its ground it sits dazed where it stops; past the end of its ground it is knocked off, and leaves
    const dir = o.knock && fromX !== undefined && fromX !== s.x ? (fromX < s.x ? 1 : -1) : 0;
    const nx = s.x + dir * (o.knock ?? 0);
    if (dir && (nx < s.minX || nx > s.maxX)) {
      s.leaving = true;
      s.facing = dir as 1 | -1;
      enter(s, 'flee');
      return true;
    }
    s.x = nx;
    s.stunUntil = Math.max(s.stunUntil, t + o.seconds);
    enter(s, 'stunned');
  } else if (o.ends === 'flees') {
    s.awayUntil = t + o.seconds;
    enter(s, 'flee');
  } else if (o.ends === 'dozes') {
    s.asleep = true;
    enter(s, 'rest');
  } else if (o.ends === 'calmed') {
    // (the want kit: it stays where it is, for good; wantPlay.ts moves it from here)
    enter(s, 'calm');
  } else {
    s.leaving = true;
    s.facing = fromX === undefined || fromX === s.x ? (s.facing > 0 ? -1 : 1) : fromX < s.x ? 1 : -1;
    enter(s, 'flee');
  }
  return true;
}

/**
 * Let it hear a noise. heroNoise's rule first (a sleeper in reach wakes; the drum stuns the awake). Then, for a kind that `hears`:
 *   - a THROWN noise or a rung BELL is the lure (a noise made somewhere he is not): it goes there and looks, noticing nobody (a
 *     sweeper's eye does, during its pass);
 *   - his own noise (a landing, a punch, a break) is where HE is, so it is no lure: a hunter at rest comes looking for him with its
 *     eyes open ('alert'), and nothing is ever blinded by it.
 */
export function hear(def: PredatorDef, s: PredatorState, n: Sound): 'woke' | 'stunned' | 'drawn' | 'alert' | null {
  if (s.phase === 'gone' || s.phase === 'flee') return null;
  const r = sound([s], n);
  if (r.woke) {
    s.cool = DROWSY;
    return 'woke';
  }
  if (r.stunned) return 'stunned';
  // a sweeper listens where its eye is (its shadow is what a noise pulls away)
  if (def.hears === undefined || !reaches(n, def.habit === 'sweep' ? { x: s.eyeX, y: n.y } : s)) return null;
  if (n.from !== 'thrown' && n.from !== 'bell') {
    if (def.habit === 'sweep' || posted(def) || !(def.speed.hunt > 0) || s.phase !== 'rest') return null;
    enter(s, 'hunt');
    s.goalX = n.x;
    s.lost = 0;
    return 'alert';
  }
  if (def.habit === 'sweep' ? s.phase !== 'hunt' : s.phase !== 'rest' && s.phase !== 'hunt') return null;
  s.drawn = true;
  s.called = n.from === 'bell';
  s.goalX = n.x;
  s.look = 0;
  return 'drawn';
}

/**
 * The food chain: every kind with something it `fears` awake and near (within that hunter's own sight ahead; a sweeper counts only
 * while its eye is out) is chased off by its 'lure' outcome, away from the hunter. The hunter does nothing to it. Returns how many ran.
 */
export function foodChain(all: ReadonlyArray<{ def: PredatorDef; s: PredatorState }>, t: number): number {
  let ran = 0;
  for (const a of all) {
    if (!a.def.fears?.length) continue;
    for (const b of all) {
      if (b === a || !a.def.fears.includes(b.def.kind)) continue;
      const p = b.s.phase;
      if (b.s.asleep || p === 'stunned' || p === 'flee' || p === 'gone' || (b.def.habit === 'sweep' && p === 'rest')) continue;
      const bx = eyeOf(b.def, b.s);
      if (Math.abs(bx - a.s.x) > b.def.sight.ahead) continue;
      if (beat(a.def, a.s, 'lure', t, bx)) ran++;
      break;
    }
  }
  return ran;
}

// ───────────────────────────── the step ─────────────────────────────

/** it has a post it returns to and never hunts from: by habit, or because nothing it does moves it (the frog) */
const posted = (def: PredatorDef): boolean =>
  def.habit === 'ambush' || def.habit === 'guard' || def.habit === 'drop' || def.habit === 'sweep' ||
  (def.speed.rest === 0 && def.speed.hunt === 0 && def.act.speed === 0 && def.shy === undefined);

function startTell(def: PredatorDef, s: PredatorState, hero: Prey, ev: PredatorEvents): void {
  // (a lane roller rolls to the end of its lane it is farther from, whichever side he is on: PredatorDef.lane)
  if (def.lane) s.facing = s.x - s.minX < s.maxX - s.x ? 1 : -1;
  else if (def.habit !== 'sweep') s.facing = hero.x >= s.x ? 1 : -1;
  // (a sloth hanging over a kind with a leap gets the leap: decided here, once, for this tell and its act)
  s.leaping = !!def.leap && !!hero.hanging;
  const a = actOf(def, s);
  // ('up' runs along its own ground to the spot he hung over, its box rising `tall` from there: never off its patch, never off the ground)
  s.aimX = a.aim === 'below' ? s.x : a.aim === 'up' ? clamp(hero.x, s.minX, s.maxX) : hero.x;
  s.aimY = a.aim === 'up' ? s.y : hero.y;
  enter(s, 'tell');
  ev.tell = true;
}

/**
 * Its tell starts NOW, aimed at (aimX, aimY), whoever is there (the want kit's taught act, wantPlay.ts WantRow.teach: the jaguar cub's
 * first drop lands on a fallen fruit before he is in reach). Through the one door all the same: the tell runs its full length before the
 * act, and that act hurts nobody (PredatorState.taught: it is there to be seen). Only from rest, at home, cool; false otherwise
 */
export function tellAt(def: PredatorDef, s: PredatorState, aimX: number, aimY: number): boolean {
  if (s.phase !== 'rest' || s.asleep || s.cool > 0 || Math.abs(s.x - s.homeX) > AT || Math.abs(s.y - s.homeY) > AT) return false;
  s.leaping = false;
  s.taught = true;
  s.facing = aimX >= s.x ? 1 : -1;
  s.aimX = def.act.aim === 'below' ? s.x : aimX;
  s.aimY = aimY;
  enter(s, 'tell');
  return true;
}

/** a beaten animal on its way: home for a while, or out of the stage */
function stepFlee(def: PredatorDef, s: PredatorState, sc: Scene): void {
  const v = Math.max(def.speed.hunt, def.speed.rest, 60) * 1.5 * sc.dt;
  // (its first step in the flee: the beat entered it, t = 0, and this step added one dt)
  const first = s.t <= sc.dt * 1.5;
  const mid = s.x + (def.coil?.w ?? 0) / 2;
  if (s.leaving) {
    // (never out through him: when the way away from what beat it runs into him, close and at its height, it leaves the other way)
    const ahead = Math.sign(sc.hero.x - mid) === s.facing && Math.abs(sc.hero.x - mid) < LEAVE_CLEAR && Math.abs(sc.hero.y - s.y) <= def.sight.tall;
    if (first && ahead) s.facing = s.facing > 0 ? -1 : 1;
    s.x += s.facing * v;
    s.eyeX += s.facing * v;
    if (s.t >= GONE_AFTER) enter(s, 'gone');
    return;
  }
  if (immobile(def)) {
    slideOff(def, s, sc, v / sc.dt, first, mid);
    return;
  }
  s.x = toward(s.x, s.homeX, v);
  s.y = toward(s.y, s.homeY, v);
  if (sc.t >= s.awayUntil) {
    enter(s, 'rest');
    s.cool = Math.max(s.cool, coolOf(def, sc.easy, s.ownCool));
  }
}

/**
 * An immobile animal's flee, SEEN: it turns away from him, slides along its ground and FLEE_OFF px past its end (castPlay draws it dropping
 * off that end and fading), waits there, and comes back the same way, home as its away time ends (the beat's `seconds`, unchanged). It
 * neither hurts nor blocks while it flees (hurt(), blocks()). Its speed: its own flee speed, or fast enough to be out and back in its time.
 */
function slideOff(def: PredatorDef, s: PredatorState, sc: Scene, speed: number, first: boolean, mid: number): void {
  if (first) s.facing = sc.hero.x < mid ? 1 : -1;
  const out = s.x !== s.homeX ? (s.x > s.homeX ? 1 : -1) : s.facing;
  const end = out > 0 ? s.maxX + FLEE_OFF : s.minX - FLEE_OFF;
  const whole = s.awayUntil - (sc.t - s.t);
  const u = Math.max(speed, whole > 0 ? (2.5 * Math.abs(end - s.homeX)) / whole : speed);
  const step = u * sc.dt;
  const back = sc.t >= s.awayUntil - Math.abs(s.x - s.homeX) / u;
  if (!back) {
    s.x = toward(s.x, end, step);
    s.facing = out as 1 | -1;
  } else {
    s.x = toward(s.x, s.homeX, step);
    if (s.x !== s.homeX) s.facing = (out > 0 ? -1 : 1) as 1 | -1;
  }
  if (sc.t >= s.awayUntil && Math.abs(s.x - s.homeX) <= AT) {
    s.x = s.homeX;
    enter(s, 'rest');
    s.cool = Math.max(s.cool, coolOf(def, sc.easy, s.ownCool));
  }
}

/** a sweeper's pass is over: it turns round for the next one; a run of passes that found a still sloth is stillness winning */
function endPass(def: PredatorDef, s: PredatorState, sc: Scene, ev: PredatorEvents): void {
  const there = sc.hero.x >= s.minX && sc.hero.x <= s.maxX;
  s.facing = s.facing > 0 ? -1 : 1;
  s.drawn = false;
  if (s.saw) s.lost = 0;
  else if (there) s.lost += 1;
  if (there) s.passes++;
  if (!s.saw && there && sc.hero.still && s.lost >= def.giveUp && beat(def, s, 'still', sc.t)) {
    ev.beaten = 'still';
    return;
  }
  enter(s, 'rest');
  s.cool = coolOf(def, sc.easy, s.ownCool);
  // (a sweeper with a pass budget (Post.passes) that has spent it rests on its post for good: cool never runs out, so no pass is called
  // again, after a respawn too (CastPlay.calm keeps the longer cool); it is not beaten and does not leave, so nothing counts it cleared.
  // Nor does its head come round again: no re-check and no glance (stepGlance) once the budget is spent, the still fork's "no second look
  // follows him off the fork", 1-8 NEW 7; INT-10b's merge of the glance, ENG-WATCH2)
  if (s.passesLeft !== undefined && (s.passesLeft = Math.max(0, s.passesLeft - 1)) === 0) s.cool = Infinity;
  // (after a pass its head comes round again quickly: walking out from cover the moment the shadow has gone is met by a told re-check)
  else recheckAway(def, s, sc.easy);
}

/**
 * One fixed step. The stage hands it Pokey as stillness reads him and, for an `onBeat` kind, its clock. Returns what just happened.
 */
export function stepPredator(def: PredatorDef, s: PredatorState, sc: Scene): PredatorEvents {
  const ev: PredatorEvents = {};
  if (s.phase === 'gone' || s.phase === 'calm') return ev;
  const { dt, hero, easy } = sc;
  s.t += dt;
  s.cool = Math.max(0, s.cool - dt);
  if (s.phase === 'flee') {
    stepFlee(def, s, sc);
    return ev;
  }
  if (isStunned(s, sc.t)) {
    if (s.phase !== 'stunned') enter(s, 'stunned');
    return ev;
  }
  if (s.phase === 'stunned') {
    enter(s, 'rest');
    s.cool = Math.max(s.cool, coolOf(def, easy, s.ownCool));
  }
  if (s.asleep) {
    if (s.phase !== 'rest') enter(s, 'rest');
    s.cool = DROWSY;
    if (def.wakeAt !== undefined && !hero.still && Math.abs(hero.x - s.x) <= def.wakeAt && Math.abs(hero.y - s.y) <= def.sight.tall) s.asleep = false;
    return ev;
  }

  const k = speedOf(def, easy);
  const sweep = def.habit === 'sweep';
  const saw = !s.drawn && sees(def, s, hero);
  if (saw) s.knows = true;
  const on = (phase: 'warn' | 'on'): boolean => !def.onBeat || sc.beat?.phase === phase;
  const dist = Math.abs(hero.x - s.x);
  // where its body belongs between acts: its post, or (a sweeper that rides its eye) wherever its eye is; a perched one sits on its post
  const rides = !!def.rides && !s.perched;
  const restX = rides ? s.eyeX : s.homeX;
  const home = Math.abs(s.x - restX) <= AT && Math.abs(s.y - s.homeY) <= AT;
  const ready = s.cool <= 0 && (def.act.aim === 'ahead' || home);
  const back = (def.speed.rest || def.act.speed * 0.5) * k * dt;

  switch (s.phase) {
    case 'rest': {
      if (posted(def)) {
        s.x = toward(s.x, restX, back);
        s.y = toward(s.y, s.homeY, back);
      } else if (def.speed.rest > 0 && s.maxX > s.minX) {
        s.x += s.facing * def.speed.rest * k * dt;
        if (s.x <= s.minX) s.facing = 1;
        else if (s.x >= s.maxX) s.facing = -1;
        s.x = clamp(s.x, s.minX, s.maxX);
      }
      if (sweep) {
        // the eye waits at the end its next pass starts from: the end of its stretch FARTHER from him, so its eye crosses TOWARD him and
        // a player who walks on meets it (ENG-WATCH, R-165.267: from the near end, behind him, it crossed at 320 px/s after a 2 s warn
        // and never reached a walker before its stretch ended: 0 hearts at 8 of 1-7's 9 eagles, eagleProbe.ts). The pass is called
        // when he is in its stretch and its head is away (a glance runs to its end first). By data (passAt 'far', the eagle's); a kind
        // without it starts each pass from the end its last one finished at, there and back (the caiman on its river's clock)
        const far = def.passAt === 'far';
        const end = far ? (Math.abs(hero.x - s.minX) >= Math.abs(hero.x - s.maxX) ? s.minX : s.maxX) : s.facing > 0 ? s.minX : s.maxX;
        if (far) s.facing = end === s.minX ? 1 : -1;
        s.eyeX = toward(s.eyeX, end, def.speed.rest * 2 * dt);
        if (rides && home) s.x = s.eyeX;
        const headAway = stepGlance(def, s, sc, ev, home);
        if (ev.tell) break;
        if (headAway && s.eyeX === end && home && s.cool <= 0 && hero.x >= s.minX && hero.x <= s.maxX && on('warn')) {
          enter(s, 'hunt');
          s.saw = false;
          ev.notice = true;
        }
        break;
      }
      if (s.drawn) {
        enter(s, 'hunt');
        break;
      }
      if (!saw) break;
      if (dist <= engageOf(def, sc.easy) && ready && on('warn')) startTell(def, s, hero, ev);
      else if (!posted(def) && (def.speed.hunt > 0 || def.shy !== undefined)) {
        enter(s, 'hunt');
        s.lost = 0;
        s.goalX = hero.x;
        ev.notice = true;
      }
      break;
    }

    case 'hunt': {
      if (sweep) {
        const from = s.facing > 0 ? s.minX : s.maxX;
        const far = s.facing > 0 ? s.maxX : s.minX;
        // the eye shows at the end for the warn (longer on Easy) before it starts across; on a clock, it starts on the 'on'
        if (s.eyeX === from && !(s.t >= (def.warn ?? 0) * Math.max(1, easy ? def.easy.tell : 1) && on('on'))) break;
        if (s.drawn) {
          // a noise pulls the eye to it; it circles there and sees nobody
          const g = clamp(s.goalX, s.minX, s.maxX);
          s.eyeX = toward(s.eyeX, g, def.speed.rest * k * dt);
          if (rides) s.x = s.eyeX;
          if (s.eyeX === g && (s.look += dt) >= (def.hears ?? 0)) s.drawn = false;
          break;
        }
        s.eyeX = toward(s.eyeX, far, def.speed.rest * k * dt);
        if (rides) s.x = s.eyeX;
        if (sees(def, s, hero)) {
          s.saw = true;
          s.knows = true;
          if (ready) {
            startTell(def, s, hero, ev);
            break;
          }
        }
        if (s.eyeX === far) endPass(def, s, sc, ev);
        break;
      }
      if (s.drawn) {
        // the noise lure: go to it along its own ground, look for `hears` seconds, notice nobody
        // (one that cannot walk turns to the noise and looks from where it stands)
        // (a bell's call walks it along its own FLOOR past its round's ends to the bell, never off its floor: THE CALL's rule, the
        //  lead's ruling (a), ENG-LINE31-k; PICKS-33-35.md:9 'the noise calls the prowler into the sleepy mushrooms'. Clamped to its
        //  round, a round short of the patch was never called in, and a round into the patch was cleared by luck. Planted: CALL.toRound)
        const floor = s.called && !CALL.toRound && s.floorMinX !== undefined && s.floorMaxX !== undefined;
        const g = floor ? clamp(s.goalX, s.floorMinX!, s.floorMaxX!) : clamp(s.goalX, s.minX, s.maxX);
        const walk = (def.speed.hunt || def.speed.rest) * k * dt;
        if (Math.abs(s.goalX - s.x) > AT) s.facing = s.goalX >= s.x ? 1 : -1;
        if (Math.abs(g - s.x) > AT && walk > 0) s.x = toward(s.x, g, walk);
        else if ((s.look += dt) >= (def.hears ?? 0)) {
          s.drawn = false;
          enter(s, 'rest');
        }
        break;
      }
      if (saw) {
        s.goalX = hero.x;
        s.lost = 0;
      } else s.lost += dt;
      const dir: 1 | -1 = s.goalX >= s.x ? 1 : -1;
      // a shy kind strikes when he crowds it, or when it has backed to the end of its ground and he is still coming
      const cornered = def.shy !== undefined && (dir > 0 ? s.x <= s.minX + 1 : s.x >= s.maxX - 1) && dist <= engageOf(def, sc.easy) * 1.5;
      if (saw && ready && on('warn') && (dist <= engageOf(def, sc.easy) || cornered)) {
        startTell(def, s, hero, ev);
        break;
      }
      if (!saw && s.lost >= def.giveUp) {
        // it lost him. If he is right there, holding still, that is stillness beating it; if he ran, it just stands down
        if (hero.still && inSight(def, s, hero) && beat(def, s, 'still', sc.t)) ev.beaten = 'still';
        else {
          ev.lostHim = true;
          enter(s, 'rest');
        }
        break;
      }
      let v = 0;
      if (def.shy !== undefined) {
        if (saw) v = -dir * def.shy * k;
      } else if (Math.abs(s.goalX - s.x) > def.engage * 0.8) {
        v = dir * def.speed.hunt * k * (saw && def.watched !== undefined && hero.facing === -dir ? def.watched : 1);
      }
      if (paused(def, s)) v = 0;
      s.facing = dir;
      s.x = clamp(s.x + v * dt, s.minX, s.maxX);
      break;
    }

    case 'tell': {
      if (s.t < tellOf(def, easy) || !on('on')) break;
      // a sweeper that has found him is called off only by hiding (its dive follows him: running does not lose it)
      const hidden = !watcherSees({ seesStill: def.sight.seesStill || (def.sight.remembers && s.knows) }, true, hero.still, hero.covered);
      if (def.callsOff && (sweep ? hidden : !saw)) {
        // he went unseen before the tell ended: it calls the act off
        s.lost = 0;
        // an animal at its post that reared at a sloth who then went still: that is stillness beating it, there and then
        if (!sweep && posted(def) && hero.still && beat(def, s, 'still', sc.t)) {
          ev.beaten = 'still';
          break;
        }
        ev.lostHim = true;
        enter(s, sweep || (!posted(def) && (def.speed.hunt > 0 || def.shy !== undefined)) ? 'hunt' : 'rest');
        break;
      }
      // (held by its want, wants/core.ts: the tell ran, and it stands down instead of acting)
      if (s.held) {
        enter(s, 'rest');
        s.cool = coolOf(def, easy, s.ownCool);
        break;
      }
      // THE ONE DOOR into the phase that hurts
      enter(s, 'act');
      ev.act = true;
      break;
    }

    case 'act': {
      const a = actOf(def, s);
      let done = s.t >= a.seconds;
      if (a.aim === 'ahead') {
        if (a.speed > 0) {
          const free = def.habit === 'charge' && sparedPass(def, s, easy) ? FREE_RUN : 1;
          const nx = clamp(s.x + s.facing * a.speed * free * k * dt, s.minX, s.maxX);
          if (nx === s.x) done = true; // the end of its ground: a charge stops here
          s.x = nx;
        }
      } else {
        // 'below' comes down where he WAS when the tell began; 'him' follows him (only hiding before the tell ends stops it)
        if (a.aim === 'him') {
          s.aimX = hero.x;
          s.aimY = hero.y;
        }
        const step = a.speed * k * dt;
        const gap = Math.hypot(s.aimX - s.x, s.aimY - s.y);
        if (gap < 0.5) done = true; // it arrived on the step before: that frame hurt, this one ends it
        else if (gap <= step) {
          s.x = s.aimX;
          s.y = s.aimY;
        } else {
          s.x += ((s.aimX - s.x) / gap) * step;
          s.y += ((s.aimY - s.y) / gap) * step;
        }
      }
      if (done) {
        // (a charger's runs are counted as they end: the first is the free one, Post.free, sparedPass)
        if (def.habit === 'charge') s.passes++;
        enter(s, 'recover');
        s.taught = false;
      }
      break;
    }

    case 'recover': {
      if (s.t < def.recover) break;
      if (sweep) endPass(def, s, sc, ev);
      else {
        enter(s, 'rest');
        s.cool = coolOf(def, easy, s.ownCool);
      }
      break;
    }
  }
  return ev;
}
