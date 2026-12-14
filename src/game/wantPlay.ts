/**
 * wantPlay — the want kit's runner (wants/types.ts, wants/core.ts; ENG-39A). It holds a stage's wants, reads the world for each one's
 * calm test on every step (his hang on its hook, his sit beside it, the trade or the homecoming the engine reports, its body's acts in
 * the cast), and turns what happened into the not-that's push, Dot's lines, the calm, and what opens.
 *
 * A want with a BODY (WantDef.body: the jaguar cub) is a cast animal laid under it (Enemy.kitWant; ways.ts underWant): the cast steps it
 * and its act hurts as its kind's does; this runner counts its acts, gives it its taught first act (WantRow.teach, core.ts tellAt) and,
 * calmed, walks it through its calm: it lies down, shows its collar, goes to its bar, lifts it, and walks beside him past it.
 * A want with no body (the bat) is drawn where its row stands; its block (WantDef.blocks) is the gap's mouth it flaps in.
 *
 * No stage ids, no world numbers: everything is the row's.
 */
import { beat, speedOf, tellAt } from './predators/core.ts';
import type { PredatorDef } from './predators/types.ts';
import { newWant, stepWant } from './wants/core.ts';
import { WANT_KINDS } from './wants/kinds.ts';
import type { WantDef, WantEvents, WantFacts, WantHero, WantRow, WantState, WrongTry } from './wants/types.ts';
import type { CastPlay } from './castPlay.ts';
import type { Enemy, Platform } from './types.ts';

/** a want as the stage carries it (direct/lay.ts): its row, and the id of its `opens` wall's platform when it has one */
export type WantLaid = WantRow & { wall?: number };

/** the calm a want with a body walks through (seconds into the calm each part starts; then the walk to its bar at `walk` px/s) */
export const CALM_WALK = { lie: 0, collar: 1.6, go: 3.0, walk: 150, down: 420, beside: 70, past: 260 } as const;
/** the wall it opens rises this fast (px/s) once lifted (the post's 110 px in about 0.7 s: the cub's push is seen); a bodyless want's wall
 *  lifts the step it is calmed */
export const WALL_LIFT = 150;
/** his body against a want's block: half his width, his height (core.ts HERO_HALF_W, touches' 44) */
const HALF_W = 14, TALL = 44;

export type CalmPart = 'lie' | 'collar' | 'go' | 'lift' | 'beside' | 'done';
/** the parts of a calm, in order (CalmPart) */
const CALM_PARTS: readonly CalmPart[] = ['lie', 'collar', 'go', 'lift', 'beside', 'done'];

/** every moment a want can publish (wantMoments over its whole calm; and `want:<kind>`, engine.ts's moment on its calm) */
export function wantMomentNames(row: Pick<WantRow, 'id' | 'kind'>, def: Pick<WantDef, 'calm'>): string[] {
  const parts: readonly CalmPart[] = (def.calm ?? 'stay') === 'walk' ? CALM_PARTS : ['done'];
  return [`want:${row.kind}`, `want:${row.id}:calm`, ...parts.map((p) => `want:${row.id}:${p}`)];
}

/**
 * A calmed want's moments so far (engine.ts adds each to its moments once: a story line can wait on one, wayside.ts StageWay.on):
 * `want:<id>:calm`, then `want:<id>:<part>` for every part of its calm up to the one it is in (a part it passed between two steps is
 * still had). A want that does not walk after its calm (WantDef.calm 'stay': the bat, the pangolin mum) has `calm` and `done`. Empty
 * before it is calmed
 */
export function wantMoments(r: Pick<WantRun, 'row' | 's' | 'part' | 'def'>): string[] {
  if (r.s.phase !== 'calm') return [];
  if ((r.def.calm ?? 'stay') !== 'walk') return [`want:${r.row.id}:calm`, ...(r.part === 'done' ? [`want:${r.row.id}:done`] : [])];
  // (calmed off its floor and still on its way back to its post: calmed, not yet lying)
  if ((r as { homing?: boolean }).homing) return [`want:${r.row.id}:calm`];
  const upTo = CALM_PARTS.indexOf(r.part);
  return [`want:${r.row.id}:calm`, ...CALM_PARTS.slice(0, upTo + 1).map((p) => `want:${r.row.id}:${p}`)];
}

