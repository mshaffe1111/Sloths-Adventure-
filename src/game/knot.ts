/**
 * THE KNOT (1-10, Venom Fang; design W8-PITCH-2, reference/design/v2/bosses-1-2.md; ENG-W6LIGHTS, 12-26, a gray trial): he is a snake on a leash, and the leash is himself. His head follows Pokey, his tail is fast
 * in his hollow, and he is only so long: who runs round and round the bough winds him up on it, till he cannot reach. A dog on a leash round a tree.
 *   - HIS BODY IS THE SHORTEST LINE from the hollow to Pokey, round whatever Pokey has run round (Leash). Nobody lays it wrong: go back, and it unwinds. What is left of him lies coiled in the hollow: one sees how much
 *   - HE FOLLOWS AT ONCE along that line, slower than Pokey runs, and comes to a stop short of him
 *   - WHO KEEPS MOVING LEADS HIM; WHO STANDS IS LOOKED AT: he rears only before one who has stood for a moment near by, and strikes only where Pokey stood then. His body never hurts
 *   - SO MANY TIMES ROUND, either way, and the next strike stops a hand short: gk! That is the round
 *   - NOBODY IS STUCK: no more of a turn for a while, and Dot flies round the bough and he turns his head after her; a while longer, and he goes after her once round by himself (on Normal only for one who has been trying to get round)
 * Pure; no stage, no picture. pieces/knotPiece.ts plays it, direct/lay.ts Beat.knot lays it
 */
export interface Pt { x: number; y: number }
export interface Bough { x0: number; x1: number; y: number; thick: number }
export interface KnotRow { /** the room, one screen */ x0: number; x1: number; floor: number; boughs: readonly Bough[]; /** a stump to hop up by, from the floor on to it and from it on to the bough, one hop each */ stumps?: ReadonlyArray<{ /** one walks past it, as one goes under a bough, and stands on it all the same */ past?: true; x0: number; x1: number; up: number }>; /** where his tail is fast (his hollow) */ hole: Pt; /** once round is not enough: so often, on Normal and on Easy */ turns: Readonly<Record<'normal' | 'easy', number>> }
export const KNOT = {
  /** his body is so thick (px), and goes round a corner so far off the wood; each time round lies so much further out */ thick: 22, off: 13, lay: 19,
  /** he comes after him so fast (px/s; Pokey runs 285), and stops so far from him */ fast: { normal: 215, easy: 170 }, near: 92, /** the last turn is closed: so much faster, he has him now */ dash: 2.4,
  /** he stands: no further than this to either side in so long (px, s) */ still: 46, stands: 0.6,
  /** he rears from this near (px), so long (s), strikes so far beyond, is back after so long; then nothing for so long */ rears: 150, rear: { normal: 1.2, easy: 1.9 }, bite: 34, out: 0.13, back: 0.35, rest: { normal: 1.1, easy: 1.8 },
  /** the first one of all falls short by itself: so one sees what he does before it can cost anything */ free: 1,
  /** wound up: he strains, so long till it gives (s); his head is short of Pokey by this at the least (px) */ gk: 1.5, short: 80,
  /** no more of a turn than this (of one) in so long (s): Dot goes round, and he looks after her; and so long: he goes after her himself (a second time after half as long) */ gain: 0.2, dot: { normal: 4, easy: 4 }, /** and again after so long (s): before his second bite, the first that can cost anything (the lead, 12-30) */ again: 8, leads: { normal: 30, easy: 18 }, lap: 3.2, /** on Normal only for one who tries: he has been so much of a turn to and fro since anything came of it (who hops at the wall, or stands, has not) */ tries: 0.35,
} as const;
const cross = (a: Pt, b: Pt, c: Pt) => (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x), dist = (a: Pt, b: Pt) => Math.hypot(a.x - b.x, a.y - b.y);

