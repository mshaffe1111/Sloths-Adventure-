/**
 * branchThumb: A THUMB ON A BRANCH A TAP FLIPS HIM ON (clawRoot.ts `tap`, World 9; ENG-W9FIRE, 12-28). Matt on 9-3: "it's not reactive enough ... it doesn't allow me to get down there in time. And vice versa." There the glass has only
 * one question, over or under, so it is answered as early as it can be: a SWIPE down or up as soon as it is clearly one, from a thumb that steers too; a TAP as it lifts, however soon after another, though it slid; the second thumb's
 * tap as it LANDS, and should it turn out to be a flick, the flick's own way decides. touchGestures.ts asks this first while he is on such a branch; steering stays its own. Pure: times and places in, what he wants out
 */
export type BranchSide = 'top' | 'under';
/** what a thumb wants: the other side, whichever it is; over it; under it; taken back, the side he was on; or, hanging under it, to let go (only where there is something to come down on: engine.ts clawMove) */
export type BranchWay = 'turn' | 'over' | 'under' | 'back' | 'drop';
export const THUMB = {
  /** a swipe is one after so many px up or down; of a thumb that steers a little more, for it rolls as it goes: when it goes this fast (px/ms); else after so many px. (A thumb slips 20 px as it lands, rolls 16 as it runs, sinks 20 as it rests: none of that is a swipe; READ-2, 12-28) */
  swipe: 12, steers: 14, fast: 0.4, slow: 23,
  /** A CREEP IS NO SWIPE: it is going up or down now, at least so fast (px/ms), over so many px. (A browser keeps a finger's first 15 px and hands them over at once: after a rest that jump alone says nothing. pullThumb.ts has the same) */
  goes: 0.08, over: 3,
  /** ... at least so many times as far as across; up from under it a flick may lean more, as flicks do */
  steep: 1.2, steepSteers: 1.5, leans: 0.7, /** ... of one that lands and sets off to run, more upright than that */ leansSlow: 0.95,
  /** ... within so long (ms): slower than that is a thumb that sinks as it rests */
  within: 170,
  /** a tap: down no longer than this (ms), and no further from where it landed than this (px); a quick one may slide further */
  tapMs: 400, tapPx: 22, quickMs: 260, quickPx: 30,
  /** pulled down so far under it (px): he lets go. A tap that slips goes no further than that */
  drops: 26,
  /** PRESSED AND HELD (READ-1, 12-28: "a frightened child who presses and holds gets no answer and is hit"): it lies still so long (ms), and it is a tap, now, once. Its lift is nothing more */
  holds: 200, still: 10, /** A FRIGHTENED THUMB LANDS HARD, AND SLIPS (READ-2 and the lead, 12-28: 16 or 20 px down as it landed, and it was no press and no swipe): one that was pressed for what comes is a press wherever it has slipped to, so far (px) from where it landed, in any direction */ slips: 46, /** (where nothing comes it may as well be about to steer: then it is one as it lifts, if it lay no longer than this, ms: a thumb that is only put away turns nobody. Whoever pressed while one was coming at him has his answer, however long he holds) */ longMs: 800, /** ... a finger that landed so lately (ms) may yet be a tap: one that is at him waits for it, and that is longer than `holds` and the glass's own clock */ waits: 330,
  /** a second thumb that landed so lately (ms) may yet be a flick */
  flickMs: 220,
  /** its stroke is spent till it turns round (px) or rests (ms) */
  turns: 10, rests: 90,
} as const;
interface Thumb { /** one was coming at him as it landed */ meant: boolean; /** and he was on this side: once he has turned it has had its answer */ from: BranchSide | null; /** where it was and when since it last lay still, as the glass said it */ real: Array<{ y: number; t: number }>; x0: number; y0: number; t0: number; x: number; y: number; t: number; trail: Array<{ x: number; y: number; t: number }>; /** it has said something: its lift is no tap */ used: boolean; /** its stroke has been answered: 1 down, -1 up; and how far it has come in it */ spent: 0 | 1 | -1; far: { x: number; y: number }; /** the second thumb: the side he was on as it landed */ landed?: BranchSide; second: boolean }

