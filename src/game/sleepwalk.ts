/**
 * sleepwalk — "STAND, THEY TURN. HANG, THEY CROSS!" (8-7, a gray toy; ENG-W6HERD). Little ones walk in their sleep, straight on, and never stop. His own body is every tool:
 *   the bridge   whichever way he comes down into a gap (off its edge at a run, or out of a leap that falls short) his hands and feet have both its edges, and he hangs there, belly up. No button.
 *                A flick takes him off it, the way he leans; whoever is on him then falls. A leap from the edge still clears the gap: he may go on ahead
 *   from bridge to bridge   gaps stand over one another: a flick straight up springs him a whole floor up, into the one above, a pull down lets him fall into the one below
 *   the wall     standing still on their way he is one: they bump his tummy and turn round. At a run he goes by between them, and turns nobody
 * A little one that falls is caught by fireflies. They carry it back to where it came on to that floor and hold it there, asleep in the air, till he is on that floor again: so whoever falls waits for him, and
 * they make a bunch once more. (Set down at once they fell again every three seconds, on three floors, and nobody could ever catch up.) Nothing here hurts anybody; a fall costs its time.
 * Pure: no canvas, no engine, no stage. pieces/sleepwalkPiece.ts runs it.
 */
export const WALK = {
  /** px/s (Normal, Easy); from one to the next; half its width; its height; what it steps up without turning */
  speed: [120, 98], apart: 35, /** up its pegs, times its pace */ climb: 0.6, half: 11, tall: 30, step: 28,
  /** so far it falls (px) before the fireflies have it; how long they take to bring it back (s) */
  drop: 120, back: 1.4, /** and first it sits on its leaf a moment, sound asleep (s) */ rest: 0.6, g: 1500,
  /** he stands still under this (px/s); how near his middle they bump him; how long his tummy shakes */
  still: 45, bump: 31, shake: 0.35,
  /** he has to have settled so long where they wait for him, hanging or standing: one who only comes by lets nobody fall again (s) */
  calm: 0.45,
  /** who has just come over him goes by him this long: he hops off, stops for breath a step on, and was a wall to the last of them, who turned and walked back into the gap (s) */
  by: 2.2,
  /** the first of a bunch holds on, asleep, at the top peg till he is on that floor, but no longer than this (Normal, Easy: s) */ patience: [9, 99],
  /** and till the last of the other bunch is over his middle: so long after that does it set out, on the lowest floor and on the highest (s), and that much later on Easy */ pause: [1.5, 0.3], ease: 0.8,
  /** he was a wall to the other bunch: so long after the last of those has turned (s: he has the whole floor to run) */ dash: 1,
  /** they walk into him and into one another, and stand there, squashed: from one to the next (px); so long after the last bump (s); then they peel off, the hindmost first, one every so often (s) */ pile: 16, beat: 0.7, /** two bunches nose to nose on him: so long */ nose: 1.3, peel: 0.24,
  /** the fireflies take one that fell up to its own, when most of them are over (s) */ join: 1.3,
} as const;
export const BRIDGE = {
  /** from under its edge to this far down his hands still have it (px) */
  deep: 90,
  /** how long he takes to be stretched right across (s) */ take: 0.13,
  /** how far his middle hangs: alone, and for each one on him (px); and how he gives: spring and drag; a foot set down on him pushes so hard (px/s) */
  sag: 9, each: 5, spring: 190, drag: 13, foot: 46, dent: 5,
  /** nobody there: at the edge it stops, one foot in the air, so long (Normal, Easy: s), before it steps out */ teeter: [0.4, 0.7],
  /** he lets go: whoever has come this far over him (0..1) gets to the edge with a hop */
  safe: 0.62,
} as const;

