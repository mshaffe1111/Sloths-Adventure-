/**
 * sleepwalk — "STAND, THEY TURN. HANG, THEY CROSS!" (8-7, a gray toy; ENG-W6HERD). Little ones walk in their sleep, straight on, and never stop. His own body is every tool:
 *   the bridge   whichever way he comes down into a gap (off its edge at a run, or out of a leap that falls short) his hands and feet have both its edges, and he hangs there, belly up. No button.
 *                A flick takes him off it, the way he leans; whoever is on him then falls. A leap from the edge still clears the gap: he may go on ahead
 *   the wall     standing still on their way he is one: they bump his tummy and turn round. At a run he goes by between them, and turns nobody
 * A little one that falls is caught by fireflies and set down at the back of the line, asleep. Nothing here hurts anybody; a fall costs its time.
 * Pure: no canvas, no engine, no stage. pieces/sleepwalkPiece.ts runs it.
 */
export const WALK = {
  /** px/s (Normal, Easy); from one to the next; half its width; its height; what it steps up without turning */
  speed: [106, 88], apart: 40, half: 11, tall: 30, step: 28,
  /** so far it falls (px) before the fireflies have it; how long they take to bring it back (s) */
  drop: 120, back: 1.9, g: 1500,
  /** he stands still under this (px/s); how near his middle they bump him; how long his tummy shakes */
  still: 45, bump: 27, shake: 0.35,
  /** who has just come over him goes by him this long: he hops off, stops for breath a step on, and was a wall to the last of them, who turned and walked back into the gap (s) */
  by: 2.2,
} as const;
export const BRIDGE = {
  /** from under its edge to this far down his hands still have it (px) */
  deep: 90,
  /** how long he takes to be stretched right across (s) */ take: 0.13,
  /** how far his middle hangs: alone, and for each one on him (px); and how he gives: spring and drag; a foot set down on him pushes so hard (px/s) */
  sag: 9, each: 5, spring: 190, drag: 13, foot: 46, dent: 5,
  /** he lets go: whoever has come this far over him (0..1) gets to the edge with a hop */
  safe: 0.62,
} as const;

export interface Box { x0: number; x1: number; y: number; /** its underside */ bottom: number }
export interface Gap { x0: number; x1: number; y: number }
/** where they come out: one every `apart` px of their way, the first `wait` s from the start */
export interface Den { x: number; y: number; dir: 1 | -1; n: number; wait?: number }
export interface SleepRow { boxes: readonly Box[]; gaps: readonly Gap[]; dens: readonly Den[]; /** their bed: whoever comes to it is in it */ nest: { x: number; y: number }; /** so many in bed open the way */ enough: number }

export interface Walker { den: number; x: number; y: number; dir: 1 | -1; vy: number; how: 'in' | 'walks' | 'hops' | 'falls' | 'floats' | 'home'; /** s since that began */ t: number; from: { x: number; y: number }; /** its feet, for the picture (px walked) */ way: number; /** falls so far */ fell: number; /** so long yet it goes by him, whether he stands there or not (s) */ by: number }
export interface Him { x: number; y: number; vx: number; vy: number; grounded: boolean }
export type SleepEvent = { t: number; what: 'takes' | 'leaves' | 'on' | 'off' | 'bump' | 'falls' | 'back' | 'home'; who?: number; n?: number };

/** the belly under x while he hangs in gap g (its middle `s` px down) */
export const belly = (g: Gap, s: number, x: number): number => { const u = Math.max(0, Math.min(1, (x - g.x0) / (g.x1 - g.x0))); return g.y + s * 4 * u * (1 - u); };

export class Sleepwalk {
  t = 0; walkers: Walker[] = [];
  /** the gap he hangs in, or null; since when (s); his middle, how far down and how fast */
  hangs: { gap: number; t: number; s: number; v: number; from: { x: number; y: number } } | null = null;
  shook = 0; readonly log: SleepEvent[] = [];
  constructor(readonly row: SleepRow, readonly easy = false) {
    row.dens.forEach((d, k) => { for (let i = 0; i < d.n; i++) this.walkers.push({ den: k, x: d.x, y: d.y, dir: d.dir, vy: 0, how: 'in', t: -(d.wait ?? 0) - (i * WALK.apart) / this.speed, from: { x: d.x, y: d.y }, way: 0, fell: 0, by: 0 }); });
  }
  get speed(): number { return WALK.speed[this.easy ? 1 : 0]; }
  get home(): number { return this.walkers.filter((w) => w.how === 'home').length; }
  get done(): boolean { return this.home >= this.row.enough; }
  /** who walks over him now */
  over(): Walker[] { const g = this.hangs && this.row.gaps[this.hangs.gap]; return g ? this.walkers.filter((w) => w.how === 'walks' && w.x > g.x0 && w.x < g.x1 && Math.abs(w.y - g.y) < 60) : []; }
  private say(what: SleepEvent['what'], who?: number, n?: number) { this.log.push({ t: this.t, what, ...(who === undefined ? {} : { who }), ...(n === undefined ? {} : { n }) }); }

