/**
 * predators/rail — the ROOF-RAIL hunter (ENG-35H; 3-5's Old Thorn, reference/design/v2/3-5.md §6): a great vine's head that moves only
 * along its own roof path, on the kit's one state machine (core.ts: its phases, its tell, TELL_MIN, the Easy rules, the hurt path).
 *
 *   ASLEEP   (rest, asleep)       eyes shut; it drifts its loop and sees nothing. A noise in reach wakes it to WARY (still sloths are safe).
 *   WARY     (hunt, drawn)        one eye open: it goes along its rail to the noise's spot and looks there with its eye-light, a cone straight
 *                                 down from the head. He MOVING in the light is seen: its tell begins. It looks `hears` s, then sleeps again.
 *   HUNTING  (tell, then act)     both eyes: the tell (a pull back, like a breath: tellOf, never under TELL_MIN), then the chase along the rail.
 *                                 Still in the OPEN is not enough now: its feeling tip, hanging under the head, finds him there (its shadow
 *                                 shows `shadow` s first; the touch is the act's only hurt box, and the catch is the def's `catch`).
 *   lost                          he is in cover and still (stillness.ts), or stands in a lantern's light (a lure post it fears: it never
 *                                 enters one's reach): it SEARCHES the last seen spot for `search` s (wary's face), then wary, then asleep.
 *
 * The rail is a list of points, left to right (x strictly rising): the head's y is always the rail's at its x, so it cannot leave it.
 * Pure: no canvas, no engine, no stage ids.
 */
import { hears as reaches } from '../heroNoise.ts';
import type { Sound } from '../heroNoise.ts';
import { NOISE } from '../noise.ts';
import { HERO_HALF_W, TELL_MIN, speedOf, tellOf } from './core.ts';
import { inReach, type LurePost } from './lure.ts';
import type { Box, Post, PredatorDef, PredatorEvents, PredatorState, Prey, RailState, Scene } from './types.ts';

type Pt = { x: number; y: number };

/** Pokey's drawn standing height (world px; heroSprite.ts HERO_UNITS x HERO_SPRITE_SCALE, the catalog's pokey_units): the brief counts the
 *  tip's reach and the art's sizes in it */
export const POKEY_H = 66 * 1.35;
/** his body as the hurt boxes meet it (engine.ts's player box, 48 tall): what the tip and the eye-light find */
export const HERO_BODY = 48;
/** the tip draws back up for this long after a touch that missed (s) before it may feel again */
export const TIP_UP = 0.45;
/** close enough to a spot to be at it (px) */
const AT = 6;

// ───────────────────────────── the rail ─────────────────────────────

/** what is wrong with a rail's points (none = it may be laid): two or more, finite, x strictly rising */
export function railFaults(pts: readonly Pt[]): string[] {
  const bad: string[] = [];
  if (pts.length < 2) bad.push(`a rail needs two points or more (it has ${pts.length})`);
  pts.forEach((p, i) => {
    if (!Number.isFinite(p.x) || !Number.isFinite(p.y)) bad.push(`rail point ${i} is not a number`);
    else if (i > 0 && !(p.x > pts[i - 1].x)) bad.push(`rail point ${i} (x ${p.x}) is not right of point ${i - 1} (x ${pts[i - 1].x}): a rail runs left to right`);
  });
  return bad;
}

/** the rail's two ends (x) */
export const railEnds = (pts: readonly Pt[]): [number, number] => [pts[0].x, pts[pts.length - 1].x];

/** the rail's y at x (clamped to its ends): where the head is when its x is x */
export function railY(pts: readonly Pt[], x: number): number {
  if (x <= pts[0].x) return pts[0].y;
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1], b = pts[i];
    if (x <= b.x) return a.y + ((b.y - a.y) * (x - a.x)) / (b.x - a.x);
  }
  return pts[pts.length - 1].y;
}

const clamp = (v: number, a: number, b: number): number => Math.max(a, Math.min(b, v));
const toward = (from: number, to: number, step: number): number => (Math.abs(to - from) <= step ? to : from + Math.sign(to - from) * step);

/** a new roof-rail hunter's own state, from its post (Post.rail; its loop is the post's minX..maxX on the rail) */
export function newRail(post: Pick<Post, 'minX' | 'maxX' | 'rail'>): RailState {
  const pts = post.rail ?? [];
  const [a, b] = pts.length ? railEnds(pts) : [post.minX, post.maxX];
  return { pts, loop: [clamp(post.minX, a, b), clamp(post.maxX, a, b)], mood: 'asleep', lastX: post.minX, search: -1, tip: 'none', tipT: 0, tipX: 0, tipY: 0 };
}

// ───────────────────────────── settings ─────────────────────────────