export interface Box { x0: number; x1: number; y: number; /** its underside */ bottom: number }
export interface Gap { x0: number; x1: number; y: number }
/** where they come out: one every `apart` px of their way, the first `wait` s from the start */
export interface Den { x: number; y: number; dir: 1 | -1; n: number; wait?: number; /** the first comes so much ahead of the others (s); should it fall, they wait till it is back */ first?: number; /** they come when he is on their floor and the other bunch is over, as from the pegs */ waits?: boolean; /** they come once so many have crossed this gap (`wait` counts from then) */ after?: { gap: number; n: number }; /** they come once he has turned that bunch, or it is off the ground */ up?: number }
/** pegs in the bark they climb in their sleep: from the floor at y0 to the one at y1, and on from there `dir`; 0: back out to the side it came from */
export interface Ladder { x: number; y0: number; y1: number; dir: 1 | -1 | 0; /** only who walks that way finds them */ from?: 1 | -1; /** only who has come over him on this floor */ over?: boolean }
export interface SleepRow { boxes: readonly Box[]; gaps: readonly Gap[]; ladders?: readonly Ladder[]; dens: readonly Den[]; /** their bed: whoever comes to it is in it */ nest: { x: number; y: number }; /** so many in bed open the way */ enough: number; /** the eighth, when enough are in bed: she comes out of this den by herself */ last?: Den; /** the tree's two sides: the view keeps to them */ tree?: { x0: number; x1: number }; /** boughs that end in the air, `dir` the way out: his claws hold there, nobody else's do */ ends?: readonly { x: number; y: number; dir: 1 | -1 }[]; /** floors (y) where the two bunches come at one gap from both sides: they stand asleep in a row, `apart` from one to the next, and set out when he hangs there. Where they meet they turn each other round, go back to their places and sleep on. He walks into a sleeping row: it faces the other way, goes to the wall first, and comes second */ meets?: readonly number[] }

export interface Walker { den: number; x: number; y: number; dir: 1 | -1; vy: number; how: 'in' | 'walks' | 'climbs' | 'hops' | 'falls' | 'floats' | 'joins' | 'home'; /** s since that began */ t: number; from: { x: number; y: number }; /** its feet, for the picture (px walked) */ way: number; /** falls so far */ fell: number; /** so long yet it goes by him, whether he stands there or not (s) */ by: number; /** where the fireflies bring it: the way on to this floor */ back: { x: number; y: number; dir: 1 | -1 }; ladder: number; /** which way it walked when it came to the vine */ side: 1 | -1; /** how many floors it has climbed; it holds on at the pegs and waits for the rest of its bunch */ rung: number; nap?: boolean; waits: number; /** s since the way was clear; how many floors it had climbed when it last came over him */ clear: number; across: number; /** the other bunch is over: its turn */ next?: boolean; dash?: boolean; /** its place in the row, where the two bunches meet; it is on its way back there */ slot?: number; goes?: boolean; /** which way it stepped on to him */ came?: 1 | -1; /** so long it has stood over the edge (s) */ edge: number; teeters?: boolean; /** so long it has stood flat against him, or against the one before it (s; 0: it does not) */ turn: number }
export interface Him { x: number; y: number; vx: number; vy: number; grounded: boolean }
export type SleepEvent = { t: number; what: 'takes' | 'leaves' | 'on' | 'off' | 'bump' | 'falls' | 'back' | 'home' | 'eighth'; who?: number; n?: number };

/** the belly under x while he hangs in gap g (its middle `s` px down) */
export const belly = (g: Gap, s: number, x: number): number => { const u = Math.max(0, Math.min(1, (x - g.x0) / (g.x1 - g.x0))); return g.y + s * 4 * u * (1 - u); };

