/**
 * THEY HAVE WALKED OFF (8-7's first half, a gray toy; ENG-W6HERD): the sleepwalkers' rule (sleepwalk.ts) over land. Each of them does something foolish somewhere: butts against a stone, goes round a stump, makes for
 * the water. He touches it, or stands in its way: it squashes against him, turns, and trots home by itself, ahead of him, for it knows the way. The gaps he hopped over are too wide for it: there it waits, asleep,
 * till he hangs across. At the last gap the last of them is too tired: it lies down on his tummy and sleeps, and there he hangs; a push homeward, and he rolls over with it. So the way out is the wall, and the way back the bridge. Who falls comes back on a leaf to the side it fell from. Pure, as sleepwalk.ts.
 */
import { belly, BRIDGE, Sleepwalk, WALK, type Him, type SleepEvent, type SleepRow, type Walker } from './sleepwalk.ts';

/** which of them is the smallest, in the cap too long for it */
export const SMALL = 2;
/** the liana he comes down is taken from this much further beside it (px): the bough holds him before its end, and a thumb pulled down a step too soon takes it as well */
export const LIANA_WIDE = 20;
export const GROUND = {
  /** homeward they trot: times their pace */ trot: 1.45, /** on their way into the water they do not (times) */ stray: 0.8,
  /** he is as near as this: it is touched (px), running, and standing */ touch: 24, beside: 42,
  /** squashed against him so long, before it turns (s) */ turn: 0.55, /** bumped on its way home it goes back so long, and then remembers (s) */ lose: 0.6,
  /** asleep at a gap: from one to the next (px); and so long he has hung there before the first sets out (s) */ row: 24, wait: 0.2,
  /** they sit down round their door (px from one to the next) */ heap: 26,
  /** home with whom he has, and somebody is missing: so long after the last of them sat down the fireflies go for the others (s) (no tree to go up into) */ fetch: 5.2, /** he has gone out again so far: then he is not home (px) */ off: 460, /** the quiet place: so long nobody asks anything of him there (s) */ quiet: 7,
} as const;
/** what one of them is about here */
interface Astray { found: boolean; /** round whose stump it goes now, on its way home (once: `fooled`) */ stump?: number; fooled?: boolean; from: number; begun: boolean; turn: number; lose: number }