export const searchOf = (def: PredatorDef, easy: boolean): number => (def.rail ? (easy ? Math.min(def.rail.search.easy, def.rail.search.normal) : def.rail.search.normal) : 0);
export const shadowOf = (def: PredatorDef, easy: boolean): number => (def.rail ? (easy ? Math.max(def.rail.shadow.easy, def.rail.shadow.normal) : def.rail.shadow.normal) : 0);
export const pulseOf = (def: PredatorDef, easy: boolean): number => (def.rail ? (easy ? Math.max(def.rail.pulse.easy, def.rail.pulse.normal) : def.rail.pulse.normal) : 0);
/** how far a noise reaches it, as a multiple of the noise's own reach: 1 on Normal, never over 1 on Easy */
export const hearOf = (def: PredatorDef, easy: boolean): number => (easy && def.rail ? Math.min(1, def.rail.easyHear) : 1);
/** the chase on a setting (px/s) */
export const chaseOf = (def: PredatorDef, easy: boolean): number => def.speed.hunt * speedOf(def, easy);

/** what is wrong with a roof-rail kind (none = it may be used): on top of checkPredator's rules */
export function checkRail(def: PredatorDef): string[] {
  const r = def.rail;
  if (!r) return [];
  const bad: string[] = [];
  const say = (m: string) => bad.push(`${def.kind}: ${m}`);
  const real = (n: number) => Number.isFinite(n) && n > 0;
  if (def.habit !== 'seek') say("a roof-rail hunter seeks (habit 'seek'): it goes to a noise and looks");
  if (def.act.aim !== 'below') say("its act is its feeling tip, which comes down: aim 'below'");
  if (!(r.shadow.normal >= TELL_MIN)) say(`its tip's shadow shows ${r.shadow.normal} s; no tell is under ${TELL_MIN} s`);
  if (!(r.shadow.easy >= r.shadow.normal)) say("Easy's tip shadow is never shorter than Normal's");
  if (!real(r.search.normal) || !real(r.search.easy) || r.search.easy > r.search.normal) say("its search above 0, and Easy's never longer than Normal's");
  if (!(r.easyHear > 0 && r.easyHear <= 1)) say("Easy's hearing is a multiple of a noise's reach above 0 and at most 1");
  if (!real(r.pulse.normal) || !(r.pulse.easy >= r.pulse.normal)) say("its edge pulse starts above 0 px, and Easy's never nearer than Normal's");
  if (!real(r.wary) || !real(r.tip) || !real(r.cone.deep) || !real(r.cone.wide) || !(r.cone.near >= 0)) say('its wary speed, tip reach and eye-light above 0');
  if (r.tip > 2.5 * POKEY_H + 1e-9) say(`its tip reaches ${r.tip} px under its rail: at most 2.5 Pokey heights (${(2.5 * POKEY_H).toFixed(1)} px)`);
  if (!def.fears?.length) say('it fears the lantern (a lure post): its fears name it');
  return bad;
}

// ───────────────────────────── what it sees ─────────────────────────────

/** is he inside its eye-light (the cone straight down from the head: `near` wide at the head, `wide` at `deep` under it)? */
export function inLight(def: PredatorDef, s: PredatorState, hero: Pick<Prey, 'x' | 'y'>): boolean {
  const c = def.rail?.cone;
  if (!c) return false;
  // (his middle, half his height over his feet, against the cone)
  const dy = hero.y - HERO_BODY / 2 - s.y;
  if (dy < 0 || dy > c.deep) return false;
  return Math.abs(hero.x - s.x) <= c.near + (c.wide - c.near) * (dy / c.deep) + HERO_HALF_W;
}

/** he stands in a lantern's light (a post of a kind it fears, on his ground: lure.ts inReach) */
export const inLantern = (posts: readonly LurePost[], hero: Pick<Prey, 'x' | 'y'>): boolean => posts.some((p) => inReach(p, hero.x, hero.y));

/** the lanterns it fears, of a stage's lure posts */
export const lanternsFor = (def: PredatorDef, posts: readonly LurePost[]): LurePost[] => posts.filter((p) => def.fears?.includes(p.fear));

/** the x it may go to along its rail, short of every lantern's reach it would cross into (it never enters one) */
function shortOfLight(x: number, to: number, posts: readonly LurePost[]): number {
  let g = to;
  for (const p of posts) {
    const a = p.x - p.reach, b = p.x + p.reach;
    if (x <= a && g > a) g = Math.min(g, a);
    else if (x >= b && g < b) g = Math.max(g, b);
  }
  return g;
}

/** the feeling tip's box while it touches (its act's reach wide, from the rail down `tip` px), else null: the only box that hurts */
export function railHurt(def: PredatorDef, s: PredatorState): Box | null {
  const r = s.rail;
  if (!r || !def.rail || s.phase !== 'act' || r.tip !== 'touch') return null;
  return { x: r.tipX - def.act.reach / 2, y: s.y, w: def.act.reach, h: def.rail.tip };
}