export class Sleepwalk {
  t = 0; walkers: Walker[] = [];
  /** the gap he hangs in, or null; since when (s); his middle, how far down and how fast */
  hangs: { gap: number; t: number; s: number; v: number; from: { x: number; y: number } } | null = null;
  shook = 0; /** how long he has hung in one gap, or stood still on one floor (s) */ calm = 0; readonly log: SleepEvent[] = [];
  /** how many have crossed each gap; the gap he has just let go of downward (it does not take him again on his way past) */
  /** who stands squashed against him, in the order they came; s since the last bump, and since one peeled off */ piles: Array<{ who: Walker[]; t: number; off: number; /** against the other bunch, not against him */ nose: boolean; /** they peel off: nobody joins it any more */ open?: boolean }> = [];
  /** so long somebody has waited for him, asleep on a leaf, on its pegs or in its door, with nobody else on the move and him not there (s) */ idle = 0;
  readonly crossed: number[]; skip = -1; /** the eighth is on her way; she is in bed too */ eighth: Walker | null = null;
  constructor(readonly row: SleepRow, readonly easy = false) {
    this.crossed = row.gaps.map(() => 0);
    row.dens.forEach((d, k) => { for (let i = 0; i < d.n; i++) this.walkers.push({ back: { x: d.x, y: d.y, dir: d.dir }, ladder: -1, rung: 0, waits: 0, clear: 0, across: -1, edge: 0, turn: 0, side: d.dir, den: k, x: d.x, y: d.y, dir: d.dir, vy: 0, how: 'in', t: -(d.wait ?? 0) - (i ? d.first ?? 0 : 0) - (i * WALK.apart) / this.speed, from: { x: d.x, y: d.y }, way: 0, fell: 0, by: 0 }); });
    this.rows();
  }
  /** it sleeps in its row on a floor where the two bunches meet */
  private inRow(w: Walker): boolean { return w.how === 'in' && w.slot !== undefined; }
  /** so often they have met */ met = 0; private turnedAt = -1;
  get speed(): number { return WALK.speed[this.easy ? 1 : 0]; }
  /** the rows where they meet */
  private rows() { this.row.dens.forEach((d, k) => { if (this.row.meets?.some((y) => Math.abs(y - d.y) < 4)) this.walkers.filter((w) => w.den === k).forEach((w, i) => { w.slot = w.x = d.x - d.dir * WALK.apart * 0.6 * i; w.back = { x: w.slot, y: d.y, dir: d.dir }; w.t = 0; }); }); }
  get home(): number { return this.walkers.filter((w) => w.how === 'home').length; }
  get done(): boolean { return this.row.last ? this.eighth?.how === 'home' : this.home >= this.row.enough; }
  /** who walks over him now */
  over(): Walker[] { const g = this.hangs && this.row.gaps[this.hangs.gap]; return g ? this.walkers.filter((w) => w.how === 'walks' && w.x > g.x0 && w.x < g.x1 && Math.abs(w.y - g.y) < 60) : []; }
  private say(what: SleepEvent['what'], who?: number, n?: number) { this.log.push({ t: this.t, what, ...(who === undefined ? {} : { who }), ...(n === undefined ? {} : { n }) }); }

  /** the gap he comes down into now, or -1 */
  into(p: Him): number { return p.grounded || p.vy <= 0 ? -1 : this.row.gaps.findIndex((g, i) => i !== this.skip && p.x > g.x0 - 6 && p.x < g.x1 + 6 && p.y > g.y + 1 && p.y < g.y + BRIDGE.deep); }
  take(gap: number, p: Him) { this.skip = -1; this.hangs = { gap, t: 0, s: 0, v: Math.min(260, Math.max(80, p.vy * 0.4)), from: { x: p.x, y: p.y } }; this.say('takes', undefined, gap); }
  /** he lets himself fall */
  drop() { const k = this.hangs?.gap ?? -1; this.leave(); this.skip = k; }
  leave() {
    const h = this.hangs; if (!h) return; const g = this.row.gaps[h.gap], on = this.over();
    // (one who is nearly over gets there: it is his timing that is asked, never the last toe)
    for (const w of on) if ((w.dir > 0 ? w.x - g.x0 : g.x1 - w.x) / (g.x1 - g.x0) >= BRIDGE.safe) Object.assign(w, { how: 'hops', t: 0, from: { x: w.x, y: w.y } });
    this.say('leaves', undefined, on.filter((w) => w.how === 'walks').length); this.hangs = null;
  }

