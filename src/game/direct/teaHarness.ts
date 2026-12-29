/**
 * 5-10 IN GRAY: "CATCH HER CUPS!" (bosses-5-6.md, 5-10 idea A, after Tapper 1983; ENG-W89, the lead 12-29). Three long tables one above another. She lets herself down to one of them, tips the pot at one end,
 * and a cup slides to the other. At the far end lies a napkin: there he has it, by being there; there it teeters, and then it falls. She pours on his own side, so that end is always the other one.
 * (Could he take it anywhere, 12-29, he stood by the pot, and every hand had five in nine seconds.) One flick up is one table, a pull down lets him through one.
 *   ONE. One cup at a time. The first comes to him by itself: so he knows.
 *   TWO. Two on their way at once, a quick one and a slow one, never on the two tables furthest apart: which first? And who only waits at one end has a soft chair coming up behind him.
 *   THREE. No more cups. The tables are cleared, and two chairs are left: the tall one, that is taken, and one of bare wood. For nine levels: never sit. Now he sits down, because he wants to.
 * DOING NOTHING makes her happy: she pours no more, she says so, and in the end a soft chair has him. It costs time, never a heart.
 * A toy HARNESS (generalitycheck.ts exempts *Harness.ts): fixture `tea`, or its own page (build.py --toy tea). The rule is the class Pours; the frame is guardian.ts.
 */
import { sound } from '../audio.ts';
import { drawDotFrame, flyFrame, warmDot } from '../dotSprite.ts';
import { heroStill } from '../heroSprite.ts';
import { GUARDIANS, type Guardian, type GuardDoes, type GuardHim, type GuardianCast, type GuardianRow, type GuardRound, type GuardTell } from '../guardian.ts';
import type { PieceHost, PieceLayer } from '../stagePiece.types.ts';
import type { DirectLayout, Floor, Setting } from './lay.ts';

export const TEA_TOY = '5-46';
const F = 900;
/** the room, the tables from end to end, their tops (0 the lowest). 460 px of the world across, all of it on the screen upright, Pokey 65 px high (the lead 12-29: nearer; it was 524) */
export const TEA = { x0: 62, x1: 522, left: 102, right: 482, /** (84 apart: one hop rises 98, so a flick is a table with room to spare, and no stool is needed) */ tops: [F - 48, F - 132, F - 216] as const, thick: 14, /** a cup is so wide and high; he has it so near (px), and with his feet so far over the table's top */ cup: { w: 38, h: 33, /** (his body's half, and 30 px beyond it) */ near: 52, over: 66, /** his height */ him: 89 }, /** the last so many px of a table, where the lace lies: there it is going */ end: 80 } as const;
export interface Pour { table: 0 | 1 | 2; /** px/s */ v: number; /** with the one before: so long after that one was tipped (s); unset: when nothing is on its way any more */ with?: number; /** the first he can have: it comes to him */ to?: true; /** the very first: gone before he can be there. It breaks, she says "Oh.", and it counts for nothing */ lost?: true }
const q = (table: 0 | 1 | 2, v: number, w?: number): Pour => ({ table, v: Math.round(v * 0.87), ...(w === undefined ? {} : { with: w }) });
/** what she pours, round by round, from the beginning again when it is through (but for the first, `lost`: once) */
export const POURS: { normal: readonly (readonly Pour[])[]; easy: readonly (readonly Pour[])[] } = {
  normal: [
    [{ ...q(2, 2000), lost: true }, { ...q(1, 150), to: true }, q(2, 160), q(0, 175), q(1, 205), q(2, 190), q(0, 195), q(1, 230), q(2, 210)],
    // (pairs: a slow one and a quick one over it, or a quick one and a slow one after it; the quick one first is always enough for both, teaToy.test.ts)
    [q(1, 110), q(2, 245, 0.9), q(0, 110), q(1, 245, 0.8), q(2, 235), q(1, 115, 0.9), q(1, 110), q(0, 255, 0.8), q(0, 235), q(1, 115, 0.8), q(2, 115), q(1, 255, 0.8)],
  ],
  easy: [
    [{ ...q(2, 2000), lost: true }, { ...q(1, 125), to: true }, q(2, 125), q(1, 155), q(0, 135), q(1, 160), q(2, 140)],
    [q(1, 85), q(2, 185, 1), q(1, 160), q(0, 90, 1.6), q(2, 85), q(1, 185, 1), q(0, 160), q(1, 90, 1.6)],
  ],
};
export const CUP = { /** she lets herself down and tips: so long before it slides (s) */ tips: 1, easyTips: 1.3, /** at the far end it teeters (s) */ teeters: 0.6, easyTeeters: 1, /** the first slow bit of its way (s) */ starts: 0.35, falls: 1500, /** broken: it lies there so long (s) */ hot: 1, /** from one to the next (s); and by so much less for each one caught in a row, at the least */ gap: 0.9, less: 0.12, least: 0.35, /** a caught one flies to the shelf (s) */ flies: 0.5, /** no touch for so long, and she pours no more: she is happy, he stays; and says so (s). Who waits where a cup is going is not doing nothing */ happy: 2.5, says: 4, /** her arm goes with it for so much of its way: hers till then, and nobody has it (a share). Then whoever touches it has it, wherever that is */ hers: 0.5, /** after a broken one no quicker than so (px/s; Easy) */ gentle: [170, 140], /** who finds it hard (Pours.ease): by so much with each broken one, back by so much with each he has; and then they teeter so much longer (s) and slide so much slower (a share) */ harder: 0.35, better: 0.15, longer: 0.7, slower: 0.25, /** (round one, from the third on) he stands where it is going: she pours the next already, if he then has so long to spare (s) */ spare: 2, easySpare: 3, /** he stands over the table he is wanted on for so long, and has never pulled: she shows him (s) */ shows: 0.7 } as const;
export interface Cup { p: Pour; /** it slides that way */ way: 1 | -1; x: number; y: number; vy: number; phase: 'tips' | 'slides' | 'teeters' | 'falls' | 'broken' | 'caught'; t: number; /** the shelf's place it flies to */ n: number }