export interface WantRun {
  row: WantLaid;
  def: WantDef;
  s: WantState;
  /** its `opens` wall (a stage platform), and how far it has risen (px) */
  wall?: Platform;
  risen: number;
  /** its body in the cast, when it has one */
  body?: Enemy;
  /** its body's acts seen, the taught one not counted; the phase its body was in last step; its taught act is under way */
  acts: number;
  was: string;
  teaching: boolean;
  /** the fallen fruit its taught act lands on: where, and the game time it was hit (-1: whole) */
  fruit?: { x: number; y: number; hit: number };
  /** where it is in its calm (a body's walk; a bodyless want is 'done' the step it is calmed) */
  part: CalmPart;
  /** game time it was calmed (-1: not yet), and of its last tell and not-that (the art) */
  calmAt: number;
  toldAt: number;
  bumpAt: number;
  /** game time Dot pointed at its answer (-1: not yet) */
  pointAt: number;
  /** its body moved this step in its calm (the art: striding or standing), or is jumping down from its post to its bar's floor */
  walking: boolean;
  dropping: boolean;
  /** calmed OFF its floor (mid-act: climbing back to its post, dropping): it gets back to its post first (CALM_HOME), then lies down
   *  (ENG-BAT job 7) */
  homing: boolean;
  /** when its calm walk's clock starts: the step it was calmed on its post, or the step it got back to it (-1 before) */
  homeAt: number;
}

/** what a step hands back to the engine */
export interface WantStep {
  /** each want's events this step (only the ones with any) */
  events: Array<{ run: WantRun; ev: WantEvents }>;
  /** the not-that's push on him: where to put him (x, clear of the block) and the shove (vx), or null */
  push: { x: number; vx: number } | null;
}

/** the box a bodyless want blocks (WantDef.blocks), or null */
export function blockBox(r: Pick<WantRun, 'row' | 'def'>): { x: number; y: number; w: number; h: number } | null {
  const b = r.def.blocks;
  return b ? { x: r.row.x - b.w / 2, y: r.row.floor - b.h, w: b.w, h: b.h } : null;
}

/**
 * Is he coming DOWN ONTO this box this step (falling, his feet crossing its top from over it, within his half width across)? A landing on
 * a want's body or a led one is its wrong try 'stomp' (engine.ts; ENG-BAT job 4b). `dt` the step: where his feet were a step ago
 */
export function landsOn(p: { x: number; y: number; vy: number }, b: { x: number; y: number; w: number; h: number }, dt: number): boolean {
  if (!(p.vy > 0)) return false;
  const was = p.y - p.vy * dt;
  return was <= b.y + 6 && p.y >= b.y && p.x + HALF_W > b.x && p.x - HALF_W < b.x + b.w;
}

const overlaps = (a: { x: number; y: number; w: number; h: number }, b: { x: number; y: number; w: number; h: number }) =>
  a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;

export class WantPlay {
  readonly runs: WantRun[] = [];
  /** wrong tries the engine reported since the last step (a blow on a body: castBlow), by want id */
  private told = new Map<string, WrongTry>();
  private lastX = NaN;
  private lastY = NaN;
  private readonly out: WantStep = { events: [], push: null };

  constructor(rows: readonly WantLaid[], platforms: readonly Platform[], enemies: readonly Enemy[]) {
    for (const row of rows) {
      const def = WANT_KINDS[row.kind];
      if (!def) continue;
      const wall = row.wall !== undefined ? platforms.find((p) => p.id === row.wall) : undefined;
      const body = def.body ? enemies.find((e) => e.kitWant === row.id) : undefined;
      // (the fallen fruit lies on the first floor under its body's post: its taught act comes straight down onto it)
      const fruit = row.teach ? { x: row.teach.fruit, y: floorUnder(platforms, row.teach.fruit, row.floor + 1), hit: -1 } : undefined;
      this.runs.push({ row, def, s: newWant(row), wall, risen: 0, body, acts: 0, was: '', teaching: false, fruit, part: 'lie', calmAt: -1, toldAt: -1, bumpAt: -1, pointAt: -1, walking: false, dropping: false, homing: false, homeAt: -1 });
    }
  }

  /** `want:<id>`: is that want calmed? (a puzzle-kit Wire reads it: puzzlePlay.ts output) */
  output(id: string): boolean {
    const r = this.runs.find((q) => q.row.id === id);
    return !!r && r.s.phase === 'calm';
  }

  /** a wrong try the engine saw on a want's body (a blow on the cub, castBlow): heard on the next step */
  wrong(id: string, way: WrongTry): void {
    if (!this.told.has(id)) this.told.set(id, way);
  }

