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
import { drawHand, drawParlour, drawQueen, drawTable, loadTeaArt, put, shade, thread, type Face } from '../teaArt.ts';
import { GUARDIANS, type Guardian, type GuardDoes, type GuardHim, type GuardianCast, type GuardianRow, type GuardRound, type GuardTell } from '../guardian.ts';
import type { PieceHost, PieceLayer } from '../stagePiece.types.ts';
import type { DirectLayout, Floor, Setting } from './lay.ts';

export const TEA_TOY = '5-46';
const F = 900;
const CX = 292;
/** HER TABLES ARE AS LONG AS THE PICTURE LETS THEM BE (the lead, 12-29): so far from the middle to an end, upright and sideways. A cup is as long on its way on the one as on the other (`k`), so it is one game. `now`: the one that stands (HOSTESS.steps fits them, whichever way the phone is held) */
export const SPANS = { up: 190, side: 232, /** from a table's end to the wall */ past: 40 } as const;
const span = { now: SPANS.up as number }, bounds = { x0: CX - SPANS.up - 50, x1: CX + SPANS.up + 50 };
/** the room, the tables from end to end, their tops (0 the lowest). Upright 460 px of the world across, all of it on the screen */
export const TEA = { get left() { return CX - span.now; }, get right() { return CX + span.now; }, get x0() { return CX - span.now - SPANS.past; }, get x1() { return CX + span.now + SPANS.past; }, /** so much quicker a cup is than its number */ get k() { return span.now / SPANS.up; }, /** (84 apart: one hop rises 98, so a flick is a table with room to spare, and no stool is needed) */ tops: [F - 48, F - 132, F - 216] as const, thick: 14, /** a cup is so wide and high; he has it so near (px), and with his feet so far over the table's top */ cup: { w: 38, h: 33, /** (his body's half, and 30 px beyond it) */ near: 52, over: 66, /** his height */ him: 89 }, /** the last so many px of a table, where the lace lies: there it is going */ end: 80 } as const;
export interface Pour { table: 0 | 1 | 2; /** px/s */ v: number; /** with the one before: so long after that one was tipped (s); unset: when nothing is on its way any more */ with?: number; /** the first he can have: it comes to him */ to?: true; /** her great mug, after a broken one: slow, and it stands long on the edge; always the same, and one sees that it is another (no hidden help: the lead's page, 12-30) */ great?: true; /** the very first: gone before he can be there. It breaks, she says "Oh.", and it counts for nothing */ lost?: true }
const q = (table: 0 | 1 | 2, v: number, w?: number): Pour => ({ table, v: Math.round(v * 0.87), ...(w === undefined ? {} : { with: w }) });
/** what she pours, round by round, from the beginning again when it is through (but for the first, `lost`: once) */
export const POURS: { normal: readonly (readonly Pour[])[]; easy: readonly (readonly Pour[])[] } = {
  normal: [
    [{ ...q(2, 1500), lost: true }, { ...q(1, 150), to: true }, q(2, 160), q(0, 175), q(1, 205), q(2, 190), q(0, 195), q(1, 230), q(2, 210)],
    // (pairs: a slow one and a quick one over it, or a quick one and a slow one after it; the quick one first is always enough for both, teaToy.test.ts)
    [q(1, 110), q(2, 245, 0.9), q(0, 110), q(1, 245, 0.8), q(2, 235), q(1, 115, 0.9), q(1, 110), q(0, 255, 0.8), q(0, 235), q(1, 115, 0.8), q(2, 115), q(1, 255, 0.8)],
  ],
  easy: [
    [{ ...q(2, 1500), lost: true }, { ...q(1, 125), to: true }, q(2, 125), q(1, 155), q(0, 135), q(1, 160), q(2, 140)],
    [q(1, 85), q(2, 185, 1), q(1, 160), q(0, 90, 1.6), q(2, 85), q(1, 185, 1), q(0, 160), q(1, 90, 1.6)],
  ],
};
export const MUG = { v: 105, easy: 90, teeters: 1.5, easyTeeters: 1.9 } as const;
export const CUP = { /** she lets herself down and tips: so long before it slides (s) */ tips: 1, easyTips: 1.3, /** at the far end it teeters (s) */ teeters: 0.6, easyTeeters: 1, /** the first slow bit of its way (s) */ starts: 0.35, falls: 1500, /** broken: it lies there so long (s) */ hot: 1, /** from one to the next (s); and by so much less for each one caught in a row, at the least */ gap: 0.9, less: 0.12, least: 0.35, /** a caught one flies to the shelf (s) */ flies: 0.5, /** no touch for so long, and she pours no more: she is happy, he stays; and says so (s). Who waits where a cup is going is not doing nothing */ happy: 2.5, says: 4, /** her arm goes with it for so much of its way: hers till then, and nobody has it (a share). Then whoever touches it has it, wherever that is */ hers: 0.5,  /** (round one, from the third on) he stands where it is going: she pours the next already, if he then has so long to spare (s) */ spare: 2, easySpare: 3, /** he stands over the table he is wanted on for so long, and has never pulled: Dot says it (s) */ shows: 1 } as const;
export interface Cup { p: Pour; /** it slides that way */ way: 1 | -1; x: number; y: number; vy: number; phase: 'tips' | 'slides' | 'teeters' | 'falls' | 'broken' | 'caught'; t: number; /** the shelf's place it flies to */ n: number }