export class GroundWalk extends Sleepwalk {
  readonly of: Astray[]; /** he has come home with them; so many have gone over him since he hangs in this gap */ came = false; passed = 0; /** who sleeps on his tummy, since when (s); it does so once */ dozer: Walker | null = null; dozing = 0; private dozed = false; /** it rolls over with him, held to his tummy, till he is on his feet */ rolls: Walker | null = null; rolling = 0;
  /** so long he has stood still among them at their door (s) */ rest = 0; private missed = 0;
  constructor(row: SleepRow, easy = false) {
    super(row, easy);
    this.of = row.ground!.strays.map(() => ({ found: false, from: 0, begun: false, turn: 0, lose: 0 }));
    for (const s of row.ground!.strays) this.walkers.push({ den: 0, x: s.x, y: s.y, dir: 1, vy: 0, how: 'lost', t: 0, from: { x: s.x, y: s.y }, way: 0, fell: 0, by: 0, back: { x: s.x, y: s.y, dir: 1 }, ladder: -1, side: 1, rung: 0, waits: 0, clear: 0, across: -1, edge: 0, turn: 0 });
  }
  /** so many are with him: found, and not in the water, on a leaf or round the stump again */
  get with(): number { return this.walkers.filter((w, i) => this.of[i].found && w.how !== 'falls' && w.how !== 'floats' && w.how !== 'joins' && (w.how !== 'lost' || this.of[i].turn > 0)).length; }
  get found(): number { return this.of.filter((q) => q.found).length; }
  /** everybody he has found is over this gap, homeward */
  override allOver(k: number, nearly = false): boolean {
    const g = this.row.gaps[k], to = nearly ? (g.x0 + g.x1) / 2 : g.x0; return (this.crossed[k] > 0 || nearly) && this.found > 0 && this.walkers.some((w, i) => this.of[i].found && (this.crossed[k] > 0 || (w.how === 'walks' && w.dir < 0 && w.x > g.x0 && w.x < to))) && this.walkers.every((w, i) => !this.of[i].found || w.how === 'home' || (w.x < to && w.how !== 'hops'));
  }
  /** enough are found, all of those sit at their door, and he is there */
  get ready(): boolean { return this.came && this.found >= this.row.enough && this.walkers.every((w, i) => !this.of[i].found || w.how === 'home'); }
  /** nobody is left out: over the ground alone it ends with all of them; with a tree it does not end here */
  override get done(): boolean { return !this.row.ground!.up && this.ready && this.walkers.every((w) => w.how === 'home'); }
  /** the tree with whom he has brought: half in either door; `ids`: who of these is who there, the missing last */
  upstairs(): { run: Sleepwalk; ids: number[] } {
    const T = this.row.ground!.up!, ids = this.walkers.map((_, i) => i).sort((a, b) => +this.of[b].found - +this.of[a].found || a - b), n = this.found, one = Math.floor(n / 2), at = ids.indexOf(SMALL); if (at >= 0 && at < n && one > 0) { ids.splice(at, 1); ids.splice(one - 1, 0, SMALL); } // (the small one is the last of the first bunch: it is the slow one, up there)
    return { ids, run: new Sleepwalk({ ...T, late: this.walkers.length - n, dens: T.dens.map((d, k) => ({ ...d, n: k ? n - one : one })) }, this.easy) };
  }
  override take(gap: number, p: Him) { super.take(gap, p); this.passed = 0; }
  /** he rolls over homeward with the one asleep on him: it is set down on the far side */
  tip(dir: number) { const w = this.dozer; if (!w || dir >= 0) return; Object.assign(w, { how: 'hops', t: 0, nap: false, from: { x: w.x, y: w.y } }); this.dozer = null; this.rolls = w; this.rolling = 0; }
  /** he lets go: who is nearly over gets there with a hop, the others fall at once */
  override leave() {
    const on = this.over(), g = this.hangs && this.row.gaps[this.hangs.gap]; super.leave(); if (this.dozer) this.dozer.nap = false; this.dozer = null;
    for (const w of on) if (w.how === 'walks') { Object.assign(w, { how: 'falls', t: 0, vy: 0, turn: 0, from: { x: w.x, y: g!.y } }); this.of[this.walkers.indexOf(w)].turn = 0; w.fell++; this.say('falls', this.walkers.indexOf(w)); }
  }
  /** the gap on its way home, if it stands at one */
  private gapAt(w: Walker): number { return this.row.gaps.findIndex((g) => Math.abs(g.y - w.y) < 12 && w.x - g.x1 > -4 && w.x - g.x1 < 200 && !this.row.gaps.some((q) => q !== g && Math.abs(q.y - w.y) < 12 && q.x1 <= w.x + 4 && q.x1 > g.x1)); }
  override want(him: Him): ReturnType<Sleepwalk['want']> {
    // (whoever waits furthest from home first)
    const w = this.walkers.filter((q) => q.how === 'waits').sort((a, b) => b.x - a.x)[0];
    // (all he has found sit at their door, and he is somewhere else: home to them. And from there in under the tree, once he has had his quiet)
    if (!w) {
      const { home, up } = this.row.ground!, near = this.walkers.filter((q) => q.how === 'home').sort((a, b) => a.x - b.x)[0]; if (!near || this.found < this.row.enough || this.walkers.some((q, i) => this.of[i].found && q.how !== 'home')) return null;
      return !this.came ? { gap: -1, x: home.x + 190, y: home.y, who: near, waits: true } : up && (this.rest === 0 || this.rest > GROUND.quiet) ? { gap: -1, x: home.x - 150, y: home.y, who: near, waits: true } : null;
    }
    const gap = this.gapAt(w), g = this.row.gaps[gap]; return g ? { gap, x: (g.x0 + g.x1) / 2, y: g.y, who: w, waits: true } : null;
  }
  override step(dt: number, him: Him): SleepEvent[] {
    const n0 = this.log.length, { gaps } = this.row, { home, strays } = this.row.ground!; this.holds(dt, him); this.dozing = this.dozer ? this.dozing + dt : 0;
    const g = this.hangs && gaps[this.hangs.gap], still = Math.abs(him.vx) < WALK.still, stands = !this.hangs && him.grounded && still, want = this.want(him), pace = this.speed * GROUND.trot;
    this.idle = want && this.found >= this.row.enough && !this.walkers.some((w, i) => w.how === 'lost' && this.of[i].found) && !this.at(want, him) && !this.walkers.some((w) => w.how === 'walks' || w.how === 'falls') ? this.idle + dt : 0;
    if (him.x > home.x + GROUND.off) this.came = false;
    this.rest = this.came && stands && Math.abs(him.y - home.y) < 20 && him.x > home.x - 90 && him.x < home.x + 260 ? this.rest + dt : Math.max(0, this.rest - dt * 4);
    // (somebody is missing still: the fireflies go for them, one after the other)
    this.missed = this.ready && !this.row.ground!.up ? this.missed + dt : 0; const gone = this.missed > GROUND.fetch && !this.walkers.some((w) => w.how === 'joins') ? this.walkers.find((w) => w.how !== 'home') : undefined;
    if (gone) Object.assign(gone, { how: 'joins', t: 0, turn: 0, edge: 0, teeters: false, dir: -1, from: { x: home.x + 420, y: home.y - 300 } });
    this.walkers.forEach((w, i) => {
      const q = this.of[i], own = strays[i], s = q.stump === undefined ? own : { ...strays[q.stump], from: q.from }; w.t += dt; w.by = Math.max(0, w.by - dt);
      if (w.how === 'lost') {
        if (q.turn > 0) { q.turn += dt; w.turn = q.turn; if (q.turn > GROUND.turn) { q.turn = 0; q.stump = undefined; w.turn = 0; w.dir = -1; w.how = 'walks'; w.t = 0; w.by = 1; w.back = { x: w.x, y: w.y, dir: -1 }; } return; }
        if (s.does === 'butts') { const u = (w.t % 1.1) / 1.1, x = s.x - (u < 0.55 ? 16 * (u / 0.55) : u < 0.62 ? 16 * (1 - (u - 0.55) / 0.07) : 0) + 0; w.dir = 1; w.way += Math.abs(x - w.x); w.x = x; w.edge = u > 0.6 && u < 0.8 ? 1 : 0; }
        else if (s.does === 'rounds') { const a = (s.from ?? 0) + (w.t * this.speed * 0.55) / s.r!; w.x = s.x + Math.cos(a) * s.r!; w.dir = Math.sin(a) > 0 ? -1 : 1; w.edge = Math.sin(a); w.way += this.speed * 0.55 * dt; }
        else {
          if (!q.begun && Math.abs(him.x - w.x) < (s.near ?? 420)) q.begun = true;
          // (to the edge and back again: there it wavers, and turns. If he hangs there it goes over him, the wrong way, and is as lost as before; only if he lets go of it does it fall)
          if (q.begun) {
            const x = w.x + w.dir * this.speed * GROUND.stray * dt, on = !!g && Math.abs(w.y - g.y) < 60 && x > g.x0 && x < g.x1, here = this.floor(w.x, w.y) !== undefined || (!!g && w.x > g.x0 && w.x < g.x1);
            if (!here) { Object.assign(w, { how: 'falls', t: 0, vy: 0, edge: 0, teeters: false, from: { x: w.x, y: w.y } }); w.fell++; this.say('falls', i); }
            else if (!on && (this.floor(x, w.y) === undefined || (w.dir < 0 && x < s.x))) { w.edge += dt; w.teeters = w.dir > 0; if (w.edge > BRIDGE.teeter[this.easy ? 1 : 0] * 1.5) { w.edge = 0; w.teeters = false; w.dir = -w.dir as 1 | -1; } }
            else { w.x = x; w.way += this.speed * GROUND.stray * dt; if (on) w.y = belly(g!, this.hangs!.s, x); else w.y = this.floor(x, w.y) ?? w.y; }
          }
        }
        const near = Math.abs(him.x - w.x); if (him.grounded && !this.hangs && Math.abs(him.y - w.y) < 24 && near < (still ? GROUND.beside : GROUND.touch)) { q.turn = dt; w.turn = dt; w.teeters = false; w.edge = 0; w.dir = him.x > w.x ? 1 : -1; this.shook = WALK.shake; this.say('bump', i, q.found ? 0 : 4); q.found = true; }
        return;
      }
      if (w.how === 'joins') { const u = Math.min(1, w.t / WALK.join), e = u * u * (3 - 2 * u), to = home.x + GROUND.heap * this.home; w.x = w.from.x + (to - w.from.x) * e; w.y = w.from.y + (home.y - w.from.y) * e - Math.sin(Math.PI * u) * 40; if (u >= 1) { w.how = 'home'; w.t = 0; w.y = home.y; this.say('home', i, this.home); } return; }
      if (w === this.rolls) {
        const z = gaps.find((k) => w.from.x > k.x0 && w.from.x < k.x1)!; this.rolling += dt; w.x = him.x; w.y = him.y; if (this.rolling < 0.15 || (!him.grounded && !this.hangs && this.rolling < 1.4)) return;
        this.rolls = null; w.x = Math.min(him.x - 6, z.x0 - 8); w.y = z.y; w.how = 'walks'; w.t = 0; w.by = WALK.by; return;
      }
      if (w.how === 'hops') {
        const p = gaps.find((z) => w.from.x > z.x0 && w.from.x < z.x1)!, to = p.x0 - 8, u = Math.min(1, w.t / 0.3); w.x = w.from.x + (to - w.from.x) * u; w.y = w.from.y + (p.y - w.from.y) * u - Math.sin(Math.PI * u) * 20; if (u >= 1) { w.how = 'walks'; w.t = 0; w.y = p.y; w.by = WALK.by; } return;
      }
      if (w.how === 'falls') { w.vy += WALK.g * dt; w.y += w.vy * dt; if (w.y - w.from.y > WALK.drop) Object.assign(w, { how: 'floats', t: 0, from: { x: w.x, y: w.y } }); return; }
      if (w.how === 'floats') {
        // (he touches it on its leaf: that turns it too)
        if (!q.found && w.t > WALK.rest && him.grounded && !this.hangs && Math.abs(him.y - w.y) < 70 && Math.abs(him.x - w.x) < GROUND.beside) { q.found = true; this.shook = WALK.shake; this.say('bump', i, 4); }
        const u = Math.max(0, Math.min(1, (w.t - WALK.rest) / WALK.back)), e = u * u * (3 - 2 * u), d = w.back; w.x = w.from.x + (d.x - w.from.x) * e; w.y = w.from.y + (d.y - w.from.y) * e - Math.sin(Math.PI * u) * 70;
        if (u >= 1) { w.x = d.x; w.y = d.y; w.t = 0; w.vy = 0; if (q.found) { w.how = this.gapAt(w) < 0 ? 'walks' : 'waits'; w.dir = -1; } else { w.how = 'lost'; w.dir = 1; q.begun = false; } } return;
      }
      if (w.how === 'drops') { w.vy += WALK.g * dt; const y = w.y + w.vy * dt, f = this.row.boxes.filter((b) => w.x >= b.x0 && w.x <= b.x1 && b.y >= w.y - 1 && b.y <= y).sort((a, b) => a.y - b.y)[0]; w.y = f ? f.y : y; w.x -= pace * 0.5 * dt; if (f) { w.how = 'walks'; w.t = 0; w.vy = 0; } return; }
      if (w.how === 'waits') {
        w.nap = true; const k = this.gapAt(w); if (k < 0 || this.hangs?.gap !== k || this.hangs.t < GROUND.wait) return;
        if (this.walkers.some((z) => z !== w && Math.abs(z.y - w.y) < 60 && ((z.how === 'waits' && this.gapAt(z) === k && (z.x < w.x || (z.x === w.x && this.walkers.indexOf(z) < i))) || (z.how === 'walks' && z.x <= w.x && w.x - z.x < WALK.apart)))) return;
        w.how = 'walks'; w.nap = false; w.t = 0; return;
      }
      if (w.how !== 'walks') return; if (w === this.dozer) { w.y = belly(g!, this.hangs!.s, w.x); return; }
      // (he stands in its way: it bumps, goes back a little, and remembers)
      if (q.turn > 0) { q.turn += dt; w.turn = q.turn; if (q.turn > 0.35) { q.turn = 0; w.turn = 0; w.dir = 1; q.lose = GROUND.lose; w.by = 1.4; } return; }
      if (q.lose > 0) { q.lose -= dt; if (q.lose <= 0) w.dir = -1; }
      const x0 = w.x, was = !!g && x0 > g.x0 && x0 < g.x1 && Math.abs(w.y - g.y) < 60; let x = x0 + w.dir * pace * dt;
      if (stands && w.by <= 0 && w.dir < 0 && Math.abs(him.y - w.y) < 24 && him.x < x0 && x - him.x < WALK.bump) { q.turn = dt; w.turn = dt; this.shook = WALK.shake; this.say('bump', i, 0); return; }
      const on = !!g && x > g.x0 && x < g.x1 && Math.abs(w.y - g.y) < 60;
      if (!on && !was && this.floor(x, w.y) === undefined) {
        if (w.dir > 0) { q.lose = 0; w.dir = -1; return; }
        if (gaps.some((z) => x > z.x0 && x < z.x1 && Math.abs(z.y - w.y) < 12)) { w.how = 'waits'; w.t = 0; w.back = { x: w.x, y: w.y, dir: -1 }; return; } w.how = 'drops'; w.vy = 0; w.x = x; return;
      }
      // (somebody sleeps before it: behind that one)
if (w.dir < 0 && this.walkers.some((z) => z !== w && z.how === 'waits' && Math.abs(z.y - w.y) < 12 && x0 - z.x > 0 && x0 - z.x < GROUND.row)) { w.how = 'waits'; w.t = 0; w.back = { x: w.x, y: w.y, dir: -1 }; return; }
      // (the stump: it cannot pass it)
      if (own.falls !== undefined && !q.fooled && w.dir < 0 && x <= strays[own.falls].x + strays[own.falls].r! && Math.abs(w.y - own.y) < 4) { q.fooled = true; q.stump = own.falls; q.from = 0; w.how = 'lost'; w.t = 0; return; }
      w.x = x; w.way += Math.abs(x - x0);
      if (on) { if (!was) { this.hangs!.v += BRIDGE.foot; this.say('on', i, this.passed++); w.back = { x: g!.x1 + 14, y: g!.y, dir: -1 }; } w.y = belly(g!, this.hangs!.s, x);
        // (the last of all of them, at the last gap)
        if (!this.dozed && this.hangs!.gap === this.row.ground!.dozes && w.dir < 0 && x <= (g!.x0 + g!.x1) / 2 && this.found >= this.row.enough && this.walkers.every((z, j) => z === w || !this.of[j].found || z.x < x)) { this.dozed = true; this.dozer = w; w.nap = true; this.say('dozes', i); }
        return; }
      if (was) {
        const land = this.floor(x, g!.y); if (land === undefined) { Object.assign(w, { how: 'falls', t: 0, vy: 0, from: { x, y: w.y } }); w.fell++; this.say('falls', i); return; }
        this.say('off', i, this.over().length); w.y = g!.y; w.by = WALK.by; if (w.dir < 0) this.crossed[this.hangs!.gap]++;
      }
      const y = this.floor(x, w.y); if (y === undefined) { Object.assign(w, { how: 'falls', t: 0, vy: 0, from: { x, y: w.y } }); w.fell++; this.say('falls', i); return; }
      w.y += Math.max(-150 * dt, Math.min(150 * dt, y - w.y));
      if (x < home.x + GROUND.heap * this.home && Math.abs(w.y - home.y) < 20) { w.how = 'home'; w.t = 0; w.x = home.x + GROUND.heap * (this.home - 1); this.say('home', i, this.home); }
    });
    if (this.found >= this.row.enough && him.grounded && !this.hangs && him.x < home.x + GROUND.off - 60 && this.walkers.every((w, i) => !this.of[i].found || w.how === 'home')) this.came = true;
    return this.log.slice(n0);
  }
}