  /** a blow's box against every bodyless want's block (a punch on the bat): true when one was struck */
  strike(box: { x: number; y: number; w: number; h: number }): boolean {
    let hit = false;
    for (const r of this.runs) {
      const b = blockBox(r);
      if (b && r.s.phase !== 'calm' && overlaps(box, b)) {
        this.wrong(r.row.id, 'punch');
        hit = true;
      }
    }
    return hit;
  }

  /**
   * One fixed step. `hero`: Pokey as the wants read him (`still` is worked out here from his moves, so the caller's is ignored);
   * `facts`: the world as the engine reads it for the wants (WantFacts: the trade, the homecoming, what he carries)
   */
  step(hero: WantHero, dt: number, t: number, easy: boolean, cast: CastPlay | null, facts?: WantFacts): WantStep {
    const o = this.out;
    o.events.length = 0;
    o.push = null;
    // (still: he has not moved this step, hanging or standing)
    const still = Math.abs(hero.x - this.lastX) < 0.5 && Math.abs(hero.y - this.lastY) < 0.5;
    this.lastX = hero.x;
    this.lastY = hero.y;
    const h: WantHero = { ...hero, still };
    for (const r of this.runs) {
      const { row, def, s } = r;
      let wrong: WrongTry | null = this.told.get(row.id) ?? null;
      // its block: walking into the gap's mouth is a touch, coming down on it a stomp; either way he is put back out of it
      const b = blockBox(r);
      if (b && s.phase !== 'calm' && overlaps({ x: h.x - HALF_W, y: h.y - TALL, w: HALF_W * 2, h: TALL }, b)) {
        wrong = wrong ?? (!h.grounded && h.vy > 0 && h.y - b.y < 24 ? 'stomp' : 'touch');
        const dir = h.x < row.x ? -1 : 1;
        o.push = { x: dir < 0 ? b.x - HALF_W - 1 : b.x + b.w + HALF_W + 1, vx: dir * def.notThat.push * 4 };
      }
      // its body's acts, in the cast (the taught one not counted), and its taught first act
      const m = r.body && cast ? cast.member(r.body) : undefined;
      if (m) {
        const ph = m.s.phase;
        if (ph === 'act' && r.was !== 'act') {
          if (r.teaching) r.teaching = false;
          else r.acts++;
        }
        if (r.was === 'act' && ph !== 'act' && r.fruit && r.fruit.hit < 0 && s.taught) r.fruit.hit = t;
        r.was = ph;
        if (row.teach && !s.taught && h.x >= row.teach.at && r.fruit && tellAt(m.def, m.s, r.fruit.x, r.fruit.y)) {
          s.taught = true;
          r.teaching = true;
        }
      }
      const ev = stepWant(def, row, s, { dt, easy, hero: h, wrong, facts, acts: r.acts });
      // (its body is held while its want says so: it tells, never acts; core.ts honours PredatorState.held)
      if (m) m.s.held = s.hold;
      if (ev.tell) r.toldAt = t;
      if (ev.notThat) r.bumpAt = t;
      if (ev.point) r.pointAt = t;
      if (ev.calmed) {
        r.calmAt = t;
        if (m) beat(m.def, m.s, 'want', t);
        // (a body calmed off its post (the cub won on a round while it still climbs back up its trunk from the fruit) never lies, shows
        //  its collar or stands its calm off its floor: it gets back to its post first, at its own way back's pace, and its calm walk
        //  starts there. The calm itself (its moment, its line) is now. ENG-BAT job 7: 3-9's cub lay down 56 px under the bough top)
        r.homing = !!m && offFloor(m.s);
        r.homeAt = r.homing ? -1 : t;
        // (only a body that walks after its calm walks: every other want's wall lifts at once, its body keeping its calm where it is)
        if (!m || (def.calm ?? 'stay') !== 'walk') r.part = 'done';
      }
      if (s.phase === 'calm') {
        this.walkCalm(r, h, dt, t, m?.s, m ? homeSpeed(m.def, easy) : 0);
        // (lying down is drawn as its sleeping pose: head on its paws; walking after, as it walks)
        if (r.body && m && def.calm === 'walk') {
          // (lying down, and sitting once he is past: its settled crouch, the landing clip held at its end; showing its collar and
          //  walking: up on its feet)
          const down = !r.homing && (r.part === 'lie' || r.part === 'done');
          r.body.state = down ? 'recover' : 'patrol';
          if (down) r.body.stateT = 5;
          r.body.x = m.s.x;
          r.body.y = m.s.y - m.foot;
          r.body.facing = m.s.facing;
        }
      }
      if (ev.tell || ev.notThat || ev.point || ev.progress || ev.calmed) o.events.push({ run: r, ev });
    }
    this.told.clear();
    return o;
  }