/** THE SHORTEST LINE from a fixed end to one that is led about, round the corners it has been led round */
export class Leash {
  /** the corners it lies round, from the fixed end; `s`: which way round (+1 clockwise on the screen) */
  readonly bends: Array<Pt & { of: number; s: 1 | -1 }> = []; end: Pt; private readonly corners: ReadonlyArray<Pt & { of: number }>;
  constructor(readonly from: Pt, end: Pt, boughs: readonly Bough[], off: number) {
    this.end = { ...end }; this.corners = boughs.flatMap((b, i) => [[b.x0 - off, b.y - off], [b.x1 + off, b.y - off], [b.x1 + off, b.y + b.thick + off], [b.x0 - off, b.y + b.thick + off]].map(([x, y]) => ({ x, y, of: i })));
  }
  private get last(): Pt { return this.bends.at(-1) ?? this.from; }
  /** its end goes to (x, y), in short steps: over a corner, it bends there; back past straight, it is off it again */
  lead(to: Pt): void { const n = Math.max(1, Math.ceil(dist(this.end, to) / 3)), a = this.end; for (let i = 1; i <= n; i++) this.nudge({ x: a.x + ((to.x - a.x) * i) / n, y: a.y + ((to.y - a.y) * i) / n }); }
  private nudge(to: Pt): void {
    let was = this.end;
    // (off a corner: from there on it sweeps from the ray through that corner, or it would catch on the same one from the other side)
    for (let guard = 0; guard < 8; guard++) { const q = this.bends.at(-1); if (!q) break; const p = this.bends.at(-2) ?? this.from; if (cross(p, q, to) * q.s >= 0) break; this.bends.pop(); const k = Math.max(1.001, dist(p, to) / Math.max(1, dist(p, q))); was = { x: p.x + (q.x - p.x) * k, y: p.y + (q.y - p.y) * k }; }
    for (let guard = 0; guard < 8; guard++) {
      const p = this.last, turn = cross(p, was, to); if (Math.abs(turn) < 1e-9) break; const s = turn > 0 ? 1 : -1;
      // (the corners the line swept over: in the triangle between where it was and where it is; the first it meets)
      const hit = this.corners.filter((c) => dist(c, p) > 0.01 && cross(p, was, c) * s > 1e-9 && cross(p, to, c) * s <= 0 && cross(was, to, c) * s >= 0 && dist(p, c) < Math.max(dist(p, was), dist(p, to)) + 1).sort((a, b) => cross(p, a, b) * s > 0 ? -1 : 1)[0];
      if (!hit) break; this.bends.push({ ...hit, s }); was = { x: hit.x + (was.x - p.x) * 1e-3, y: hit.y + (was.y - p.y) * 1e-3 };
    }
    this.end = { ...to };
  }
  get line(): Pt[] { return [this.from, ...this.bends, this.end]; }
  get length(): number { let n = 0; const l = this.line; for (let i = 1; i < l.length; i++) n += dist(l[i - 1], l[i]); return n; }
  /** the line as far as `n` px from its fixed end */
  upTo(n: number): Pt[] { const out: Pt[] = [this.from], l = this.line; let left = Math.max(0, n); for (let i = 1; i < l.length; i++) { const d = dist(l[i - 1], l[i]); if (d >= left) { const k = d ? left / d : 0; out.push({ x: l[i - 1].x + (l[i].x - l[i - 1].x) * k, y: l[i - 1].y + (l[i].y - l[i - 1].y) * k }); return out; } out.push(l[i]); left -= d; } return out; }
}
/** ROUND THE WOOD, never through it: Pokey may hop up through a bough from below, a line cannot. From `at` (where he is held to be) to `to`: in the wood it slides along the side he came from; out of it on another side, it is the shorter way round */
/* (2 px clear of the corners the line bends at, or it cannot be told on which side of one it passed) */
export function round(at: Pt, to: Pt, boughs: readonly Bough[], off: number): Pt[] {
  for (const b of boughs) {
    const o = off + 2, X0 = b.x0 - o, X1 = b.x1 + o, Y0 = b.y - o, Y1 = b.y + b.thick + o, inside = to.x > X0 && to.x < X1 && to.y > Y0 && to.y < Y1;
    // (which side `at` is on: over, under, or beside it)
    const over = at.y <= Y0, under = at.y >= Y1, side = over || under ? 0 : at.x <= (X0 + X1) / 2 ? -1 : 1;
    if (inside) return [side ? { x: side < 0 ? X0 : X1, y: to.y } : { x: to.x, y: over ? Y0 : Y1 }];
    let meets = false; const n = Math.ceil(dist(at, to) / 4); for (let i = 1; i < n && !meets; i++) { const x = at.x + ((to.x - at.x) * i) / n, y = at.y + ((to.y - at.y) * i) / n; meets = x > X0 && x < X1 && y > Y0 && y < Y1; } if (!meets) continue;
    const by = (x: number): Pt[] => { const a = at.y <= Y0 ? [{ x, y: Y0 }] : at.y >= Y1 ? [{ x, y: Y1 }] : [], z = to.y <= Y0 ? [{ x, y: Y0 }] : to.y >= Y1 ? [{ x, y: Y1 }] : []; return [...a, ...z, to]; }, long = (w: Pt[]) => w.reduce((s, q, i) => s + dist(q, i ? w[i - 1] : at), 0), l = by(X0 - 1), z = by(X1 + 1); return long(l) < long(z) ? l : z;
  }
  return [to];
}
export interface Him extends Pt { grounded: boolean }
export type KnotEvent = { what: 'turn' | 'back' | 'rears' | 'strikes' | 'bites' | 'misses' | 'gk' | 'tied' | 'dot' | 'leads' };
export class Knot {
  /** he was hit, and winces: his threat waits for so long, and is then as long as ever */ flinch = false;
  readonly set: 'normal' | 'easy'; readonly leash: Leash; /** so much of him is out (px), of all of him */ out = 0; readonly long: number; t = 0;
  mode: 'follows' | 'rears' | 'strikes' | 'back' | 'gk' | 'tied' = 'follows'; since = 0; private rest = 0.8; aim: Pt = { x: 0, y: 0 }; private strikes = 0; /** how often round (either way), told and best */ round = 0; private told = 0; private best = 0; private slow = 0; private led = 0; /** so often round he has been: that is done, and stays done, though he steps back before the last of it is pulled tight */ private done = false; private least = 0; private most = 0; private on = 0; /** so often Dot has gone round for him, this while */ private shown = 0; private readonly was: number[] = []; private ang: number;
  /** Dot, going round the bough before him: so far round (0..1), or -1; and whether he goes after her */ dot = -1; leads = false; private from = 0;
  constructor(readonly row: KnotRow, easy: boolean, him: Pt) {
    this.set = easy ? 'easy' : 'normal'; this.leash = new Leash(row.hole, him, row.boughs, KNOT.off); this.ang = this.angle(him);
    // (long enough to come anywhere in the room before he is wound; wound, there is a hand of him left)
    const b = row.boughs[0], once = 2 * (b.x1 - b.x0 + b.thick + 4 * KNOT.off); this.long = Math.max(once * row.turns[this.set] + dist(row.hole, { x: b.x0, y: b.y + b.thick }) + KNOT.short, 1.25 * (row.x1 - row.x0));
  }
  private mid(): Pt { const b = this.row.boughs[0]; return { x: (b.x0 + b.x1) / 2, y: b.y + b.thick / 2 }; }
  private angle(p: Pt): number { const m = this.mid(); return Math.atan2(p.y - m.y, p.x - m.x); }
  get turns(): number { return this.row.turns[this.set]; }
  /** his head, and the way it looks */
  private last: { left: number; far: number; t: number } | null = null;
  /** so much of him lies coiled in his hollow yet (px): wound up, the last of it runs out as he comes to Pokey */
  get coil(): number { return !this.last ? Math.max(0, this.long - this.out) : this.mode === 'follows' ? this.last.left * Math.max(0, Math.min(1, (this.leash.length - this.out - KNOT.short) / this.last.far)) : 0; }
  /** wound up he lunges along his own line, and is pulled short: so far on (px) */
  private get lunge(): number { return this.mode === 'gk' || this.mode === 'tied' ? this.on * Math.min(1, this.since / KNOT.out + (this.mode === 'tied' ? 1 : 0)) * (this.mode === 'tied' ? 0.4 : 1 - 0.3 * Math.abs(Math.sin(this.since * 16)) * Math.max(0, 1 - this.since)) : 0; }
  get head(): Pt { const l = this.leash.upTo(this.out + this.lunge).at(-1)!; if (this.mode !== 'strikes' && this.mode !== 'back') return l; const u = this.mode === 'strikes' ? Math.min(1, this.since / KNOT.out) : 1 - Math.min(1, this.since / KNOT.back); return { x: l.x + (this.aim.x - l.x) * u, y: l.y + (this.aim.y - l.y) * u }; }
  get body(): Pt[] { const l = this.leash.upTo(this.out + this.lunge); l[l.length - 1] = this.head; return l; }
  /** where Dot is, on her way round */
  dotAt(u = this.dot): Pt { const b = this.row.boughs[0], m = this.mid(), a = this.from + u * 2 * Math.PI * Math.sign(this.round || 1); return { x: m.x + Math.cos(a) * ((b.x1 - b.x0) / 2 + 74), y: m.y + Math.sin(a) * 92 }; }
  step(dt: number, him: Him): { out: KnotEvent[]; bites: boolean } {
    const out: KnotEvent[] = []; this.t += dt; if (!(this.flinch && this.mode === 'rears')) this.since += dt; if (this.mode === 'tied') return { out, bites: false };
    // (whom he follows: Pokey; or, when nothing comes of it for a long while, Dot once round)
    let who: Pt = him; const lap = this.dot >= 0;
    if (lap) { this.dot += dt / KNOT.lap; if (this.leads) who = this.dotAt(Math.min(1, this.dot)); if (this.dot >= 1) { if (this.leads) { this.slow = 0; this.shown = 0; this.best = Math.abs(this.round); } this.dot = -1; this.leads = false; } }
    this.was.push(him.x); if (this.was.length > KNOT.stands / dt) this.was.shift(); const stands = this.t > KNOT.stands && this.was.every((x) => Math.abs(x - him.x) < KNOT.still);
    for (const q of round(this.leash.end, who, this.row.boughs, KNOT.off)) { this.leash.lead(q); const a = this.angle(q); let d = a - this.ang; d -= Math.round(d / (2 * Math.PI)) * 2 * Math.PI; this.ang = a; this.round += d / (2 * Math.PI); }
    const n = Math.abs(this.round), full = Math.floor(n + 0.02);
    if (full > this.told) out.push({ what: 'turn' }); else if (full < this.told && n < this.told - 0.15) out.push({ what: 'back' }); if (full > this.told || n < this.told - 0.15) this.told = full;
    if (n > this.best + KNOT.gain) { this.best = n; this.slow = 0; this.shown = 0; } else this.slow += dt; // (against the best he ever got: who goes most of the way round and back, over and over, is stuck too)
    if (!this.slow) this.least = this.most = this.round; this.least = Math.min(this.least, this.round); this.most = Math.max(this.most, this.round); const tries = this.set === 'easy' || this.most - this.least >= KNOT.tries;
    if (!lap && this.mode !== 'gk' && !this.done) { const go = this.mode === 'follows' && tries && this.slow > KNOT.leads[this.set] / (this.led ? 2 : 1); if (go || this.slow > KNOT.dot[this.set] + KNOT.again * this.shown) { this.shown++; this.dot = 0; this.leads = go; if (go) this.led++; this.from = this.angle(him); out.push({ what: go ? 'leads' : 'dot' }); } }
    // HE COMES: along the line, and no further than he is long
    // (the last turn is closed: he has him now! All there is of him shoots out, right up to Pokey, and ends a hand short)
    const all = this.leash.length, wound = (this.done ||= n >= this.turns) && !this.leads; if (wound && !this.last) this.last = { left: Math.max(0, this.long - this.out), far: Math.max(1, all - this.out - KNOT.short), t: this.t }; if (!wound && this.mode === 'follows') this.last = null;
    // (HE HAS NO LENGTH LEFT: from this moment no bite can hurt, whatever he was about. One was bitten as he won, 12-30, DIRECT-65)
    if (wound && (this.mode === 'rears' || this.mode === 'strikes' || this.mode === 'back')) this.go('follows');
    const want = Math.min(all - (wound ? KNOT.short : KNOT.near), wound ? Infinity : this.long);
    if (this.mode === 'follows') {
      this.out = want < this.out ? Math.max(0, want) : Math.min(want, this.out + KNOT.fast[this.set] * (this.done ? KNOT.dash : 1) * dt); this.rest -= dt; const far = all - this.out, bent = this.leash.upTo(this.out).length !== this.leash.line.length;
      if (wound && (far < KNOT.short + 60 || this.t - this.last!.t > 1.6)) { this.on = Math.max(0, Math.min(64, far - KNOT.short)); this.aim = { ...him }; this.go('gk'); out.push({ what: 'gk' }); }
      else if (!this.leads && !bent && stands && far < KNOT.rears && this.rest <= 0) { this.aim = { x: him.x, y: him.y }; this.go('rears'); out.push({ what: 'rears' }); }
    } else if (this.mode === 'rears') { this.out = Math.min(this.out, Math.max(0, all)); if (this.since >= KNOT.rear[this.set]) { const h = this.leash.upTo(this.out).at(-1)!, d = dist(h, this.aim), free = this.strikes++ < KNOT.free, reach = free ? Math.max(0, d - KNOT.short) : Math.min(d, KNOT.rears + KNOT.bite); this.aim = { x: h.x + ((this.aim.x - h.x) * reach) / Math.max(1, d), y: h.y + ((this.aim.y - h.y) * reach) / Math.max(1, d) }; this.go('strikes'); out.push({ what: 'strikes' }); } }
    else if (this.mode === 'strikes') { if (this.since >= KNOT.out) { const bites = dist(this.aim, him) < KNOT.bite && this.strikes > KNOT.free; this.go('back'); out.push({ what: bites ? 'bites' : 'misses' }); return { out, bites }; } }
    else if (this.mode === 'back') { if (this.since >= KNOT.back) { this.rest = KNOT.rest[this.set]; this.go('follows'); } }
    else if (this.mode === 'gk') { if (this.since >= KNOT.gk) { this.go('tied'); out.push({ what: 'tied' }); } }
    return { out, bites: false };
  }
  private go(m: Knot['mode']) { this.mode = m; this.since = 0; }
}
/** what is wrong with a row */
export function knotFaults(r: KnotRow, tall = 89, wide = 38): string[] {
  const out: string[] = [], w = r.x1 - r.x0; if (w > 640) out.push(`${w} wide: upright he would be under 45 px tall (640 at the most)`); if (!r.boughs.length) out.push('nothing to run round');
  for (const s of r.stumps ?? []) { if (s.up > 78) out.push(`a stump ${s.up} up: one hop (97) must go well over it (78 at the most)`); for (const b of r.boughs) { const gap = Math.max(b.x0 - s.x1, s.x0 - b.x1), rise = r.floor - b.y - s.up; if (gap < 0) out.push('the stump stands under the bough'); if (gap > wide / 2) out.push(`the stump ${gap} off the bough: one thumb steers late, and falls short (${wide / 2} at the most)`); if (rise > 78) out.push(`${rise} up from the stump to the bough: more than one easy hop`); } }
  for (const b of r.boughs) { const up = r.floor - b.y; if (up - b.thick < tall + 12) out.push(`he cannot run under a bough ${up} up`); if (up > 135) out.push(`a bough ${up} up: two hops (167) must go well over it (135 at the most)`); if (b.x0 - r.x0 < 3 * wide || r.x1 - b.x1 < 1.5 * wide) out.push('no room to go round it at an end'); }
  return out;
}