  /** the gap he comes down into now, or -1 */
  into(p: Him): number { return p.grounded || p.vy <= 0 ? -1 : this.row.gaps.findIndex((g) => p.x > g.x0 - 6 && p.x < g.x1 + 6 && p.y > g.y + 1 && p.y < g.y + BRIDGE.deep); }
  take(gap: number, p: Him) { this.hangs = { gap, t: 0, s: 0, v: Math.min(260, Math.max(80, p.vy * 0.4)), from: { x: p.x, y: p.y } }; this.say('takes', undefined, gap); }
  leave() {
    const h = this.hangs; if (!h) return; const g = this.row.gaps[h.gap], on = this.over();
    // (one who is nearly over gets there: it is his timing that is asked, never the last toe)
    for (const w of on) if ((w.dir > 0 ? w.x - g.x0 : g.x1 - w.x) / (g.x1 - g.x0) >= BRIDGE.safe) Object.assign(w, { how: 'hops', t: 0, from: { x: w.x, y: w.y } });
    this.say('leaves', undefined, on.filter((w) => w.how === 'walks').length); this.hangs = null;
  }

  /** the floor under it where it stands, one step up or down; undefined: none */
  private floor(x: number, y: number): number | undefined { let best: number | undefined; for (const b of this.row.boxes) if (x >= b.x0 && x <= b.x1 && b.y >= y - WALK.step && b.y <= y + 10 && (best === undefined || b.y < best)) best = b.y; return best; }
  private rock(x: number, y: number): boolean { return this.row.boxes.some((b) => x > b.x0 && x < b.x1 && b.y < y - WALK.step && b.bottom > y - WALK.tall); }

  step(dt: number, him: Him): SleepEvent[] {
    const n0 = this.log.length, { gaps, dens, nest } = this.row; this.t += dt; this.shook = Math.max(0, this.shook - dt);
    const g = this.hangs && gaps[this.hangs.gap], wall = !this.hangs && him.grounded && Math.abs(him.vx) < WALK.still;
    if (this.hangs) { const h = this.hangs, to = BRIDGE.sag + BRIDGE.each * this.over().length; h.t += dt; h.v += ((to - h.s) * BRIDGE.spring - h.v * BRIDGE.drag) * dt; h.s += h.v * dt; }
    this.walkers.forEach((w, i) => {
      w.t += dt; w.by = Math.max(0, w.by - dt); const d = dens[w.den];
      if (w.how === 'in') { if (w.t >= 0) { w.how = 'walks'; w.t = 0; } return; }
      if (w.how === 'hops') {
        const gap = gaps.find((q) => w.from.x > q.x0 && w.from.x < q.x1 && Math.abs(q.y - w.from.y) < 60)!, to = w.dir > 0 ? gap.x1 + 8 : gap.x0 - 8, u = Math.min(1, w.t / 0.32);
        w.x = w.from.x + (to - w.from.x) * u; w.y = w.from.y + (gap.y - w.from.y) * u - Math.sin(Math.PI * u) * 20; if (u >= 1) { w.how = 'walks'; w.t = 0; w.y = gap.y; w.by = WALK.by; }
        return;
      }
      if (w.how === 'falls') {
        w.vy += WALK.g * dt; w.y += w.vy * dt; w.x += w.dir * this.speed * 0.6 * dt;
        if (w.y - w.from.y > WALK.drop) Object.assign(w, { how: 'floats', t: 0, from: { x: w.x, y: w.y } });
        return;
      }
      if (w.how === 'floats') {
        const u = Math.min(1, w.t / WALK.back), e = u * u * (3 - 2 * u); w.x = w.from.x + (d.x - w.from.x) * e; w.y = w.from.y + (d.y - w.from.y) * e - Math.sin(Math.PI * u) * 70;
        // (nobody is set down on another: it waits over the door till that one has gone on)
        if (u >= 1 && !this.walkers.some((q) => q !== w && q.how === 'walks' && Math.abs(q.x - d.x) < WALK.apart * 0.9 && Math.abs(q.y - d.y) < 20)) { Object.assign(w, { how: 'walks', t: 0, x: d.x, y: d.y, dir: d.dir, vy: 0 }); this.say('back', i); }
        return;
      }
      if (w.how !== 'walks') return;
      const x0 = w.x, was = !!g && x0 > g.x0 && x0 < g.x1 && Math.abs(w.y - g.y) < 60; let x = x0 + w.dir * this.speed * dt;
      // (he stands on its way: it bumps his tummy, and turns)
      if (wall && w.by <= 0 && Math.abs(him.y - w.y) < 24 && (him.x - x0) * w.dir > 0 && Math.abs(him.x - x) < WALK.bump) { w.dir = -w.dir as 1 | -1; x = x0; this.shook = WALK.shake; this.say('bump', i); }
      else if (this.rock(x + w.dir * WALK.half, w.y)) { w.dir = -w.dir as 1 | -1; x = x0; }
      w.x = x; w.way += Math.abs(x - x0);
      if (g && x > g.x0 && x < g.x1 && Math.abs(w.y - g.y) < 60) {
        if (!was) { this.hangs!.v += BRIDGE.foot; this.say('on', i, this.over().length); }
        w.y = belly(g, this.hangs!.s, x); return;
      }
      if (was) { this.say('off', i, this.over().length); w.y = g!.y; w.by = WALK.by; }
      const y = this.floor(x, w.y);
      if (y === undefined) { Object.assign(w, { how: 'falls', t: 0, vy: 0, from: { x, y: w.y } }); w.fell++; this.say('falls', i); return; }
      w.y += Math.max(-150 * dt, Math.min(150 * dt, y - w.y));
      if (Math.abs(x - nest.x) < 12 && Math.abs(w.y - nest.y) < 30) { w.how = 'home'; w.t = 0; this.say('home', i, this.home); }
    });
    return this.log.slice(n0);
  }
}