const CX = (TEA.x0 + TEA.x1) / 2;
/** THE SOFT CHAIR. `idle`: no touch at all for so long, and it comes, and has him (s); `waits`: he only stands at one end of a table and no cup is coming to it (rounds with chairs; `easyWaits`). It comes along behind him and stops a hand's breadth away */
export const CHAIR = { /** it has him: she tucks him in; she pours a cup right over him; Dot has had enough (s) */ tucks: 5, pours: 10, calls: 12, /** ... but the first one lets him go by itself */ lets: 13.5, idle: [6, 8], waits: [2.2, 3.8], easyWaits: [3.4, 5.4], /** it is there in so long (s), and stops so far from him (px) */ runs: 0.9, near: 58, /** the seat over its floor (px); it slides away again in so long (s), and he hops out so fast */ seat: 26, goes: 0.5, hop: 330 } as const;
export type SoftChair = { x: number; y: number; from: number; way: 1 | -1; k: 'comes' | 'has' | 'goes'; t: number };
export class Pours implements GuardRound {
  cups: Cup[] = []; t = 0; row = 0; caught = 0; broke = 0; private shards = 0; /** he has done nothing for so long (s) */ still = 0; /** the next of what she pours */ k = 0; private rest = 0.2; /** glad of a catch, hurt by a broken one: so long still (s) */ glad = 0; hurt = 0; /** he stands over the table he is wanted on: so long (s). `pulled`: he knows the way down */ over = 0; pulled = false; /** one has just broken: the next comes alone, and slower, till he has one again */ careful = false; /** how hard he finds it, 0 to 1: up with each broken one, down with each he has; a lost life keeps it */ ease = 0;
  chair: SoftChair | null = null; /** he only waits: so long, and where */ camps = 0; private campsAt = 0; /** a new touch, whatever it is (HOSTESS.steps) */ touched = false; private lets = false;
  constructor(readonly pours: readonly Pour[], readonly easy: boolean, /** who only waits at one end has a chair coming */ readonly chairs = false) {}
  get holds() { return this.chair?.k === 'has'; }
  tap() { this.touched = true; }
  places(p: { x: number; y: number; vx: number; vy: number; grounded: boolean }) {
    const c = this.chair; if (this.lets) { this.lets = false; p.vy = -CHAIR.hop; p.grounded = false; return false; }
    if (c?.k !== 'has') return false; p.x = c.x; p.y = c.y - CHAIR.seat; p.vx = p.vy = 0; p.grounded = true; return true;
  }
  /** how many have had him: the first comes in peace, nobody warns him, and lets him go by itself (the lead 12-29: who obeys Dot misses it) */ sat = 0;
  /** a soft chair for who does nothing, or (`chairs`) for who only waits */
  private chairStep(dt: number, h: GuardHim, tell: GuardTell) {
    const on = TEA.tops.find((y) => Math.abs(h.y - y) < 6), end = on !== undefined && (h.x > TEA.right - TEA.end || h.x < TEA.left + TEA.end);
    if (!this.chairs || !end || !h.grounded || Math.abs(h.x - this.campsAt) > 34 || this.waits(h)) { this.camps = 0; this.campsAt = h.x; } else this.camps += dt;
    const W = this.easy ? CHAIR.easyWaits : CHAIR.waits, due = (i: 0 | 1) => this.still >= CHAIR.idle[i] || this.camps >= W[i], c = this.chair; if (c) c.t += dt;
    if (!c) { if (due(0) && h.grounded) { const way = (on !== undefined && end ? (h.x > CX ? 1 : -1) : h.x > CX ? 1 : -1) as 1 | -1, from = on !== undefined ? (way > 0 ? TEA.left + 40 : TEA.right - 40) : way > 0 ? TEA.x0 + 40 : TEA.x1 - 40; this.chair = { x: from, y: h.y, from, way, k: 'comes', t: 0 }; if (this.sat) tell.cue('chair'); } }
    else if (c.k === 'comes') {
      if (!due(0)) { c.k = 'goes'; c.t = 0; } else { const u = Math.min(1, c.t / CHAIR.runs), to = h.x - c.way * CHAIR.near; c.x = c.from + (to - c.from) * u * (2 - u); if (due(1)) { c.k = 'has'; c.t = 0; c.x = h.x; this.touched = false; this.sat++; tell.cue('there'); } }
    } else if (c.k === 'has') { if (this.sat > 1 && c.t >= CHAIR.calls) tell.cue('comfy'); if (this.touched || (this.sat === 1 && c.t >= CHAIR.lets)) { c.k = 'goes'; c.t = 0; this.lets = true; this.still = this.camps = 0; tell.cue('soon'); } }
    else if (c.t > CHAIR.goes) this.chair = null;
    this.touched = false;
  }
  again() { this.chair = null; this.camps = 0; this.lets = false; this.cups = []; this.t = 0; this.row = 0; this.caught = 0; this.k = this.pours[0].lost ? 1 : 0; this.rest = 0.2; this.careful = false; }
  given() { for (const c of this.cups) if (c.phase !== 'caught' && c.phase !== 'broken') { c.phase = 'caught'; c.t = 0; } }
  /** those he can still have, the most pressing first */
  get open(): Cup[] { return this.cups.filter((c) => c.phase === 'tips' || c.phase === 'slides' || c.phase === 'teeters').sort((a, b) => this.left(a) - this.left(b)); }
  get teeters() { return (this.easy ? CUP.easyTeeters : CUP.teeters) + CUP.longer * this.ease; }
  /** its share of the way */
  way(c: Cup) { return Math.abs(c.x - (c.way > 0 ? TEA.left : TEA.right)) / (TEA.right - TEA.left); }
  /** WHOEVER TOUCHES IT HAS IT (the lead, 12-29): on its own table, in a jump with his head or paws, and one that falls from below. Not through a table he only stands under; and not while it is hers */
  touches(c: Cup, h: GuardHim): boolean {
    if (c.phase !== 'slides' && c.phase !== 'teeters' && c.phase !== 'falls') return false; if (c.phase === 'slides' && this.way(c) < CUP.hers) return false; if (Math.abs(h.x - c.x) >= TEA.cup.near) return false;
    const body = c.y > h.y - TEA.cup.him - 8 && c.y - TEA.cup.h < h.y + 8; return c.phase === 'falls' || !h.grounded ? body : h.y <= TEA.tops[c.p.table] + 4 && h.y > TEA.tops[c.p.table] - TEA.cup.over;
  }
  /** s till it falls */
  left(c: Cup): number { const far = c.way > 0 ? TEA.right : TEA.left, T = this.teeters; return c.phase === 'teeters' ? T - c.t : T + Math.abs(far - c.x) / c.p.v + (c.phase === 'tips' ? (this.easy ? CUP.easyTips : CUP.tips) - c.t : 0); }
  /** a heart, in round two (HOSTESS.steps); once taken it does not come again, not after a lost life either */
  readonly gift = { x: CX, y: TEA.tops[0] - 34, taken: false };
  get happy() { return this.still > CUP.happy || this.holds; }
  get first() { return this.cups.some((c) => c.p.lost && c.phase !== 'broken'); }
  get glows() { return this.cups.some((c) => c.phase === 'teeters') ? 1 : 0; }
  /** he waits where one of them is going */
  waits(h: GuardHim) { return this.open.some((c) => Math.abs((c.way > 0 ? TEA.right : TEA.left) - h.x) < TEA.end && Math.abs(h.y - TEA.tops[c.p.table]) < 6); }
  rests(dt: number) { this.glad = Math.max(0, this.glad - dt); this.hurt = Math.max(0, this.hurt - dt); if (this.chair && this.chair.k !== 'has') this.chair = null; for (const c of this.cups) if (c.phase === 'caught' || c.phase === 'broken') c.t += dt; else if (c.phase === 'tips') { c.phase = 'broken'; c.t = 9; } this.cups = this.cups.filter((c) => c.t < 2); }
  step(dt: number, h: GuardHim, tell: GuardTell) {
    this.t += dt; if (this.holds) this.still += dt; else if (h.thumb || !h.grounded || this.waits(h) || this.first || !this.k) this.still = 0; else this.still += dt; if (this.still > CUP.says) tell.cue('stays'); this.chairStep(dt, h, tell); this.glad = Math.max(0, this.glad - dt); this.hurt = Math.max(0, this.hurt - dt);
    const O = this.open[0]; this.over = O && !O.p.lost && !this.pulled && h.grounded && TEA.tops.some((y) => Math.abs(h.y - y) < 6) && h.y < TEA.tops[O.p.table] - 40 ? this.over + dt : 0; const way = () => this.cups.filter((c) => c.phase !== 'caught' && c.phase !== 'broken');
    const next = this.pours[this.k % this.pours.length], last = this.cups.at(-1), on = way();
    if (this.happy) { /* (she only looks) */ }
    else if (next.with !== undefined && !this.careful && on.length === 1 && last && on[0] === last) { if (last.phase !== 'tips' || last.t >= next.with) if (this.t - this.tipped >= next.with) this.pour(next, h); }
    // (he stands there already: she need not see him wait, W8-PITCH-1 12-29. All four hands had the fifth cup at the same second)
    else if (!this.chairs && this.k >= 3 && next.with === undefined && on.length === 1 && on[0].phase === 'slides' && this.waits(h) && h.grounded && Math.abs(h.vx) < 20 && this.spare(on[0], next) >= (this.easy ? CUP.easySpare : CUP.spare)) this.pour(next, h);
    else if (!on.length && (this.rest -= dt) <= 0) this.pour(next, h);
    for (const c of this.cups) {
      c.t += dt; const top = TEA.tops[c.p.table], far = c.way > 0 ? TEA.right : TEA.left;
      if (c.phase === 'tips' && c.t >= (c.p.lost ? 0.45 : this.easy ? CUP.easyTips : CUP.tips)) { c.phase = 'slides'; c.t = 0; }
      else if (c.phase === 'slides') { c.x += c.way * c.p.v * Math.min(1, 0.35 + c.t / CUP.starts) * dt; if ((c.x - far) * c.way >= 0) { c.x = far; c.phase = 'teeters'; c.t = 0; } }
      else if (c.phase === 'teeters' && (c.p.lost || c.t >= this.teeters)) { c.phase = 'falls'; c.t = 0; c.x = far + c.way * 16; }
      else if (c.phase === 'falls') { c.vy += CUP.falls * dt; c.y += c.vy * dt; if (c.y >= F) { c.y = F; c.phase = 'broken'; c.t = 0; this.hurt = 2.2; if (c.p.lost) { this.settle(); tell.cue('oh'); continue; } this.row = 0; this.broke++; this.settle(); this.careful = true; if (!this.happy) this.ease = Math.min(1, this.ease + CUP.harder); tell.missed(c.x, this.happy); /* (it was Grandmother's: on Normal it costs a heart, the lead 12-29; but for the frame's own mercies, and never him who does nothing or sits) */ tell.cue(`broke ${Math.min(3, ++this.shards)}`); continue; } }
      // (he is there: he has it. On the table he stands on or comes down to, from the moment it is on it)
      if (this.touches(c, h)) { c.phase = 'caught'; c.t = 0; c.n = this.caught++; this.row++; this.settle(); this.careful = false; this.ease = Math.max(0, this.ease - CUP.better); this.glad = 1.3; tell.got(); if (this.caught === 1) tell.cue('first'); }
    }
    this.cups = this.cups.filter((c) => !((c.phase === 'broken' || c.phase === 'caught') && c.t > 1.2));
  }
  private tipped = 0;
  /** were it poured now: so long from the one he waits for to its fall (s) */
  private spare(on: Cup, next: Pour) { const t = this.teeters; return (this.easy ? CUP.easyTips : CUP.tips) + t + (TEA.right - TEA.left) / next.v - Math.max(0, this.left(on) - t); }
  private settle() { this.rest = Math.max(CUP.least, CUP.gap - CUP.less * this.row); }
  private pour(q0: Pour, h: GuardHim) {
    const v = q0.v * (1 - CUP.slower * this.ease), p = this.careful ? { table: q0.table, v: Math.min(v, this.easy ? CUP.gentle[1] : CUP.gentle[0]) } as Pour : q0.lost ? q0 : { ...q0, v };
    this.k++; if (this.k % this.pours.length === 0 && this.pours[0].lost) this.k++; this.tipped = this.t; const before = this.cups.filter((c) => c.phase === 'tips' || c.phase === 'slides' || c.phase === 'teeters').at(-1), side = h.x < CX ? -1 : 1;
    const way = (p.with !== undefined && before ? -before.way : p.to ? side : -side) as 1 | -1, from = way > 0 ? TEA.left : TEA.right; this.cups.push({ p, way, x: from + way * 14, y: TEA.tops[p.table], vy: 0, phase: 'tips', t: 0, n: 0 });
  }
  /** the one she is busy with: the newest */
  get at(): Cup | null { return this.cups.filter((c) => c.phase === 'tips').at(-1) ?? null; }
}

