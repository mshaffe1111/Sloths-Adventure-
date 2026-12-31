/**
 * knotRounds — THE KNOT's three rounds and his end (1-10, Venom Fang; design W8-PITCH-2, reference/design/v2/bosses-1-2.md; the lead 12-29; ENG-W6LIGHTS), on the guardians' base (guardian.ts). The rule alone, no picture.
 * He is a snake on a leash, and the leash is himself. Nobody hits anybody.
 *   ONE, ROUND HIM (knot.ts). He follows Pokey round and round the bough, till he is too short: gk!
 *   TWO, UP HIM. The other bough is too high for any hop. Once round the low one he lies taut from the high one down to the ground, his chin on it; and what is taut can be walked on: a thumb pushed that way goes up. He comes after Pokey, over both boughs; and down again, along him: gk!
 *   THREE, THROUGH HIM. He has understood, and will not follow. But whoever stands still like a branch he has to look at: step by step he comes, and shrinks back as soon as Pokey stirs. Once he has had his nose on him he follows
 *     as ever; and between them hangs his own loop, down to the ground. Gk! "That was only a loop": and once more, from the other side.
 *   THE END. The knot lies across the way. His collar itches, and he has no hands. Pokey scratches it; and the knot goes soft, and is lifted like a gate.
 * A blind thumb gets through none of them: ONE and TWO want both ways, THREE a thumb that is not pushing.
 */
import type { GuardHim, GuardRound, GuardTell } from './guardian.ts';
import { Knot, KNOT, type Bough, type KnotRow, type Pt } from './knot.ts';

/** his middle over his feet (px): that is what is followed */
export const MID = 40;
export const RISE = {
  /** the taut body swings into its place, and bears him from then on (s) */ settles: 0.3, /** given: so long he lies there taut before he goes on (s) */ lies: 0.35, /** he looks up after Pokey, goes over the high bough, and has no more of himself (s) */ over: 0.9, turns: 0.3, gk: 2.8, /** upstairs he rears so much longer: one has to turn round and run (s); and after a bite he rests (s) */ runs: 0.6, rests: 1, /** ... and by then he has seen where he is tied (s) */ sees: 0.9, /** so long on him, and it tickles (s) */ tickles: 0.5, /** dawdles one on him, he shivers so often, so long (s) */ shivers: 3.2, shiver: 0.45, /** DOT FLIES THE WAY, and says nothing (12-30: "Down again! Run!" could not be read in the 2 s it was for): up along him, when nobody has gone up for so long, and again after so long; and down along him the moment he comes over the edge; so quick each (s) */ leads: { waits: 5, again: 3.6, up: 1.5, down: 1 }, /** upstairs before he is wound: so long, and he puts him out, so fast (s, px/s) */ upstairs: 0.7, out: 330,
} as const;
export const COMES = {
  /** in so many steps he comes to look, so long from one to the next, each so quick (s) */ steps: { normal: 4, easy: 3 }, each: { normal: 0.75, easy: 0.8 }, quick: 0.28, /** Pokey has to have stood for so long first (s) */ still: 0.35,
  /** a twitch, and he holds still; stirs Pokey for so long, he shrinks back by one, and by another for each such while more (s) */ twitch: { normal: 0.3, easy: 0.45 }, /** Dot says it after so long in which he has not come at all (s) */ line: 6,
  /** nose to nose (px), and so near he stays as he follows; so fast (px/s) */ nose: 66, near: 74, fast: { normal: 235, easy: 200 },
  /** looked at for so long he is known, on Normal (s); then as ever: rears, strikes, is back */ knows: 3.4, bite: 34, /** through himself by so much: gk (px) */ through: 62, gk: 1.5, /** he shakes himself out of the first one (s) */ slips: 0.7, /** run through in vain: his tongue is out so long (s) */ tongue: 1.2,
} as const;
/** the knot's line, a trefoil: how much of it, from its top on (radians) */ const TIE = { from: 0.35, to: 5.35 } as const;
/** round three: Dot flies through the ring after so long without anything through it, and again after so long; so quick; and after so long he goes after her, she flies slower (s) */
export const RING = { dot: 6, again: 8, flies: 1.7, leads: { normal: 30, easy: 18 }, led: 2.6 } as const;
/** the end, once he is lifted: Pokey is under and past him, and turns round; and goes (s) */
export const LEAVES = { turns: 1.7, goes: 4.3 } as const;
/** what there is of him to be seen, this moment */
export interface KnotView { /** how bright the stone on his collar is (0..1). Unset: it burns */ pact?: number; /** his line from the hollow to his head */ pts: Pt[]; hole: Pt; /** left in the hollow (px) */ coil: number; head: 'sorry' | 'bleh' | 'calm' | 'rears' | 'strikes' | 'gk' | 'looks' | 'shy' | 'itches' | 'bliss' | 'winces'; since: number; /** what he looks at */ at: Pt; /** Dot, on her way round, and where she goes */ dot?: [Pt, Pt]; /** his loop, hanging or tight: half as wide, half as high */ loop?: { x: number; y: number; w: number; h: number }; /** he can be walked on */ bears?: boolean; /** so many knots he has in himself on the bough */ ties?: number; /** his nose is at Pokey's: now the hoop is worth something (0..1) */ open?: number; /** Pokey wonders */ asks?: boolean; /** a true knot: he crosses himself by turns over and under */ weave?: boolean; /** he shoots out the way he looks: no bow in his neck */ darts?: boolean }
export interface UpRow extends KnotRow { /** boughs: the low one, then the high one */ start: number }
export interface ThroughRow { x0: number; x1: number; floor: number; bough: Bough; hole: Pt; /** the middle of his loop */ loop: number; /** through it so often */ times: Readonly<Record<'normal' | 'easy', number>>; start: number; /** where the knot falls, across the way */ gate: number }
export interface KnotRound extends GuardRound { readonly view: KnotView; /** what he feels of a fist */ readonly felt: Felt; /** what was to be heard since the last look */ noise: string[] }
const toward = (a: number, b: number, n: number) => (Math.abs(b - a) <= n ? b : a + Math.sign(b - a) * n), mix = (a: Pt, b: Pt, u: number): Pt => ({ x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u }), smooth = (u: number) => { const k = Math.max(0, Math.min(1, u)); return k * k * (3 - 2 * k); };