/** is he under its head, inside its tip's reach (his head within `tip` under the rail)? */
const underTip = (def: PredatorDef, s: PredatorState, hero: Pick<Prey, 'x' | 'y'>): boolean =>
  Math.abs(hero.x - s.x) <= def.act.reach / 2 + HERO_HALF_W && hero.y - HERO_BODY <= s.y + (def.rail?.tip ?? 0) && hero.y > s.y;

// ───────────────────────────── what it hears ─────────────────────────────

/**
 * A noise reaches it (Easy: x easyHear): asleep, it wakes WARY; wary or searching, it turns to the new noise. Hunting, it is on him and
 * takes no notice. The drum stuns it awake, as every animal. Returns what happened, as core.ts hear does.
 */
export function hearRail(def: PredatorDef, s: PredatorState, n: Sound, easy: boolean): 'woke' | 'stunned' | 'drawn' | null {
  const r = s.rail;
  if (!r || s.phase === 'gone' || s.phase === 'flee') return null;
  const k = hearOf(def, easy);
  if (!reaches({ ...n, r: n.r * k }, s)) return null;
  if (n.from === 'drum' && !s.asleep) {
    s.stunUntil = Math.max(s.stunUntil, n.t + 3);
    return 'stunned';
  }
  if (s.phase === 'tell' || s.phase === 'act' || s.phase === 'recover') return null;
  const woke = s.asleep;
  s.asleep = false;
  s.phase = 'hunt';
  s.t = 0;
  s.drawn = true;
  s.goalX = n.x;
  s.look = 0;
  r.search = -1;
  r.mood = 'wary';
  return woke ? 'woke' : 'drawn';
}

// ───────────────────────────── the catch's reset ─────────────────────────────

/**
 * After a catch (ENG-35G's tangle: he is back at the last lantern; CastPlay.tangled resets every catch: 'tangle' member): the hunter is
 * reset too. It sleeps again where it is on its loop (the nearest point of it), its tip drawn up, no search, no noise it was going to,
 * with a full beat before it may tell again. Its rail and its loop are kept.
 */
export function resetRail(def: PredatorDef, s: PredatorState, easy: boolean): void {
  const r = s.rail;
  if (!r || s.phase === 'gone') return;
  s.x = clamp(s.x, r.loop[0], r.loop[1]);
  s.y = railY(r.pts, s.x);
  s.lost = 0;
  s.look = 0;
  s.cool = Math.max(s.cool, def.cool * (easy ? Math.max(1, def.easy.cool) : 1));
  sleep(s, r);
}

// ───────────────────────────── the step ─────────────────────────────

const enter = (s: PredatorState, phase: PredatorState['phase']): void => {
  s.phase = phase;
  s.t = 0;
};

function sleep(s: PredatorState, r: RailState): void {
  s.asleep = true;
  s.drawn = false;
  r.mood = 'asleep';
  r.search = -1;
  r.tip = 'none';
  enter(s, 'rest');
}

function startSearch(s: PredatorState, r: RailState, ev: PredatorEvents): void {
  enter(s, 'hunt');
  s.drawn = false;
  r.search = 0;
  r.mood = 'wary';
  if (r.tip !== 'none') {
    r.tip = 'up';
    r.tipT = 0;
  }
  ev.lostHim = true;
}

/** move its head along the rail toward x at `v` px/s, never into a lantern's reach; its y is the rail's */
function glide(s: PredatorState, r: RailState, to: number, v: number, dt: number, posts: readonly LurePost[]): void {
  const [a, b] = railEnds(r.pts);
  const g = shortOfLight(s.x, clamp(to, a, b), posts);
  if (Math.abs(g - s.x) > 0.01) s.facing = g > s.x ? 1 : -1;
  s.x = toward(s.x, g, v * dt);
  s.y = railY(r.pts, s.x);
}

/**
 * One fixed step of a roof-rail hunter (castPlay.ts steps it in place of core.ts stepPredator). `posts`: the stage's lure posts (only
 * those of a kind it fears are read). Returns what just happened, as stepPredator does.
 */