/** ROUND THREE: her chairs, so long into the round (s) and so far (px). `lands`: the wooden one stands; `hush`: he stands by it, and Dot whispers; `sits`: and then he sits; `says`: Dot says it anyway; `nearer`: she pushes it nearer; `dot`: Dot sits down first; `self`: hands off all the while, his knees give; `easySelf`: on Easy whatever his hands do */
export const SEATS = { off: 112, /** and pushed nearer */ pushed: 92, seat: 30, lands: 3.4, drops: 0.7, near: 88, hush: 0.3, sits: 1.6, turns: 0.4, says: 8, nearer: 15, dot: 25, self: 40, easySelf: 50, walks: 75, tall: 0.6 } as const;
export class Sits implements GuardRound {
  t = 0; /** since the round had him, the opening and the end too (s) */ up = 0; side: -1 | 0 | 1 = 0; x = 0; k: 'stands' | 'walks' | 'turns' | 'sits' = 'stands'; s = 0; by = 0; dot = 0; private at = 0; private from = 0; private to = 0; private moved = false; private idle = 0;
  constructor(readonly easy: boolean) {}
  again() { this.t = this.up = this.s = this.by = this.dot = this.at = this.idle = 0; this.side = 0; this.k = 'stands'; this.from = this.to = 0; this.moved = false; }
  /** the wooden one is let down on the side he is not */
  private set(h: { x: number }) { if (this.side) return; this.side = h.x < CX ? 1 : -1; this.x = this.from = this.to = CX + this.side * SEATS.off; }
  get tall() { return CX - this.side * SEATS.off; }
  get landed() { return this.t >= SEATS.lands; }
  get faces(): 1 | -1 { return this.x < CX ? 1 : -1; }
  get holds() { return this.k !== 'stands'; }
  given() { if (this.k === 'stands') { this.k = 'sits'; this.s = 0; } }
  rests(dt: number, h: GuardHim) { this.set(h); this.up += dt; this.s += dt; }
  step(dt: number, h: GuardHim, tell: GuardTell) {
    this.set(h); this.t += dt; this.up += dt; this.s += dt; this.idle = h.thumb ? 0 : this.idle + dt; if (h.pushes || !h.grounded) this.moved = true; const T = this.t, S = SEATS, stops = h.grounded && Math.abs(h.vx) < 30;
    if (this.k === 'walks') { if (Math.abs(this.x - h.x) < 3) { this.k = 'turns'; this.s = 0; } return; }
    if (this.k === 'turns') { if (this.s >= S.turns) { this.k = 'sits'; this.s = 0; tell.got(); } return; }
    if (this.k === 'sits' || !this.landed) return;
    // (who stops by it wants it; who walks to and fro about it wants it too, and his thumb is only late. Who runs by has forgotten it a moment after)
    this.by = h.grounded && Math.abs(h.x - this.x) < S.near ? this.by + dt * (stops ? 1 : 0.6) : Math.max(0, this.by - dt * 0.4);
    if (this.by >= S.hush || T >= S.says) tell.cue('sit');
    this.at = this.moved && stops && Math.abs(h.x - this.tall) < 44 ? this.at + dt : 0; if (this.at >= S.tall) tell.cue('tall');
    // (a little nearer: as far as the table, and no further)
    if (T >= S.nearer && this.to === this.from && Math.abs(h.x - this.x) > 95) { this.to = CX + this.side * S.pushed; tell.cue('nearer'); }
    if (this.to !== this.from) { const u = Math.min(1, (T - S.nearer) / 1.1); this.x = this.from + (this.to - this.from) * u * u * (3 - 2 * u); }
    if (T >= S.dot) { if (!this.dot) tell.cue('first'); this.dot += dt; }
    if (this.by >= S.sits) { this.k = 'turns'; this.s = 0; } else if (h.grounded && ((T >= S.self && this.idle > 3) || (this.easy && T >= S.easySelf))) { this.k = 'walks'; this.s = 0; }
  }
  places(p: { x: number; y: number; vx: number; vy: number; grounded: boolean; facing?: number }) {
    if (this.k === 'stands') return false; if (this.k === 'walks') { const d = Math.sign(this.x - p.x); p.x += d * Math.min(SEATS.walks / 30, Math.abs(this.x - p.x)); p.vx = d * SEATS.walks; p.vy = 0; p.facing = d || 1; return true; }
    const u = this.k === 'sits' ? 1 : Math.min(1, this.s / SEATS.turns); p.x += (this.x - p.x) * Math.min(1, u * 0.6 + 0.1); p.y = F - SEATS.seat * u; p.vx = p.vy = 0; p.grounded = true; p.facing = this.faces; return true;
  }
}
/** so long into the end (s); when it is over the picture stays as it was */
const into = (g: Guardian): number => (g.part === 'end' ? g.t : g.part === 'over' ? 99 : 0);
const seated = (g: Guardian): Sits | null => (g.round instanceof Sits ? g.round : null);