/** his line as it is drawn round the wood: each time round a little further out, a spiral */
export function spiral(k: Knot): Pt[] {
  const bends = k.leash.bends, body = k.body, n = body.length - 2, nth = (i: number) => bends.slice(0, i).filter((b) => b.of === bends[i].of).length;
  // (so far out each corner lies; his head between two of them, or on the way to Pokey, by as much as it is on its way: or the line folds back on itself as he comes past a corner)
  const off = (i: number): Pt => { const q = bends[i]; if (!q) return { x: 0, y: 0 }; const b = k.row.boughs[q.of], o = (nth(i) / 4) * KNOT.lay; return { x: q.x < b.x0 ? -o : o, y: q.y < b.y ? -o : o }; };
  return body.map((q, i) => { if (!i) return q; if (i <= n) { const o = off(i - 1); return { x: q.x + o.x, y: q.y + o.y }; } if (n < 1) return q; const a = bends[n - 1], z = bends[n] ?? k.leash.end, f = Math.min(1, Math.hypot(q.x - a.x, q.y - a.y) / Math.max(1, Math.hypot(z.x - a.x, z.y - a.y))), o = off(n - 1), w = off(n); return { x: q.x + o.x + (w.x - o.x) * f, y: q.y + o.y + (w.y - o.y) * f }; });
}
const viewOf = (k: Knot): KnotView => ({ pts: spiral(k), hole: k.row.hole, coil: k.coil, head: k.mode === 'rears' ? 'rears' : k.mode === 'strikes' ? 'strikes' : k.mode === 'gk' || k.mode === 'tied' ? 'gk' : 'calm', since: k.since, at: k.mode === 'rears' || k.mode === 'strikes' ? k.aim : k.leads ? k.dotAt() : k.leash.end, ...(k.dot >= 0 ? { dot: [k.dotAt(), k.dotAt(Math.min(1, k.dot + 0.02))] as [Pt, Pt] } : {}) });

/** the room holds him at its two ends (px from its edge) */
/** HE IS HIT: a child tries it first of all (the lead, 12-30). Once he winces and says a short dry word, the second time he winces; then nothing. It does him no harm, and helps nobody. One for all his rounds */
export class Felt {
  private n = -1; hits = 0; private since = 9; private age = 0; private owes = false; /** the frame's own ear, for what is said between the rounds (level110.ts runs) */ tell: GuardTell | null = null;
  step(dt: number, him: GuardHim, v: KnotView, tell: GuardTell) {
    this.tell = tell; this.since += dt; this.age += dt; /* (his word cuts in; but not on Dot's first card, his key: that has to be read, 12-30) */ if (this.owes && this.age > 2.4) { this.owes = false; tell.cue('hit'); } const s = him.swings ?? 0; if (this.n < 0 || s < this.n) this.n = s; if (s === this.n) return; this.n = s;
    const x = him.x + him.facing * 34, y = him.y - 44; let near = Infinity; for (let i = 1; i < v.pts.length; i++) { const a = v.pts[i - 1], b = v.pts[i], l = Math.max(1, (b.x - a.x) ** 2 + (b.y - a.y) ** 2), u = Math.max(0, Math.min(1, ((x - a.x) * (b.x - a.x) + (y - a.y) * (b.y - a.y)) / l)); near = Math.min(near, Math.hypot(x - a.x - u * (b.x - a.x), y - a.y - u * (b.y - a.y))); }
    const h = v.pts.at(-1)!; /* (his head is as big as it is painted: from where he stops before Pokey the fist is 58 off its middle) */ if ((near > 48 && Math.hypot(x - h.x, y - h.y) > 80) || ++this.hits > 2) return; this.since = 0; if (this.hits === 1) this.owes = true;
  }
  get winces() { return this.since < 0.55; }
}
const long = (p: readonly Pt[]) => { let l = 0; for (let i = 1; i < p.length; i++) l += Math.hypot(p[i].x - p[i - 1].x, p[i].y - p[i - 1].y); return l; };
/** his line in so many equal steps, from the hollow to his head */
const even = (p: readonly Pt[], n = 40): Pt[] => { const all = long(p), out: Pt[] = [p[0]]; let k = 1, at = 0; for (let j = 1; j < n; j++) { const d = (all * j) / n; let l = Math.hypot(p[k].x - p[k - 1].x, p[k].y - p[k - 1].y); while (k < p.length - 1 && at + l < d) { at += l; k++; l = Math.hypot(p[k].x - p[k - 1].x, p[k].y - p[k - 1].y); } out.push(mix(p[k - 1], p[k], Math.min(1, (d - at) / Math.max(1e-6, l)))); } out.push(p.at(-1)!); return out; };
/**
 * HE IS NEVER SOMEWHERE ELSE FROM ONE PICTURE TO THE NEXT (ENG-W5H's film of the given round two, the lead, 12-30: his head jumped 600 px; and 200 in every play as he goes taut, and as the knot is tied). Where his line would
 * lie elsewhere all at once he glides there, all of him, at a snake's quickest. Only a strike is as quick as it is.
 */
