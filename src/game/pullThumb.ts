/**
 * pullThumb: A THUMB PULLED DOWN, WHERE DOWN HAS TO BE AS QUICK AS UP (ENG-W9FIRE, 12-28; on a lamp road only, lampRoad.ts). READ-2 pulled about 270 times in 9-4: a quick pull on the right half never ducked him (touchGestures.ts judges it as the
 * thumb LIFTS, and says duck and no duck in one breath), nor did 40 px with either thumb, nor a second thumb's 60 px. Here a pull is one as soon as it is clearly one, from any finger, and it is a whole answer: he goes down, and gets up by
 * himself (stepPull). A finger that lies on where it pulled to keeps him down. Pure: times and places in, "a pull" out
 */
export const PULL = {
  /** so many px down is a pull; of a thumb that is running him a few more, for it rolls as it goes */
    far: 14, steers: 18, /** ... while a high one is on its way to him; with none coming it has to be a longer one: a thumb slips 16 or 18 px as it lands, and rolls 22 as it runs, and means nothing by it (READ-2, 12-28) */ calm: 24, calmSteers: 26,
  /** (ENG-W5D) EVERYWHERE ELSE down is as quick as up: as far as a flick up has to go, and of the thumb that runs him so much further, for a thumb that steers rolls down the glass (the lead, 12-28; READ-2: half of all pulls on the ground, on a rope and on a branch did nothing) */
  plain: { far: 36, steers: 36, /** ... and as it lifts so far is enough: down, and off, is a pull; one that lands to steer settles as far, and goes on (recorded thumbs, 12-30: nine of sixteen) */ lifts: 28, /** ... so long after at the most (ms), and no further aside by then (px) */ lies: 300, aside: 8, /** (nothing waits at his head there: a creep may be told more strictly) */ speed: 0.14, /** ... and the stroke as a whole (px/ms); a steering thumb's is so many times as far down as across */ mean: 0.22, steepSteers: 2.5, meanSteers: 0.27, /** ... and all it goes to and fro on the way no more than this share of it: it turns him, and rolls down as it does */ sways: 0.2, /** a longer one may be slower (READ-2's and the lead's thumbs, 12-30: 50 px in a fifth to a quarter of a second): so far, so quick, looked back so long (ms) */ long: { far: 44, mean: 0.17, /** of a thumb that does not run him: nothing it does looks like it */ other: 0.13, within: 360 }, /** hanging, swimming or in the air there is nothing to keep him down: he is told so for so long (s); a branch or a rope needs no more than a moment */ free: 0.35, hangs: 0.12 },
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
  up: 20, home: 900, /** ... and the other way about: a thumb that has pulled and goes back up, no further than so far (px) past where its pull began, only goes home, and is no flick (DIRECT-62, 12-29: he hopped back onto the table he had just left). If it lay down there so long first (ms), a stroke up at least so fast (px/ms) is a flick all the same */ past: 14, lay: 110, flicks: 0.42,
  /** a thumb that lay still so long (ms) begins a new stroke */
  rests: 90,
  /** asked in the air, he goes down as he lands, so long after at the most (s) */
  keeps: 0.3,
  /** he is down so long at the least (s), whatever comes or does not */
  least: 0.35,
} as const;
interface Thumb { /** where it was and when, as the glass said it */ real: Array<{ y: number; t: number }>; trail: Array<{ x: number; y: number; t: number }>; /** it has pulled: the lowest it came in that stroke */ low: number | null; /** ... and it lies there still: where */ lies: { x: number; y: number } | null; x: number; y: number; t: number; /** where it landed, and when */ x0: number; y0: number; t0: number; /** it went down PULL.plain.lifts, straight and quick: when, and where that was */ near?: { x: number; y: number; t: number }; /** its last pull began so high, and was one then */ from?: { y: number; t: number; /** ... and since when it is as low as it came */ low: number; deep: number }; /** before its last flick up it lay here, and it began then */ lay: { y: number; t: number } | null; /** the lowest it was since it last turned */ deep: { y: number; t: number }; pulled: boolean }
export class PullThumb {
  private readonly on = new Map<number, Thumb>();
  down(id: number, x: number, y: number, t: number) { if (this.left?.id === id) this.left = null; this.on.set(id, { real: [{ y, t }], trail: [{ x, y, t }], low: null, lies: null, x, y, t, x0: x, y0: y, t0: t, lay: null, deep: { y, t }, pulled: false }); }
  /** it moved: is that a pull, now? `asks`: he is where one counts; `runs`: this thumb is running him */
  move(id: number, x: number, y: number, t: number, asks: boolean, runs: boolean, /** a high one is on its way to him */ comes = true, /** (ENG-W5D) he is anywhere else, where nothing waits at his head */ plain = false, /** it lifts here */ lifts = false): false | 'pull' | 'home' {
    const f = this.on.get(id); if (!f) return false;
    // (down a little less, and off: the short pull)
    if (lifts && plain && asks && f.near && f.low === null && t - f.near.t <= PULL.plain.lies && Math.abs(x - f.near.x) <= PULL.plain.aside && y >= f.near.y - PULL.plain.aside) { f.from = { y: f.near.y - PULL.plain.lifts, t, low: t, deep: y }; f.low = y; f.pulled = true; return 'pull'; }
    if (y >= f.deep.y) f.deep = { y, t }; else if (f.deep.y - y >= PULL.up) { /* (everywhere else: from where it really lay, not from the last bit of its rise) */ const lay0 = plain && f.lay && f.deep.t - f.lay.t < PULL.rests && f.lay.y > f.deep.y ? f.lay.y : f.deep.y; f.lay = f.pulled ? null : { y: lay0, t }; f.pulled = false; f.deep = { y, t }; } /* (up again from a pull: the next one down is another) */ const lay = { x: f.x, y: f.y, t: t - 17 }, rested = t - f.t > PULL.rests; f.x = x; f.y = y; f.t = t; if (f.from && y > f.from.deep + 3) { f.from.deep = y; f.from.low = t; }
    const P = plain ? PULL.plain : PULL, quick = y - lay.y > PULL.jump || f.real.some((q) => y - q.y >= PULL.over && y - q.y >= (t - q.t) * (plain ? PULL.plain.speed : PULL.speed)); f.real.push({ y, t }); while (f.real.length > 1 && t - f.real[0].t > PULL.within) f.real.shift();
    if (f.lies) { f.lies.y = Math.max(f.lies.y, y); if (f.lies.y - y >= PULL.turns || Math.abs(x - f.lies.x) > PULL.aside) f.lies = null; }
    if (rested) { f.low = null; f.trail = [lay]; }
    if (f.low !== null) { f.low = Math.max(f.low, y); if (f.low - y < PULL.turns) return false; f.low = null; f.trail = []; }
    f.trail.push({ x, y, t }); while (f.trail.length > 1 && t - f.trail[0].t > (plain ? PULL.plain.long.within : PULL.within)) f.trail.shift();
    if (!asks || !quick) return false;
    // (recorded thumbs, 12-29: one that turns him goes round in an arc whose last bit runs straight down; one that lands to steer settles, ever slower. So everywhere else the whole stroke is to be as steep, and it is to be so quick)
    // (from the last time it was highest: before that it ran him)
    const top = f.trail.reduce((p, q) => (q.y <= p.y + 1 ? q : p)); if (plain && runs) { let sways = 0; for (let k = f.trail.indexOf(top) + 1; k < f.trail.length; k++) { const d = Math.abs(f.trail[k].x - f.trail[k - 1].x); if (d >= 2) sways += d; /* (less is a tremble) */ } if (y - top.y < Math.abs(x - top.x) * PULL.plain.steepSteers || sways > (y - top.y) * PULL.plain.sways) return false; }
    if (plain && !runs && !(f.lay && t - f.lay.t < PULL.home)) for (const q of f.trail) if (y - q.y >= PULL.plain.lifts && y - q.y >= Math.abs(x - q.x) * PULL.steep && y - q.y >= (t - q.t) * PULL.plain.mean) { f.near = { x, y, t }; break; }
    // (the thumb that runs him went down, not quick enough for a pull: nothing, but its way back up is no flick either)
    if (plain && runs) for (const q of f.trail) if (y - q.y >= P.steers && y - q.y >= Math.abs(x - q.x) * PULL.steepSteers && y - q.y >= (t - q.t) * PULL.plain.mean) { f.from = { y: Math.min(...f.trail.map((p) => p.y)), t, low: t, deep: y }; break; }
    const goes = (q: { x: number; y: number; t: number }) => {
      const d = y - q.y, ms = t - q.t; if (d < Math.abs(x - q.x) * (runs ? PULL.steepSteers : PULL.steep)) return false;
      if (!plain) return d >= (comes ? (runs ? PULL.steers : PULL.far) : runs ? PULL.calmSteers : PULL.calm);
      return (d >= (runs ? P.steers : P.far) && ms <= PULL.within + 17 && d >= ms * (runs ? PULL.plain.meanSteers : PULL.plain.mean)) || (d >= PULL.plain.long.far && d >= ms * (runs ? PULL.plain.long.mean : PULL.plain.long.other));
    };
    for (const q of f.trail) if (goes(q)) { f.low = y; f.lies = runs ? null : { x, y }; const home = !!f.lay && t - f.lay.t < PULL.home && y < f.lay.y + P.far; f.pulled = !home; if (!home) f.from = { y: f.lay && t - f.lay.t < PULL.home ? f.lay.y : Math.min(...f.trail.map((p) => p.y)), t, low: t, deep: y }; return home ? 'home' : 'pull'; }
    return false;
  }
  /** it has pulled a moment ago and is on its way back up (since `up`, ms; so fast, px/ms), not yet past where that began */
  goesHome(id: number, y: number, t: number, up = NaN, speed = 0): boolean { const q = this.on.get(id)?.from ?? (this.left?.id === id ? this.left.from : undefined); return !!q && t - q.t < PULL.home && y > q.y - PULL.past && !(up - q.low >= PULL.lay && speed >= PULL.flicks); }
  /** (the one that lifted last: it is asked about once more as it lifts) */
  private left: { id: number; from?: Thumb['from'] } | null = null;
  gone(id: number) { const f = this.on.get(id); if (f) this.left = { id, from: f.from }; this.on.delete(id); }
  clear() { this.on.clear(); }
  /** a finger is on its way down, or up, that may yet be a pull, or a flick */
  begins(t: number): boolean { for (const f of this.on.values()) if (f.low === null && ((t - f.t0 <= PULL.lands && Math.hypot(f.x - f.x0, f.y - f.y0) < PULL.far) || (t - f.t < PULL.rests && f.trail.some((q) => Math.abs(f.y - q.y) >= PULL.begins && Math.abs(f.y - q.y) >= Math.abs(f.x - q.x))))) return true; return false; }
  /** its stroke down has been answered, and goes on */
  pulls(id: number): boolean { return (this.on.get(id)?.low ?? null) !== null; }
  /** ... and it was a pull, no thumb going home */
  pulled(id: number): boolean { const f = this.on.get(id); return !!f && f.low !== null && f.pulled; }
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