type C2 = CanvasRenderingContext2D;
const INK = '#26262b', G = { her: '#74747f', dark: '#5b5b66', table: '#dcdce2', leg: '#7c7c86', cup: '#ffffff', tea: '#c98a4a', pot: '#f0e3c0' };
const SHELF = TEA.tops[2] - 286;
/** a quick one is slim and has a red band; a slow one is round and white */
function cup(c: C2, x: number, y: number, k = 1, tilt = 0, steam = 0, quick = false) {
  const w = TEA.cup.w * k * (quick ? 0.8 : 1), h = TEA.cup.h * k * (quick ? 1.08 : 1); c.save(); c.translate(x, y); c.rotate(tilt); c.lineWidth = 3; c.strokeStyle = INK; c.lineJoin = 'round';
  c.beginPath(); c.arc(w / 2 + 1, -h * 0.55, 6 * k, -1.4, 1.4); c.stroke(); c.fillStyle = G.cup; c.beginPath(); c.moveTo(-w / 2, -h); c.lineTo(w / 2, -h); c.quadraticCurveTo(w / 2, -2, w * 0.24, 0); c.lineTo(-w * 0.24, 0); c.quadraticCurveTo(-w / 2, -2, -w / 2, -h); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = G.tea; c.fillRect(-w / 2 + 3, -h + 2, w - 6, 6); if (quick) { c.fillStyle = '#d9534a'; c.fillRect(-w / 2 + 2, -h * 0.55, w - 4, 7); } c.restore();
  if (steam) { c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 2.5; for (const d of [-6, 5]) { c.beginPath(); c.moveTo(x + d, y - h - 5); c.quadraticCurveTo(x + d + 5 * Math.sin(steam * 5 + d), y - h - 12, x + d, y - h - 20); c.stroke(); } }
}
function heart(c: C2, x: number, y: number, k: number) { c.save(); c.translate(x, y); c.scale(k, k); c.fillStyle = '#e5484d'; c.strokeStyle = INK; c.lineWidth = 3; c.lineJoin = 'round'; c.beginPath(); c.moveTo(0, 14); c.bezierCurveTo(-24, -3, -15, -19, 0, -7); c.bezierCurveTo(15, -19, 24, -3, 0, 14); c.closePath(); c.fill(); c.stroke(); c.fillStyle = 'rgba(255,255,255,.75)'; c.beginPath(); c.ellipse(-8, -5, 3.4, 2.4, -0.6, 0, 7); c.fill(); c.restore(); }
/** THE CHAIRS. Soft: fat, round, buttoned, and it looks at him sideways; wood: four legs and a bare board, every line of it straight */
function softChair(c: C2, x: number, y: number, way: number, squash = 0, front = false) {
  c.save(); c.translate(x, y); c.scale(way, 1); c.lineWidth = 3; c.strokeStyle = INK; c.lineJoin = 'round'; const d = squash * 9;
  if (!front) { c.fillStyle = '#8d7f9c'; c.beginPath(); c.roundRect(-46, -86 + d, 30, 80 - d, 15); c.fill(); c.stroke(); for (const k of [0, 1, 2]) { c.fillStyle = INK; c.beginPath(); c.arc(-31, -68 + d + k * 19, 2.5, 0, 7); c.fill(); } c.fillStyle = '#b3a4c4'; c.beginPath(); c.roundRect(-32, -34 + d, 68, 28 - d, 13); c.fill(); c.stroke(); }
  else { c.fillStyle = '#9d8fae'; c.beginPath(); c.roundRect(-28, -28 + d / 2, 66, 24 - d / 2, 12); c.fill(); c.stroke(); c.fillStyle = INK; for (const k of [-20, 26]) c.fillRect(k, -5, 6, 5); }
  c.restore();
}
function woodChair(c: C2, x: number, y: number, way: number, high = 76, top = false) {
  const W = '#b98b5c', D = '#946b43'; c.save(); c.translate(x, y); c.scale(way, 1); c.lineWidth = 2.5; c.strokeStyle = INK; c.lineJoin = 'round';
  const bar = (a: number, b: number, w: number, h: number, f = W) => { c.fillStyle = f; c.beginPath(); c.rect(a, b, w, h); c.fill(); c.stroke(); };
  bar(-28, -high, 7, high, D); bar(21, -SEATS.seat, 7, SEATS.seat, D); for (let k = -high + 6; k < -SEATS.seat - 14; k += 16) bar(-26, k, 9, 7); bar(-30, -SEATS.seat, 60, 7);
  if (top) { c.fillStyle = '#e8c66a'; c.beginPath(); c.arc(-24.5, -high - 6, 6, 0, 7); c.fill(); c.stroke(); } c.restore();
}
function pot(c: C2, x: number, y: number, way: number, tip: number) {
  c.save(); c.translate(x, y); c.scale(way, 1); c.rotate(0.75 * tip); c.lineWidth = 3; c.strokeStyle = INK; c.lineJoin = 'round'; c.fillStyle = G.pot;
  c.beginPath(); c.moveTo(16, -2); c.lineTo(34, -16); c.lineTo(38, -11); c.lineTo(18, 10); c.closePath(); c.fill(); c.stroke(); c.beginPath(); c.arc(-22, 0, 10, 1.4, 4.9); c.stroke(); c.beginPath(); c.ellipse(0, 0, 22, 18, 0, 0, 7); c.fill(); c.stroke(); c.beginPath(); c.arc(0, -20, 4, 0, 7); c.fill(); c.stroke(); c.restore();
}
const quick = (k: Cup) => k.p.v >= 180;
/** HER FACES (W8-PITCH-1, the lead 12-29). `calm`: she looks at him and waits; `busy`: her eyes are on the pot; `glad`: he caught it, or he stays: eyes half shut, all of her smiles; `brave`: a cup broke: wide eyes, and a mouth as straight as she can hold it;
 * `polite`: "You'll be going, then": no smile, and she looks down at the chair, not at him; `oh`: he has sat down; `true`: the first real one */