export class Glide {
  private shown: Pt[] | null = null; private from: Pt[] | null = null; private t = 0; private secs = 0; static readonly jump = 45; static readonly speed = 800;
  /** after each step, with his line as the rule has it */
  step(dt: number, raw: KnotView) {
    if (this.from && (this.t += dt) >= this.secs) this.from = null;
    const was = this.shown, now = this.pts(raw.pts), a = was?.at(-1), b = now.at(-1)!;
    if (was && a && raw.head !== 'strikes' && (Math.hypot(a.x - b.x, a.y - b.y) > 15 || Math.abs(long(was) - long(now)) > 15)) { const f = even(was), far = (p: Pt[]) => p.reduce((d, q, i) => Math.max(d, Math.hypot(q.x - f[i].x, q.y - f[i].y)), 0); if (far(even(now)) > Glide.jump) { this.from = f; this.t = dt; this.secs = Math.max(0.12, far(even(raw.pts)) / Glide.speed); } }
    this.shown = this.pts(raw.pts);
  }
  get on() { return !!this.from; }
  reset() { this.shown = this.from = null; }
  private pts(raw: Pt[]): Pt[] { if (!this.from) return raw; const u = smooth(this.t / this.secs), f = this.from; return even(raw).map((q, i) => mix(f[i], q, u)); }
  of(raw: KnotView): KnotView { return this.from ? { ...raw, pts: this.pts(raw.pts), weave: false, /* (the painter counts the bends of the taut line: this one has others) */ bears: false } : raw; }
}
/** a room holds him once he is in it: he walks into it from the one before */
const inside = new WeakMap<object, unknown>(), keeps = (p: { x: number }, r: { x0: number; x1: number }) => { if (p.x >= r.x0 + 19) inside.set(p, r); p.x = Math.max(inside.get(p) === r ? r.x0 + 19 : -Infinity, Math.min(r.x1 - 19, p.x)); };
/** HE PULLS HIMSELF IN, as a tape measure does, between two trees: so much of him is back in his hollow (0..1) */
export function pulled(v: KnotView, u: number): KnotView {
  let all = 0; for (let i = 1; i < v.pts.length; i++) all += Math.hypot(v.pts[i].x - v.pts[i - 1].x, v.pts[i].y - v.pts[i - 1].y); let left = all * (1 - smooth(u)); const pts: Pt[] = [v.pts[0]];
  for (let i = 1; i < v.pts.length && left > 0; i++) { const a = v.pts[i - 1], b = v.pts[i], d = Math.hypot(b.x - a.x, b.y - a.y); pts.push(d <= left ? b : mix(a, b, left / d)); left -= d; } if (pts.length < 2) pts.push({ x: v.hole.x + 1, y: v.hole.y });
  return { pts, hole: v.hole, coil: Math.min(1000, v.coil + 900 * u), head: 'sorry', since: v.since, at: { x: v.hole.x + 2000, y: v.hole.y } };
}
/** ONE: so often round, and he is too short. Each time round is one; the last is his when he hangs */
export class RoundHim implements KnotRound {
  K: Knot; noise: string[] = []; private told = 0; private readonly glide = new Glide();
  constructor(readonly row: KnotRow & { start: number }, readonly easy: boolean, readonly felt = new Felt()) { this.K = this.fresh(); }
  private fresh() { return new Knot(this.row, this.easy, { x: this.row.start, y: this.row.floor - MID }); }
  again() { this.K = this.fresh(); this.told = 0; this.glide.reset(); }
  step(dt: number, him: GuardHim, tell: GuardTell) {
    this.felt.step(dt, him, this.view, tell); this.K.flinch = this.felt.winces; const s = this.K.step(dt, { x: him.x, y: him.y - MID, grounded: him.grounded });
    for (const e of s.out) { this.noise.push(e.what); if (e.what === 'dot') tell.help(); /* (she flies it, and says it as she goes) */ if (e.what === 'turn' && Math.abs(this.K.round) + 0.03 > this.told + 1 && this.told < this.K.turns - 1) { this.told++; tell.got(); } if (e.what === 'gk') tell.cue('gk'); if (e.what === 'tied') tell.got(9); }
    if (s.bites) tell.missed(this.K.head.x); this.glide.step(dt, viewOf(this.K));
  }
  rests(dt: number) { this.glide.step(dt, viewOf(this.K)); }
  given() { this.K.mode = 'tied'; this.K.since = 0; this.glide.step(0, viewOf(this.K)); }
  places(p: { x: number }) { keeps(p, this.row); return false; }
  get view() { return this.glide.of(viewOf(this.K)); }
}