  /** the first of a bunch may set out on the floor at y: he hangs in the gap on its way (else it sleeps on, but not for ever), or the other bunch is just over its own there: then this one is next, and he has to be quick */
  private may(w: Walker, y: number, dt: number, him: Him): boolean {
    const here = (q: { y: number }) => Math.abs(q.y - y) < 40, others = this.walkers.filter((m) => m.den !== w.den && m.den >= 0 && here({ y: m.how === 'climbs' ? this.row.ladders![m.ladder].y0 : m.y })), ys = this.row.gaps.map((g) => g.y), top = Math.min(...ys), low = Math.max(...ys), easy = this.easy ? 1 : 0;
    if (this.row.meets?.some((q) => Math.abs(q - y) < 4)) { w.clear += dt; if (!this.hangs || !here(this.row.gaps[this.hangs.gap])) w.clear = 0; // (he has to come anew: while he only goes on hanging there they sleep on; and never one row while the other is still on its way to bed)
      const rows = this.walkers.filter((m) => m.slot !== undefined && here(m) && m.across < m.rung); return w.clear >= (this.met ? 0.35 : 0.05) && rows.every((m) => this.inRow(m) && m.t >= (this.met ? this.hangs!.t : 0)); }
    // (over his middle is as good as over: the next bunch is on its way while he still holds the last of this one)
    const g = this.hangs && this.row.gaps[this.hangs.gap], turned = (m: Walker) => m.how === 'walks' && (m.turn > 0 || m.dir !== m.back.dir), past = (m: Walker) => m.across >= m.rung || turned(m) || m.how === 'hops' || (!!g && here(g) && m.x > g.x0 && m.x < g.x1 && (m.x - (g.x0 + g.x1) / 2) * m.dir > 0);
    if (others.some((m) => (m.how === 'walks' || m.how === 'hops') && !past(m))) { w.clear = 0; return false; }
    w.clear += dt; w.waits += dt;
    if (others.some(turned)) { w.next = true; w.dash = true; }
    if (others.some(past) || w.next) { w.next = true; if (w.dash) return w.clear >= WALK.dash + easy * WALK.ease; return w.clear >= WALK.pause[0] + ((WALK.pause[1] - WALK.pause[0]) * (low - y)) / Math.max(1, low - top) + easy * WALK.ease; }
    if (w.how !== 'in' && w.waits >= WALK.patience[easy]) return true;
    if (!here(him) || (!this.hangs && !(him.grounded && this.ahead({ x: w.x, y, dir: this.heads(w) }) < 0)) || !this.kept({ x: w.x, y, dir: this.heads(w) })) { w.clear = 0; return false; }
    return w.clear >= 0.2;
  }
  /** the way it sets out from the pegs it is on */
  private heads(w: Walker): 1 | -1 { return w.how === 'climbs' ? this.row.ladders![w.ladder].dir || (-w.side as 1 | -1) : w.dir; }
  /** he is where one who sets out there has need of him: in the next gap on its way, if there is one */
  private kept(d: Walker['back']): boolean { const k = this.ahead(d); return k < 0 || this.hangs?.gap === k; }
  /** he is there already */
  at(q: { gap: number; x: number; y: number }, him: Him): boolean { return q.gap >= 0 ? this.hangs?.gap === q.gap : Math.abs(him.y - q.y) < 20 && Math.abs(him.x - q.x) < 90; }
  /** where he is needed next: the gap (or the bough's end) before the bunch lowest down, and of two on one floor the nearer. `waits`: it stands still till he comes. Null: nobody asks for him */
  want(him: Him): { gap: number; x: number; y: number; who: Walker; waits: boolean } | null {
    const out: Array<{ gap: number; x: number; y: number; who: Walker; waits: boolean }> = [];
    // (they have met, and both rows face the gap still: he is shown the nearer row, not the gap)
    const rows = this.walkers.filter((w) => this.inRow(w) && w.nap); if (this.met >= 1 && rows.length === 2 && rows.every((w) => w.dir === w.back.dir)) { const w = rows.sort((a, b) => Math.abs(a.x - him.x) - Math.abs(b.x - him.x))[0]; return { gap: -1, x: w.x + w.dir * 20, y: w.y, who: w, waits: true }; }
    for (const w of this.walkers) {
      if (w.den < 0) continue; const own = this.walkers.filter((m) => m.den === w.den && m !== w), behind = own.some((m) => m.how !== 'home' && m.how !== 'climbs' && m.rung <= w.rung);
      const first = w.how === 'climbs' && !behind && !own.some((m) => m.how === 'climbs' && m.ladder === w.ladder && m.y < w.y) && !own.some((m) => m.rung > w.rung), held = w.how === 'floats' && w.t > WALK.rest + WALK.back, door = w.how === 'in' && !!w.nap;
      if (!first && !held && !door) continue;
      const from = first ? { x: w.x, y: this.row.ladders![w.ladder].y1, dir: this.heads(w) } : w.back, gap = this.ahead(from), g = this.row.gaps[gap], end = this.row.ends?.find((e) => Math.abs(e.y - from.y) < 20 && e.dir === from.dir);
      out.push({ gap, x: g ? (g.x0 + g.x1) / 2 : end ? end.x - 30 * end.dir : from.x, y: from.y, who: w, waits: held || door || (first && !!w.nap) });
    }
    return out.sort((a, b) => (Math.abs(a.y - b.y) > 20 ? b.y - a.y : Math.abs(a.x - him.x) - Math.abs(b.x - him.x)))[0] ?? null;
  }
  /** the next gap on its way, or -1 */
  private ahead(d: Walker['back']): number { let k = -1; this.row.gaps.forEach((g, i) => { if (Math.abs(g.y - d.y) < 20 && (g.x0 - d.x) * d.dir > 0 && (k < 0 || Math.abs(g.x0 - d.x) < Math.abs(this.row.gaps[k].x0 - d.x))) k = i; }); return k; }