export type Face = 'calm' | 'busy' | 'glad' | 'brave' | 'polite' | 'oh' | 'true';
export const faceOf = (g: Guardian): Face => { const r = g.round; if (r instanceof Sits) return r.k === 'sits' ? (into(g) < 1.9 ? 'oh' : 'true') : 'polite'; const q = r as Pours, w = g.word?.word.cue; if (!q.happy && (w === 'oh' || w?.startsWith('broke'))) return 'brave'; /* (her face goes with her words, however late they come) */ return q.happy ? 'glad' : q.hurt > 0 ? 'brave' : q.glad > 0 ? 'glad' : q.at ? 'busy' : 'calm'; };
/** the hostess behind her tables: huge, dark, much too friendly. `looks`: what her eyes are on */
function hostess(c: C2, x: number, y: number, looks: { x: number; y: number }, t: number, topY: number, arms: ReadonlyArray<readonly [number, number]>, face: Face) {
  const soft_ = face === 'glad' || face === 'true', droops = face === 'polite' ? 14 : face === 'brave' ? 6 : soft_ ? -10 : 0, still = face === 'brave' || face === 'oh' || face === 'polite', sway = soft_ ? 4 * Math.sin(t * 3) : 0; x += sway;
  c.strokeStyle = '#8c8c96'; c.lineWidth = 3; c.beginPath(); c.moveTo(x - sway, topY); c.lineTo(x, y - 60); c.stroke(); c.lineCap = 'round'; c.lineJoin = 'round';
  c.strokeStyle = G.her; c.lineWidth = 13; for (const s of [-1, 1]) for (const [k, up] of [[0, -46], [1, -12], [2, 30]] as const) { const w = (still ? 0.6 : 3) * Math.sin(t * 1.5 + k + s) + droops; c.beginPath(); c.moveTo(x + s * 50, y + k * 12 - 8); c.quadraticCurveTo(x + s * 118, y + up - 48 + w, x + s * (142 - k * 8), y + up + 40 + w * 0.6); c.stroke(); }
  c.lineWidth = 11; for (const [ax, ay] of arms) { const s = ax < x ? -1 : 1; c.beginPath(); c.moveTo(x + s * 44, y - 6); c.quadraticCurveTo(ax + s * 6, Math.min(y, ay) - 62, ax, ay); c.stroke(); }
  c.fillStyle = G.dark; c.beginPath(); c.ellipse(x, y - 46, 72, 58, 0, 0, 7); c.fill(); c.fillStyle = G.her; c.beginPath(); c.ellipse(x, y, 60, 48, 0, 0, 7); c.fill();
  const dx = Math.max(-1, Math.min(1, (looks.x - x) / 160)) * 6, dy = Math.max(-1, Math.min(1, (looks.y - y) / 120)) * 5, wide = face === 'brave' || face === 'oh' ? 1.18 : 1;
  // (eight of them: two great ones, and three small pairs over them)
  for (const [ex, ey, r0] of [[22, -8, 14], [43, -19, 7], [30, -31, 5], [12, -33, 4]] as const) for (const m of [-1, 1]) {
    const r = r0 * wide, X = x + m * ex, Y = y + ey; if (soft_) { c.strokeStyle = '#fffbe8'; c.lineWidth = Math.max(2, r0 * 0.3); }
    // (`true`: shut, and smiling themselves; `glad`: the lids half down)
    if (face === 'true') { c.beginPath(); c.arc(X, Y + r * 0.5, r * 0.85, Math.PI * 1.12, Math.PI * 1.88); c.stroke(); continue; }
    c.fillStyle = '#fffbe8'; c.beginPath(); c.arc(X, Y, r, 0, 7); c.fill(); c.fillStyle = INK; c.beginPath(); c.arc(X + (dx * r) / 14, Y + ((dy + (soft_ ? 3 : 0)) * r) / 14, r * (face === 'brave' ? 0.38 : 0.5), 0, 7); c.fill();
    const lid = face === 'glad' ? 0.95 : face === 'polite' ? 0.72 : face === 'busy' ? 0.45 : 0; if (lid) { c.fillStyle = G.dark; c.beginPath(); c.save(); c.beginPath(); c.arc(X, Y, r + 1, 0, 7); c.clip(); c.translate(X, Y); c.rotate(face === 'polite' ? m * 0.32 : 0); c.fillRect(-r * 1.6, -r * 2.2, r * 3.2, r * (1.2 + lid)); c.restore(); }
  }
  c.strokeStyle = '#fffbe8'; c.fillStyle = '#fffbe8'; c.lineWidth = 4; c.beginPath(); const M = y + 22;
  if (face === 'glad') { c.arc(x, M - 14, 25, 0.25, Math.PI - 0.25); c.stroke(); } else if (face === 'true') { c.moveTo(x - 24, M - 5); c.quadraticCurveTo(x, M + 1, x + 24, M - 5); c.quadraticCurveTo(x, M + 28, x - 24, M - 5); c.fill(); }
  else if (face === 'busy') { c.arc(x + dx, M - 6, 10, 0.5, Math.PI - 0.5); c.stroke(); } else if (face === 'calm') { c.arc(x, M - 12, 18, 0.45, Math.PI - 0.45); c.stroke(); }
  else if (face === 'brave') { c.moveTo(x - 17, M); for (let k = 1; k <= 8; k++) c.lineTo(x - 17 + k * 4.25, M + 1.6 * Math.sin(k * 1.6 + t * 9)); c.stroke(); } else if (face === 'polite') { c.moveTo(x - 13, M + 1); c.lineTo(x + 13, M + 1); c.stroke(); } else { c.ellipse(x, M + 1, 6, 8, 0, 0, 7); c.fill(); }
}
/** a table: legs, a pale top, a dark edge, and the end a cup is going to is plain to see */
function table(c: C2, y: number, /** a cup is on its way to that end, and how he shall see it: the lace there stirs (-1 left, 1 right) */ stir: ReadonlyArray<-1 | 1> = [], t = 0) {
  c.fillStyle = G.leg; for (const x of [TEA.left + 26, TEA.right - 36]) c.fillRect(x, y + TEA.thick, 10, y === TEA.tops[0] ? F - y - TEA.thick : 70); c.fillStyle = G.table; c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.roundRect(TEA.left, y, TEA.right - TEA.left, TEA.thick, 5); c.fill(); c.stroke();
  for (const e of [-1, 1] as const) { const x = e < 0 ? TEA.left + 4 : TEA.right - TEA.end + 4, W = TEA.end - 8, on = stir.includes(e), w = (k: number) => (on ? 5 * Math.sin(t * 11 - k * 1.3) : 0), h = on ? 28 : 24; c.fillStyle = on ? '#fff6d8' : G.cup; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y - 1); c.lineTo(x + W, y - 1); c.lineTo(x + W - 2 + w(0) * 0.5, y + h); for (let k = 0; k < 4; k++) c.quadraticCurveTo(x + W - 2 - (k + 0.5) * (W / 4 - 1) + w(k), y + h + 9, x + W - 2 - (k + 1) * (W / 4 - 1) + w(k + 1) * 0.5, y + h); c.closePath(); c.fill(); c.stroke(); }
}
/** what he has caught stands behind her, and so one can count */
function shelves(c: C2, need: number, wide: boolean, has: (n: number) => boolean) {
  const all = Array.from({ length: need }, (_, n) => shelf(n, need, wide)), half = wide ? 16 : 28;
  for (const row of wide ? [all.filter((q) => q.x < CX), all.filter((q) => q.x > CX)] : [all]) { if (!row.length) continue; const x0 = row[0].x - half, x1 = row.at(-1)!.x + half; c.fillStyle = G.leg; c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.rect(x0, row[0].y, x1 - x0, wide ? 7 : 10); c.fill(); c.stroke(); }
  all.forEach((q, n) => { if (has(n)) cup(c, q.x, q.y, q.k); else { c.strokeStyle = 'rgba(38,38,43,.35)'; c.lineWidth = 2; c.beginPath(); c.ellipse(q.x, q.y - 2, 10, 2.5, 0, 0, 7); c.stroke(); } });
}
/** ROUND THREE, and the end: the tables go up, a small one is laid for two, and the chairs come down on her threads */
const LAST = { goes: 0.9, tea: F - 50, half: 50 } as const, soft = (u: number) => { const k = Math.max(0, Math.min(1, u)); return k * k * (3 - 2 * k); };
function last(c: C2, layer: PieceLayer, host: PieceHost, g: Guardian, z: Sits) {
  if (layer !== 'world' || !z.side) return; const t = host.t, v = host.view, wide = v.w > v.h, H = hangs.get(g) ?? { x: CX, y: TEA.tops[2] - 70, t }, over = g.part === 'end' || g.part === 'over', e = into(g); H.x = CX; H.y += (F - 176 - H.y) * Math.min(1, (t - H.t) * 2.5); H.t = t; hangs.set(g, H);
  const need = g.needs[1], pours = over && e > 5.8 && e < 7.8, mine = z.x < CX ? CX - 40 : CX + 40, his = z.x < CX ? CX + 40 : CX - 40, top = v.y - 60, thread = (x: number, y: number) => { c.strokeStyle = '#8c8c96'; c.lineWidth = 2; c.beginPath(); c.moveTo(x, top); c.lineTo(x, y); c.stroke(); };
  shelves(c, need, wide, () => true); const face = faceOf(g); hostess(c, H.x, H.y, face === 'polite' ? { x: z.landed ? z.x : z.tall, y: F } : { x: host.player.x, y: host.player.y - 50 }, t, top, pours ? [[mine - z.faces * 46, LAST.tea - 62]] : [], face);
  TEA.tops.forEach((y, i) => { const u = soft((z.up - (2 - i) * 0.2) / LAST.goes); if (u < 1) { c.save(); c.translate(0, -(y - top + 80) * u); table(c, y); c.restore(); } });
  // (first the small table and the tall chair; then, after her word, the one for him)
  const a = soft((z.up - 1) / 0.8), drop = soft((z.t - SEATS.lands + SEATS.drops) / SEATS.drops), down = (u: number) => -(1 - u) * (F - top);
  if (a > 0) { c.save(); c.translate(0, down(a)); if (a < 1) thread(CX, LAST.tea); c.fillStyle = G.leg; c.fillRect(CX - 5, LAST.tea, 10, 50); c.fillRect(CX - 26, F - 7, 52, 7); c.fillStyle = G.table; c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.roundRect(CX - LAST.half, LAST.tea, 2 * LAST.half, 11, 5); c.fill(); c.stroke();
    cup(c, his, LAST.tea, 0.75, 0, t); if (over && e > 5.8 && e < 8.4) cup(c, mine, LAST.tea, 0.75, 0, e > 6.6 ? t : 0); if (!pours) pot(c, CX, LAST.tea - 17, z.faces, 0); if (a < 1) thread(z.tall, F - 128); woodChair(c, z.tall, F, -z.faces, 132, true); c.restore(); if (a >= 1) dusted(c, z, t, H); }
  if (drop > 0) { c.save(); c.translate(0, down(drop)); if (drop < 1) thread(z.x, F - 76); woodChair(c, z.x, F, z.faces); c.restore(); }
  if (pours) { const u = Math.min(1, (e - 5.8) / 0.5), px = mine - z.faces * 46; if (u >= 1) { c.strokeStyle = G.tea; c.lineWidth = 5; c.beginPath(); c.moveTo(px + z.faces * 26, LAST.tea - 44); c.quadraticCurveTo(mine, LAST.tea - 42, mine, LAST.tea - 14); c.stroke(); } pot(c, px, LAST.tea - 58, z.faces, u); }
  if (z.dot > 0) { const u = soft(z.dot / 1.1), x = z.x - z.faces * 25, y = F - 92; drawDotFrame(c, u < 1 ? flyFrame(t) : 'perch', x + (1 - u) * z.faces * 160, y - (1 - u) * 130, 0.5, z.faces); }
}
/** he does not get up: a napkin round his neck and a cushion in his back, and then she pours a cup right over his head */
function tucked(c: C2, S: SoftChair, t: number, her: { x: number; y: number }) {
  const u = soft((S.t - CHAIR.tucks) / 0.5), k = soft((S.t - CHAIR.pours) / 0.6), way = S.way, side = her.x < S.x ? -1 : 1, arm = (x: number, y: number) => { c.strokeStyle = G.her; c.lineWidth = 11; c.lineCap = 'round'; c.beginPath(); c.moveTo(her.x - side * 44, her.y - 6); c.quadraticCurveTo((her.x + x) / 2, Math.min(her.y, y) - 34, x, y); c.stroke(); };
  if (u > 0) { const y = S.y - 58 + 7; if (S.t < CHAIR.tucks + 1.1) arm(S.x + side * 12, y - 6); c.save(); c.translate(S.x + way * 4, y - (1 - u) * 40); c.fillStyle = G.cup; c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.moveTo(-17, 0); c.quadraticCurveTo(0, 8, 17, 0); c.lineTo(3, 27); c.lineTo(-3, 27); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#d9534a'; for (const q of [-7, 1, 8]) { c.beginPath(); c.arc(q, 9, 2, 0, 7); c.fill(); } c.restore(); }
  if (k > 0) { const x = S.x + way * 2, y = S.y - 126 - (1 - k) * 60, px = x + side * 30; arm(px, y - 34); cup(c, x, y + 14, 0.8, 0, t); if (k >= 1 && (S.t - CHAIR.pours) % 3 < 2) { c.strokeStyle = G.tea; c.lineWidth = 4; c.beginPath(); c.moveTo(px - side * 26, y - 22); c.quadraticCurveTo(x, y - 20, x, y - 6); c.stroke(); } pot(c, px, y - 36, -side, k); }
}
/** WHOSE CHAIR IT IS is seen, not said: she has dusted it every morning for nine years (the story). So it shines, a full cup stands before it, her duster hangs on its back; and while he makes up his mind she goes over it once more */
function dusted(c: C2, z: Sits, t: number, her: { x: number; y: number }) {
  const back = z.tall + z.faces * 24.5, w = z.k === 'stands' ? (z.t - 5) % 9 : -1, on = z.t > 5 && w >= 0 && w < 2.4, u = on ? Math.min(1, w / 0.4, (2.4 - w) / 0.4) : 0, side = z.faces, rest = { x: back + side * 6, y: F - 92 }, y = F - 118 + 74 * ((w - 0.4) / 1.6), at = on ? { x: rest.x + (back - rest.x) * u + 7 * Math.sin(w * 16) * u, y: rest.y + (Math.max(F - 118, Math.min(F - 44, y)) - rest.y) * u } : rest;
  if (on) { c.strokeStyle = G.her; c.lineWidth = 11; c.lineCap = 'round'; const s = her.x < at.x ? 1 : -1; c.beginPath(); c.moveTo(her.x + s * 44, her.y - 6); c.quadraticCurveTo(at.x + s * 26, her.y - 30, at.x, at.y - 20); c.stroke(); }
  c.strokeStyle = '#946b43'; c.lineWidth = 4; c.beginPath(); c.moveTo(at.x, at.y - 22); c.lineTo(at.x, at.y); c.stroke(); c.fillStyle = '#e9e2f2'; c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); for (let k = 0; k < 7; k++) { const a = 0.15 + (k * 2.84) / 6; c.lineTo(at.x + Math.cos(a) * 11, at.y + 4 + Math.sin(a) * 19); c.lineTo(at.x + Math.cos(a + 0.22) * 7, at.y + 4 + Math.sin(a + 0.22) * 13); } c.closePath(); c.fill(); c.stroke();
  // (and it shines)
  const g = (t % 3.2) / 0.7; if (g < 1) { const r = 9 * Math.sin(Math.PI * g); c.strokeStyle = '#fffbe8'; c.lineWidth = 2.5; c.beginPath(); for (const [a, b] of [[r, 0], [0, r]] as const) { c.moveTo(back - a, F - 138 - b); c.lineTo(back + a, F - 138 + b); } c.stroke(); }
}
/** where she hangs, eased: her own, one for each guardian */
const hangs = new WeakMap<Guardian, { x: number; y: number; t: number }>();
/** (through which table he is let, and how long still; and his thumb a step ago) */
const lets = new WeakMap<Guardian, { y: number; left: number; was: boolean; on: boolean; pulled: boolean; pushes: number }>();
/** THE SHELF: upright one, high over her; sideways there is no room over her, so two small ones, left and right of her. The n-th of them stands at x, on y, so big */
export const shelf = (n: number, need: number, wide: boolean): { x: number; y: number; k: number } => { if (!wide) return { x: CX + (n - (need - 1) / 2) * 40, y: SHELF, k: 0.9 }; const l = Math.ceil(need / 2), left = n < l, m = left ? l : need - l, i = left ? n : n - l; return { x: (left ? TEA.x0 + 62 : TEA.x1 - 62) + (i - (m - 1) / 2) * 29, y: TEA.tops[2] - 78, k: 0.68 }; };
/** how high her face is: always over the top table, never behind it (only her arm with the pot goes down) */
export const faceY = (wide: boolean, table: 0 | 1 | 2 | null): number => TEA.tops[2] - (wide ? 46 : 68) + (table === null ? 0 : (2 - table) * 4);
const H0 = (g: Guardian): { x: number; y: number } => hangs.get(g) ?? { x: CX, y: TEA.tops[2] - 70 };
/** the pot, and every cup: before him, for where she pours he stood in front of a new one and hid it (DIRECT-65, 12-29) */
function poured(c: C2, t: number, r: Pours, need: number, wide: boolean) {
    const at = r.at, from = at ? (at.way > 0 ? TEA.left : TEA.right) - at.way * 14 : 0, tip = at ? Math.min(1, Math.max(0, at.t - 0.35) / 0.3) : 0, place = (n: number) => shelf(n, need, wide);
    if (at) { const top = TEA.tops[at.p.table]; if (tip >= 1) { c.strokeStyle = G.tea; c.lineWidth = 5; c.beginPath(); c.moveTo(from + at.way * 20, top - 42); c.quadraticCurveTo(at.x, top - 40, at.x, top - 10); c.stroke(); } pot(c, from, top - 58, at.way, tip); }
    for (const k of r.cups) {
      if (k.phase === 'caught') { const u = Math.min(1, k.t / CUP.flies), P = place(Math.min(need - 1, k.n)); if (u < 1) cup(c, k.x + (P.x - k.x) * u, k.y + (P.y - k.y) * u - 70 * Math.sin(Math.PI * u), 1); }
      else if (k.phase === 'broken') { if (k.t < CUP.hot) { c.globalAlpha = 1 - k.t / CUP.hot; c.fillStyle = G.tea; c.beginPath(); c.ellipse(k.x, F, 34, 6, 0, 0, 7); c.fill(); c.fillStyle = G.cup; c.strokeStyle = INK; c.lineWidth = 2; for (let i = 0; i < 5; i++) { const a = -0.4 - i * 0.58, d = 16 + 60 * k.t; c.save(); c.translate(k.x + Math.cos(a) * d, F - 8 + Math.sin(a) * d * 0.7 + 60 * k.t * k.t); c.rotate(i + k.t * 6); c.beginPath(); c.moveTo(-6, 5); c.lineTo(0, -7); c.lineTo(7, 4); c.closePath(); c.fill(); c.stroke(); c.restore(); } c.globalAlpha = 1; } }
      else if (k.phase === 'teeters') cup(c, k.x + k.way * 6, k.y, 1, k.way * (0.22 + 0.2 * Math.sin(k.t * 20)), t, quick(k));
      else if (k.phase === 'falls') cup(c, k.x, k.y, 1, k.way * (0.5 + k.t * 5), 0, quick(k)); else { if (quick(k) && k.phase === 'slides') { c.strokeStyle = 'rgba(255,251,232,.7)'; c.lineWidth = 3; for (const [d, l] of [[-8, 26], [-20, 38]] as const) { c.beginPath(); c.moveTo(k.x - k.way * 24, k.y + d); c.lineTo(k.x - k.way * (24 + l), k.y + d); c.stroke(); } } cup(c, k.x, k.y, 1, 0, t, quick(k)); }
    }
}
export const HOSTESS: GuardianCast = {
  rounds: (row, easy) => { warmDot(); return row.rounds.map((_, i) => (i === 2 ? new Sits(easy) : new Pours((easy ? POURS.easy : POURS.normal)[i], easy, i > 0))); },
  mouth: (g) => { const H = hangs.get(g) ?? { x: CX, y: TEA.tops[2] - 70 }; return { x: H.x, y: H.y - 108, /* (beside her, and high: under it lies the end she pours at) */ head: { x0: H.x - 74, x1: H.x + 74, y: H.y - (seated(g) ? 20 : 78) } }; },
  // (sideways as near as it goes: the box is what `near` can hold, bossCamera.ts nearHolds; under the hearts there is still room for her, the shelves and him on the top table)
  look: (_g, _p, v) => (v.w > v.h ? { x0: TEA.x0, x1: TEA.x1, y0: F - 239, y1: F + 26, near: true, still: 'both', rate: 3 } : /* (the frame keeps 40 px more round its box, bossCamera.ts: so all of the room is just in) */ { x0: TEA.x0 + 38, x1: TEA.x1 - 38, y0: SHELF - 34, y1: F + 40, wide: 1.9, still: 'both', foot: 0.66, rate: 3 }),
  tugs: true, unstruck: true,
  // (round two, on Normal: a heart lies on the lowest table, on his way; it is for who has lost one)
  // (a pull down lets him through the table he stands on; the lowest too, on to the floor)
  steps(dt, host, g) {
    const p = host.player, L = lets.get(g) ?? { y: 0, left: 0, was: false, on: false, pulled: false, pushes: 0 }; lets.set(g, L); const pull = !!host.tug, G = host.glass?.(), r = g.round;
    if (r instanceof Pours && ((G?.on && (!L.on || (G.pushes && G.pushes !== L.pushes))) || host.flick || pull)) r.touched = true; if (r instanceof Pours) r.pulled = L.pulled; L.on = !!G?.on; L.pushes = G?.pushes ?? 0;
    // (the last round: the tables are cleared away)
    if (r instanceof Sits) { for (const f of host.platforms) if (f.width === TEA.right - TEA.left && TEA.tops.some((k) => k === f.y)) f.broken = true; return; }
    if (pull && !L.was && p.grounded && g.part !== 'end') { const on = TEA.tops.find((y) => Math.abs(p.y - y) < 6); if (on !== undefined) { L.y = on; L.left = 0.3; L.pulled = true; } }
    if (r instanceof Pours && r.chairs && !r.easy && !r.gift.taken && p.hp < p.maxHp && Math.abs(p.x - r.gift.x) < 34 && p.y <= r.gift.y + 40 && p.y > r.gift.y - 24) { r.gift.taken = true; p.hp++; sound.playHeartPickup(); }
    L.was = pull; if (L.left > 0) L.left -= dt; for (const f of host.platforms) { const y = TEA.tops.find((k) => k === f.y); if (y !== undefined && f.width === TEA.right - TEA.left) f.broken = L.left > 0 && y === L.y; }
  },
  draw(c: C2, layer: PieceLayer, host, g) {
    const t = host.t, v = host.view, z = seated(g); if (z) { last(c, layer, host, g, z); return; } const r = g.round as Pours, S = r.chair;
    if (layer === 'front') poured(c, t, r, g.need, v.w > v.h);
    if (layer === 'front' && S?.k === 'has') { softChair(c, S.x, S.y, S.way, 1, true); tucked(c, S, t, H0(g)); }
    if (layer !== 'world') return;
    const at = r.at, wide = v.w > v.h, H = hangs.get(g) ?? { x: CX, y: TEA.tops[2] - 70, t }, to = faceY(wide, at ? at.p.table : null), face = faceOf(g); H.x += (CX - (at ? at.way * 24 : 0) - H.x) * Math.min(1, (t - H.t) * 6); H.y += (to - H.y) * Math.min(1, (t - H.t) * 7); H.t = t; hangs.set(g, H);
    const need = g.need, flying = (n: number) => r.cups.some((k) => k.phase === 'caught' && k.n === n && k.t < CUP.flies), place = (n: number) => shelf(n, need, wide); shelves(c, need, wide, (n) => n < g.have && !flying(n));
    const arms: Array<[number, number]> = [], from = at ? (at.way > 0 ? TEA.left : TEA.right) - at.way * 14 : 0, tip = at ? Math.min(1, Math.max(0, at.t - 0.35) / 0.3) : 0; if (at) arms.push([from, TEA.tops[at.p.table] - 62]);
    // (and for the first half of its way her arm goes with it: hers still)
    for (const k of r.cups) if (k.phase === 'slides' && !k.p.lost && r.way(k) < CUP.hers) arms.push([k.x - k.way * 24, k.y - 16]);
    hostess(c, H.x, H.y, face === 'busy' ? { x: from, y: TEA.tops[at!.p.table] - 40 } : face === 'brave' ? { x: r.cups.find((k) => k.phase === 'broken')?.x ?? host.player.x, y: F } : { x: host.player.x, y: host.player.y - 50 }, t, v.y - 60, arms, face);
    TEA.tops.forEach((y, i) => table(c, y, r.cups.filter((k) => k.p.table === i && (k.phase === 'tips' || k.phase === 'slides' || k.phase === 'teeters')).map((k) => k.way), t));
    // THE WAY DOWN, without a word: beside him she takes the cloth's corner and draws it down through the table to the next one, twice, and again
    if (r.over > CUP.shows) { const p = host.player, u = ((r.over - CUP.shows) % 1.5) / 1.5, d = u < 0.6 ? soft(u / 0.6) : u < 0.8 ? 1 : 1 - soft((u - 0.8) / 0.2), side = p.x > CX ? -1 : 1, x = p.x + side * 52, y = p.y, end = y + 8 + 58 * d; c.strokeStyle = G.her; c.lineWidth = 11; c.lineCap = 'round'; c.beginPath(); c.moveTo(x + side * 34, y - 46); c.quadraticCurveTo(x + side * 6, y - 40 + 20 * d, x, end - 6); c.stroke();
      c.fillStyle = G.cup; c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.moveTo(x - 24, y); c.lineTo(x + 24, y); c.lineTo(x + 7, end); c.quadraticCurveTo(x, end + 7, x - 7, end); c.closePath(); c.fill(); c.stroke(); }
    if (r.chairs && !r.easy && !r.gift.taken) heart(c, r.gift.x, r.gift.y + 3 * Math.sin(t * 3), 1);
    if (S) { const hop = S.k === 'has' ? 0 : 5 * Math.abs(Math.sin(S.t * 14)); if (S.k === 'goes') c.globalAlpha = Math.max(0, 1 - S.t / CHAIR.goes); softChair(c, S.x, S.y - hop, S.way, S.k === 'has' ? 1 : 0); c.globalAlpha = 1; }
  },
  // (in a chair he sits: soft, and he is deep in it; on the wooden one bolt upright, and once he wiggles, out of habit; at the last with his cup)
  hero(c, host, g) {
    const z = seated(g), r = g.round, p = host.player, S = r instanceof Pours ? r.chair : null, sunk = S?.k === 'has'; if (!sunk && !(z && (z.k === 'sits' || z.k === 'turns'))) return false;
    const e = z ? into(g) : 0, wig = e > 2.5 && e < 3.3 ? 0.11 * Math.sin(e * 34) : 0, f = z ? z.faces : S!.way; c.save(); c.translate(p.x, p.y + (sunk ? 9 : 3)); c.scale(f, 1); c.rotate(wig + (sunk ? -0.12 + (S && S.t > CHAIR.calls ? 0.09 * Math.sin(host.t * 22) * Math.max(0, Math.sin(host.t * 1.9)) : 0) + 0.03 * Math.sin(host.t * 2) : 0)); const did = heroStill(c, 'duck', false); if (e > 8.4) cup(c, 26, -26, 0.75, 0, host.t); c.restore(); return did;
  },
  hears(e, host, g) {
    if (e.what === 'word' && e.word.cue === 'oh') sound.playStoneSigh();
    if (e.what === 'got') sound.playRoadStep([0, 2, 4, 7, 9, 12][Math.min(5, g.have - 1)]); else if (e.what === 'miss') { sound.playStoneSigh(); if (e.cost === 'heart') host.shake(0.15); } else if (e.what === 'won') sound.playRoadStep(12);
  },
  knows(g: Guardian, h: GuardHim): GuardDoes {
    if (g.part !== 'plays') return { off: true }; const z = seated(g); if (z) return !z.landed || Math.abs(z.x - h.x) < 50 ? {} : { goes: z.x > h.x ? 1 : -1 };
    const r = g.round as Pours, k = r.open[0]; if (r.holds) return { jump: true }; if (!k) return {};
    const top = TEA.tops[k.p.table], below = h.y > top + 40, above = h.y < top - 40, in_ = h.x > TEA.left + 6 && h.x < TEA.right - 6, goes = (d: number): GuardDoes => (Math.abs(d) < 12 ? {} : { goes: d > 0 ? 1 : -1 }), end = k.way > 0 ? TEA.right - 24 : TEA.left + 24;
    if (!h.grounded) return goes(end - h.x); if (below) return in_ ? { jump: true } : goes(CX - h.x); if (above) return { pull: true }; return goes(end - h.x);
  },
};
GUARDIANS.hostess = HOSTESS;