/** TWO: once round the low bough, and up him to the high one */
export class UpHim implements KnotRound {
  K: Knot; noise: string[] = []; part: 'winds' | 'bears' | 'over' | 'there' | 'gk' = 'winds'; t = 0; private on = false; private up = 0; private feet: Pt = { x: 0, y: 0 }; private trod = 0; private him: Pt; private readonly glide = new Glide(); private gave = false; /** the way up him: the edge of the high bough, along the low one, the ground where his chin lies */ readonly way: readonly [Pt, Pt, Pt, Pt];
  constructor(readonly row: UpRow, readonly easy: boolean, readonly felt = new Felt()) { const [l, h] = row.boughs; this.K = this.fresh(); this.him = { x: row.start, y: row.floor - MID }; this.way = [{ x: h.x1 - 6, y: h.y }, { x: l.x0 + 34, y: l.y }, { x: l.x1 - 6, y: l.y }, { x: l.x1 + 112, y: row.floor }]; }
  /** where the way up begins (x) */
  get foot() { return this.way[3].x; }
  private fresh() { return new Knot(this.row, this.easy, { x: this.row.start, y: this.row.floor - MID }); }
  again() { this.K = this.fresh(); this.up = 0; this.to('winds'); this.on = false; this.trod = 0; this.gave = false; this.glide.reset(); }
  private to(p: UpHim['part']) { this.part = p; this.t = 0; }
  /** Dot on the way along him: here, and where she goes; null: not now. Down there she waits for him */
  get leads(): [Pt, Pt] | null {
    if (this.gave) return null;
    const R = RISE.leads, at = (u: number): Pt => { const [a, , , c] = this.way, x = a.x - 20 + (c.x - 30 - a.x + 20) * Math.max(0, Math.min(1, u)); return { x, y: this.bears(x) - 46 }; };
    if (this.part === 'bears') { const s = (this.t - R.waits) % R.again; if (this.t < R.waits || s > R.up) return null; const u = 1 - s / R.up; return [at(u), at(u - 0.05)]; }
    if (this.part === 'over' || this.part === 'there') { const s = this.t + (this.part === 'there' ? RISE.over : 0), u = smooth((s - 0.15) / R.down); return [at(u), u < 1 ? at(u + 0.05) : { ...at(1), x: 0 }]; }
    return null;
  }
  /** how high he bears whoever walks there (y) */
  bears(x: number): number { const [a, m, b, c] = this.way, [p, q] = x < m.x ? [a, m] : x < b.x ? [m, b] : [b, c], u = Math.max(0, Math.min(1, (x - p.x) / (q.x - p.x))); return p.y + (q.y - p.y) * u; }
  step(dt: number, him: GuardHim, tell: GuardTell) { this.goes(dt, him, tell); this.glide.step(dt, this.lies); }
  private goes(dt: number, him: GuardHim, tell: GuardTell) {
    this.t += dt; this.him = { x: him.x, y: him.y - MID }; const h = this.row.boughs[1]; this.felt.step(dt, him, this.view, tell); this.K.flinch = this.felt.winces;
    if (this.part === 'winds') {
      // (two good hops, and one is upstairs without him: that is his bedroom)
      const there = him.grounded && him.y < h.y + 3 && him.x < h.x1 + 12; if (there) { if (this.up === 0) tell.cue('out'); this.up += dt; if (this.up > RISE.upstairs && this.up - dt <= RISE.upstairs) this.noise.push('out'); } else if (this.up > 0 && him.y > h.y + 60) this.up = 0;
      const s = this.K.step(dt, { ...this.him, grounded: him.grounded }); for (const e of s.out) { this.noise.push(e.what); if (e.what === 'dot') tell.help(); if (e.what === 'gk') tell.cue('gk'); if (e.what === 'tied') { this.to('bears'); this.noise.push('taut'); tell.got(); tell.cue('up'); } } if (s.bites) tell.missed(this.K.head.x);
    } else if (this.part === 'bears') {
      /* (once Pokey is over the low bough: at his chin the words lay on Pokey) */
      if (this.on && him.x < this.row.boughs[0].x0 + 30 && Math.abs(him.vx) > 30 && (this.trod += dt) > RISE.tickles / 2 && this.trod - dt <= RISE.tickles / 2) { tell.cue('tickles'); this.noise.push('tickles'); }
      if (this.t > RISE.settles && him.grounded && him.y < h.y + 3 && him.x < h.x1 - 24) { this.to('over'); this.noise.push('rears'); }
    } else if (this.part === 'over') { if (this.t > RISE.over) { this.to('there'); this.noise.push('rears'); } }
    else if (this.part === 'there') {
      // (upstairs, and he is there too: down again, along him! That is more of him than there is. Who stays is snapped at, again and again, till he takes a step of his own (the lead, 12-30: the round won itself for who stood still); on Easy he only means to, and runs out by himself)
      const gone = him.x > h.x1 + 34 || him.y > h.y + 40, late = this.t > KNOT.rear[this.easy ? 'easy' : 'normal'] + RISE.runs; if (gone || (late && this.easy)) { this.to('gk'); this.noise.push('gk'); } else if (late) { this.noise.push('strikes'); tell.missed(h.x1); this.t = -RISE.rests; }
    }
    else { if (this.t > RISE.sees && this.t - dt <= RISE.sees) tell.cue('here'); if (this.t > RISE.gk) tell.got(9); }
  }
  rests(dt: number) {
    this.t += dt; if (this.gave) { if (this.part === 'bears' && this.t > RISE.settles + RISE.lies) { this.to('over'); this.noise.push('rears'); } else if (this.part === 'over' && this.t > RISE.over) { this.to('gk'); this.noise.push('gk'); } }
    this.glide.step(dt, this.lies);
  }
  /** it is given him: and he goes there as whoever plays it sees him go: taut, up over the high bough, and out of himself. The next room waits for it, and so do his words */
  given() { this.gave = true; this.K.mode = 'tied'; if (this.part === 'winds') { this.to('bears'); this.noise.push('taut'); } else if (this.part === 'there') { this.to('gk'); this.noise.push('gk'); } this.glide.step(0, this.lies); }
  get goesOn() { return this.gave && (this.part !== 'gk' || this.t < RISE.sees); }
  get blind() { return this.gave && this.part !== 'gk'; }
  /** he bears him: from over him down on to him, and along; a hop lets go */
  places(p: { x: number; y: number; vx: number; vy: number; grounded: boolean }): boolean {
    if (this.part === 'winds' && this.up > RISE.upstairs && p.y < this.row.boughs[1].y + 3) { p.vx = RISE.out; p.x += RISE.out / 30; }
    keeps(p, this.row); const w = this.way, x = p.x, was = this.feet, s = this.bears(x), can = this.part !== 'winds' && (this.part !== 'bears' || this.t > RISE.settles) && x > w[0].x - 26 && x < w[3].x;
    this.on = can && p.vy >= 0 && (this.on ? p.y >= s - 16 && p.y < s + 60 : was.y <= this.bears(was.x) + (p.vx < 0 ? (x < w[2].x ? 20 : was.y < this.row.floor - 30 ? 26 : 3) : 3) && p.y >= s); /* (on the low bough or on the stump, going left: up on to him wherever he begins to rise) */ if (this.on) { p.y = s; p.vy = 0; p.grounded = true; } this.feet = { x, y: p.y }; return false;
  }
  get view(): KnotView {
    // (given: on his way out he is not caught yet, and his loop is about the low bough only once he has come so far)
    const v = this.glide.of(this.lies); if (!this.gave || !this.glide.on || this.part !== 'bears') return v; const { loop, ...rest } = v, h = v.pts.at(-1)!, b = v.pts.at(-9) ?? v.pts[0]; return { ...rest, head: 'calm', darts: true, /* (where he is going) */ at: { x: h.x + 6 * Math.max(4, h.x - b.x), y: h.y + 6 * (h.y - b.y) }, ...(loop && v.pts.at(-1)!.x > loop.x + 84 ? { loop } : {}) };
  }
  private get lies(): KnotView {
    const v = viewOf(this.K); if (this.part === 'winds') return v;
    // (taut: out of the hollow, over the edge of the high bough, once about the low one, and down to the ground: his chin lies there)
    const [l, h] = this.row.boughs, [a, m, b, c] = this.way, lift = this.part === 'bears' ? 1 - smooth(this.t / RISE.settles) : 0, chin: Pt = { x: c.x + 6, y: c.y - 19 }, shiver = this.part === 'bears' && this.t % RISE.shivers > RISE.shivers - RISE.shiver ? 2.6 * Math.sin(this.t * 60) : 0, sees = this.part === 'gk' && this.t > RISE.sees, up = this.part === 'over' ? smooth(this.t / RISE.over) : this.part === 'gk' || this.part === 'there' ? 1 : 0;
    const pts: Pt[] = [this.row.hole, { x: a.x + 8, y: a.y + 13 + 40 * lift }, { x: m.x, y: m.y + 11 + shiver }, { x: b.x + 4, y: b.y + 11 - shiver }];
    // (and up after him, over the edge of the high one)
    const top: Pt = { x: h.x1 - 26, y: h.y - 34 }, path = [{ x: c.x - 24, y: c.y - 17 }, { x: c.x + 14, y: c.y - 120 }, { x: b.x + 40, y: l.y - 150 }, { x: h.x1 + 90, y: h.y - 70 }, top];
    if (up > 0) { const long = path.slice(1).map((q, i) => Math.hypot(q.x - path[i].x, q.y - path[i].y)); let left = Math.max(0.02, up) * long.reduce((x, y) => x + y, 0); pts.push(path[0]); for (let i = 0; i < long.length && left > 0; i++) { pts.push(mix(path[i], path[i + 1], Math.min(1, left / long[i]))); left -= long[i]; } } else pts.push(mix({ x: b.x + 60, y: b.y + 30 }, chin, 1 - lift));
    const dot = this.leads; return { ...(dot ? { dot } : {}), pts, hole: v.hole, coil: 0, head: this.part === 'over' ? 'looks' : this.part === 'there' ? 'rears' : sees ? 'sorry' : 'gk', since: this.t, at: this.part === 'bears' ? { x: chin.x + 50, y: chin.y } : /* (he looks round only once he is up: turned on the ground, his neck went down into it) */ this.part === 'over' && up < RISE.turns ? { x: chin.x + 80, y: chin.y - 160 } : { x: top.x - 100, y: top.y }, bears: true, loop: { x: b.x - 26, y: l.y + l.thick / 2 + 2, w: 13, h: l.thick / 2 + 20 } };
  }
}