  /** the floor under it where it stands, one step up or down; undefined: none */
  private floor(x: number, y: number): number | undefined { let best: number | undefined; for (const b of this.row.boxes) if (x >= b.x0 && x <= b.x1 && b.y >= y - WALK.step && b.y <= y + 10 && (best === undefined || b.y < best)) best = b.y; return best; }
  private rock(x: number, y: number): boolean { return this.row.boxes.some((b) => x > b.x0 && x < b.x1 && b.y < y - WALK.step && b.bottom > y - WALK.tall); }

  step(dt: number, him: Him): SleepEvent[] {
    const n0 = this.log.length, { gaps, dens, nest } = this.row; this.t += dt; this.shook = Math.max(0, this.shook - dt);
    if (this.skip >= 0 && (him.grounded || him.y > gaps[this.skip].y + BRIDGE.deep || him.y < gaps[this.skip].y - 4)) this.skip = -1;
    if (this.row.last && !this.eighth && this.home >= this.row.enough && this.walkers.every((w) => w.how === 'home' && w.t > 1.6)) { const d = this.row.last; this.eighth = { den: -1, x: d.x, y: d.y, dir: d.dir, vy: 0, how: 'walks', t: 0, from: { x: d.x, y: d.y }, way: 0, fell: 0, by: 0, back: { x: d.x, y: d.y, dir: d.dir }, ladder: -1, rung: 0, waits: 0, clear: 0, across: -1, edge: 0, turn: 0, side: d.dir }; this.walkers.push(this.eighth); this.say('eighth'); }
    const g = this.hangs && gaps[this.hangs.gap], wall = !this.hangs && him.grounded && Math.abs(him.vx) < WALK.still;
    this.calm = this.hangs ? this.hangs.t : wall ? this.calm + dt : 0;
    if (this.hangs) { const h = this.hangs, to = BRIDGE.sag + BRIDGE.each * this.over().length; h.t += dt; h.v += ((to - h.s) * BRIDGE.spring - h.v * BRIDGE.drag) * dt; h.s += h.v * dt; }
    // (they peel off the way they came, the hindmost first, nose to tail; sooner, if he is gone from under them; never before all of them are there)
    for (const P of this.piles) {
      P.t += dt; P.off += dt; const front = P.who[0], beat = P.nose ? WALK.nose : WALK.beat, come = this.walkers.some((m) => m.how === 'walks' && !m.turn && m.den === front.den && m.dir === front.dir && Math.abs(m.y - front.y) < 45 && (front.x - m.x) * m.dir > 0 && (front.x - m.x) * m.dir < 170);
      if (come && !P.open) P.t = Math.min(P.t, beat - 0.3); else if (!P.nose && (Math.abs(him.x - front.x) > 60 || Math.abs(him.y - front.y) > 40)) P.t = Math.max(P.t, beat);
      if (P.t >= beat && P.off >= WALK.peel) { P.open = true; const w = P.who.pop()!; P.off = 0; w.turn = 0; w.dir = -w.dir as 1 | -1; w.by = Math.max(w.by, 1); if (P.nose) w.goes = true; }
    }
    this.piles = this.piles.filter((P) => P.who.length);
    const want = this.want(him); this.idle = want?.waits && !this.at(want, him) && !this.piles.length && !this.walkers.some((w) => w.den >= 0 && ((w.how === 'walks' && w.across < w.rung && w.dir === w.back.dir) || w.how === 'falls')) ? this.idle + dt : 0;
    this.walkers.forEach((w, i) => {
      w.t += dt; w.by = Math.max(0, w.by - dt); const d = w.back;
      if (this.inRow(w)) {
        const own = this.walkers.filter((m) => m.den === w.den && this.inRow(m)); w.nap = w === own[0]; if (!w.nap) return;
        // (he walks into the row: all of it turns away from him)
        if (him.grounded && !this.hangs && this.t - this.turnedAt > 0.25 && own.some((m) => Math.abs(him.y - m.y) < 24 && Math.abs(him.x - m.x) < 24)) { const dir = own.reduce((s, m) => s + m.x, 0) / own.length > him.x ? 1 : -1; if (dir !== w.dir) { this.turnedAt = this.t; for (const m of own) m.dir = dir; this.shook = WALK.shake; this.say('bump', i, 3); } }
        if (this.may(w, w.y, dt, him)) for (const m of this.walkers.filter((q) => this.inRow(q) && Math.abs(q.y - w.y) < 20)) Object.assign(m, { how: 'walks', t: 0, nap: false, goes: false, clear: 0, waits: 0 });
        return;
      }
      if (w.how === 'in') {
        const D = dens[w.den], q = D.after, lead = this.walkers.find((m) => m.den === w.den)!;
        if ((q && this.crossed[q.gap] < q.n) || (D.up !== undefined && this.walkers.some((m) => m.den === D.up && !m.rung && m.how !== 'climbs' && !(m.how === 'walks' && m.dir !== m.back.dir))) || (D.first && (lead.how === 'falls' || lead.how === 'floats')) || (D.waits && (w === lead ? w.t >= 0 && !this.may(w, w.y, dt, him) : lead.how === 'in' && lead.t >= 0))) { w.t -= dt; w.nap = !!D.waits && w === lead && w.waits > 0; return; }
        w.nap = false; if (w.t >= 0) { w.how = 'walks'; w.t = 0; } return;
      }
      if (w.how === 'hops') {
        const gap = gaps.find((q) => w.from.x > q.x0 && w.from.x < q.x1 && Math.abs(q.y - w.from.y) < 60)!, to = w.dir > 0 ? gap.x1 + 8 : gap.x0 - 8, u = Math.min(1, w.t / 0.32);
        w.x = w.from.x + (to - w.from.x) * u; w.y = w.from.y + (gap.y - w.from.y) * u - Math.sin(Math.PI * u) * 20; if (u >= 1) { w.how = 'walks'; w.t = 0; w.y = gap.y; w.by = WALK.by; w.across = w.rung; this.crossed[gaps.indexOf(gap)]++; }
        return;
      }
      if (w.how === 'falls') {
        w.vy += WALK.g * dt; w.y += w.vy * dt; w.x += w.dir * this.speed * 0.6 * dt;
        if (w.y - w.from.y > WALK.drop) Object.assign(w, { how: 'floats', t: 0, from: { x: w.x, y: w.y } });
        return;
      }
      if (w.how === 'floats') {
        const u = Math.max(0, Math.min(1, (w.t - WALK.rest) / WALK.back)), e = u * u * (3 - 2 * u); w.x = w.from.x + (d.x - w.from.x) * e; w.y = w.from.y + (d.y - w.from.y) * e - Math.sin(Math.PI * u) * 70;
        // (most of its own are over already: it is taken up to them. Nobody comes after the others alone, for him to wait for)
        const own = this.walkers.filter((m) => m !== w && m.den === w.den), over = own.filter((m) => m.how === 'home' || m.rung > w.rung || (m.how === 'climbs' && m.rung === w.rung));
        if (u >= 1 && over.length && over.length * 2 > own.length) { Object.assign(w, { how: 'joins', t: 0, from: { x: w.x, y: w.y } }); return; }
        // (he hangs where it walks to next, or, on a floor with no gap that way, he stands there; and nobody is set down on another)
        if (u >= 1 && this.calm > WALK.calm && Math.abs(him.y - d.y) < 40 && this.kept(d) && !this.walkers.some((q) => q !== w && q.how === 'walks' && Math.abs(q.x - d.x) < WALK.apart * 0.9 && Math.abs(q.y - d.y) < 20)) { Object.assign(w, { how: 'walks', t: 0, x: d.x, y: d.y, dir: d.dir, vy: 0, edge: 0, turn: 0 }); this.say('back', i); }
        return;
      }
      if (w.how === 'joins') {
        const own = this.walkers.filter((m) => m !== w && m.den === w.den), low = own.filter((m) => m.how === 'climbs').sort((a, b) => b.y - a.y)[0], to = low ? { x: low.x, y: low.y + WALK.apart * WALK.climb } : own.some((m) => m.how === 'walks') ? null : nest; if (!to) { w.t = 0; return; }
        const u = Math.min(1, w.t / WALK.join), e = u * u * (3 - 2 * u); w.x = w.from.x + (to.x - w.from.x) * e; w.y = w.from.y + (to.y - w.from.y) * e - Math.sin(Math.PI * u) * 40; if (u < 1) return;
        if (low) Object.assign(w, { how: 'climbs', t: 0, ladder: low.ladder, side: low.side, dir: low.dir, rung: low.rung, across: low.across, waits: 0, clear: 0, next: false, dash: false, edge: 0 }); else { w.how = 'home'; w.t = 0; this.say('home', i, this.home); }
        return;
      }
      if (w.how === 'climbs') {
        // (a bunch stays one: with any of its own still behind, whoever is first holds on at the top peg, asleep, and the others under it)
        const l = this.row.ladders![w.ladder], mates = this.walkers.filter((m) => m !== w && m.den === w.den && m.how !== 'home'), over = mates.filter((m) => m.how === 'climbs' && m.ladder === w.ladder && (m.y < w.y || (m.y === w.y && this.walkers.indexOf(m) < i)));
        w.nap = over.length ? over.some((m) => w.y - m.y < WALK.apart * WALK.climb) : w.y - l.y1 < 16 && mates.some((m) => m.rung <= w.rung && m.how !== 'climbs'); 
        if (!w.nap && !over.length && w.y - l.y1 < 16 && !mates.some((m) => m.rung > w.rung) && !this.may(w, l.y1, dt, him)) w.nap = true;
        if (w.nap) return;
        w.y -= this.speed * WALK.climb * dt; w.way += this.speed * WALK.climb * dt;
        if (w.y <= l.y1) { const dir = l.dir || (-w.side as 1 | -1); Object.assign(w, { how: 'walks', t: 0, y: l.y1, dir, back: { x: l.x, y: l.y1, dir }, by: 0, rung: w.rung + 1, waits: 0, clear: 0, next: false, dash: false, edge: 0 }); }
        return;
      }
      if (w.how !== 'walks') return;
      const x0 = w.x, was = !!g && x0 > g.x0 && x0 < g.x1 && Math.abs(w.y - g.y) < 60; let x = x0 + w.dir * this.speed * dt;
      // (it stands flat against him, or against the one before it; then it turns about)
      if (w.turn > 0) { w.turn += dt; return; }
      // (he stands on its way: it bumps his tummy; and whoever comes after it bumps into that one)
      const open = this.piles.some((q) => q.open && q.who[0].den === w.den), pile = !open && this.walkers.some((q) => q !== w && q.how === 'walks' && q.turn > 0 && q.dir === w.dir && q.den === w.den && Math.abs(q.y - w.y) < 45 && (q.x - x0) * w.dir > 0 && (q.x - x) * w.dir < WALK.pile);
      // (one of the other bunch, coming the other way, and neither is over yet: nose to nose, and both turn)
      const nose = !pile && !open && w.across < w.rung && !!this.row.meets?.some((q) => Math.abs(q - w.y) < 45) && this.walkers.some((q) => q.den !== w.den && q.den >= 0 && q.how === 'walks' && q.across < q.rung && q.dir !== w.dir && Math.abs(q.y - w.y) < 45 && (q.x - x0) * w.dir > 0 && (q.x - x) * w.dir < 16);
      if (pile || nose || (wall && !open && w.by <= 0 && Math.abs(him.y - w.y) < 24 && (him.x - x0) * w.dir > 0 && Math.abs(him.x - x) < WALK.bump)) { w.turn = dt; const P = this.piles.find((q) => q.who[0].den === w.den); if (P) { P.who.push(w); P.t = 0; } else { if (nose) this.met += 0.5; this.piles.push({ who: [w], t: 0, off: 0, nose }); } if (!pile && !nose) this.shook = WALK.shake; this.say('bump', i, pile ? 1 : nose ? 2 : 0); return; }
      if (this.rock(x + w.dir * WALK.half, w.y)) { w.dir = -w.dir as 1 | -1; x = x0; }
      // (a gap and nobody in it, or the bough's end: one foot over the edge, it wavers; and those behind it stop)
      const out = !was && !(g && x > g.x0 && x < g.x1 && Math.abs(w.y - g.y) < 60) && this.floor(x, w.y) === undefined;
      if (out && w.edge < BRIDGE.teeter[this.easy ? 1 : 0]) { w.edge += dt; w.teeters = true; return; } w.teeters = false;
      if (this.walkers.some((q) => q !== w && q.how === 'walks' && q.teeters && q.dir === w.dir && Math.abs(q.y - w.y) < 4 && (q.x - x0) * w.dir > 0 && (q.x - x0) * w.dir < 24)) return;
      // (back in its place: it sleeps on, facing the gap)
      if (w.goes && w.slot !== undefined && (w.slot - x0) * (w.slot - x) <= 0) { Object.assign(w, { how: 'in', t: 0, x: w.slot, dir: w.back.dir, goes: false, clear: 0, waits: 0 }); return; }
      w.x = x; w.way += Math.abs(x - x0);
      const up = (this.row.ladders ?? []).findIndex((l) => (l.x - x0) * (l.x - x) <= 0 && Math.abs(w.y - l.y0) < 12 && (l.from ?? w.dir) === w.dir && (!l.over || w.across >= w.rung));
      if (up >= 0) { Object.assign(w, { how: 'climbs', t: 0, x: this.row.ladders![up].x, ladder: up, side: w.dir, waits: 0, clear: 0, next: false, dash: false }); return; }
      if (g && x > g.x0 && x < g.x1 && Math.abs(w.y - g.y) < 60) {
        if (!was) { w.came = w.dir; this.hangs!.v += BRIDGE.foot; this.say('on', i, this.over().length); }
        w.y = belly(g, this.hangs!.s, x); return;
      }
      if (was) { this.say('off', i, this.over().length); w.y = g!.y; w.by = WALK.by; if (w.dir === w.came) { this.crossed[this.hangs!.gap]++; w.across = w.rung; } }
      const y = this.floor(x, w.y);
      if (y === undefined) { Object.assign(w, { how: 'falls', t: 0, vy: 0, turn: 0, from: { x, y: w.y } }); w.fell++; this.say('falls', i); return; }
      w.y += Math.max(-150 * dt, Math.min(150 * dt, y - w.y));
      if (Math.abs(x - nest.x) < 12 && Math.abs(w.y - nest.y) < 30) { w.how = 'home'; w.t = 0; this.say('home', i, this.home); }
    });
    return this.log.slice(n0);
  }
}