const start = { start: TEA.right - 30, floor: TEA.tops[1], room: { x0: TEA.x0 - 10, x1: TEA.x1 + 10 } };
export const TEA_ROW: GuardianRow = {
  cast: 'hostess', name: 'Tarantula Queen', need: 5, easyNeed: 4, rounds: [{ ...start }, { ...start, need: 7, easyNeed: 5, comes: 'stays' }, { ...start, start: CX, floor: F, need: 1, easyNeed: 1, comes: 'stays' }], seam: { secs: 1.6 },
  // (the words: W8-PITCH-1's, reference/design/v2/w5-10.md, 12-29)
  words: [
    { when: 'opens', round: 0, who: 'Dot', text: 'Catch it! That\'s her best china!' }, { when: 'cue', cue: 'oh', round: 0, text: 'Oh.' }, { when: 'cue', cue: 'first', round: 0, text: 'Oh, you caught it, darling.' }, { when: 'help', round: 0, who: 'Dot', text: 'Go where the cup is going!' },
    { when: 'cue', cue: 'broke 1', text: 'That was Grandmother\'s.' }, { when: 'cue', cue: 'broke 2', text: 'So was that.' }, { when: 'cue', cue: 'broke 3', text: 'They were all Grandmother\'s.' }, { when: 'cue', cue: 'stays', text: 'Do stay, darling.' }, { when: 'cue', cue: 'there', text: 'There.' }, { when: 'cue', cue: 'comfy', who: 'Dot', text: 'Too comfy! Hop out!' }, { when: 'cue', cue: 'soon', text: 'So soon?' },
    { when: 'opens', round: 1, text: 'Everybody at once. It was always like that.' }, { when: 'help', round: 1, who: 'Dot', text: 'The quick one first!' }, { when: 'cue', cue: 'chair', round: 1, who: 'Dot', text: 'Don\'t wait there! A chair!' },
    { when: 'given', text: 'I\'ll hold that one for you.' }, { when: 'opens', round: 2, text: 'That was the last cup. You\'ll be going, then.' }, { when: 'cue', cue: 'sit', round: 2, who: 'Dot', text: 'Pokey. Sit.' }, { when: 'help', round: 2, who: 'Dot', text: 'That one is only wood.' },
    { when: 'cue', cue: 'tall', round: 2, text: 'Not that one, darling. That one is taken.' }, { when: 'cue', cue: 'nearer', round: 2, text: '...If you like, darling.' }, { when: 'cue', cue: 'first', round: 2, who: 'Dot', text: 'I\'ll go first.' },
    { when: 'end', at: 0.5, text: '...Oh.' }, { when: 'end', at: 3.2, text: 'It\'s only a chair, darling.' }, { when: 'end', at: 6.4, text: 'Nine years, and it still pours.' },
  ],
  end: { moments: [[2.5, 'wiggles'], [5.8, 'pours'], [8.4, 'drinks']], lasts: 9.8 }, won: 'ANOTHER CUP?',
};
const plank = (y: number): Floor => ({ x0: TEA.left, x1: TEA.right, y, thin: TEA.thick }) as Floor, block = (x0: number, x1: number, y: number, thick: number): Floor => ({ x0, x1, y, thick }) as Floor, W = TEA.x0 + TEA.x1;
export const teaLayout = (_s: Setting): DirectLayout => ({ width: W, height: F + 420, spawn: { x: TEA.right - 30, floor: TEA.tops[1] }, exit: { x: W - 20, floor: -900 }, gray: 'night', ownLight: true, beats: [{ name: 'her table', x0: 0, x1: W, floors: [block(0, W, F, 420), block(0, TEA.x0, 60, F - 60), block(TEA.x1, W, 60, F - 60), ...TEA.tops.map(plank)], guardian: TEA_ROW }] });