/** the light on his collar is back so long after the knot is lifted (s), so bright */ export const PACT = { back: 3.1, faint: 0.35 } as const;
/** THREE: he will not follow; he comes to look; and then through himself. And the end */
export class ThroughHim implements KnotRound {
  private readonly glide = new Glide(); noise: string[] = []; part: 'home' | 'nose' | 'rears' | 'strikes' | 'back' | 'gk' | 'slips' | 'tied' = 'home'; t = 0; private back: Pt = { x: 0, y: 0 }; /** so many steps he has come */ n = 0; private u = 0; private since = 0; private still = 0; private stirred = 0; private alone = 0; private stood = 0; /** Pokey has run through in vain so often; since the last time, and which way (s) */ vain = 0; private swings = 9; private way = 1; /** how far the hoop is open (0..1) */ private open = 0; /** Pokey's side of the loop, as he came to him */ side: 1 | -1 = -1; head: Pt; private aim: Pt = { x: 0, y: 0 }; private him: Pt; /** so often through himself, of so often */ times = 0; readonly need: number; private free = true;
  /** the end: which moment, and since */ act: '' | 'falls' | 'itches' | 'scratched' | 'lifts' = ''; s = 0;
  readonly set: 'normal' | 'easy';
  constructor(readonly row: ThroughRow, readonly easy: boolean, readonly felt = new Felt()) { this.set = easy ? 'easy' : 'normal'; this.need = easy ? row.times.easy : row.times.normal; this.him = { x: row.start, y: row.floor - MID }; this.side = row.start < row.loop ? -1 : 1; this.head = this.home; }
  again() { this.glide.reset(); this.leads = false; this.fly = -1; this.quiet = this.flown = this.led = 0; this.to('home'); this.n = this.u = this.still = this.alone = this.stood = 0; this.times = 0; this.side = this.row.start < this.row.loop ? -1 : 1; this.head = this.home; }
  private to(p: ThroughHim['part']) { this.part = p; this.t = 0; }
  private get home(): Pt { return { x: this.row.loop + this.side * 92, y: this.row.bough.y + 66 }; }
  private get steps() { return COMES.steps[this.set]; }
  /** DOT FLIES THROUGH THE RING, and says nothing at first: no more of him through it for so long, and again and again; and after a longer while he goes after her himself, and is through it (the lead, 12-30: one stood there for 39 s). On Normal only for one who has gone both ways: who holds one side for ever has not tried */
  fly = -1; private leads = false; private led = 0; private quiet = 0; private flown = 0; private from: 1 | -1 = -1; private ways = 0;
  private get ring(): Pt { const R = this.row; return { x: R.loop, y: R.floor - (R.floor - R.bough.y - 18) / 2 - 2 }; }
  dotAt(u = this.fly): Pt { const m = this.ring, k = smooth(u); return { x: m.x + this.from * (170 - (this.leads ? 370 : 340) * k), y: m.y + 16 * Math.sin(u * 2 * Math.PI) - 34 * (1 - Math.sin(Math.PI * k)) }; }
  private flies(dt: number, him: GuardHim, tell: GuardTell) {
    if (him.pushes) this.ways |= him.pushes > 0 ? 1 : 2; const waits = this.part === 'home' || this.part === 'nose'; if (waits) this.quiet += dt;
    if (this.fly >= 0) { this.fly = Math.min(1, this.fly + dt / (this.leads ? RING.led : RING.flies)); if (this.fly >= 1 && !this.leads) { this.fly = -1; if (this.flown > 1) tell.help(); } return; }
    if (!waits) return; if (this.quiet > RING.leads[this.set] / (this.led ? 2 : 1) && (this.easy || this.ways === 3)) { this.leads = true; this.led++; this.from = this.side; this.fly = 0; this.to('nose'); this.u = 1; this.noise.push('nose'); } else if (this.quiet > RING.dot + RING.again * this.flown) { this.flown++; this.from = this.sideOf(this.him.x); this.fly = 0; }
  }
  step(dt: number, him: GuardHim, tell: GuardTell) { this.goes(dt, him, tell); this.glide.step(dt, this.lies); }
  private goes(dt: number, him: GuardHim, tell: GuardTell) {
    this.felt.step(dt, him, this.view, tell); this.flies(dt, him, tell); if (!(this.felt.winces && this.part === 'rears')) this.t += dt; const R = this.row, F = R.floor, stirs = Math.abs(him.vx) > 25 || !him.grounded || him.pushes !== 0; const x0 = this.him.x; this.him = { x: him.x, y: him.y - MID }; this.swings += dt; this.open = toward(this.open, this.part === 'nose' ? 1 : 0, dt / 0.3); this.still = stirs ? 0 : this.still + dt; this.stirred = stirs ? this.stirred + dt : 0;
    const face: Pt = { x: him.x - this.sideOf(him.x) * COMES.nose, y: F - 62 };
    if (this.part === 'home') {
      // (too soon: the hoop only swings, and he puts out his tongue. He says so once; and then Dot says what will do it)
      if ((x0 - R.loop) * (him.x - R.loop) < 0 || (x0 !== him.x && him.x === R.loop)) { this.swings = 0; this.way = Math.sign(him.x - x0); this.vain++; this.n = 0; this.noise.push('vain'); tell.cue(this.vain > 1 ? 'still' : 'vain'); }
      this.since += dt; if (!this.n && this.u < 0.05) { this.side = this.sideOf(him.x); this.alone += dt; if (this.alone > COMES.line) tell.cue('still'); }
      if (this.stirred > COMES.twitch[this.set] && this.n) { this.n--; this.stirred = 0; this.since = 0; this.noise.push('shies'); if (!this.n) tell.cue('shies'); }
      else if (!stirs && this.still > COMES.still && this.since > COMES.each[this.set] && this.n < this.steps) { this.n++; this.since = 0; this.alone = 0; this.noise.push('step'); }
      if (!stirs || this.n / this.steps < this.u) this.u = toward(this.u, this.n / this.steps, dt / COMES.quick / this.steps); /* (a twitch: he freezes where he is) */ this.head = mix(this.home, face, this.u);
      if (this.u >= 1 && this.side === this.sideOf(him.x)) { this.to('nose'); this.stood = 0; this.noise.push('nose'); tell.cue('nose'); }
    } else if (this.part === 'nose') {
      // (as ever: after him, as far as he goes)
      const x = this.leads ? this.dotAt().x : him.x, d = x - this.head.x, want = x - Math.sign(d || 1) * COMES.near; if (Math.abs(d) > COMES.near) this.head.x = toward(this.head.x, want, COMES.fast[this.set] * dt); this.head.y += (F - 62 - this.head.y) * Math.min(1, dt * 8);
      this.stood = stirs || Math.abs(d) > 110 ? 0 : this.stood + dt;
      if ((this.head.x - R.loop) * this.side < -COMES.through) { this.to('gk'); this.noise.push('gk'); tell.cue('gk'); /* (said as he hangs: the end has its own words) */ if (this.times + 1 >= this.need) tell.cue('knot'); }
      else if (!this.easy && !this.leads && this.stood > COMES.knows) { this.aim = { ...this.him }; this.to('rears'); this.noise.push('rears'); }
    } else if (this.part === 'rears') { if (this.t >= KNOT.rear[this.set]) { this.to('strikes'); this.noise.push('strikes'); if (this.free) { this.free = false; this.aim = mix(this.head, this.aim, 0.35); } } }
    else if (this.part === 'strikes') { if (this.t >= KNOT.out) { if (Math.hypot(this.aim.x - this.him.x, this.aim.y - this.him.y) < COMES.bite) tell.missed(this.head.x); this.to('back'); this.u = 0.6; this.n = 0; this.since = 0; } }
    else if (this.part === 'back') { if (this.t > KNOT.back) { this.side = this.sideOf(this.head.x); this.head = this.home; this.to('home'); } }
    else if (this.part === 'gk' && this.t > COMES.gk) {
      // (once through is only a loop, he says, and he shakes it off on to the bough; and falls for it once more, from the other side)
      this.leads = false; this.fly = -1; this.quiet = this.flown = 0;
      if (++this.times < this.need) { tell.got(); tell.cue('once'); this.side = this.sideOf(this.head.x); this.n = this.u = this.since = this.alone = 0; this.back = { ...this.head }; this.to('slips'); this.noise.push('shies'); } else { this.to('tied'); tell.got(9); }
    } else if (this.part === 'slips' && this.t > COMES.slips) { this.head = this.home; this.to('home'); }
  }
  /** the hoop swings after who ran through in vain, and less and less */
  private get sway() { const t = this.swings; return t > 1.6 ? 0 : this.way * 17 * Math.sin(t * 7.5) * (1 - t / 1.6); }
  private sideOf(x: number): 1 | -1 { return x < this.row.loop ? -1 : 1; }
  given() { this.to('tied'); this.glide.step(0, this.lies); }
  /** the end's moments, as the row has them */
  comes(what: string) { this.act = what as ThroughHim['act']; this.s = 0; this.noise.push(what); }
  rests(dt: number, him: GuardHim) { this.t += dt; this.s += dt; this.him = { x: him.x, y: him.y - MID }; this.glide.step(dt, this.lies); }
  /** the end: he steps back before it falls, to it to scratch, and through */
  places(p: { x: number; y: number; vx: number; vy: number; grounded: boolean }): boolean {
    if (this.part !== 'tied') { keeps(p, this.row); return false; } const g = this.row.gate, x = this.act === 'scratched' ? g - 84 : this.act === 'lifts' ? (this.s < 0.7 ? g - 84 : this.s < LEAVES.goes ? g + 70 : this.row.x1 - 19) : g - 128, was = p.x; p.x = toward(p.x, x, (this.act === 'scratched' ? 120 : 250) / 30); p.y = Math.min(this.row.floor, p.y + 14); p.vx = (p.x - was) * 30; p.vy = 0; p.grounded = true; if (this.looksBack && Math.abs(p.vx) < 1) (p as { facing?: number }).facing = -1; return true;
  }
  get view(): KnotView { return this.glide.of(this.lies); }
  private get lies(): KnotView {
    const R = this.row, F = R.floor, b = R.bough, top = b.y - KNOT.off, m: Pt = { x: R.loop, y: F - (F - b.y - 18) / 2 - 2 }, on: Pt[] = [R.hole, { x: b.x0 - 6, y: top }], end = this.part === 'tied', g = end ? 1 : this.part === 'gk' ? smooth(this.t / 0.25) : 0;
    if (end) return this.gate();
    const head = this.part === 'strikes' ? mix(this.head, this.aim, Math.min(1, this.t / KNOT.out)) : this.part === 'back' ? mix(this.aim, this.home, smooth(this.t / KNOT.back)) : this.part === 'slips' ? mix(this.back, this.home, smooth(this.t / COMES.slips)) : this.head, past = (head.x - R.loop) * this.side < 0, neck: Pt[] = past ? [{ x: R.loop + this.side * 40, y: b.y + 76 }, { x: R.loop + this.side * 10, y: F - 74 }, head] : [{ x: R.loop + this.side * 34, y: b.y + 36 }, { x: (R.loop + this.side * 34 + head.x) / 2, y: Math.min(F - 80, (b.y + 36 + head.y) / 2 + 26) }, head];
    return { ...(this.fly >= 0 ? { dot: [this.dotAt(), this.dotAt(Math.min(1, this.fly + 0.03))] as [Pt, Pt] } : {}), pts: [...on, { x: R.loop, y: top }, ...neck], hole: R.hole, coil: 0, head: this.part === 'rears' ? 'rears' : this.part === 'strikes' ? 'strikes' : this.part === 'gk' ? 'gk' : this.part === 'home' && this.swings < COMES.tongue ? 'bleh' : this.part === 'nose' || this.u > 0.1 ? 'looks' : this.since < 0.4 && this.alone < 0.4 ? 'shy' : 'calm', since: this.t, at: this.part === 'rears' ? this.aim : this.leads ? this.dotAt() : this.him, open: this.open, loop: { x: m.x + this.sway, y: m.y - 30 * g, w: 31 + 17 * this.open - 20 * g * this.open, h: (F - b.y - 18) / 2 - 50 * g }, ties: this.times } ;
  }
  /** out under him, Pokey turns round once more; and he has opened his eyes */
  get looksBack() { return this.act === 'lifts' && this.s > LEAVES.turns && this.s < LEAVES.goes; }
  /** HIS COLLAR STAYS ON (the lead, 12-30: how they fall is World 10's to show). Only the light of its stone goes out as he is scratched, and in the last picture it is back, faintly; as the cat's of 3-10 (lightCatArt.ts) */
  get pact(): number { return this.act === 'scratched' ? Math.max(0, 1 - Math.max(0, this.s - 0.3) / 0.8) : this.act === 'lifts' ? PACT.faint * Math.max(0, Math.min(1, (this.s - PACT.back) / 1.4)) : 1; }
  /** the knot across the way: tight; and lifted */
  private gate(): KnotView {
    const after = this.act === 'lifts' && this.s > LEAVES.turns + 0.35, R = this.row, F = R.floor, g = R.gate, fall = this.act === '' ? 0 : this.act === 'falls' ? Math.min(1, (this.s / 0.35) ** 2) : 1, lift = this.act === 'lifts' ? smooth(this.s / 1) : 0, itch = this.act === 'itches' ? Math.sin(this.s * 26) * 4 * (0.5 + 0.5 * Math.sin(this.s * 3)) : 0, cy = F - 74 - 118 * (1 - fall) - 112 * lift, pts: Pt[] = [R.hole, { x: R.bough.x0 - 6, y: R.bough.y - KNOT.off }, { x: R.bough.x1 + 13, y: R.bough.y - KNOT.off }];
    // (a pretzel: three crossings, wide apart, so that one sees at once what he has done. He comes over its top, and his neck out of it on the left)
    for (let i = 0; i <= 48; i++) { const a = Math.PI + TIE.from + (i / 48) * (TIE.to - TIE.from), W = 27 + 5 * lift, H = 25 - 7 * lift; pts.push({ x: g + itch + W * (Math.sin(a) + 2 * Math.sin(2 * a)), y: cy + H * (Math.cos(a) - 2 * Math.cos(2 * a)) }); }
    const bows = this.act === 'scratched' ? smooth(this.s / 0.5) : this.act === 'lifts' ? 1 : 0, head: Pt = { x: g - 62 - 6 * lift + itch, y: cy - 14 - 16 * bows * (1 - lift) + 48 * lift };
    pts.push(head);
    // (his neck comes out of the knot to the left. So that way he looks till Pokey is past under him; and then he looks after him: the bow his neck makes for it is knotPaint.ts bowed())
    return { pts, hole: R.hole, coil: 0, head: this.act === 'itches' ? 'itches' : this.act === 'lifts' && this.s > LEAVES.turns ? 'looks' : this.act === 'scratched' || this.act === 'lifts' ? 'bliss' : 'gk', since: this.s, at: after ? this.him : { x: g - 300, y: F - 40 }, weave: true, pact: this.pact, asks: this.act === 'itches' && this.s > 1.1 };
  }
}
