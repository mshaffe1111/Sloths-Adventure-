/**
 * slideRocks — ROCKS ACROSS A SLOPE (ENG-47A piece 4; 4-7 "Off the Edge" in World 4's mix: "rocks drop across a slope ahead, a shadow
 * first; jump it or leaf over"). A rock over a moss run is SET OFF BY HIM, never by a clock (rockfall.ts's 4-1 rocks are clock-driven,
 * and at a slide's speed a clock rock is a lottery): when he comes within `(warn + fall + lead)` seconds of it at the speed he has, its
 * shadow shows on the moss for `warn`, the rock falls, lands `lead` seconds before he would reach it and LIES across the slope; he jumps
 * it (or is over it on the leaf). Once he is past it, or `lie` seconds after it lands, it bursts. A rock touched while falling or lying
 * costs a heart (the engine's one damagePlayer: on the moss, the slide slowed, no knock-back) and is spent.
 *
 * Easy softens, never removes (STAGE-RULES §1b): a longer shadow, a slower fall, a longer lie before he gets there.
 * Pure: no canvas, no engine, no stage ids. The moss piece runs and draws them (pieces/mossPiece.ts), the bots and the tests step the
 * same functions.
 */
import { ROCK, type RockDrop } from './rockfall.ts';
import { mossAt, mossStep, type MossPath, type MossRide } from './mossSlide.ts';

/** a rock as a stage lays it over a moss run (direct/lay.ts Beat.slideRocks): where it lands (x; its height is the moss surface there) */
export interface SlideRock {
  x: number;
  /** the moss surface's height at x (filled in at the lay, from the run under it) */
  land: number;
  /** how high over the surface it falls from (px); unset SLIDE_ROCK.drop */
  drop?: number;
}

export const SLIDE_ROCK = {
  /** the shadow's time on the moss before the rock lets go (s) */
  warn: { normal: 0.7, easy: 1.0 },
  /** how fast it falls (px/s): Easy slower */
  speed: { normal: 620, easy: 460 },
  /** it lands this long before he would reach it at the speed he had when it was set off (s) */
  lead: { normal: 0.45, easy: 0.65 },
  /** how high over the surface it lets go (px) */
  drop: 360,
  /** at most this long on the moss before it bursts (s); it bursts at once once he is past it */
  lie: 2.5,
  /** it is set off only by a sloth coming at it this fast or faster (px/s): slower than that, it waits */
  minV: 60,
  /** the rock's half width for a touch (px), and his body's half width */
  radius: ROCK.radius,
  body: 14,
} as const;

export type SlideRockPhase = 'idle' | 'warn' | 'fall' | 'lie' | 'gone';

/** one rock's run: when it was set off (NaN: not yet), when it went (burst: NaN not yet), touched him already */
export interface SlideRockState { at: number; gone: number; hit: boolean }
export const newSlideRock = (): SlideRockState => ({ at: NaN, gone: NaN, hit: false });

const pick = <T>(o: { normal: T; easy: T }, easy: boolean): T => (easy ? o.easy : o.normal);
/** seconds from set-off to landing */
export const slideRockFall = (r: SlideRock, easy: boolean): number => (r.drop ?? SLIDE_ROCK.drop) / pick(SLIDE_ROCK.speed, easy);
/** seconds of warning and falling and lying before he arrives: how far ahead (in his seconds) it is set off */
export const slideRockAhead = (r: SlideRock, easy: boolean): number => pick(SLIDE_ROCK.warn, easy) + slideRockFall(r, easy) + pick(SLIDE_ROCK.lead, easy);

/**
 * Set off now? Only by a sloth coming at it, when he will reach it within slideRockAhead seconds: on the moss, by the slide itself flown
 * ahead (mossStep: he gathers speed down a slope, and a rock set off by his speed of the moment still fell as he passed under it, 4-41's
 * steep slope); off it, at the speed he has. `ride`: his ride on `paths`, or null in the air or on the ground.
 */
export function slideRockTrips(r: SlideRock, px: number, vx: number, easy: boolean, paths: readonly MossPath[] = [], ride: MossRide | null = null): boolean {
  const d = r.x - px;
  if (Math.abs(vx) < SLIDE_ROCK.minV || Math.sign(d) !== Math.sign(vx)) return false;
  const ahead = slideRockAhead(r, easy);
  if (Math.abs(d) > Math.abs(vx) * ahead * 3 + 200) return false;
  if (!ride) return Math.abs(d) <= Math.abs(vx) * ahead;
  const c = { ...ride }, dt = 1 / 30;
  for (let t = 0; t <= ahead + 1e-9; t += dt) {
    if (Math.sign(r.x - mossAt(paths[c.run], c.s).x) !== Math.sign(d)) return true;
    const o = mossStep(paths, c, { dir: 0, easy }, dt);
    if (o.kind !== 'on') return Math.abs(r.x - o.x) <= Math.abs(o.vx) * (ahead - t);
  }
  return Math.sign(r.x - mossAt(paths[c.run], c.s).x) !== Math.sign(d);
}