export function stepRail(def: PredatorDef, s: PredatorState, sc: Scene, posts: readonly LurePost[]): PredatorEvents {
  const ev: PredatorEvents = {};
  const r = s.rail;
  if (!r || !def.rail || s.phase === 'gone') return ev;
  const { dt, hero, easy } = sc;
  const lights = lanternsFor(def, posts);
  const k = speedOf(def, easy);
  s.t += dt;
  s.cool = Math.max(0, s.cool - dt);
  if (r.tip === 'up' && (r.tipT += dt) >= TIP_UP) r.tip = 'none';
  if (sc.t < s.stunUntil) return ev;

  if (s.phase === 'flee' || s.phase === 'stunned') {
    // (beaten (the drum's stun ran out, or a lure): it goes back along its rail to its loop and sleeps)
    glide(s, r, clamp(s.x, r.loop[0], r.loop[1]), def.rail.wary * k, dt, lights);
    if (sc.t >= s.awayUntil && Math.abs(s.x - clamp(s.x, r.loop[0], r.loop[1])) <= AT) sleep(s, r);
    return ev;
  }
  if (s.phase === 'rest' && !s.asleep) sleep(s, r);

  // he is lost to it: still in cover, or in a lantern's light
  const hidden = (hero.still && hero.covered) || inLantern(lights, hero);
  const movingInLight = !hidden && !hero.still && inLight(def, s, hero);

  switch (s.phase) {
    case 'rest': {
      // ASLEEP: it drifts its loop, eyes shut, seeing nothing
      r.mood = 'asleep';
      const [a, b] = r.loop;
      if (s.x < a || s.x > b) {
        // asleep OUTSIDE its loop (it slept where it searched): it drifts back toward its loop at its rest speed, facing that way, and
        // joins its loop's drift when it gets there. Never in one frame (ENG-DRIFT: the old clamp set it to the loop's end at once)
        s.facing = s.x < a ? 1 : -1;
        glide(s, r, s.x < a ? a : b, def.speed.rest * k, dt, lights);
      } else if (b > a) {
        const v = def.speed.rest * k * dt;
        let nx = s.x + s.facing * v;
        if (nx <= a) { nx = a; s.facing = 1; } else if (nx >= b) { nx = b; s.facing = -1; }
        s.x = nx;
        s.y = railY(r.pts, s.x);
      }
      break;
    }

    case 'hunt': {
      r.mood = 'wary';
      if (movingInLight) {
        // seen moving in its light: its tell (both eyes; it pulls back like a breath)
        s.drawn = false;
        r.search = -1;
        r.lastX = hero.x;
        s.goalX = hero.x;
        s.knows = true;
        r.mood = 'hunting';
        enter(s, 'tell');
        ev.notice = true;
        ev.tell = true;
        break;
      }
      if (r.search >= 0) {
        // SEARCHING the last seen spot, its light sweeping there; then wary at that spot, then asleep
        glide(s, r, r.lastX, def.rail.wary * k, dt, lights);
        if ((r.search += dt) >= searchOf(def, easy)) {
          r.search = -1;
          s.drawn = true;
          s.goalX = r.lastX;
          s.look = 0;
        }
        break;
      }
      // WARY: to the noise's spot along its rail, and look there
      glide(s, r, s.goalX, def.rail.wary * k, dt, lights);
      const there = Math.abs(s.x - shortOfLight(s.x, clamp(s.goalX, ...railEnds(r.pts)), lights)) <= AT;
      if (there && (s.look += dt) >= (def.hears ?? 0)) sleep(s, r);
      break;
    }

    case 'tell': {
      r.mood = 'hunting';
      if (s.t < tellOf(def, easy)) break;
      // the tell ran its full length: THE ONE DOOR into the chase (core.ts's rule). Lost already: it searches instead
      if (hidden) {
        startSearch(s, r, ev);
        break;
      }
      enter(s, 'act');
      ev.act = true;
      break;
    }

    case 'act': {
      // HUNTING: the chase along its rail; the feeling tip finds him under it, still in the open or not
      r.mood = 'hunting';
      if (hidden) {
        startSearch(s, r, ev);
        break;
      }
      r.lastX = hero.x;
      s.goalX = hero.x;
      glide(s, r, hero.x, chaseOf(def, easy), dt, lights);
      if (r.tip === 'shadow' || r.tip === 'touch') {
        // (the tip hangs under the head: its shadow, and then its touch, go where the head goes)
        r.tipX = s.x;
        r.tipY = hero.y;
        r.tipT += dt;
        if (r.tip === 'shadow' && r.tipT >= shadowOf(def, easy) - 1e-9) {
          r.tip = 'touch';
          r.tipT = 0;
        } else if (r.tip === 'touch' && r.tipT >= def.act.seconds - 1e-9) {
          r.tip = 'up';
          r.tipT = 0;
        }
      } else if (r.tip === 'none' && underTip(def, s, hero)) {
        // (its shadow shows from this frame: the touch comes `shadow` s later, never sooner)
        r.tip = 'shadow';
        r.tipT = 0;
        r.tipX = s.x;
        r.tipY = hero.y;
      }
      break;
    }

    case 'recover': {
      // it caught him (castPlay.ts struck: one catch, one heart): the tip draws up, and it searches where he was
      if (r.tip !== 'up') {
        r.tip = 'up';
        r.tipT = 0;
      }
      if (s.t >= def.recover) startSearch(s, r, ev);
      break;
    }
  }
  return ev;
}