  /** after the calm: a body lies down, shows its collar, goes to its bar and lifts it, then walks beside him past it; a wall rises */
  private walkCalm(r: WantRun, h: WantHero, dt: number, t: number, body?: { x: number; y: number; facing: 1 | -1; homeX: number; homeY: number }, home = 0): void {
    const wall = r.wall;
    // (calmed off its floor: back to its post first, as it was going (its kind's own way back, core.ts 'rest'), then the walk's clock)
    if (body && r.homing) {
      const v = Math.max(1, home) * dt;
      body.x = toward(body.x, body.homeX, v);
      body.y = toward(body.y, body.homeY, v);
      if (!offPost(body)) {
        r.homing = false;
        r.homeAt = t;
      }
    }
    const since = r.homing ? 0 : t - r.homeAt;
    if (body && r.part !== 'done' && !r.homing) {
      if (since < CALM_WALK.collar) r.part = 'lie';
      else if (since < CALM_WALK.go) r.part = 'collar';
      else if (r.part === 'lie' || r.part === 'collar') r.part = 'go';
      const footX = wall ? wall.x - 30 : body.x;
      const footY = wall ? wall.y + wall.height : body.y;
      const step = CALM_WALK.walk * dt;
      if (r.part === 'go') {
        // (down from its post first, straight, as its drop comes down (it jumps down: the art's leap), then along the floor to its bar)
        const dx = footX - body.x;
        if (Math.abs(dx) > 1) body.facing = dx > 0 ? 1 : -1;
        r.dropping = body.y < footY - 1;
        if (r.dropping) body.y = Math.min(footY, body.y + CALM_WALK.down * dt);
        else if (Math.abs(dx) <= step) {
          body.x = footX;
          body.y = footY;
          r.part = 'lift';
        } else body.x += Math.sign(dx) * step;
      } else if (r.part === 'lift' && wall) {
        // (its shoulder under the post until the post is all the way up: the push is seen, never a one-frame flash)
        if (r.risen >= wall.height) r.part = 'beside';
      } else if (r.part === 'beside') {
        // (it walks with him, a little behind, never back past its bar; once he is well past the bar it sits there)
        const goal = Math.max(footX, h.x - CALM_WALK.beside);
        r.walking = Math.abs(goal - body.x) > 1;
        if (r.walking) {
          body.facing = goal > body.x ? 1 : -1;
          body.x += Math.sign(goal - body.x) * Math.min(step * 1.6, Math.abs(goal - body.x));
        }
        if (wall && h.x > wall.x + wall.width + CALM_WALK.past) r.part = 'done';
      }
    }
    // the wall: lifted the moment its want lets it (a bodyless or staying want's at once, a walking body's when it has reached it); it
    // rises out of the way
    if (wall && (r.part === 'lift' || r.part === 'beside' || r.part === 'done' || !body)) {
      if (!wall.broken) wall.broken = true;
      r.risen = Math.min(wall.height, r.risen + WALL_LIFT * dt);
    }
  }
}

/** a body is off its FLOOR: above or under its post's height by more than a pixel (climbing, dropping). Along its floor it is on it: a lane
 *  roller (the pangolin mum) calmed mid-lane stays where it is calmed */
const offFloor = (b: { y: number; homeY: number }): boolean => Math.abs(b.y - b.homeY) > 1;
/** a body is off its post (PredatorState.homeX/homeY) by more than a pixel */
const offPost = (b: { x: number; y: number; homeX: number; homeY: number }): boolean => Math.abs(b.x - b.homeX) > 1 || Math.abs(b.y - b.homeY) > 1;
/** a body's way back to its post (px/s): its kind's own (core.ts 'rest': speed.rest, else half its act's, on the setting's speed) */
const homeSpeed = (def: PredatorDef, easy: boolean): number => (def.speed.rest || def.act.speed * 0.5) * speedOf(def, easy);
const toward = (v: number, to: number, step: number): number => (Math.abs(to - v) <= step ? to : v + Math.sign(to - v) * step);

/** the top of the first floor at x at or under y (px): where a thing dropped from y lands */
export function floorUnder(platforms: readonly Platform[], x: number, y: number): number {
  let best = Infinity;
  for (const p of platforms) if (!p.broken && p.x <= x && p.x + p.width >= x && p.y >= y && p.y < best) best = p.y;
  return Number.isFinite(best) ? best : y;
}