/** THE SOFT CHAIR. `idle`: no touch at all for so long, and it comes, and has him (s); `waits`: he only stands at one end of a table and no cup is coming to it (rounds with chairs; `easyWaits`). It comes along behind him and stops a hand's breadth away */
export const CHAIR = { /** it has him: she tucks him in; she pours a cup right over him; Dot has had enough (s) */ tucks: 5, pours: 10, calls: 12, /** ... but the first one lets him go by itself */ lets: 13.5, idle: [6, 8], waits: [2.2, 3.8], easyWaits: [3.4, 5.4], /** it is there in so long (s), and stops so far from him (px) */ runs: 0.9, near: 58, /** the seat over its floor (px); it slides away again in so long (s), and he hops out so fast */ seat: 26, goes: 0.5, hop: 330 } as const;
export type SoftChair = { x: number; y: number; from: number; way: 1 | -1; k: 'comes' | 'has' | 'goes'; t: number };
export class Pours implements GuardRound {
  cups: Cup[] = []; t = 0; row = 0; caught = 0; broke = 0; private shards = 0; /** he has done nothing for so long (s) */ still = 0; /** the next of what she pours */ k = 0; private rest = 0.2; /** glad of a catch, hurt by a broken one: so long still (s) */ glad = 0; hurt = 0; /** he stands over the table he is wanted on: so long (s). `pulled`: he knows the way down */ over = 0; pulled = false; /** one has just broken: the next comes alone, in her great mug, till he has one again */ careful = false;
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
    if (!this.chairs || !end || !h.grounded || Math.abs(h.x - this.campsAt) > 34 || this.waits(h) || this.above(h)) { this.camps = 0; this.campsAt = h.x; } else this.camps += dt;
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
  /** those he can still have, the most pressing first (never the one that slips) */
  get open(): Cup[] { return this.cups.filter((c) => !c.p.lost && (c.phase === 'tips' || c.phase === 'slides' || c.phase === 'teeters')).sort((a, b) => this.left(a) - this.left(b)); }
  /** so long it stands on the edge (s) */
  teeters(p: Pour) { return p.great ? (this.easy ? MUG.easyTeeters : MUG.teeters) : this.easy ? CUP.easyTeeters : CUP.teeters; }
  /** he stands over the place where one of them is going, on a higher table: he wants to help, and is not doing nothing (W8-PITCH-1, 12-29) */
  above(h: GuardHim) { return h.grounded && this.open.some((c) => Math.abs((c.way > 0 ? TEA.right : TEA.left) - h.x) < TEA.end + 20 && h.y < TEA.tops[c.p.table] - 40); }
  /** its share of the way */
  way(c: Cup) { return Math.abs(c.x - (c.way > 0 ? TEA.left : TEA.right)) / (TEA.right - TEA.left); }
  /** WHOEVER TOUCHES IT HAS IT (the lead, 12-29): on its own table, in a jump with his head or paws, and one that falls from below. Not through a table he only stands under; and not while it is hers */
  touches(c: Cup, h: GuardHim): boolean {
    if (c.phase !== 'slides' && c.phase !== 'teeters' && c.phase !== 'falls') return false; if (c.phase === 'slides' && this.way(c) < CUP.hers) return false; if (Math.abs(h.x - c.x) >= TEA.cup.near) return false;
    if (c.p.lost) return false; const body = c.y > h.y - TEA.cup.him - 8 && c.y - TEA.cup.h < h.y + 8; return c.phase === 'falls' || !h.grounded ? body : h.y <= TEA.tops[c.p.table] + 4 && h.y > TEA.tops[c.p.table] - TEA.cup.over;
  }
  /** s till it falls */
  left(c: Cup): number { const far = c.way > 0 ? TEA.right : TEA.left, T = this.teeters(c.p); return c.phase === 'teeters' ? T - c.t : T + Math.abs(far - c.x) / (c.p.v * TEA.k) + (c.phase === 'tips' ? (this.easy ? CUP.easyTips : CUP.tips) - c.t : 0); }
  /** a heart, in round two (HOSTESS.steps); once taken it does not come again, not after a lost life either */
  readonly gift = { x: CX, y: TEA.tops[0] - 34, taken: false };
  get happy() { return this.still > CUP.happy || this.holds; }
  get glows() { return this.cups.some((c) => c.phase === 'teeters') ? 1 : 0; }
  /** he waits where one of them is going */
  waits(h: GuardHim) { return this.open.some((c) => Math.abs((c.way > 0 ? TEA.right : TEA.left) - h.x) < TEA.end && Math.abs(h.y - TEA.tops[c.p.table]) < 6); }
  /** THE FIRST ONE, before the round begins (HOSTESS.steps): with far too much swing, off the table before anybody can move, and it breaks as the round begins and she says "Oh." Nobody is at fault */
  slips(dt: number) {
    const p = this.pours[0]; if (!p.lost || (this.k > 0 && !this.cups.some((c) => c.p.lost))) return; if (!this.cups.length) { this.k = 1; this.cups.push({ p, way: -1, x: TEA.right - 14, y: TEA.tops[p.table], vy: 0, phase: 'slides', t: 0, n: 0 }); } const c = this.cups[0]; if (c.phase === 'broken') return;
    if (c.phase === 'slides') { c.x -= p.v * TEA.k * dt; if (c.x <= TEA.left - 16) { c.x = TEA.left - 16; c.phase = 'falls'; } } else { c.vy += CUP.falls * dt; c.y += c.vy * dt; if (c.y >= F) { c.y = F; c.phase = 'broken'; c.t = 0; this.hurt = 2.2; this.slipped = true; } }
  }
  /** (for the sound of it) */
  slipped = false;
  rests(dt: number) { this.glad = Math.max(0, this.glad - dt); this.hurt = Math.max(0, this.hurt - dt); if (this.chair && this.chair.k !== 'has') this.chair = null; for (const c of this.cups) if (c.phase === 'caught' || c.phase === 'broken') c.t += dt; else if (c.phase === 'tips') { c.phase = 'broken'; c.t = 9; } this.cups = this.cups.filter((c) => c.t < 2); }
  step(dt: number, h: GuardHim, tell: GuardTell) {
    this.t += dt; if (this.holds) this.still += dt; else if (h.thumb || !h.grounded || this.waits(h) || this.above(h) || !this.k) this.still = 0; else this.still += dt; if (this.still > CUP.says) tell.cue('stays'); this.chairStep(dt, h, tell); this.glad = Math.max(0, this.glad - dt); this.hurt = Math.max(0, this.hurt - dt);
    const O = this.open[0]; this.over = O && !O.p.lost && !this.pulled && h.grounded && TEA.tops.some((y) => Math.abs(h.y - y) < 6) && h.y < TEA.tops[O.p.table] - 40 ? this.over + dt : 0; if (this.over > CUP.shows) tell.cue('pull'); const way = () => this.cups.filter((c) => c.phase !== 'caught' && c.phase !== 'broken');
    const next = this.pours[this.k % this.pours.length], last = this.cups.at(-1), on = way();
    if (this.happy) { /* (she only looks) */ }
    else if (next.with !== undefined && !this.careful && on.length === 1 && last && on[0] === last) { if (last.phase !== 'tips' || last.t >= next.with) if (this.t - this.tipped >= next.with) this.pour(next, h); }
    // (he stands there already: she need not see him wait, W8-PITCH-1 12-29. All four hands had the fifth cup at the same second)
    else if (!this.chairs && this.k >= 3 && next.with === undefined && on.length === 1 && on[0].phase === 'slides' && this.waits(h) && h.grounded && Math.abs(h.vx) < 20 && this.spare(on[0], next) >= (this.easy ? CUP.easySpare : CUP.spare)) this.pour(next, h);
    else if (!on.length && (this.rest -= dt) <= 0) { if (this.pours[0].lost && this.k === 1) tell.cue('china'); this.pour(next, h); }
    for (const c of this.cups) {
      if (c.p.lost) { if (c.phase === 'broken') c.t += dt; else this.slips(dt); continue; } /* (the first one: it is nobody's) */
      c.t += dt; const top = TEA.tops[c.p.table], far = c.way > 0 ? TEA.right : TEA.left;
      if (c.phase === 'tips' && c.t >= (this.easy ? CUP.easyTips : CUP.tips)) { c.phase = 'slides'; c.t = 0; }
      else if (c.phase === 'slides') { c.x += c.way * c.p.v * TEA.k * Math.min(1, 0.35 + c.t / CUP.starts) * dt; if ((c.x - far) * c.way >= 0) { c.x = far; c.phase = 'teeters'; c.t = 0; } }
      else if (c.phase === 'teeters' && c.t >= this.teeters(c.p)) { c.phase = 'falls'; c.t = 0; c.x = far + c.way * 16; }
      else if (c.phase === 'falls') { c.vy += CUP.falls * dt; c.y += c.vy * dt; if (c.y >= F) { c.y = F; c.phase = 'broken'; c.t = 0; this.hurt = 2.2; this.row = 0; this.broke++; this.settle(); this.careful = true; tell.missed(c.x, this.happy); /* (it was Grandmother's: on Normal it costs a heart, the lead 12-29; but for the frame's own mercies, and never him who does nothing or sits) */ if (!this.happy) tell.cue(`broke ${Math.min(3, ++this.shards)}`); /* (never from a smiling face) */ continue; } }
      // (he is there: he has it. On the table he stands on or comes down to, from the moment it is on it)
      if (this.touches(c, h)) { c.phase = 'caught'; c.t = 0; c.n = this.caught++; this.row++; this.settle(); this.careful = false; this.glad = 1.3; tell.got(); if (this.caught === 1) tell.cue('first'); }
    }
    this.cups = this.cups.filter((c) => !((c.phase === 'broken' || c.phase === 'caught') && c.t > 1.2));
  }
  private tipped = 0;
  /** were it poured now: so long from the one he waits for to its fall (s) */
  private spare(on: Cup, next: Pour) { return (this.easy ? CUP.easyTips : CUP.tips) + this.teeters(next) + (TEA.right - TEA.left) / (next.v * TEA.k) - Math.max(0, this.left(on) - this.teeters(on.p)); }
  private settle() { this.rest = Math.max(CUP.least, CUP.gap - CUP.less * this.row); }
  private pour(q0: Pour, h: GuardHim) {
    const p: Pour = this.careful ? { table: q0.table, v: this.easy ? MUG.easy : MUG.v, great: true } : q0;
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
const INK = '#2a1a1c', G = { tea: '#ce7a3e' };
const SHELF = TEA.tops[2] - 286;
/** a quick one is slim and has a red band; a slow one is round, with blue flowers */
function cup(c: C2, x: number, y: number, k = 1, tilt = 0, steam = 0, kind: 'cup' | 'quick' | 'great' = 'cup') {
  put(c, kind, x, y + 1, 1, k, tilt); const h = (kind === 'great' ? 40 : 30) * k;
  if (steam) { c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 2.2; c.lineCap = 'round'; for (const d of [-9, 2]) { c.beginPath(); c.moveTo(x + d * k, y - h - 3); c.quadraticCurveTo(x + d * k + 5 * Math.sin(steam * 5 + d), y - h - 11, x + d * k, y - h - 19); c.stroke(); } }
}
/** her pot, its spout to `way` */
const pot = (c: C2, x: number, y: number, way: number, tip: number) => put(c, 'pot', x, y, way, 1, 0.62 * tip * way);
function heart(c: C2, x: number, y: number, k: number) { c.save(); c.translate(x, y); c.scale(k, k); c.fillStyle = '#e5484d'; c.strokeStyle = INK; c.lineWidth = 3; c.lineJoin = 'round'; c.beginPath(); c.moveTo(0, 14); c.bezierCurveTo(-24, -3, -15, -19, 0, -7); c.bezierCurveTo(15, -19, 24, -3, 0, 14); c.closePath(); c.fill(); c.stroke(); c.fillStyle = 'rgba(255,255,255,.75)'; c.beginPath(); c.ellipse(-8, -5, 3.4, 2.4, -0.6, 0, 7); c.fill(); c.restore(); }
const quick = (k: Cup) => k.p.v >= 180, kindOf = (k: Cup) => (k.p.great ? 'great' : quick(k) ? 'quick' : 'cup');
/** HER FACES (W8-PITCH-1, the lead 12-29). `calm`: she looks at him and waits; `busy`: her eyes are on the pot; `glad`: he caught it, or he stays: eyes half shut, all of her smiles; `brave`: a cup broke: wide eyes, and a mouth as straight as she can hold it;
 * `polite`: "You'll be going, then": no smile, and she looks down at the chair, not at him; `oh`: he has sat down; `true`: the first real one */
export const faceOf = (g: Guardian): Face => { const r = g.round; if (r instanceof Sits) return r.k === 'sits' ? (into(g) < 2.2 ? 'oh' : 'true') : 'polite'; const q = r as Pours, w = g.word?.word.cue; if (!q.happy && ((g.word?.word.when === 'opens' && g.i === 0) || w?.startsWith('broke'))) return 'brave'; /* (her face goes with her words, however late they come) */ return q.happy ? 'glad' : q.hurt > 0 ? 'brave' : q.glad > 0 ? 'glad' : q.at ? 'busy' : 'calm'; };
/** what he has caught stands behind her, and so one can count */
function shelves(c: C2, need: number, wide: boolean, top: number, has: (n: number) => boolean) {
  const all = Array.from({ length: need }, (_, n) => shelf(n, need, wide)), half = wide ? 18 : 26;
  // (they hang on her own threads)
  for (const row of wide ? [all.filter((q) => q.x < CX), all.filter((q) => q.x > CX)] : [all]) { if (!row.length) continue; const x0 = row[0].x - half, x1 = row.at(-1)!.x + half; thread(c, x0 + 7, top, row[0].y + 2); thread(c, x1 - 7, top, row[0].y + 2); c.save(); c.translate(x0, row[0].y); c.scale((x1 - x0) / 120, 1); put(c, 'shelf', 0, 0); c.restore(); }
  all.forEach((q, n) => { if (has(n)) cup(c, q.x, q.y, q.k); else shade(c, q.x, q.y + 1, 11, 0.5, 0.3); });
}
/** ROUND THREE, and the end: the tables go up, a small one is laid for two, and the chairs come down on her threads */
const LAST = { goes: 0.9, tea: F - 48, /** he sits, and so long after that the General's iron goes out (s) */ out: 1.1 } as const, soft = (u: number) => { const k = Math.max(0, Math.min(1, u)); return k * k * (3 - 2 * k); };
/** how the General's iron glows on her: dull red; out as he sits, after her "...Oh."; and in the very last picture faintly there again (the lead, 12-30: it never comes off before World 10) */
export const glowOf = (g: Guardian, t = 0): number => { const e = into(g), on = 0.7 + 0.25 * Math.sin(t * 1.6); return e < LAST.out ? on : e < 8.8 ? on * Math.max(0, 1 - (e - LAST.out) / 0.5) : 0.34 * Math.min(1, (e - 8.8) / 0.9); };
function last(c: C2, layer: PieceLayer, host: PieceHost, g: Guardian, z: Sits) {
  if (layer !== 'world') return; const t = host.t, v = host.view; drawParlour(c, CX, F, v); if (!z.side) return;
  const wide = v.w > v.h, H = hangs.get(g) ?? { x: CX, y: TEA.tops[2] - 70, t }, over = g.part === 'end' || g.part === 'over', e = into(g); H.x = CX; H.y += (F - 176 - H.y) * Math.min(1, (t - H.t) * 2.5); H.t = t; hangs.set(g, H);
  const need = g.needs[1], pours = over && e > 5.8 && e < 7.8, mine = z.x < CX ? CX - 34 : CX + 34, his = z.x < CX ? CX + 34 : CX - 34, top = v.y - 60, a = soft((z.up - 1) / 0.8), drop = soft((z.t - SEATS.lands + SEATS.drops) / SEATS.drops), down = (u: number) => -(1 - u) * (F - top), D = duster(z), face = faceOf(g), px = mine - z.faces * 50;
  // (at the last her shelves go up on their threads: her line stands there now)
  c.save(); c.translate(0, -230 * soft((e - 8.3) / 1.2)); shelves(c, need, wide, top, () => true); c.restore(); drawQueen(c, H.x, H.y, face === 'polite' ? { x: z.landed ? z.x : z.tall, y: F } : { x: host.player.x, y: host.player.y - 50 }, t, top, pours ? [[px, LAST.tea - 62]] : a >= 1 && D.on ? [[D.x, D.y - 20]] : [], face, glowOf(g, t));
  TEA.tops.forEach((y, i) => { const u = soft((z.up - (2 - i) * 0.2) / LAST.goes); if (u < 1) { c.save(); c.translate(0, -(y - top + 80) * u); drawTable(c, TEA.left, TEA.right, y, i === 0, [], t); c.restore(); } });
  // (first the small table and the tall chair; then, after her word, the one for him)
  if (a > 0) {
    c.save(); c.translate(0, down(a)); if (a < 1) { thread(c, CX, top - down(a), LAST.tea); thread(c, z.tall, top - down(a), F - 128); } else { shade(c, CX, F, 56, 0.6, 0.2); shade(c, z.tall, F, 46, 0.6, 0.2); }
    put(c, 'small', CX, LAST.tea); cup(c, his, LAST.tea + 5, 0.72, 0, t); if (over && e > 5.8 && e < 8.4) cup(c, mine, LAST.tea + 5, 0.72, 0, e > 6.6 ? t : 0); if (!pours) pot(c, CX, LAST.tea - 12, z.faces, 0);
    put(c, 'tall', z.tall, F + 1, -z.side); c.restore(); if (a >= 1) dusted(c, z, t, D);
  }
  if (drop > 0) { c.save(); c.translate(0, down(drop)); if (drop < 1) thread(c, z.x, top - down(drop), F - 76); else shade(c, z.x, F, 40, 0.6, 0.2); put(c, 'seat', z.x, F + 1, z.faces); c.restore(); }
  if (pours) { const u = Math.min(1, (e - 5.8) / 0.5); if (u >= 1) stream(c, px + z.faces * 26, LAST.tea - 50, mine, LAST.tea - 14); drawHand(c, px, LAST.tea - 66, px < CX ? -1 : 1); pot(c, px, LAST.tea - 58, z.faces, u); }
  if (z.dot > 0) { const u = soft(z.dot / 1.1), x = z.x - z.faces * 24, y = F - 108; drawDotFrame(c, u < 1 ? flyFrame(t) : 'perch', x + (1 - u) * z.faces * 160, y - (1 - u) * 130, 0.5, z.faces); }
}
function stream(c: C2, x0: number, y0: number, x1: number, y1: number) { for (const [w, q] of [[6, '#5c2c1c'], [3.4, G.tea]] as const) { c.strokeStyle = q; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(x1, y0 + 2, x1, y1); c.stroke(); } }
/** he does not get up: a napkin round his neck, and then she pours a cup right over his head. Where her arm is in it */
const tuckArm = (S: SoftChair, her: { x: number; y: number }): [number, number] | null => { const side = her.x < S.x ? -1 : 1, k = soft((S.t - CHAIR.pours) / 0.6); return S.k !== 'has' ? null : k > 0 ? [S.x + S.way * 2 + side * 34, S.y - 166 - (1 - k) * 60] : S.t > CHAIR.tucks && S.t < CHAIR.tucks + 1.1 ? [S.x + side * 12, S.y - 58] : null; };
function tucked(c: C2, S: SoftChair, t: number, her: { x: number; y: number }) {
  const u = soft((S.t - CHAIR.tucks) / 0.5), k = soft((S.t - CHAIR.pours) / 0.6), way = S.way, side = her.x < S.x ? -1 : 1;
  if (u > 0) { const y = S.y - 58 + 7; c.save(); c.translate(S.x + way * 4, y - (1 - u) * 40); c.fillStyle = '#fffaf0'; c.strokeStyle = INK; c.lineWidth = 1.8; c.lineJoin = 'round'; c.beginPath(); c.moveTo(-17, 0); c.quadraticCurveTo(0, 8, 17, 0); c.lineTo(3, 27); c.lineTo(-3, 27); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#6d86c8'; for (const q of [-7, 1, 8]) { c.beginPath(); c.arc(q, 9, 1.9, 0, 7); c.fill(); } c.restore(); }
  if (k > 0) { const x = S.x + way * 2, y = S.y - 126 - (1 - k) * 60, px = x + side * 34; cup(c, x, y + 14, 0.8, 0, t); if (k >= 1 && (S.t - CHAIR.pours) % 3 < 2) stream(c, px - side * 26, y - 28, x, y - 6); drawHand(c, px, y - 44, side); pot(c, px, y - 36, -side, k); }
}
/** WHOSE CHAIR IT IS is seen, not said: she has dusted it every morning for nine years (the story). So it shines, a full cup stands before it, her duster hangs on its back; and while he makes up his mind she goes over it once more */
function duster(z: Sits): { x: number; y: number; on: boolean; back: number } {
  const back = z.tall + z.side * -30, w = z.k === 'stands' ? (z.t - 5) % 9 : -1, on = z.t > 5 && w >= 0 && w < 2.4, u = on ? Math.min(1, w / 0.4, (2.4 - w) / 0.4) : 0, rest = { x: back - z.side * 5, y: F - 100 }, y = F - 130 + 74 * ((w - 0.4) / 1.6);
  return on ? { x: rest.x + (back - rest.x) * u + 7 * Math.sin(w * 16) * u, y: rest.y + (Math.max(F - 130, Math.min(F - 56, y)) - rest.y) * u, on, back } : { ...rest, on, back };
}
function dusted(c: C2, z: Sits, t: number, at: ReturnType<typeof duster>) {
  if (at.on) drawHand(c, at.x, at.y - 18, z.side);
  c.lineCap = 'round'; for (const [w, q] of [[6, '#3a2018'], [3.6, '#b07a4c']] as const) { c.strokeStyle = q; c.lineWidth = w; c.beginPath(); c.moveTo(at.x, at.y - 24); c.lineTo(at.x, at.y); c.stroke(); }
  c.fillStyle = '#efe6fa'; c.strokeStyle = '#4a3a5c'; c.lineWidth = 1.8; c.lineJoin = 'round'; c.beginPath(); for (let k = 0; k < 7; k++) { const a = 0.15 + (k * 2.84) / 6; c.lineTo(at.x + Math.cos(a) * 11, at.y + 4 + Math.sin(a) * 19); c.lineTo(at.x + Math.cos(a + 0.22) * 7, at.y + 4 + Math.sin(a + 0.22) * 13); } c.closePath(); c.fill(); c.stroke();
  // (and it shines)
  const g = (t % 3.2) / 0.7; if (g < 1) { const r = 11 * Math.sin(Math.PI * g); c.strokeStyle = '#fffbe8'; c.lineWidth = 2.5; c.beginPath(); for (const [a, b] of [[r, 0], [0, r]] as const) { c.moveTo(at.back - a, F - 146 - b); c.lineTo(at.back + a, F - 146 + b); } c.stroke(); }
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
    if (at) { const top = TEA.tops[at.p.table]; if (tip >= 1) stream(c, from + at.way * 20, top - 48, at.x, top - 12); drawHand(c, from, top - 66, from < CX ? -1 : 1); pot(c, from, top - 58, at.way, tip); }
    for (const k of r.cups) {
      if (k.phase === 'caught') { const u = Math.min(1, k.t / CUP.flies), P = place(Math.min(need - 1, k.n)); if (u < 1) cup(c, k.x + (P.x - k.x) * u, k.y + (P.y - k.y) * u - 70 * Math.sin(Math.PI * u), 1); }
      else if (k.phase === 'broken') { if (k.t < CUP.hot) { c.globalAlpha = 1 - k.t / CUP.hot; c.fillStyle = '#a5602f'; c.beginPath(); c.ellipse(k.x, F, 34, 6, 0, 0, 7); c.fill(); c.fillStyle = '#fffaf0'; c.strokeStyle = INK; c.lineWidth = 2; for (let i = 0; i < 5; i++) { const a = -0.4 - i * 0.58, d = 16 + 60 * k.t; c.save(); c.translate(k.x + Math.cos(a) * d, F - 8 + Math.sin(a) * d * 0.7 + 60 * k.t * k.t); c.rotate(i + k.t * 6); c.beginPath(); c.moveTo(-6, 5); c.lineTo(0, -7); c.lineTo(7, 4); c.closePath(); c.fill(); c.stroke(); c.restore(); } c.globalAlpha = 1; } }
      else if (k.phase === 'teeters') cup(c, k.x + k.way * 6, k.y, 1, k.way * (0.22 + 0.2 * Math.sin(k.t * 20)), t, kindOf(k));
      else if (k.phase === 'falls') cup(c, k.x, k.y, 1, k.way * (0.5 + k.t * 5), 0, kindOf(k)); else { if (quick(k) && k.phase === 'slides') { c.strokeStyle = 'rgba(255,251,232,.7)'; c.lineWidth = 3; for (const [d, l] of [[-8, 26], [-20, 38]] as const) { c.beginPath(); c.moveTo(k.x - k.way * 24, k.y + d); c.lineTo(k.x - k.way * (24 + l), k.y + d); c.stroke(); } } cup(c, k.x, k.y, 1, 0, t, kindOf(k)); }
    }
}
/** the tables, the walls and all that stands on them, as wide as this way of holding the phone has it */
function fit(host: PieceHost, g: Guardian) {
  const want = host.view.w > host.view.h ? SPANS.side : SPANS.up, was = span.now; span.now = want; bounds.x0 = TEA.x0 - 10; bounds.x1 = TEA.x1 + 10;
  for (const f of host.platforms) if (TEA.tops.some((y) => y === f.y)) { f.x = TEA.left; f.width = TEA.right - TEA.left; } else if (f.y < TEA.tops[2]) { if (f.x < CX) f.width = TEA.x0 - f.x; else { f.width += f.x - TEA.x1; f.x = TEA.x1; } }
  if (was === want || g.round instanceof Sits) return; const k = want / was, at = (x: number) => CX + (x - CX) * k; host.player.x = at(host.player.x); if (g.round instanceof Pours) { for (const c of g.round.cups) c.x = at(c.x); g.round.chair = null; }
}
export const HOSTESS: GuardianCast = {
  rounds: (row, easy) => { warmDot(); loadTeaArt(); return row.rounds.map((_, i) => (i === 2 ? new Sits(easy) : new Pours((easy ? POURS.easy : POURS.normal)[i], easy, i > 0))); },
  mouth: (g) => { const H = hangs.get(g) ?? { x: CX, y: TEA.tops[2] - 70 }; /* (over: the card stands over all of it, the cups on the shelf too) */ if (g.part === 'over') return { x: H.x, y: SHELF - 44, head: { x0: H.x - 74, x1: H.x + 74, y: SHELF - 44 } }; return { x: H.x, y: H.y - 108, /* (beside her, and high: under it lies the end she pours at) */ head: { x0: H.x - 74, x1: H.x + 74, y: H.y - (seated(g) ? 20 : 78) } }; },
  // (sideways as near as it goes: the box is what `near` can hold, bossCamera.ts nearHolds; under the hearts there is still room for her, the shelves and him on the top table)
  look: (_g, _p, v) => (v.w > v.h ? { x0: TEA.x0, x1: TEA.x1, y0: F - 218, y1: F + 14, near: true, still: 'both', rate: 3 } : /* (the frame keeps 40 px more round its box, bossCamera.ts: so all of the room is just in) */ { x0: TEA.x0 + 38, x1: TEA.x1 - 38, y0: SHELF - 34, y1: F + 40, wide: 1.9, still: 'both', foot: 0.66, rate: 3 }),
  tugs: true, unstruck: true,
  // (round two, on Normal: a heart lies on the lowest table, on his way; it is for who has lost one)
  // (a pull down lets him through the table he stands on; the lowest too, on to the floor)
  steps(dt, host, g) {
    fit(host, g);
    const p = host.player, L = lets.get(g) ?? { y: 0, left: 0, was: false, on: false, pulled: false, pushes: 0 }; lets.set(g, L); const pull = !!host.tug, G = host.glass?.(), r = g.round;
    if (r instanceof Pours && ((G?.on && (!L.on || (G.pushes && G.pushes !== L.pushes))) || host.flick || pull)) r.touched = true; if (r instanceof Pours) r.pulled = L.pulled; L.on = !!G?.on; L.pushes = G?.pushes ?? 0;
    if (g.part === 'opens' && r instanceof Pours) r.slips(dt);
    // (the last round: the tables are cleared away)
    if (r instanceof Sits) { for (const f of host.platforms) if (TEA.tops.some((k) => k === f.y)) f.broken = true; return; }
    if (pull && !L.was && p.grounded && g.part !== 'end') { const on = TEA.tops.find((y) => Math.abs(p.y - y) < 6); if (on !== undefined) { L.y = on; L.left = 0.3; L.pulled = true; } }
    if (r instanceof Pours && r.chairs && !r.easy && !r.gift.taken && p.hp < p.maxHp && Math.abs(p.x - r.gift.x) < 34 && p.y <= r.gift.y + 40 && p.y > r.gift.y - 24) { r.gift.taken = true; p.hp++; sound.playHeartPickup(); }
    L.was = pull; if (L.left > 0) L.left -= dt; for (const f of host.platforms) { const y = TEA.tops.find((k) => k === f.y); if (y !== undefined) f.broken = L.left > 0 && y === L.y; }
  },
  draw(c: C2, layer: PieceLayer, host, g) {
    const t = host.t, v = host.view, z = seated(g); if (z) { last(c, layer, host, g, z); return; } const r = g.round as Pours, S = r.chair;
    if (layer === 'front') poured(c, t, r, g.need, v.w > v.h);
    if (layer === 'front' && S?.k === 'has') { put(c, 'armchairFront', S.x, S.y + 5, S.way); tucked(c, S, t, H0(g)); }
    if (layer !== 'world') return; drawParlour(c, CX, F, v);
    const at = r.at, wide = v.w > v.h, H = hangs.get(g) ?? { x: CX, y: TEA.tops[2] - 70, t }, to = faceY(wide, at ? at.p.table : null), face = faceOf(g); /* (he stands before her face: she looks round him) */ const him = host.player, before = him.y < TEA.tops[2] + 60 && Math.abs(him.x - CX) < 74 ? (him.x > CX ? -1 : 1) * 46 : 0; H.x += (CX + (before || (at ? -at.way * 24 : 0)) - H.x) * Math.min(1, (t - H.t) * 6); H.y += (to - H.y) * Math.min(1, (t - H.t) * 7); H.t = t; hangs.set(g, H);
    const need = g.need, flying = (n: number) => r.cups.some((k) => k.phase === 'caught' && k.n === n && k.t < CUP.flies), place = (n: number) => shelf(n, need, wide); shelves(c, need, wide, v.y - 60, (n) => n < g.have && !flying(n));
    const arms: Array<[number, number]> = [], from = at ? (at.way > 0 ? TEA.left : TEA.right) - at.way * 14 : 0, tip = at ? Math.min(1, Math.max(0, at.t - 0.35) / 0.3) : 0; if (at) arms.push([from, TEA.tops[at.p.table] - 62]);
    // (and for the first half of its way her arm goes with it: hers still)
    for (const k of r.cups) if (k.phase === 'slides' && !k.p.lost && r.way(k) < CUP.hers) arms.push([k.x - k.way * 24, k.y - 16]);
    const tuck = S && tuckArm(S, H); if (tuck) arms.push(tuck);
    drawQueen(c, H.x, H.y, face === 'busy' ? { x: from, y: TEA.tops[at!.p.table] - 40 } : face === 'brave' ? { x: r.cups.find((k) => k.phase === 'broken')?.x ?? host.player.x, y: F } : { x: host.player.x, y: host.player.y - 50 }, t, v.y - 60, arms, face, glowOf(g, t));
    TEA.tops.forEach((y, i) => drawTable(c, TEA.left, TEA.right, y, i === 0, r.cups.filter((k) => k.p.table === i && (k.phase === 'tips' || k.phase === 'slides' || k.phase === 'teeters')).map((k) => k.way), t));
    if (r.chairs && !r.easy && !r.gift.taken) heart(c, r.gift.x, r.gift.y + 3 * Math.sin(t * 3), 1);
    if (S) { const hop = S.k === 'has' ? 0 : 5 * Math.abs(Math.sin(S.t * 14)); if (S.k === 'goes') c.globalAlpha = Math.max(0, 1 - S.t / CHAIR.goes); if (S.k !== 'goes') shade(c, S.x, S.y, 44, 0.45, 0.2); put(c, 'armchair', S.x, S.y - hop + (S.k === 'has' ? 4 : 1), S.way); c.globalAlpha = 1; }
  },
  // (in a chair he sits: soft, and he is deep in it; on the wooden one bolt upright, and once he wiggles, out of habit; at the last with his cup)
  hero(c, host, g) {
    const z = seated(g), r = g.round, p = host.player, S = r instanceof Pours ? r.chair : null, sunk = S?.k === 'has'; if (!sunk && !(z && (z.k === 'sits' || z.k === 'turns'))) return false;
    const e = z ? into(g) : 0, wig = e > 2.5 && e < 3.3 ? 0.11 * Math.sin(e * 34) : 0, f = z ? z.faces : S!.way; c.save(); c.translate(p.x, p.y + (sunk ? 9 : 3)); c.scale(f, 1); c.rotate(wig + (sunk ? -0.12 + (S && S.t > CHAIR.calls ? 0.09 * Math.sin(host.t * 22) * Math.max(0, Math.sin(host.t * 1.9)) : 0) + 0.03 * Math.sin(host.t * 2) : 0)); const did = heroStill(c, 'duck', false); if (e > 8.4) cup(c, 26, -26, 0.75, 0, host.t); c.restore(); return did;
  },
  hears(e, host, g) {
    if (e.what === 'word' && e.word.when === 'opens' && g.i === 0) sound.playStoneSigh();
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

/** the view's room (GuardRoundRow.room): it goes with the tables (fit) */
const start = { start: CX + SPANS.up - 30, floor: TEA.tops[1], room: bounds };
export const TEA_ROW: GuardianRow = {
  cast: 'hostess', name: 'Tarantula Queen', need: 5, easyNeed: 4, rounds: [{ ...start }, { ...start, need: 7, easyNeed: 5, comes: 'stays' }, { ...start, start: CX, floor: F, need: 1, easyNeed: 1, comes: 'stays' }], seam: { secs: 1.6 },
  // (the words: W8-PITCH-1's, reference/design/v2/w5-10.md, 12-29)
  words: [
    { when: 'opens', round: 0, text: 'Oh.' }, { when: 'cue', cue: 'china', round: 0, who: 'Dot', text: 'Catch it! That\'s her best china!' }, { when: 'cue', cue: 'pull', who: 'Dot', text: 'Pull down! Drop through!' }, { when: 'cue', cue: 'first', round: 0, text: 'Oh, you caught it, darling.' }, { when: 'help', round: 0, who: 'Dot', text: 'Go where the cup is going!' },
    { when: 'cue', cue: 'broke 1', text: 'That was Grandmother\'s.' }, { when: 'cue', cue: 'broke 2', text: 'So was that.' }, { when: 'cue', cue: 'broke 3', text: 'They were all Grandmother\'s.' }, { when: 'cue', cue: 'stays', text: 'Do stay, darling.' }, { when: 'cue', cue: 'there', text: 'There.' }, { when: 'cue', cue: 'comfy', who: 'Dot', text: 'Too comfy! Hop out!' }, { when: 'cue', cue: 'soon', text: 'So soon?' },
    { when: 'won', round: 0, text: 'A full shelf. I\'d forgotten how that looks.' }, { when: 'opens', round: 1, text: 'Everybody at once. It was always like that.' }, { when: 'help', round: 1, who: 'Dot', text: 'The quick one first!' }, { when: 'cue', cue: 'chair', round: 1, who: 'Dot', text: 'Don\'t wait there! A chair!' },
    { when: 'given', text: 'I\'ll hold that one for you.' }, { when: 'opens', round: 2, text: 'That was the last cup. You\'ll be going, then.' }, { when: 'cue', cue: 'sit', round: 2, who: 'Dot', text: 'Pokey. Sit.' }, { when: 'help', round: 2, who: 'Dot', text: 'That one is only wood.' },
    { when: 'cue', cue: 'tall', round: 2, text: 'Not that one, darling. That one is taken.' }, { when: 'cue', cue: 'nearer', round: 2, text: '...If you like, darling.' }, { when: 'cue', cue: 'first', round: 2, who: 'Dot', text: 'I\'ll go first.' },
    { when: 'end', at: 0.5, text: '...Oh.' }, { when: 'end', at: 3.2, text: 'It\'s only a chair, darling.' }, { when: 'end', at: 6.4, text: 'Nine years, and it still pours.' },
  ],
  end: { moments: [[2.5, 'wiggles'], [5.8, 'pours'], [8.4, 'drinks']], lasts: 9.8 }, won: 'ANOTHER CUP?',
};
const plank = (y: number): Floor => ({ x0: TEA.left, x1: TEA.right, y, thin: TEA.thick }) as Floor, block = (x0: number, x1: number, y: number, thick: number): Floor => ({ x0, x1, y, thick }) as Floor, W = 2 * CX, L0 = CX - SPANS.side - SPANS.past;
export const teaLayout = (_s: Setting): DirectLayout => ({ width: W, height: F + 420, spawn: { x: CX + SPANS.up - 30, floor: TEA.tops[1] }, exit: { x: W - 20, floor: -900 }, gray: 'night', ownLight: true, beats: [{ name: 'her table', x0: 0, x1: W, floors: [block(0, W, F, 420), block(0, L0, 60, F - 60), block(W - L0, W, 60, F - 60), ...TEA.tops.map(plank)], guardian: TEA_ROW }] });