export class BranchThumb {
  private readonly on = new Map<number, Thumb>();
  /** `second`: another thumb steers. `side`: where he is, or is going; null: on no such branch */
  down(id: number, x: number, y: number, t: number, second: boolean, side: BranchSide | null, comes = false): BranchWay | null {
    this.on.set(id, { meant: comes, from: side, real: [{ y, t }], x0: x, y0: y, t0: t, x, y, t, trail: [{ x, y, t }], used: false, spent: 0, far: { x, y }, second, ...(second && side ? { landed: side } : {}) });
    return second && side ? 'turn' : null;
  }
  move(id: number, x: number, y: number, t: number, side: BranchSide | null): BranchWay | null {
    const f = this.on.get(id); if (!f) return null; const rested = t - f.t > THUMB.rests, lay = { x: f.x, y: f.y, t: t - 17 }; Object.assign(f, { x, y });
    if (rested) f.real = []; const quick = f.real.some((q) => Math.abs(y - q.y) >= THUMB.over && Math.abs(y - q.y) >= (t - q.t) * THUMB.goes) || Math.abs(y - lay.y) >= THUMB.slow, fast = f.real.some((q) => Math.abs(y - q.y) >= THUMB.over && Math.abs(y - q.y) >= (t - q.t) * THUMB.fast); f.real.push({ y, t }); while (f.real.length > 1 && t - f.real[0].t > THUMB.within) f.real.shift();
    if (rested && !f.spent) f.trail = [lay]; // (it lay where it was till just now: its stroke begins there)
    if (f.landed && side) {
      // (the second thumb has turned him already: is it a flick after all?)
      const dx = x - f.x0, dy = y - f.y0, was = f.landed; f.t = t;
      if (t - f.t0 > THUMB.flickMs) { f.landed = undefined; f.used = true; f.trail = [{ x, y, t }]; }
      else if (Math.abs(dy) >= THUMB.swipe && Math.abs(dy) >= Math.abs(dx) * THUMB.leans) { f.landed = undefined; f.used = true; f.far = { x, y }; f.trail = [{ x, y, t }]; const up = dy < 0; if (up && was === 'top') return 'back'; f.spent = up ? -1 : 1; return !up && was === 'under' ? 'back' : null; }
      return null;
    }
    if (f.spent) {
      // (the same stroke goes on: it has been answered)
      if ((y - f.far.y) * f.spent > 0) f.far = { x, y };
      if (rested || Math.abs(y - f.far.y) >= THUMB.turns) { f.trail = rested ? [lay] : [{ ...f.far, t: f.t }]; f.spent = 0; }
      f.t = t; if (f.spent) return null;
    }
    f.t = t; f.trail.push({ x, y, t }); while (f.trail.length > 1 && t - f.trail[0].t > THUMB.within) f.trail.shift();
    if (!side || !quick) return null;
    const steers = t - f.t0 > 260 || Math.abs(x - f.x0) > THUMB.tapPx, far = !fast ? THUMB.slow : steers ? THUMB.steers : THUMB.swipe, dir = side === 'top' ? 1 : -1, steep = dir < 0 ? (fast ? THUMB.leans : THUMB.leansSlow) : steers ? THUMB.steepSteers : THUMB.steep;
    if (dir < 0) for (const q of f.trail) if (y - q.y >= THUMB.drops && y - q.y >= Math.abs(x - q.x) * THUMB.steepSteers) { f.spent = 1; f.used = !f.meant; /* (nothing to come down on: it is a press yet) */ f.far = { x, y }; return 'drop'; }
    for (const q of f.trail) if ((y - q.y) * dir >= far && Math.abs(y - q.y) >= Math.abs(x - q.x) * steep) { f.spent = dir as 1 | -1; f.used = true; f.far = { x, y }; return dir > 0 ? 'under' : 'over'; }
    return null;
  }
  up(id: number, x: number, y: number, t: number, side: BranchSide | null): BranchWay | null {
    const w = this.move(id, x, y, t, side), f = this.on.get(id); this.on.delete(id); if (!f || !side || w) return w; if (f.used || f.second || (f.meant && f.from !== side)) return null;
    const far = Math.hypot(x - f.x0, y - f.y0), long = t - f.t0; return (long <= THUMB.tapMs && far <= THUMB.tapPx) || (f.meant ? long >= THUMB.within && far <= THUMB.slips : long <= THUMB.longMs && far <= THUMB.still) || (long <= THUMB.quickMs && far <= THUMB.quickPx) ? 'turn' : null;
  }
  /** time passes, and they lie there, and one comes at him: a finger that has lain still so long since it landed is a tap; one that landed before anything came only rests */
  tick(t: number, side: BranchSide | null): BranchWay | null {
    if (!side) return null; for (const f of this.on.values()) if (!f.used && !f.second && (!f.spent || f.meant) && (!f.meant || f.from === side) && t - f.t0 >= THUMB.holds && (f.meant || t - f.t0 <= THUMB.tapMs) && Math.hypot(f.x - f.x0, f.y - f.y0) <= (f.meant ? THUMB.slips : THUMB.still)) { f.used = true; f.trail = [{ x: f.x, y: f.y, t }]; return 'turn'; }
    return null;
  }
  gone(id: number) { this.on.delete(id); }
  clear() { this.on.clear(); }
  /** this finger's stroke has been answered: no jump, no duck comes of it */
  spent(id: number): boolean { return !!this.on.get(id)?.spent; }
  /** a finger lies on the glass that may yet be a tap or a swipe */
  presses(t: number): boolean { for (const f of this.on.values()) if (!f.used && !f.second && t - f.t0 <= THUMB.waits && Math.hypot(f.x - f.x0, f.y - f.y0) <= (f.meant ? THUMB.slips : THUMB.quickPx)) return true; return false; }
}
