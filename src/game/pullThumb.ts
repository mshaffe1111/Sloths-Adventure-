/**
 * pullThumb: A THUMB PULLED DOWN, WHERE DOWN HAS TO BE AS QUICK AS UP (ENG-W9FIRE, 12-28; on a lamp road only, lampRoad.ts). READ-2 pulled about 270 times in 9-4: a quick pull on the right half never ducked him (touchGestures.ts judges it as the
 * thumb LIFTS, and says duck and no duck in one breath), nor did 40 px with either thumb, nor a second thumb's 60 px. Here a pull is one as soon as it is clearly one, from any finger, and it is a whole answer: he goes down, and gets up by
 * himself (stepPull). A finger that lies on where it pulled to keeps him down. Pure: times and places in, "a pull" out
 */
export const PULL = {
  /** so many px down is a pull; of a thumb that is running him a few more, for it rolls as it goes */
  far: 14, steers: 18, /** ... while a high one is on its way to him; with none coming it has to be a longer one: a thumb slips 16 or 18 px as it lands, and rolls 22 as it runs, and means nothing by it (READ-2, 12-28) */ calm: 24, calmSteers: 26,
  /** A CREEP IS NO PULL (READ-2, 12-28: a thumb that only rests and sinks 16 px in a second ducked him, and kept him down): it has to be going down at least so fast now (px/ms), over so many px. A browser keeps a finger's first 15 px to
   *  itself and hands them over in one jump: after a rest that jump alone says nothing about speed, unless it is longer than this (px) */
  speed: 0.08, over: 3, jump: 22,
  /** a finger that landed so lately (ms), or goes so many px down or up, may yet be a pull or a flick (a coal that is at him waits a moment for it: firePiece.ts, FIRE.late). The landing has to do: a browser keeps a finger's first 15 px to itself */
  lands: 150, begins: 4,
  /** ... and so many up a flick, there (px; elsewhere 26) */
  hop: 21, /** ... at least so fast (px/ms) */ upSpeed: 0.16,
  /** ... at least so many times as far as across */
  steep: 1.2, steepSteers: 2,
  /** ... within so long (ms) */
  within: 170,
  /** come back up so far (px), or so far aside, it holds him down no more */
  turns: 10, aside: 26,
  /** a thumb that has just gone up so far (px) and comes back down, no further than it lay before, so long after at the most (ms): it may only be going home after its flick. That is a pull only where one comes at his head (engine.ts) */
  up: 20, home: 900,
  /** a thumb that lay still so long (ms) begins a new stroke */
  rests: 90,
  /** asked in the air, he goes down as he lands, so long after at the most (s) */
  keeps: 0.3,
  /** he is down so long at the least (s), whatever comes or does not */
  least: 0.35,
} as const;
interface Thumb { /** where it was and when, as the glass said it */ real: Array<{ y: number; t: number }>; trail: Array<{ x: number; y: number; t: number }>; /** it has pulled: the lowest it came in that stroke */ low: number | null; /** ... and it lies there still: where */ lies: { x: number; y: number } | null; x: number; y: number; t: number; /** where it landed, and when */ x0: number; y0: number; t0: number; /** before its last flick up it lay here, and it began then */ lay: { y: number; t: number } | null; /** the lowest it was since it last turned */ deep: { y: number; t: number }; pulled: boolean }
export class PullThumb {
  private readonly on = new Map<number, Thumb>();
  down(id: number, x: number, y: number, t: number) { this.on.set(id, { real: [{ y, t }], trail: [{ x, y, t }], low: null, lies: null, x, y, t, x0: x, y0: y, t0: t, lay: null, deep: { y, t }, pulled: false }); }
  /** it moved: is that a pull, now? `asks`: he is where one counts; `runs`: this thumb is running him */
  move(id: number, x: number, y: number, t: number, asks: boolean, runs: boolean, /** a high one is on its way to him */ comes = true): false | 'pull' | 'home' {
    const f = this.on.get(id); if (!f) return false;
    if (y >= f.deep.y) f.deep = { y, t }; else if (f.deep.y - y >= PULL.up) { f.lay = f.pulled ? null : { ...f.deep, t }; f.pulled = false; f.deep = { y, t }; } /* (up again from a pull: the next one down is another) */ const lay = { x: f.x, y: f.y, t: t - 17 }, rested = t - f.t > PULL.rests; f.x = x; f.y = y; f.t = t;
    const quick = y - lay.y > PULL.jump || f.real.some((q) => y - q.y >= PULL.over && y - q.y >= (t - q.t) * PULL.speed); f.real.push({ y, t }); while (f.real.length > 1 && t - f.real[0].t > PULL.within) f.real.shift();
    if (f.lies) { f.lies.y = Math.max(f.lies.y, y); if (f.lies.y - y >= PULL.turns || Math.abs(x - f.lies.x) > PULL.aside) f.lies = null; }
    if (rested) { f.low = null; f.trail = [lay]; }
    if (f.low !== null) { f.low = Math.max(f.low, y); if (f.low - y < PULL.turns) return false; f.low = null; f.trail = []; }
    f.trail.push({ x, y, t }); while (f.trail.length > 1 && t - f.trail[0].t > PULL.within) f.trail.shift();
    if (!asks || !quick) return false;
    for (const q of f.trail) if (y - q.y >= (comes ? (runs ? PULL.steers : PULL.far) : runs ? PULL.calmSteers : PULL.calm) && y - q.y >= Math.abs(x - q.x) * (runs ? PULL.steepSteers : PULL.steep)) { f.low = y; f.lies = runs ? null : { x, y }; const home = !!f.lay && t - f.lay.t < PULL.home && y < f.lay.y + PULL.far; f.pulled = !home; return home ? 'home' : 'pull'; }
    return false;
  }
  gone(id: number) { this.on.delete(id); }
  clear() { this.on.clear(); }
  /** a finger is on its way down, or up, that may yet be a pull, or a flick */
  begins(t: number): boolean { for (const f of this.on.values()) if (f.low === null && ((t - f.t0 <= PULL.lands && Math.hypot(f.x - f.x0, f.y - f.y0) < PULL.far) || (t - f.t < PULL.rests && f.trail.some((q) => Math.abs(f.y - q.y) >= PULL.begins && Math.abs(f.y - q.y) >= Math.abs(f.x - q.x))))) return true; return false; }
  /** its stroke down has been answered, and goes on */
  pulls(id: number): boolean { return (this.on.get(id)?.low ?? null) !== null; }
  /** this one lies where it pulled him down to */
  lies(id: number): boolean { return !!this.on.get(id)?.lies; }
  /** a finger does */
  holds(): boolean { for (const f of this.on.values()) if (f.lies) return true; return false; }
}

/** HIS DUCK, once a thumb has pulled: `t` how long he is down (s), -1: he is not; `asked`: a pull waits for his feet, so long yet (s) */
export interface PullDuck { t: number; asked: number }
export const newPullDuck = (): PullDuck => ({ t: -1, asked: 0 });
/** one step: is he down? `pull`: a thumb has just pulled; `hop`: he hops, which always gets him up; `held`: the finger lies there still; `comes`: one that goes over his ducked head is on its way */
export function stepPull(s: PullDuck, dt: number, now: { pull: boolean; hop: boolean; grounded: boolean; held: boolean; comes: boolean }): boolean {
  s.asked = now.pull ? PULL.keeps : Math.max(0, s.asked - dt);
  if (now.hop) { s.asked = 0; s.t = -1; return false; }
  if (!now.grounded) { s.t = -1; return false; }
  if (s.asked > 0) { s.asked = 0; if (s.t < 0 || now.pull) s.t = 0; return true; }
  if (s.t < 0) return false;
  s.t += dt; if (s.t >= PULL.least && !now.held && !now.comes) s.t = -1;
  return s.t >= 0;
}