/** the phase at time t, and the rock's height while it falls */
export function slideRockAt(r: SlideRock, s: SlideRockState, t: number, easy: boolean): { phase: SlideRockPhase; u: number; y: number } {
  const top = r.land - (r.drop ?? SLIDE_ROCK.drop);
  if (!Number.isNaN(s.gone) && t >= s.gone) return { phase: 'gone', u: 1, y: r.land };
  if (Number.isNaN(s.at)) return { phase: 'idle', u: 0, y: top };
  const e = t - s.at, w = pick(SLIDE_ROCK.warn, easy), f = slideRockFall(r, easy);
  if (e < w) return { phase: 'warn', u: e / w, y: top };
  if (e < w + f) return { phase: 'fall', u: (e - w) / f, y: top + (e - w) * pick(SLIDE_ROCK.speed, easy) };
  return { phase: 'lie', u: Math.min(1, (e - w - f) / SLIDE_ROCK.lie), y: r.land };
}

/** when it bursts on its own: `lie` after it lands */
export const slideRockLieEnd = (r: SlideRock, s: SlideRockState, easy: boolean): number => s.at + pick(SLIDE_ROCK.warn, easy) + slideRockFall(r, easy) + SLIDE_ROCK.lie;

/** does it touch him now? Falling: its body reaches his; lying: his feet are not over its top within its width */
export function slideRockHits(r: SlideRock, s: SlideRockState, t: number, px: number, feetY: number, height: number, easy: boolean): boolean {
  const a = slideRockAt(r, s, t, easy);
  if (Math.abs(px - r.x) >= SLIDE_ROCK.radius + SLIDE_ROCK.body) return false;
  if (a.phase === 'fall') return a.y > feetY - height && a.y - SLIDE_ROCK.radius * 2 < feetY;
  if (a.phase === 'lie') return feetY > r.land - SLIDE_ROCK.radius * 2;
  return false;
}

/**
 * Its BURST as 4-1's painted rock bursts (w4Grit.ts drawRockFx reads a clock-driven RockDrop): a drop point of no height whose one cycle
 * is lined up to land at `burstAt`, so the shards and dust are 4-1's own. (The shadow and the fall are drawn by the moss piece at this
 * rock's own pace: Easy's fall is slower than rockfall.ts's.)
 */
export function slideRockBurst(r: SlideRock, burstAt: number): RockDrop {
  const every = 1e6, land = r.land, top = land - 1, warn = 0.01, fallT = Math.max(0.01, 1 / ROCK.speed);
  const warnAt = every - warn - fallT - ROCK.shatter;
  return { x: r.x, top, land, every, warn, offset: warnAt - (burstAt - warn - fallT) };
}

/**
 * The builder's check (direct/lay.ts refuses a stage that lays one): every rock lies over a moss run, and a slide down that run from its
 * top (from rest, and walked in at his run's pace) reaches it no sooner than its warning, fall and lead (slideRockAhead): nearer the top
 * than that, it is set off the moment he gets on and is still falling as he passes, unwarned.
 */
export function slideRockFaults(rocks: readonly SlideRock[], paths: readonly MossPath[], easy: boolean, walkV: number): string[] {
  const out: string[] = [];
  for (const r of rocks) {
    const run = paths.findIndex((m) => r.x >= m.x0 && r.x <= m.x1);
    if (run < 0) { out.push(`the rock at x ${r.x} is over no moss run`); continue; }
    const m = paths[run], ahead = slideRockAhead(r, easy);
    for (const v0 of [0, walkV]) {
      const c: MossRide = { run, s: 0.5, v: v0 * Math.cos(mossAt(m, 0.5).a) };
      let t = 0;
      for (; t < 30 && mossAt(m, c.s).x < r.x; t += 1 / 30) if (mossStep(paths, c, { dir: 0, easy }, 1 / 30).kind !== 'on') break;
      if (mossAt(paths[c.run], c.s).x >= r.x && t < ahead) out.push(`the rock at x ${r.x}: a slide from the run's top (${v0 ? 'walked in' : 'from rest'}) reaches it in ${t.toFixed(2)} s, under its warning, fall and lead (${ahead.toFixed(2)} s${easy ? ', Easy' : ''})`);
    }
  }
  return [...new Set(out)];
}
