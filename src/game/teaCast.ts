/**
 * CATCH HER CUPS, AS A GUARDIAN (guardian.ts's frame; ENG-W89): the Tarantula Queen, after Tapper (1983). Three long tables one above another; she tips the pot at one end, a cup slides to the other, there it teeters, and then
 * it falls. For the first half of its way her hand goes with it; after that whoever touches it has it. She pours on his own side, so its end is always the other one. One flick up is one table, a pull down lets him through one.
 *   ONE. One cup at a time. The first comes to him by itself: so he knows.
 *   TWO. Two on their way at once, a quick one and a slow one, never on the two tables furthest apart: which first? And who only waits at one end has a soft chair coming up behind him.
 *   THREE. No more cups. The tables are cleared, and two chairs are left: the tall one, that is taken, and one of bare wood. For nine levels: never sit. Now he sits down, because he wants to.
 * DOING NOTHING makes her happy: she pours no more, she says so, and in the end a soft chair has him. It costs time, never a heart.
 * Her picture is teaArt.ts; her row, her words and her room are the level's (direct/level510.ts). Her parlour is as wide as the phone is held (SPANS), so everything stands from its middle and its floor (CX, F).
 */
import { controlStyle } from './controlPrefs.ts';
import { sound } from './audio.ts';
import { drawDotFrame, flyFrame, warmDot } from './dotSprite.ts';
import { heroStill } from './heroSprite.ts';
import { drawHand, drawParlour, drawQueen, drawTable, loadTeaArt, put, shade, thread, type Face } from './teaArt.ts';
import { GUARD, GUARDIANS, type Guardian, type GuardDoes, type GuardHim, type GuardianCast, type GuardRound, type GuardTell } from './guardian.ts';
import type { PieceHost, PieceLayer } from './stagePiece.types.ts';

export const F = 900;
export const CX = 292;
/** HER TABLES ARE AS LONG AS THE PICTURE LETS THEM BE (the lead, 12-29): so far from the middle to an end, upright and sideways. A cup is as long on its way on the one as on the other (`k`), so it is one game. `now`: the one that stands (HOSTESS.steps fits them, whichever way the phone is held) */
export const SPANS = { up: 190, side: 232, /** from a table's end to the wall */ past: 40 } as const;
const span = { now: SPANS.up as number };
/** the view's room (GuardRoundRow.room): it goes with the tables (fit) */
export const bounds = { x0: CX - SPANS.up - 50, x1: CX + SPANS.up + 50 };
/** the room, the tables from end to end, their tops (0 the lowest). Upright 460 px of the world across, all of it on the screen */
export const TEA = { get left() { return CX - span.now; }, get right() { return CX + span.now; }, get x0() { return CX - span.now - SPANS.past; }, get x1() { return CX + span.now + SPANS.past; }, /** so much quicker a cup is than its number */ get k() { return span.now / SPANS.up; }, /** (84 apart: one hop rises 98, so a flick is a table with room to spare, and no stool is needed) */ tops: [F - 48, F - 132, F - 216] as const, thick: 14, /** a cup is so wide and high; he has it so near (px), and with his feet so far over the table's top */ cup: { w: 38, h: 33, /** (his body's half, and 30 px beyond it) */ near: 52, over: 66, /** his height */ him: 89 }, /** the last so many px of a table, where the lace lies: there it is going */ end: 80 } as const;
export interface Pour { table: 0 | 1 | 2; /** px/s */ v: number; /** with the one before: so long after that one was tipped (s); unset: when nothing is on its way any more */ with?: number; /** the first he can have: it comes to him */ to?: true; /** it stands at her end so long before it goes (s). Unset: CUP.tips */ stands?: number; /** her great mug, after a broken one: slow, and it stands long on the edge; always the same, and one sees that it is another (no hidden help: the lead's page, 12-30) */ great?: true; /** the very first: gone before he can be there. It breaks, she says "Oh.", and it counts for nothing */ lost?: true }
const q = (table: 0 | 1 | 2, v: number, w?: number): Pour => ({ table, v: Math.round(v * 0.87), ...(w === undefined ? {} : { with: w }) });
/** what she pours, round by round, from the beginning again when it is through (but for the first, `lost`: once) */
export const POURS: { normal: readonly (readonly Pour[])[]; easy: readonly (readonly Pour[])[] } = {
  normal: [
    [{ ...q(2, 1500), lost: true }, { ...q(1, 150), to: true }, q(2, 160), q(0, 175), q(1, 205), q(2, 190), q(0, 195), q(1, 230), q(2, 210)],
    // (pairs: a slow one and a quick one over it, or a quick one and a slow one after it; the quick one first is always enough for both, teaToy.test.ts)
    // (slower than they were, 110 and 245, and longer on the edge: by touch it cost an ordinary hand four hearts. Now, 200 plays for each hand up to 0.3 s later still: an ordinary one never more than 1, a child at most 3 in 99 of 100; the lead, 12-30)
    [q(1, 92), q(2, 225, 0.9), q(0, 92), q(1, 225, 0.8), q(2, 225), q(1, 92, 0.9), q(1, 92), q(0, 225, 0.8), q(0, 225), q(1, 92, 0.8), q(2, 92), q(1, 225, 0.8)],
  ],
  easy: [
    [{ ...q(2, 1500), lost: true }, { ...q(1, 125), to: true }, q(2, 125), q(1, 155), q(0, 135), q(1, 160), q(2, 140)],
    [q(1, 85), q(2, 185, 1), q(1, 160), q(0, 90, 1.6), q(2, 85), q(1, 185, 1), q(0, 160), q(1, 90, 1.6)],
  ],
};
/** AT THE END OF PART TWO THREE AT ONCE, "Everybody at once" (the lead, 12-30): the fast one on the top table, the middle one under it, the slow one on the lowest: so they are to be had, from the top down, and one can learn it. They stand there first, all three, and are seen; then they go one after the other. It comes ONCE, when only three are wanted still, and costs one heart at the most (a child's hands broke all three, and again, and never came home, 12-30) */
export const TRIO: { normal: readonly Pour[]; easy: readonly Pour[] } = { normal: [{ ...q(2, 235), stands: 2 }, { ...q(1, 140, 0.6), stands: 2.4 }, { ...q(0, 95, 0.6), stands: 2.8 }], easy: [{ ...q(2, 170), stands: 2.2 }, { ...q(1, 110, 0.7), stands: 2.7 }, { ...q(0, 78, 0.7), stands: 3.2 }] };
/** the lace at a table's end, as it is painted (drawTable: its middle 41 px in, 45 px to each side): so far in from the end he is on it */
export const LACE = 41 + 45;
export const MUG = { v: 105, easy: 90, teeters: 1.5, easyTeeters: 1.9 } as const;
export const CUP = { /** she lets herself down and tips: so long before it slides (s) */ tips: 1, easyTips: 1.3, /** at the far end it teeters (s) */ teeters: 0.85, easyTeeters: 1, /** the first slow bit of its way (s) */ starts: 0.35, falls: 1500, /** broken: it lies there so long (s) */ hot: 1, /** from one to the next (s); and by so much less for each one caught in a row, at the least */ gap: 0.9, less: 0.12, least: 0.35, /** a caught one flies to the shelf (s) */ flies: 0.5, /** no touch for so long, and she pours no more: she is happy, he stays; and says so (s). Who waits where a cup is going is not doing nothing */ happy: 2.5, says: 4, /** her arm goes with it for so much of its way: hers till then, and nobody has it (a share). Then whoever touches it has it, wherever that is */ hers: 0.5, /** and who stands in its way then: she lifts it over his head, so fast (px/s), and so far over it (px). (Standing at her pot was enough to win, 45 s and none broken, when he had it there: measured 12-30) */ lifts: 950, clear: 4, /** the first one, that slips: she tips it so long, once the level's sign has gone and she has looked round (s), and it goes so fast (px/s) */ slips: [0.45, 0.65, 760], /** Dot says her word, and only then the first real one is poured (s) */ told: 1.5,  /** (round one, from the third on) he stands where it is going: she pours the next already, if he then has so long to spare (s) */ spare: 2, easySpare: 3, /** he stands over the table he is wanted on for so long, and has never pulled: Dot says it (s) */ shows: 1 } as const;
/** her leg has it so far over the floor (px), holds it so long, and takes it up again in so long (s) */
export const SAVES = { over: 34, holds: 0.35, up: 0.55 } as const;
/** Dot's way down through the table: one flight (s) */
export const SHOWS = { each: 1.5 } as const;
export interface Cup { p: Pour; /** it slides that way */ way: 1 | -1; x: number; y: number; vy: number; phase: 'tips' | 'slides' | 'teeters' | 'falls' | 'broken' | 'caught' | 'saved'; t: number; /** the shelf's place it flies to */ n: number; /** her leg holds it up over his head, so high (px): he stands in its way while it is hers */ up: number }

/** THE SOFT CHAIR. `idle`: no touch at all for so long, and it comes, and has him (s); `waits`: he only stands at one end of a table and no cup is coming to it (rounds with chairs; `easyWaits`). It comes along behind him and stops a hand's breadth away */
export const CHAIR = { /** it has him: she tucks him in; she pours a cup right over him; Dot has had enough, and says so again each time he has sat so long (s) */ tucks: 5, pours: 10, calls: 12, /** ... but the first one lets him go by itself */ lets: 13.5, idle: [6, 8], waits: [2.2, 3.8], easyWaits: [3.4, 5.4], /** it is there in so long (s), and stops so far from him (px) */ runs: 0.9, near: 58, /** the seat over its floor (px); it slides away again in so long (s), and he hops out so fast */ seat: 26, goes: 0.5, hop: 330 } as const;
/** THE ONE DEMAND (DIRECT-63's, the lead's decision 12-30): once in round two, on Normal, about the fifth cup, she pours a slow one by itself, and a chair comes for one who waits RIGHTLY for it. He hops out of its way, or it has him and draws him back along the table, and he hops out and is there again before the cup is at the edge. `cup`: that one; `from`, `to`: he has so many already, and wants more than so many still; `after`: he has stood there so long (s); `leaves`: so long at the least till the cup is at the edge (s); `has`: so long after it set off it has him (s); `draws`: so fast (px/s) and so far (px) */
export const ASKS = { cup: { table: 1, v: 72 } as Pour, from: 4, to: 4, after: 0.4, leaves: 2.4, has: 1.15, draws: 70, far: 120 } as const;
export type SoftChair = { x: number; y: number; from: number; way: 1 | -1; k: 'comes' | 'has' | 'goes'; t: number; /** it came for one who waits for this cup (ASKS); he stood there */ asks?: Cup; at?: number };
export class Pours implements GuardRound {
  cups: Cup[] = []; t = 0; row = 0; caught = 0; broke = 0; private shards = 0; /** he has done nothing for so long (s) */ still = 0; /** the next of what she pours */ k = 0; private rest: number; /** glad of a catch, hurt by a broken one: so long still (s) */ glad = 0; hurt = 0; /** he stands over the table he is wanted on: so long (s). `pulled`: he knows the way down */ over = 0; pulled = false; /** one has just broken: the next comes alone, in her great mug, till he has one again */ careful = false;
  chair: SoftChair | null = null; /** he only waits: so long, and where */ camps = 0; private campsAt = 0; /** a new touch, whatever it is (HOSTESS.steps) */ touched = false; private lets = false;
  constructor(readonly pours: readonly Pour[], readonly easy: boolean, /** who only waits at one end has a chair coming */ readonly chairs = false, /** and these three when three are wanted still, of so many */ readonly trio: readonly Pour[] = [], readonly wants = 0, /** she pours the first so long after the rule has begun (s): her word is said by then */ readonly first = 0.2) { this.rest = first; }
  /** the next of the three */ private j = 0; /** they have been, since his last life; and one of them is broken already */ private were = false; private cost = false; /** Dot has been heard */ private told = false;
  private get atOnce() { return this.trio.length > 0 && !this.careful && !this.were && this.caught >= this.wants - 3; }
  get holds() { return this.chair?.k === 'has'; }
  tap() { this.touched = true; return this.holds; /* (out of the chair; else nothing comes of it: GUARD.vain) */ }
  places(p: { x: number; y: number; vx: number; vy: number; grounded: boolean }) {
    const c = this.chair; if (this.lets) { this.lets = false; p.vy = -CHAIR.hop; p.grounded = false; return false; }
    if (c?.k !== 'has') return false; p.x = c.x; p.y = c.y - CHAIR.seat; p.vx = p.vy = 0; p.grounded = true; return true;
  }
  /** how many have had him: the first comes in peace, nobody warns him, and lets him go by itself (the lead 12-29: who obeys Dot misses it) */ sat = 0;
  /** once: he waits for the slow one, and it is the only one: so long he has stood there (s) */ asked = false; private stood = 0; private dear: Cup | null = null;
  private asks(dt: number, h: GuardHim): Cup | null {
    const O = this.open, c = O[0], ok = this.chairs && !this.easy && !this.asked && !this.chair && O.length === 1 && c.p === ASKS.cup && c.phase === 'slides' && h.grounded && this.waits(h);
    this.stood = ok ? this.stood + dt : 0; return ok && this.stood >= ASKS.after && this.left(c) - this.teeters(c.p) >= ASKS.leaves ? c : null;
  }
  /** a soft chair for who does nothing, or (`chairs`) for who only waits */
  private chairStep(dt: number, h: GuardHim, tell: GuardTell) {
    const on = TEA.tops.find((y) => Math.abs(h.y - y) < 6), end = on !== undefined && (h.x > TEA.right - TEA.end || h.x < TEA.left + TEA.end);
    if (!this.chairs || !end || !h.grounded || Math.abs(h.x - this.campsAt) > 34 || this.waits(h) || this.above(h)) { this.camps = 0; this.campsAt = h.x; } else this.camps += dt;
    const W = this.easy ? CHAIR.easyWaits : CHAIR.waits, due = (i: 0 | 1) => this.still >= CHAIR.idle[i] || this.camps >= W[i], c = this.chair, asks = this.asks(dt, h); if (c) c.t += dt;
    if (asks) { const way = asks.way; this.asked = true; this.dear = asks; this.chair = { x: way > 0 ? TEA.left + 40 : TEA.right - 40, y: h.y, from: way > 0 ? TEA.left + 40 : TEA.right - 40, way, k: 'comes', t: 0, asks, at: h.x }; }
    else if (!c) { if (due(0) && h.grounded) { const way = (on !== undefined && end ? (h.x > CX ? 1 : -1) : h.x > CX ? 1 : -1) as 1 | -1, from = on !== undefined ? (way > 0 ? TEA.left + 40 : TEA.right - 40) : way > 0 ? TEA.x0 + 40 : TEA.x1 - 40; this.chair = { x: from, y: h.y, from, way, k: 'comes', t: 0 }; if (this.sat) tell.cue('chair'); } }
    else if (c.k === 'comes') {
      if (c.asks) { const u = Math.min(1, c.t / CHAIR.runs); c.x = c.from + (h.x - c.way * CHAIR.near - c.from) * u * (2 - u); if (!h.grounded || !this.waits(h)) { c.k = 'goes'; c.t = 0; } else if (c.t >= ASKS.has) { c.k = 'has'; c.t = 0; c.x = c.at = h.x; this.touched = false; tell.cue('there'); } }
      else if (!due(0)) { c.k = 'goes'; c.t = 0; } else { const u = Math.min(1, c.t / CHAIR.runs), to = h.x - c.way * CHAIR.near; c.x = c.from + (to - c.from) * u * (2 - u); if (due(1)) { c.k = 'has'; c.t = 0; c.x = h.x; this.touched = false; this.sat++; tell.cue('there'); } }
    } else if (c.k === 'has') { if (c.asks) c.x = Math.max(TEA.left + 20, Math.min(TEA.right - 20, c.at! - c.way * Math.min(ASKS.far, ASKS.draws * c.t))); if (this.sat > 1 && !c.asks && Math.floor(c.t / CHAIR.calls) > Math.floor((c.t - dt) / CHAIR.calls)) tell.cue('comfy'); if (this.touched || ((this.sat === 1 || c.asks) && c.t >= CHAIR.lets)) { const he = this.touched; c.k = 'goes'; c.t = 0; this.lets = true; this.still = this.camps = 0; if (he) tell.cue('soon', true); /* (not when it let him go) */ } }
    else if (c.t > CHAIR.goes) this.chair = null;
    this.touched = false;
  }
  again() { this.kept.length = 0; this.stood = 0; this.fell = this.inRow = 0; this.lostAt = -9; this.shows = null; this.chair = null; this.camps = 0; this.lets = false; this.cups = []; this.t = 0; this.row = 0; this.caught = 0; this.k = this.pours[0].lost ? 1 : 0; this.rest = 0.2; /* (after a lost life at once) */ this.careful = false; this.j = 0; this.were = this.cost = false; }
  given() { for (const c of this.cups) if (c.phase !== 'caught' && c.phase !== 'broken' && c.phase !== 'saved') { c.phase = 'caught'; c.t = 0; c.y -= c.up; c.up = 0; c.n = this.caught++; } }
  /** those he can still have, the most pressing first (never the one that slips) */
  get open(): Cup[] { return this.cups.filter((c) => !c.p.lost && (c.phase === 'tips' || c.phase === 'slides' || c.phase === 'teeters')).sort((a, b) => this.left(a) - this.left(b)); }
  private tips(p: Pour) { return p.stands ?? (this.easy ? CUP.easyTips : CUP.tips); }
  /** so long it stands on the edge (s) */
  teeters(p: Pour) { return p.great ? (this.easy ? MUG.easyTeeters : MUG.teeters) : this.easy ? CUP.easyTeeters : CUP.teeters; }
  /** he stands over the place where one of them is going, on a higher table: he wants to help, and is not doing nothing (W8-PITCH-1, 12-29) */
  above(h: GuardHim) { return h.grounded && this.open.some((c) => Math.abs((c.way > 0 ? TEA.right : TEA.left) - h.x) < TEA.end + 20 && h.y < TEA.tops[c.p.table] - 40); }
  /** its share of the way */
  way(c: Cup) { return Math.abs(c.x - (c.way > 0 ? TEA.left : TEA.right)) / (TEA.right - TEA.left); }
  /** HE STANDS IN ITS WAY WHILE IT IS HERS: her leg takes it up over his head, first up and then on; and if he comes down on it from the table above she draws it back from under him. How much of its pace it has (0..1) */
  private lift(c: Cup, h: Pick<GuardHim, 'x' | 'y' | 'vx' | 'vy' | 'grounded'>, dt: number, v: number): number {
    const top = TEA.tops[c.p.table], d = CUP.lifts * dt, hers = c.p.lost || this.holds || this.way(c) < CUP.hers, /** (beside the lowest table he stands on the floor, and it goes by at his chest) */ low = c.p.table === 0 ? F - TEA.tops[0] : 0, dx = c.x - h.x, in_ = Math.abs(dx) < 58 + ((v + Math.abs(h.vx)) * 100) / CUP.lifts; let to = 0, pace = 1;
    if (hers && in_ && !h.grounded && c.up < 20 && h.vy >= 0 && h.y < top - 30 && h.y > top - 200) { pace = 0; if (Math.abs(dx) < 56) c.x = Math.max(TEA.left, Math.min(TEA.right, c.x + (dx === 0 ? -c.way : Math.sign(dx)) * 420 * dt)); }
    else if (hers && in_ && h.y <= top + (h.grounded ? 4 + low : 96) && h.y >= top - 200 && !(h.grounded && h.y < top - 40)) { to = top - h.y + TEA.cup.him + CUP.clear; if (Math.abs(dx) < 62 && c.up < to - 20) pace = 0; }
    c.up += Math.max(-d, Math.min(d, to - c.up)); return pace;
  }
  /** WHOEVER TOUCHES IT HAS IT (the lead, 12-29): on its own table, in a jump with his head or paws, and one that falls from below. Not through a table he only stands under; and not while it is hers */
  touches(c: Cup, h: GuardHim): boolean {
    if (this.holds) return false; /* (deep in her chair: she lifts it over his head) */ if (c.phase !== 'slides' && c.phase !== 'teeters' && c.phase !== 'falls') return false; if (c.phase === 'slides' && this.way(c) < CUP.hers) return false;
    // (IT STANDS ON THE EDGE, AND THE LIT LACE SAYS HERE: whoever stands on that lace has it, all of its width. He had it only within 52 px, and the lace is 90 wide: a heart lost without a fault, DIRECT-65 12-30)
    if (c.phase === 'teeters' && !c.p.lost && h.grounded && Math.abs(h.y - TEA.tops[c.p.table]) < 6 && Math.abs(h.x - c.x) <= LACE) return true;
    if (Math.abs(h.x - c.x) >= TEA.cup.near || c.up > 45 || c.p.lost) return false; const body = c.y > h.y - TEA.cup.him - 8 && c.y - TEA.cup.h < h.y + 8; return c.phase === 'falls' || !h.grounded ? body : /* (from the floor too, beside the lowest table: it slid through his head and was not his, DIRECT-63 12-30) */ (h.y <= TEA.tops[c.p.table] + 4 || (c.p.table === 0 && body)) && h.y > TEA.tops[c.p.table] - TEA.cup.over;
  }
  /** she has it herself, and it costs nothing: the first one lost in a round; one after two broken in a row; of the three at once all but the first; one right after another; and whatever falls while he only sits */
  private spares(c: Cup) { if (this.easy) return this.happy || !this.fell; return this.happy || c === this.dear || !this.fell || this.inRow >= 2 || (this.trio.includes(c.p) && this.cost) || this.t - this.lostAt < GUARD.safe; }
  /** one is lost, broken or not: the next comes alone, in her great mug */
  private lostOne(c: Cup, h: GuardHim) { if (c !== this.dear) this.fell++; this.lostAt = this.t; if (c.phase === 'saved') this.inRow = 0; if (this.trio.includes(c.p)) this.cost = true; this.settle(); this.careful = true; if (!this.pulled && h.y < TEA.tops[c.p.table] - 40) this.shows = 0; }
  /** which cup each of them was: it stays that on the shelf */ readonly kept: Kind[] = [];
  private fell = 0; private inRow = 0; private lostAt = -9;
  /** DOT SHOWS THE WAY DOWN (the lead, 12-30: a child who does not read stood on the top table for half a minute): since one was lost under him and he has never pulled, she flies down through the table he stands on, twice. So long (s); null: she does not */ shows: number | null = null;
  dotOut() { return this.shows !== null; }
  /** s till it falls */
  left(c: Cup): number { const far = c.way > 0 ? TEA.right : TEA.left, T = this.teeters(c.p); return c.phase === 'teeters' ? T - c.t : T + Math.abs(far - c.x) / (c.p.v * TEA.k) + (c.phase === 'tips' ? this.tips(c.p) - c.t : 0); }
  /** a heart, in round two (HOSTESS.steps); once taken it does not come again, not after a lost life either */
  readonly gift = { x: CX, y: TEA.tops[0] - 34, taken: false };
  get happy() { return this.still > CUP.happy || this.holds; }
  get glows() { return this.cups.some((c) => c.phase === 'teeters') ? 1 : 0; }
  /** he waits where one of them is going */
  waits(h: GuardHim) { return this.open.some((c) => Math.abs((c.way > 0 ? TEA.right : TEA.left) - h.x) < TEA.end && (Math.abs(h.y - TEA.tops[c.p.table]) < 6 || (c.p.table === 0 && h.grounded && h.y > TEA.tops[0]))); }
  /** THE FIRST ONE, before the round begins (HOSTESS.steps): with far too much swing, off the table before anybody can move, and it breaks as the round begins and she says "Oh." Nobody is at fault */
  slips(dt: number, h: Pick<GuardHim, 'x' | 'y' | 'vx' | 'vy' | 'grounded'>) {
    const p = this.pours[0]; if (!p.lost || (this.k > 0 && !this.cups.some((c) => c.p.lost))) return; const [waits, tips, v] = CUP.slips;
    if (!this.cups.length) { this.k = 1; this.cups.push({ p, way: -1, x: TEA.right - 14, y: TEA.tops[p.table], vy: 0, phase: 'tips', t: -waits, n: 0, up: 0 }); } const c = this.cups[0]; if (c.phase === 'broken') return;
    if (c.phase === 'tips') { c.t += dt; if (c.t >= tips) { c.phase = 'slides'; c.t = 0; } } else if (c.phase === 'slides') { c.x -= this.lift(c, h, dt, v * TEA.k) * v * TEA.k * dt; if (c.x <= TEA.left - 16) { c.x = TEA.left - 16; c.phase = 'falls'; c.y -= c.up; c.up = 0; } } else { c.vy += CUP.falls * dt; c.y += c.vy * dt; if (c.y >= F) { c.y = F; c.phase = 'broken'; c.t = 0; this.hurt = 2.2; this.slipped = true; } }
  }
  /** (for the sound of it) */
  slipped = false;
  rests(dt: number) { this.glad = Math.max(0, this.glad - dt); this.hurt = Math.max(0, this.hurt - dt); if (this.chair && this.chair.k !== 'has') this.chair = null; else if (this.chair) this.chair.t += dt; /* (her tea over him stood still in the air through a whole seam, ENG-W5H 12-30) */ for (const c of this.cups) if (c.phase === 'caught' || c.phase === 'broken' || c.phase === 'saved') c.t += dt; else if (c.phase === 'tips' && !c.p.lost) { c.phase = 'broken'; c.t = 9; } this.cups = this.cups.filter((c) => c.t < 2); }
  step(dt: number, h: GuardHim, tell: GuardTell) {
    if (this.shows !== null && ((this.shows += dt) > SHOWS.each * 2 || this.pulled)) this.shows = null;
    this.t += dt; if (this.holds) this.still += dt; else if (h.thumb || !h.grounded || this.waits(h) || this.above(h) || !this.k) this.still = 0; else this.still += dt; if (this.still > CUP.says) tell.cue('stays'); this.chairStep(dt, h, tell); this.glad = Math.max(0, this.glad - dt); this.hurt = Math.max(0, this.hurt - dt);
    const O = this.open[0]; this.over = O && !O.p.lost && !this.pulled && h.grounded && TEA.tops.some((y) => Math.abs(h.y - y) < 6) && h.y < TEA.tops[O.p.table] - 40 ? this.over + dt : 0; if (this.over > CUP.shows) tell.cue('pull'); const way = () => this.cups.filter((c) => c.phase !== 'caught' && c.phase !== 'broken' && c.phase !== 'saved');
    const on = way(), last = this.cups.at(-1), three = this.atOnce && (this.j > 0 || !on.length), next = three ? this.trio[this.j] : this.pours[this.k % this.pours.length];
    if (this.happy) { /* (she only looks) */ }
    else if (!next) { /* (all three are on their way) */ }
    else if (next.with !== undefined && !this.careful && (three ? on.length > 0 : on.length === 1 && !(this.trio.length && !this.were && this.caught + 1 >= this.wants - 3)) && last && on.includes(last)) { if (last.phase !== 'tips' || last.t >= next.with) if (this.t - this.tipped >= next.with) this.pour(next, h); }
    // (he stands there already: she need not see him wait, W8-PITCH-1 12-29. All four hands had the fifth cup at the same second)
    else if (!this.chairs && this.k >= 3 && next.with === undefined && on.length === 1 && on[0].phase === 'slides' && this.waits(h) && h.grounded && Math.abs(h.vx) < 20 && this.spare(on[0], next) >= (this.easy ? CUP.easySpare : CUP.spare)) this.pour(next, h);
    else if (!on.length && (this.rest -= dt) <= 0) { if (this.pours[0].lost && !this.told) { this.told = true; tell.cue('china'); this.rest = CUP.told; } else this.pour(this.chairs && !this.easy && !this.asked && !this.careful && this.caught >= ASKS.from && this.wants - this.caught > ASKS.to ? ASKS.cup : next, h); }
    for (const c of this.cups) {
      if (c.p.lost) { if (c.phase === 'broken') c.t += dt; else this.slips(dt, h); continue; } /* (the first one: it is nobody's) */
      c.t += dt; const top = TEA.tops[c.p.table], far = c.way > 0 ? TEA.right : TEA.left;
      if (c.phase === 'tips' && c.t >= this.tips(c.p)) { c.phase = 'slides'; c.t = 0; }
      else if (c.phase === 'slides') { c.x += this.lift(c, h, dt, c.p.v * TEA.k) * c.way * c.p.v * TEA.k * Math.min(1, 0.35 + c.t / CUP.starts) * dt; if ((c.x - far) * c.way >= 0) { c.x = far; c.phase = 'teeters'; c.t = 0; } }
      else if (c.phase === 'teeters' && c.t >= this.teeters(c.p)) { c.phase = 'falls'; c.t = 0; c.x = far + c.way * 16; c.y -= c.up; c.up = 0; }
      else if (c.phase === 'teeters') c.up = Math.max(0, c.up - CUP.lifts * dt);
      else if (c.phase === 'falls') {
        c.vy += CUP.falls * dt; c.y += c.vy * dt;
        // (WHAT BREAKS COSTS A HEART, always; what shall cost nothing does not break: her leg shoots down and has it over the floor, and one sees it. On Easy no cup costs anything: she has the first one, and what falls while he only sits, and the others break. The lead, 12-30)
        if (c.y >= F - SAVES.over && this.spares(c)) { c.phase = 'saved'; c.y = F - SAVES.over; c.t = 0; this.row = 0; this.lostOne(c, h); tell.missed(c.x, true); continue; }
        if (c.y >= F) { c.y = F; c.phase = 'broken'; c.t = 0; this.hurt = 2.2; this.row = 0; this.broke++; this.inRow++; this.lostOne(c, h); tell.missed(c.x, this.happy); if (!this.happy) tell.cue(`broke ${Math.min(3, ++this.shards)}`); /* (never from a smiling face) */ continue; }
      }
      // (he is there: he has it. On the table he stands on or comes down to, from the moment it is on it)
      if (this.touches(c, h)) { this.inRow = 0; c.phase = 'caught'; c.t = 0; c.y -= c.up; c.up = 0; this.kept[this.caught] = kindOf(c); c.n = this.caught++; this.row++; this.settle(); this.careful = false; this.glad = 1.3; tell.got(); if (this.caught === 1) tell.cue('first', true); /* (at once: what Dot asked is done) */ }
    }
    this.cups = this.cups.filter((c) => !((c.phase === 'broken' || c.phase === 'caught' || c.phase === 'saved') && c.t > 1.2));
  }
  private tipped = 0;
  /** were it poured now: so long from the one he waits for to its fall (s) */
  private spare(on: Cup, next: Pour) { return (this.easy ? CUP.easyTips : CUP.tips) + this.teeters(next) + (TEA.right - TEA.left) / (next.v * TEA.k) - Math.max(0, this.left(on) - this.teeters(on.p)); }
  private settle() { this.rest = Math.max(CUP.least, CUP.gap - CUP.less * this.row); }
  private pour(q0: Pour, h: GuardHim) {
    const p: Pour = this.careful ? { table: q0.table, v: this.easy ? MUG.easy : MUG.v, great: true } : q0;
    if (this.trio.includes(q0)) { if (++this.j >= this.trio.length) this.were = true; } else if (q0 !== ASKS.cup) { this.k++; if (this.k % this.pours.length === 0 && this.pours[0].lost) this.k++; } this.tipped = this.t; const before = this.cups.filter((c) => c.phase === 'tips' || c.phase === 'slides' || c.phase === 'teeters').at(-1), side = h.x < CX ? -1 : 1;
    const way = (p.with !== undefined && before ? -before.way : p.to ? side : -side) as 1 | -1, from = way > 0 ? TEA.left : TEA.right; this.cups.push({ p, way, x: from + way * 14, y: TEA.tops[p.table], vy: 0, phase: 'tips', t: 0, n: 0, up: 0 });
  }
  /** the one she is busy with: the newest */
  get at(): Cup | null { return this.cups.filter((c) => c.phase === 'tips').at(-1) ?? null; }
}

/** ROUND THREE: her chairs, so long into the round (s) and so far (px). `lands`: the wooden one stands; `hush`: he stands by it, and Dot whispers; `sits`: and then he sits; `says`: Dot says it anyway; `nearer`: she pushes it nearer; `dot`: Dot sits down first; `self`: hands off all the while, his knees give; `easySelf`: on Easy whatever his hands do */
export const SEATS = { off: 112, /** the tall one stands; she says whose it is once her first word is said, or he goes to it (s); and the wooden one comes down so long after she has begun to say it (s): while she speaks, or he had 4.6 s of nothing to do (ENG-W5H's pace, 12-30) */ tall1: 1.6, tells: 3.4, after: 1.5, /** and pushed nearer */ pushed: 92, seat: 30, drops: 0.7, near: 88, hush: 0.3, sits: 1.6, turns: 0.4, /** all from the moment it stands there */ says: 4.6, nearer: 11.6, dot: 21.6, self: 36.6, easySelf: 46.6, walks: 75, /** and from the far wall no longer than this (s): with Dot's next word just due it was 22 s without one (ENG-W5H's stubborn hand, 12-31) */ there: 1.8, tall: 0.6 } as const;
export class Sits implements GuardRound {
  t = 0; /** since the round had him, the opening and the end too (s) */ up = 0; side: -1 | 0 | 1 = 0; x = 0; k: 'stands' | 'walks' | 'turns' | 'sits' = 'stands'; s = 0; by = 0; dot = 0; /** when the wooden one stands (this.t) */ lands = Infinity; /** how fast his knees take him there (px/s) */ private pace: number = SEATS.walks; private at = 0; private from = 0; private to = 0; private moved = false; private idle = 0;
  constructor(readonly easy: boolean) {}
  /** (she sits on his chair already: in the real 5-10 there were two of her, 12-30) */
  dotOut() { return this.dot > 0; }
  again() { this.stays = this.late = false; this.t = this.up = this.s = this.by = this.dot = this.at = this.idle = 0; this.side = 0; this.k = 'stands'; this.from = this.to = 0; this.moved = false; this.lands = Infinity; }
  /** the wooden one is let down on the side he is not */
  private set(h: { x: number }) { if (this.side) return; this.side = h.x < CX ? 1 : -1; this.x = this.from = this.to = CX + this.side * SEATS.off; }
  get tall() { return CX - this.side * SEATS.off; }
  get landed() { return this.t >= this.lands; }
  get faces(): 1 | -1 { return this.x < CX ? 1 : -1; }
  get holds() { return this.k !== 'stands'; }
  /** (he stands by it, or is on his way into it: no help for him any more. "That one is only wood." came up as he sat down, and her "...Oh." waited two seconds for it) */
  get notYet() { return this.k !== 'stands' || this.stays; }
  /** (he STANDS by it. Who only runs past it, to and fro, is helped as ever: with `by` alone Dot never came to him for 80 s, guardianFair.test.ts 12-30) */ private stays = false;
  /** (given while he still stands: his chair comes down now, his knees take him there, and he sits before she says "...Oh.". He was on it, or on no chair at all, from one picture to the next: the jump test, 12-31) */
  given() { if (this.k !== 'stands' && this.k !== 'walks') return; this.k = 'walks'; this.late = true; this.lands = Math.min(this.lands, this.t + SEATS.drops); }
  private late = false;
  private goes() { if (this.k === 'walks') { this.k = 'turns'; this.s = 0; } }
  rests(dt: number, h: GuardHim) { this.set(h); this.up += dt; this.s += dt; if (!this.late) return; this.t += dt; this.pace = Math.max(this.pace, Math.abs(h.x - this.x) / 0.4); if (Math.abs(this.x - h.x) < 3 && this.landed) this.goes(); if (this.k === 'turns' && this.s >= SEATS.turns) { this.k = 'sits'; this.late = false; } }
  step(dt: number, h: GuardHim, tell: GuardTell) {
    this.set(h); this.t += dt; this.up += dt; this.s += dt; this.idle = h.thumb ? 0 : this.idle + dt; if (h.pushes || !h.grounded) this.moved = true; const S = SEATS, stops = h.grounded && Math.abs(h.vx) < 30;
    // (EVERYBODY HEARS WHOSE THE TALL ONE IS, while it is the only one there and he stands on its side; the wooden one comes after it. She said it at the wrong one, DIRECT-65 12-30)
    const near = Math.abs(h.x - this.tall) < 44; if (this.t >= S.tells || (this.t >= S.tall1 && near && this.moved)) tell.cue('tall'); if (this.lands === Infinity && (tell.told('tall') || this.t > 9)) this.lands = this.t + S.after;
    const T = this.t - this.lands;
    if (this.k === 'walks') { if (Math.abs(this.x - h.x) < 3) this.goes(); return; }
    if (this.k === 'turns') { if (this.s >= S.turns) { this.k = 'sits'; this.s = 0; tell.got(); } return; }
    if (this.k === 'sits' || !this.landed) return;
    // (who stops by it wants it; who walks to and fro about it wants it too, and his thumb is only late. Who runs by has forgotten it a moment after)
    this.stays = stops && Math.abs(h.x - this.x) < S.near; this.by = h.grounded && Math.abs(h.x - this.x) < S.near ? this.by + dt * (stops ? 1 : 0.6) : Math.max(0, this.by - dt * 0.4);
    if (this.by >= S.hush || T >= S.says) tell.cue('sit');
    this.at = this.moved && stops && near ? this.at + dt : 0;
    // (and who has tried it, or could not make up his mind, is told afterwards that it was only a chair)
    if (this.at >= S.tall || T >= S.says) tell.cue('doubts');
    // (a little nearer: as far as the table, and no further)
    if (T >= S.nearer && this.to === this.from && Math.abs(h.x - this.x) > 95) { this.to = CX + this.side * S.pushed; tell.cue('nearer'); }
    if (this.to !== this.from) { const u = Math.max(0, Math.min(1, (T - S.nearer) / 1.1)); this.x = this.from + (this.to - this.from) * u * u * (3 - 2 * u); }
    if (T >= S.dot) { if (!this.dot) tell.cue('first'); this.dot += dt; }
    if (this.by >= S.sits) { this.k = 'turns'; this.s = 0; tell.hush('help'); } else if (h.grounded && ((T >= S.self && this.idle > 3) || (this.easy && T >= S.easySelf))) { this.k = 'walks'; this.s = 0; this.pace = Math.max(S.walks, Math.abs(h.x - this.x) / S.there); tell.hush('help'); }
  }
  places(p: { x: number; y: number; vx: number; vy: number; grounded: boolean; facing?: number }) {
    if (this.k === 'stands') return false; if (this.k === 'walks') { const d = Math.sign(this.x - p.x); p.x += d * Math.min(this.pace / 30, Math.abs(this.x - p.x)); p.vx = d * this.pace; p.vy = 0; p.facing = d || 1; return true; }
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
function cup(c: C2, x: number, y: number, k = 1, tilt = 0, steam = 0, kind: Kind = 'cup') {
  put(c, kind, x, y + 1, 1, k, tilt); const h = (kind === 'great' ? 40 : 30) * k;
  if (steam) { c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 2.2; c.lineCap = 'round'; for (const d of [-9, 2]) { c.beginPath(); c.moveTo(x + d * k, y - h - 3); c.quadraticCurveTo(x + d * k + 5 * Math.sin(steam * 5 + d), y - h - 11, x + d * k, y - h - 19); c.stroke(); } }
}
/** her pot, its spout to `way` */
const pot = (c: C2, x: number, y: number, way: number, tip: number) => put(c, 'pot', x, y, way, 1, 0.62 * tip * way);
function heart(c: C2, x: number, y: number, k: number) { c.save(); c.translate(x, y); c.scale(k, k); c.fillStyle = '#e5484d'; c.strokeStyle = INK; c.lineWidth = 3; c.lineJoin = 'round'; c.beginPath(); c.moveTo(0, 14); c.bezierCurveTo(-24, -3, -15, -19, 0, -7); c.bezierCurveTo(15, -19, 24, -3, 0, 14); c.closePath(); c.fill(); c.stroke(); c.fillStyle = 'rgba(255,255,255,.75)'; c.beginPath(); c.ellipse(-8, -5, 3.4, 2.4, -0.6, 0, 7); c.fill(); c.restore(); }
type Kind = 'cup' | 'quick' | 'great';
const quick = (k: Cup) => k.p.v >= 180, kindOf = (k: Cup): Kind => (k.p.great ? 'great' : quick(k) ? 'quick' : 'cup');
/** HER FACES (W8-PITCH-1, the lead 12-29). `calm`: she looks at him and waits; `busy`: her eyes are on the pot; `glad`: he caught it, or he stays: eyes half shut, all of her smiles; `brave`: a cup broke: wide eyes, and a mouth as straight as she can hold it;
 * `polite`: "You'll be going, then": no smile, and she looks down at the chair, not at him; `oh`: he has sat down; `true`: the first real one */
export const faceOf = (g: Guardian): Face => { const r = g.round; if (r instanceof Sits) return r.k === 'sits' ? (into(g) < 2.2 ? 'oh' : 'true') : 'polite'; const q = r as Pours, w = g.word?.word.cue; if (!q.happy && ((g.word?.word.when === 'opens' && g.i === 0) || w?.startsWith('broke'))) return 'brave'; /* (her face goes with her words, however late they come) */ return q.happy ? 'glad' : q.hurt > 0 ? 'brave' : q.glad > 0 ? 'glad' : q.at ? 'busy' : 'calm'; };
/** what he has caught stands behind her, and so one can count */
function shelves(c: C2, need: number, wide: boolean, top: number, has: (n: number) => boolean, /** which one it is: the great mug and the red cup stay what they were */ kept: readonly Kind[], /** it was as long as for so many, and is now so far on to `need` (0..1) */ was = need, u = 1) {
  type P = ReturnType<typeof shelf>; const rows = (n: number): P[][] => { const all = Array.from({ length: n }, (_, i) => shelf(i, n, wide)); if (!wide) return [all]; const y0 = all[0].y; return [-1, 1].flatMap((d) => [0, 1].map((r) => all.filter((q) => (q.x - CX) * d > 0 && (q.y > y0 + 1) === !!r))); }, half = wide ? 20 : 26, now = rows(need), old = u < 1 ? rows(was) : now;
  // (they hang on her own threads; one that was not there comes)
  now.forEach((row, i) => { if (!row.length) return; const o = old[i].length ? old[i] : row, x0 = o[0].x + (row[0].x - o[0].x) * u - half, x1 = o.at(-1)!.x + (row.at(-1)!.x - o.at(-1)!.x) * u + half; c.save(); if (!old[i].length) c.globalAlpha *= u; thread(c, x0 + 7, top, row[0].y + 2); thread(c, x1 - 7, top, row[0].y + 2); c.translate(x0, row[0].y); c.scale((x1 - x0) / 120, 1); put(c, 'shelf', 0, 0); c.restore(); });
  if (u >= 1) now.flat().forEach((q, n) => { if (has(n)) cup(c, q.x, q.y, q.k * (kept[n] === 'great' ? 0.8 : 1), 0, 0, kept[n]); else shade(c, q.x, q.y + 1, 11, 0.5, 0.3); });
}
const keptIn = (g: Guardian, i: number): readonly Kind[] => { const r = g.rounds[i]; return r instanceof Pours ? r.kept : []; };
/** how many one sees on it. Those that are given him (Easy) come out of her hand one after the other: it was three and then eight in one blink, 12-30 */
const seen = new WeakMap<Guardian, { n: number; at: number; gives: boolean; flies: Array<{ n: number; t: number }> }>();
const GIVES = { each: 0.2, takes: 0.4 } as const;
function onShelf(g: Guardian, t: number) {
  const S = seen.get(g) ?? { n: 0, at: 0, gives: false, flies: [] }; seen.set(g, S); if (g.have < S.n || t < S.at) { S.n = g.have; S.at = t; S.gives = false; S.flies = []; }
  if (g.have - S.n > 1) S.gives = true; if (!S.gives) S.n = g.have; else if (S.n >= g.have) S.gives = false; else if (t - S.at >= GIVES.each) { S.at = t; S.flies.push({ n: S.n++, t }); }
  S.flies = S.flies.filter((q) => t - q.t < GIVES.takes); return S;
}
/** where he stood as she set off */
let from = { x: CX, y: TEA.tops[2] as number };
/** Dot by his side, over the table he is on; down through it; and once more. The table lets her through as it lets him */
function wayDown(c: C2, t: number, s: number, him: { x: number; y: number; grounded: boolean }) {
  const u = (s % SHOWS.each) / SHOWS.each; if (him.grounded) from = { x: him.x, y: him.y }; const way = from.x > CX ? -1 : 1, x = from.x + way * 46, a = soft((u - 0.25) / 0.5), y = from.y - 66 + 84 * a;
  c.save(); c.globalAlpha = Math.min(1, u * 8, (1 - u) * 6); c.strokeStyle = 'rgba(190,255,214,.75)'; c.lineWidth = 3; c.lineCap = 'round'; if (a > 0.1 && a < 1) { c.beginPath(); for (const d of [-9, 0, 9]) { c.moveTo(x + d, y - 26 - 34 * a); c.lineTo(x + d, y - 26); } c.stroke(); }
  drawDotFrame(c, flyFrame(t), x, y, 0.5, way); c.restore();
}
/** HER FULL SHELF IS PUT AWAY, one cup after the other, behind her back (they were gone from one frame to the next, DIRECT-63 12-30): the first after so long, the next so much later, each on its way for so long, and then the shelf grows (s) */
const AWAY = { first: 0.25, each: 0.17, takes: 0.42, grows: 0.35 } as const;
function away(c: C2, kept: readonly Kind[], was: number, need: number, wide: boolean, top: number, since: number, her: { x: number; y: number }) {
  const done = AWAY.first + (was - 1) * AWAY.each + AWAY.takes; shelves(c, need, wide, top, () => false, kept, was, soft((since - done) / AWAY.grows));
  for (let n = 0; n < was; n++) { const P = shelf(n, was, wide), u = Math.max(0, Math.min(1, (since - AWAY.first - n * AWAY.each) / AWAY.takes)); if (u < 1) cup(c, P.x + (her.x - P.x) * u, P.y + (her.y - 40 - P.y) * u - 46 * Math.sin(Math.PI * u), P.k * (1 - 0.35 * u) * (kept[n] === 'great' ? 0.8 : 1), 0, 0, kept[n]); }
  return since < done + AWAY.grows;
}
/** ROUND THREE, and the end: the tables go up, a small one is laid for two, and the chairs come down on her threads */
const LAST = { goes: 0.9, /** sideways her two shelves go up a little with the tables: her words stand beside her there, and lay over the cups */ lifts: 74, /** (a view narrower than this has the lives right over the left one: there they go up and away) */ roomy: 985, tea: F - 48, /** he sits, and so long after that the General's iron goes out (s) */ out: 1.1 } as const, soft = (u: number) => { const k = Math.max(0, Math.min(1, u)); return k * k * (3 - 2 * k); };
/** how the General's iron glows on her: dull red; out as he sits, after her "...Oh."; and in the very last picture faintly there again (the lead, 12-30: it never comes off before World 10) */
export const glowOf = (g: Guardian, t = 0): number => { const e = into(g), on = 0.7 + 0.25 * Math.sin(t * 1.6); return e < LAST.out ? on : e < 8.8 ? on * Math.max(0, 1 - (e - LAST.out) / 0.5) : 0.34 * Math.min(1, (e - 8.8) / 0.9); };
function last(c: C2, layer: PieceLayer, host: PieceHost, g: Guardian, z: Sits) {
  if (layer !== 'world') return; const t = host.t, v = host.view; drawParlour(c, CX, F, v); if (!z.side) return;
  const wide = v.w > v.h, H = hangs.get(g) ?? { x: CX, y: TEA.tops[2] - 70, t }, over = g.part === 'end' || g.part === 'over', e = into(g); H.x = CX; H.y += (F - 176 - H.y) * Math.min(1, (t - H.t) * 2.5); H.t = t; hangs.set(g, H);
  const need = g.needs[1], takes = over && e > 5.8 && e < 8.1, mine = z.x < CX ? CX - 34 : CX + 34, his = z.x < CX ? CX + 34 : CX - 34, top = v.y - 60, a = soft((z.up - 1) / 0.8), drop = z.lands === Infinity ? 0 : soft((z.t - z.lands + SEATS.drops) / SEATS.drops), down = (u: number) => -(1 - u) * (F - top), D = duster(z), face = faceOf(g), px = mine - z.faces * 50;
  // (at the end she takes the pot off the table, pours him a cup, and puts it back: her hand is there before it, and leaves after it)
  const lift = takes ? soft((e - 5.8) / 0.4) - soft((e - 7.8) / 0.3) : 0, tip = takes ? Math.min(1, Math.max(0, (e - 6) / 0.3)) * (1 - soft((e - 7.7) / 0.2)) : 0, potX = CX + (px - CX) * lift, potY = LAST.tea - 12 - 46 * lift, set = soft((z.up - 1.8) / 0.25), landed = z.lands === Infinity ? 0 : soft((z.t - z.lands) / 0.25);
  // (at the last her shelves go up on their threads: her line stands there now)
  c.save(); c.translate(0, -(wide ? (v.w > LAST.roomy ? LAST.lifts : 300) * soft(z.up / LAST.goes) : 0) - 300 * soft((e - 8.3) / 1.2)); shelves(c, need, wide, top, () => true, keptIn(g, 1)); c.restore(); drawQueen(c, H.x, H.y, face === 'polite' ? { x: z.landed ? z.x : z.tall, y: F } : { x: host.player.x, y: host.player.y - 50 }, t, top, reach(g, t, over && e > 5.55 && e < 8.1 ? [{ key: 'pot', x: potX - z.faces * 22 * (1 - lift), y: potY - 4 }] : a >= 1 && D.on ? [{ key: 'duster', x: D.x, y: D.y - 20 }] : []).map((h) => armOf(h, H)), face, glowOf(g, t));
  TEA.tops.forEach((y, i) => { const u = soft((z.up - (2 - i) * 0.2) / LAST.goes); if (u < 1) { c.save(); c.translate(0, -(y - top + 80) * u); drawTable(c, TEA.left, TEA.right, y, i === 0, [], t); c.restore(); } });
  // (first the small table and the tall chair; then, after her word, the one for him)
  if (a > 0) {
    c.save(); c.translate(0, down(a)); if (set < 1) { c.globalAlpha = 1 - set; thread(c, CX, top - down(a), LAST.tea); thread(c, z.tall, top - down(a), F - 128); c.globalAlpha = 1; } shade(c, CX, F - down(a), 56, 0.6 * a ** 4, 0.2); shade(c, z.tall, F - down(a), 46, 0.6 * a ** 4, 0.2);
    put(c, 'small', CX, LAST.tea); cup(c, his, LAST.tea + 5, 0.72, 0, t); if (over && e > 5.6 && e < 8.4) { c.globalAlpha = Math.min(1, (e - 5.6) / REACHES); cup(c, mine, LAST.tea + 5, 0.72, 0, e > 6.6 ? t : 0); c.globalAlpha = 1; } if (!takes) pot(c, CX, LAST.tea - 12, z.faces, 0);
    put(c, 'tall', z.tall, F + 1, -z.side); c.restore(); if (a >= 1) dusted(c, z, t, D, hands.get(g)?.L.find((h) => h.key === 'duster'), H);
  }
  if (drop > 0) { c.save(); c.translate(0, down(drop)); if (landed < 1) { c.globalAlpha = 1 - landed; thread(c, z.x, top - down(drop), F - 76); c.globalAlpha = 1; } shade(c, z.x, F - down(drop), 40, 0.6 * drop ** 4, 0.2); put(c, 'seat', z.x, F + 1, z.faces); c.restore(); }
  if (takes && tip >= 1) stream(c, px + z.faces * 26, LAST.tea - 50, mine, LAST.tea - 14); { const h = hands.get(g)?.L.find((q) => q.key === 'pot'); if (h) { const [x, y] = handAt(h, H); c.globalAlpha = shown(h); drawHand(c, x, y - 4, px < CX ? -1 : 1); c.globalAlpha = 1; } } if (takes) pot(c, potX, potY, z.faces, tip);
  if (z.dot > 0) { const u = soft(z.dot / 1.1), x = z.x - z.faces * 24, y = F - 108; drawDotFrame(c, u < 1 ? flyFrame(t) : 'perch', /* (from her own side: from the other she flew over the Queen's lace and one eye, DIRECT-63 12-30) */ x - (1 - u) * z.faces * 170, y - (1 - u) * 90, 0.5, z.faces); }
}
function stream(c: C2, x0: number, y0: number, x1: number, y1: number) { for (const [w, q] of [[6, '#5c2c1c'], [3.4, G.tea]] as const) { c.strokeStyle = q; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(x1, y0 + 2, x1, y1); c.stroke(); } }
/** he does not get up: a napkin round his neck, and then she pours a cup right over his head. Where her arm is in it */
const tuckArm = (S: SoftChair, her: { x: number; y: number }): [number, number] | null => { const side = her.x < S.x ? -1 : 1, k = soft((S.t - CHAIR.pours) / 0.6); return S.k !== 'has' ? null : k > 0 ? [S.x + S.way * 2 + side * 34, S.y - 166 - (1 - k) * 60] : S.t > CHAIR.tucks && S.t < CHAIR.tucks + 1.1 ? [S.x + side * 12, S.y - 58] : null; };
function tucked(c: C2, S: SoftChair, t: number, her: { x: number; y: number }, /** he is out of it: she pours no more */ out = false) {
  const u = soft((S.t - CHAIR.tucks) / 0.5), k = soft((S.t - CHAIR.pours) / 0.6), way = S.way, side = her.x < S.x ? -1 : 1;
  if (u > 0) { const y = S.y - 58 + 7; c.save(); c.translate(S.x + way * 4, y - (1 - u) * 40); c.fillStyle = '#fffaf0'; c.strokeStyle = INK; c.lineWidth = 1.8; c.lineJoin = 'round'; c.beginPath(); c.moveTo(-17, 0); c.quadraticCurveTo(0, 8, 17, 0); c.lineTo(3, 27); c.lineTo(-3, 27); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#6d86c8'; for (const q of [-7, 1, 8]) { c.beginPath(); c.arc(q, 9, 1.9, 0, 7); c.fill(); } c.restore(); }
  if (k > 0) { const a = c.globalAlpha; c.globalAlpha = a * Math.min(1, k * 4); const x = S.x + way * 2, y = S.y - 126 - (1 - k) * 60, px = x + side * 34; cup(c, x, y + 14, 0.8, 0, t); if (!out && k >= 1 && (S.t - CHAIR.pours) % 3 < 2) stream(c, px - side * 26, y - 28, x, y - 6); drawHand(c, px, y - 44, side); pot(c, px, y - 36, -side, k); c.globalAlpha = a; }
}
/** WHAT HE SAT IN GOES SOFTLY. He is out of it, or the round was given to him in it and the next one begins: the chair, the napkin, her pot and the cup were gone from one picture to the next (ENG-W5H's film, 12-31). They fade where they stood, in so long (s) */
const FADES = 0.4;
const satIn = new WeakMap<Guardian, { S: SoftChair | null; round: GuardRound; span: number; left: { S: SoftChair; /** it slides away by itself */ slides: boolean } | null; at: number }>();
export function leaves(g: Guardian, t: number): { S: SoftChair; slides: boolean; a: number } | null {
  const r = g.round, S = r instanceof Pours && r.chair && r.chair.k !== 'goes' ? r.chair : null, /* (the empty one on its way to him too) */ Q = satIn.get(g) ?? { S: null, round: r, span: span.now, left: null, at: 0 }; satIn.set(g, Q);
  if (Q.span !== span.now) { Q.left = null; Q.S = null; Q.span = span.now; } if (Q.S && !S) { Q.left = { S: Q.S, slides: Q.round === r && r instanceof Pours && !!r.chair }; Q.at = t; } if (S) Q.left = null; Q.S = S && { ...S }; Q.round = r;
  const a = 1 - (t - Q.at) / FADES; if (Q.left && (a <= 0 || a > 1)) Q.left = null; return Q.left && { ...Q.left, a };
}
/** WHOSE CHAIR IT IS is seen, not said: she has dusted it every morning for nine years (the story). So it shines, a full cup stands before it, her duster hangs on its back; and while he makes up his mind she goes over it once more */
function duster(z: Sits): { x: number; y: number; on: boolean; back: number } {
  const back = z.tall + z.side * -30, w = z.k === 'stands' ? (z.t - 5) % 9 : -1, on = z.t > 5 && w >= 0 && w < 2.4, u = on ? Math.min(1, w / 0.4, (2.4 - w) / 0.4) : 0, rest = { x: back - z.side * 5, y: F - 100 }, y = F - 130 + 74 * ((w - 0.4) / 1.6);
  return on ? { x: rest.x + (back - rest.x) * u + 7 * Math.sin(w * 16) * u, y: rest.y + (Math.max(F - 130, Math.min(F - 56, y)) - rest.y) * u, on, back } : { ...rest, on, back };
}
function dusted(c: C2, z: Sits, t: number, at: ReturnType<typeof duster>, hand: Hand | undefined, H: { x: number; y: number }) {
  if (hand) { const [x, y] = handAt(hand, H); c.globalAlpha = shown(hand); drawHand(c, x, y + 2, z.side); c.globalAlpha = 1; }
  c.lineCap = 'round'; for (const [w, q] of [[6, '#3a2018'], [3.6, '#b07a4c']] as const) { c.strokeStyle = q; c.lineWidth = w; c.beginPath(); c.moveTo(at.x, at.y - 24); c.lineTo(at.x, at.y); c.stroke(); }
  c.fillStyle = '#efe6fa'; c.strokeStyle = '#4a3a5c'; c.lineWidth = 1.8; c.lineJoin = 'round'; c.beginPath(); for (let k = 0; k < 7; k++) { const a = 0.15 + (k * 2.84) / 6; c.lineTo(at.x + Math.cos(a) * 11, at.y + 4 + Math.sin(a) * 19); c.lineTo(at.x + Math.cos(a + 0.22) * 7, at.y + 4 + Math.sin(a + 0.22) * 13); } c.closePath(); c.fill(); c.stroke();
  // (and it shines)
  const g = (t % 3.2) / 0.7; if (g < 1) { const r = 11 * Math.sin(Math.PI * g); c.strokeStyle = '#fffbe8'; c.lineWidth = 2.5; c.beginPath(); for (const [a, b] of [[r, 0], [0, r]] as const) { c.moveTo(at.back - a, F - 146 - b); c.lineTo(at.back + a, F - 146 + b); } c.stroke(); }
}
/** HER HANDS GO OUT AND COME BACK. An arm with the pot was there from one picture to the next, and gone again (the jump test, 12-31): now it comes from among her legs to where it is wanted, and goes back there, in so long (s). It is only drawn: she tips and pours when she did */
const REACHES = 0.2;
interface Hand { /** whose: the cup she pours, the one she goes with, the duster */ key: unknown; x: number; y: number; k: number; pot?: { way: number; tip: number } }
const hands = new WeakMap<Guardian, { t: number; span: number; L: Hand[] }>();
/** once a picture: these are wanted now */
function reach(g: Guardian, t: number, want: ReadonlyArray<Omit<Hand, 'k'>>): Hand[] {
  const Q = hands.get(g) ?? { t, span: span.now, L: [] }, d = Math.max(0, Math.min(0.1, t - Q.t)) / REACHES; hands.set(g, Q); Q.t = t; if (Q.span !== span.now) { Q.span = span.now; Q.L = []; }
  for (const h of Q.L) { const w = want.find((q) => q.key === h.key); if (w) Object.assign(h, w); h.k = w ? Math.min(1, h.k + d) : h.k - d; }
  Q.L = Q.L.filter((h) => h.k > 0); for (const w of want) if (!Q.L.some((h) => h.key === w.key)) Q.L.push({ ...w, k: d }); return Q.L;
}
/** where it is now: from where a leg of hers lies */
function handAt(h: Hand, H: { x: number; y: number }): [number, number] { const x = H.x + (h.x < H.x ? -122 : 122), y = H.y + 60, u = soft(h.k); return [x + (h.x - x) * u, y + (h.y - y) * u]; }
/** ... and how much of it one sees: it comes from among her legs */
const shown = (h: Hand) => Math.min(1, h.k * 2.5);
const armOf = (h: Hand, H: { x: number; y: number }): [number, number, number] => [...handAt(h, H), shown(h)];
/** her pot in it */
function held(c: C2, h: Hand, H: { x: number; y: number }, m: number) { if (!h.pot) return; const [x, y] = handAt(h, H), a = c.globalAlpha; c.globalAlpha = a * shown(h); drawHand(c, x, y - 4, m); pot(c, x, y + 4, h.pot.way, h.pot.tip * h.k); c.globalAlpha = a; }
/** where she hangs, eased: her own, one for each guardian */
const hangs = new WeakMap<Guardian, { x: number; y: number; t: number }>();
/** (through which table he is let, and how long still; and his thumb a step ago) */
const lets = new WeakMap<Guardian, { y: number; left: number; was: boolean; on: boolean; pulled: boolean; pushes: number }>();
/** THE SHELF: upright one, high over her; sideways there is no room over her, so two small ones, left and right of her. The n-th of them stands at x, on y, so big */
export const shelf = (n: number, need: number, wide: boolean): { x: number; y: number; k: number } => {
  if (!wide) { const d = Math.min(40, 396 / need); return { x: CX + (n - (need - 1) / 2) * d, y: SHELF, k: (0.9 * d) / 40 }; }
// (sideways: beside the tables, three in a row, the second row under the first: over them it is hers to speak. A word of hers lay over the shelf, 12-30)
  const l = Math.ceil(need / 2), left = n < l, m = left ? l : need - l, i = left ? n : n - l, row = Math.floor(i / 3), inRow = Math.min(3, m - row * 3); return { x: CX + (left ? -1 : 1) * (SPANS.side + SPANS.past + 58) + ((i % 3) - (inRow - 1) / 2) * 30, y: TEA.tops[2] - 6 + row * 44, k: 0.68 };
};
/** how high her face is: always over the top table, never behind it (only her arm with the pot goes down) */
export const faceY = (wide: boolean, table: 0 | 1 | 2 | null): number => TEA.tops[2] - (wide ? 57 : 68) + (table === null ? 0 : (2 - table) * 4);
const H0 = (g: Guardian): { x: number; y: number } => hangs.get(g) ?? { x: CX, y: TEA.tops[2] - 70 };
/** one she has caught herself: over the floor, and up again with her leg; null: it is away */
const savedY = (k: Cup): number | null => { const u = (k.t - SAVES.holds) / SAVES.up; return u >= 1 ? null : F - SAVES.over - 190 * soft(Math.max(0, u)); };
/** what is left of it: the cup itself, in five pieces that jump apart and lie down (white teeth on a brown patch looked like a trap, in the real 5-10, 12-30) */
function shards(c: C2, k: Cup) {
  for (let i = 0; i < 5; i++) {
    const a = -2.6 + i * 0.52, u = Math.min(1, k.t * 2.4), x = k.x + Math.cos(a) * 46 * u, y = F - 2 - 60 * u * (1 - u) + (i % 2) * 3; c.save(); c.translate(x, y); c.rotate((i - 2) * 0.9 * u + (i - 2) * 0.12);
    c.beginPath(); c.moveTo(0, -11); for (const q of [-0.1, 0.24, 0.5, 0.76, 1.1]) { const b = (i + q) * 1.257 - 1.57; c.lineTo(Math.cos(b) * (q === 0.5 ? 26 : 34), -11 + Math.sin(b) * (q === 0.24 ? 20 : 30)); } c.closePath(); c.clip(); cup(c, 0, 0, 1, 0, 0, kindOf(k)); c.restore();
  }
}
/** since when it is seen (s) */
const born = new WeakMap<Cup, number>();
/** what she was still pouring as the round was won is taken away softly */
const stood = new WeakMap<Guardian, { on: Cup[]; off: Array<{ k: Cup; at: number }> }>();
/** the pot, and every cup: before him, for where she pours he stood in front of a new one and hid it (DIRECT-65, 12-29) */
function poured(c: C2, t: number, g: Guardian, r: Pours, need: number, wide: boolean) {
    const at = r.at, from = at ? (at.way > 0 ? TEA.left : TEA.right) - at.way * 14 : 0, tip = at ? Math.min(1, Math.max(0, at.t - 0.35) / 0.3) : 0, place = (n: number) => shelf(n, need, wide);
    if (at && tip >= 1) { const top = TEA.tops[at.p.table]; stream(c, from + at.way * 20, top - 48, at.x, top - 12); } for (const h of hands.get(g)?.L ?? []) held(c, h, H0(g), h.x < CX ? -1 : 1);
    const W = stood.get(g) ?? { on: [], off: [] }; stood.set(g, W); for (const k of W.on) if (!r.cups.includes(k)) W.off.push({ k, at: t }); W.on = r.cups.filter((k) => k.phase === 'tips' || k.phase === 'slides' || k.phase === 'teeters'); W.off = W.off.filter((q) => t >= q.at && t - q.at < REACHES);
    for (const { k, at: since } of W.off) { const a = c.globalAlpha; c.globalAlpha = a * (1 - (t - since) / REACHES); cup(c, k.x, k.y - k.up, 1, 0, 0, kindOf(k)); c.globalAlpha = a; }
    for (const k of r.cups) {
      if (k.phase === 'caught') { const u = Math.min(1, k.t / CUP.flies), P = place(Math.min(need - 1, k.n)); if (u < 1) cup(c, k.x + (P.x - k.x) * u, k.y + (P.y - k.y) * u - 70 * Math.sin(Math.PI * u), 1, 0, 0, kindOf(k)); }
      else if (k.phase === 'broken') { if (k.t < CUP.hot) { c.globalAlpha = 1 - k.t / CUP.hot; c.fillStyle = '#a5602f'; c.beginPath(); c.ellipse(k.x, F, 34, 6, 0, 0, 7); c.fill(); shards(c, k); c.globalAlpha = 1; } }
      else if (k.phase === 'saved') { const y = savedY(k); if (y !== null) cup(c, k.x, y, 1, 0, k.t < 0.3 ? 0 : t, kindOf(k)); }
      else if (k.phase === 'teeters') cup(c, k.x + k.way * 6, k.y - k.up, 1, k.way * (0.22 + 0.2 * Math.sin(k.t * 20)), t, kindOf(k));
      else if (k.phase === 'falls') cup(c, k.x, k.y, 1, k.way * (0.5 + k.t * 5), 0, kindOf(k)); else { const a = c.globalAlpha; /* (a new one is set down) */ if (k.phase === 'tips') { const b = born.get(k) ?? t; born.set(k, b); c.globalAlpha = a * Math.max(0, Math.min(1, (t - b) / REACHES)); } if (quick(k) && k.phase === 'slides') { c.strokeStyle = 'rgba(255,251,232,.7)'; c.lineWidth = 3; for (const [d, l] of [[-8, 26], [-20, 38]] as const) { c.beginPath(); c.moveTo(k.x - k.way * 24, k.y + d); c.lineTo(k.x - k.way * (24 + l), k.y + d); c.stroke(); } } cup(c, k.x, k.y - k.up, 1, 0, t, kindOf(k)); c.globalAlpha = a; }
    }
}
/** the tables, the walls and all that stands on them, as wide as this way of holding the phone has it */
function fit(host: PieceHost, g: Guardian) {
  const want = host.view.w > host.view.h ? SPANS.side : SPANS.up, was = span.now; span.now = want; bounds.x0 = TEA.x0 - 10; bounds.x1 = TEA.x1 + 10;
  for (const f of host.platforms) if (TEA.tops.some((y) => y === f.y)) { f.x = TEA.left; f.width = TEA.right - TEA.left; } else if (f.y < TEA.tops[2]) { if (f.x < CX) f.width = TEA.x0 - f.x; else { f.width += f.x - TEA.x1; f.x = TEA.x1; } }
  if (was === want || g.round instanceof Sits) return; const k = want / was, at = (x: number) => CX + (x - CX) * k; host.player.x = at(host.player.x); if (g.round instanceof Pours) { for (const c of g.round.cups) c.x = at(c.x); g.round.chair = null; }
}
/** upright: where the floor stands (a share of the view's height). On a short phone lower, so that her shelf is under the hearts and the lights, and her words over her head, not on her face (320 x 568, 12-30); with the drawn buttons as high as they need it */
export const footOf = (v: { w: number; h: number; zoom?: number }): number => (controlStyle() === 'pad' ? 0.66 : Math.min(0.8, Math.max(0.66, (F + 40 - SHELF + 34 + 88 / (v.zoom ?? 0.74)) / v.h)));
export const HOSTESS: GuardianCast = {
  rounds: (row, easy) => { warmDot(); loadTeaArt(); return row.rounds.map((_, i) => (i === 2 ? new Sits(easy) : new Pours((easy ? POURS.easy : POURS.normal)[i], easy, i > 0, i > 0 ? TRIO[easy ? 'easy' : 'normal'] : [], (easy ? row.rounds[i].easyNeed : row.rounds[i].need) ?? row.need, i > 0 ? 2.5 : 0.2))); },
  mouth: (g) => { const H = hangs.get(g) ?? { x: CX, y: TEA.tops[2] - 70 }; /* (over: her shelves have gone up, so the card stands over her back, under the hearts and the lives: it lay across them in the real 5-10, 12-30) */ if (g.part === 'over') return { x: H.x, y: H.y - 100, head: { x0: H.x - 74, x1: H.x + 74, y: H.y - 100 } }; const at = g.round instanceof Pours ? g.round.at : null; /* (never where she pours) */ return { x: H.x, y: H.y - (span.now === SPANS.side ? 108 : 97 /* (320 wide: two lines stay under her shelf) */), ...(at ? { off: at.way > 0 ? TEA.left : TEA.right } : {}), head: { x0: H.x - 74, x1: H.x + 74, y: H.y - (seated(g) ? 20 : 6) } }; },
  // (sideways as near as it goes: the box is what `near` can hold, bossCamera.ts nearHolds; under the hearts there is still room for her, the shelves and him on the top table)
  look: (_g, _p, v) => (v.w > v.h ? { x0: TEA.x0, x1: TEA.x1, y0: F - 218, y1: F + 14, near: true, still: 'both', /* (it stands: it sank as he went down to the lowest table, and the lights lay on her lace) */ foot: 0.885, rate: 3 } : /* (the frame keeps 40 px more round its box, bossCamera.ts: so all of the room is just in) */ { x0: TEA.x0 + 38, x1: TEA.x1 - 38, y0: SHELF - 34, y1: F + 40, wide: 1.9, still: 'both', foot: footOf(v), rate: 3 }),
  // (Dot has a place of her own: beside Pokey there is none, and she hung on the Queen's brow and flew across her eyes. Sideways under the small shelf on the right, upright between the shelf and her back; at the last over his chair, DIRECT-63 12-30)
  stand(g) { const wide = span.now === SPANS.side, z = seated(g), H = H0(g), d = z ? z.side || 1 : 1; if (z) return { x: CX + d * (SEATS.off + (wide ? 150 : 96)), y: F - 168 }; /* (in round one on the left: he begins on the right, and her first card came up where he may step down, and jumped) */ return wide ? { x: CX + (g.i ? 1 : -1) * (SPANS.side + SPANS.past + 58), y: F - 96 } : { x: CX + 138, y: H.y - 96 }; },
  // (her face, and all of her tables: one place that stands still, so a card finds room beside it at once and never has to move. It lay over her face, and ran from the cups; the real 5-10, 12-30)
  wants(g) {
    const H = H0(g), top = H.y - 60, wide = span.now === SPANS.side, r = g.round, z = seated(g), need = z ? g.needs[1] : g.need;
    // (nor over the shelf they fly to; in round three it hangs higher, sideways)
    const up = z && wide ? LAST.lifts : 0, all = Array.from({ length: need }, (_, n) => shelf(n, need, wide)), box = (Q: typeof all) => ({ x0: Q[0].x - 26, x1: Q.at(-1)!.x + 26, y0: Q[0].y - up - (wide ? 40 : 190 /* (and upright the lights over it) */), y1: Q.at(-1)!.y - up + (wide ? 34 /* (the tag with her name stands over the card) */ : 14) });
    return [r instanceof Pours ? { x0: TEA.left - 34, x1: TEA.right + 34, y0: top, y1: TEA.tops[0] + 12 } : { x0: CX - SEATS.off - 60, x1: CX + SEATS.off + 60, y0: top, y1: F + 10 }, ...(wide ? [box(all.filter((q) => q.x < CX)), box(all.filter((q) => q.x > CX))] : [box(all)])];
  },
  tugs: true, unstruck: true,
  /** (a cup can cost a heart from the moment it stands on the edge; till then nothing here can) */
  winds: (g) => !(g.part === 'plays' && g.round instanceof Pours && g.round.cups.some((k) => !k.p.lost && (k.phase === 'teeters' || k.phase === 'falls'))),
  // (round two, on Normal: a heart lies on the lowest table, on his way; it is for who has lost one)
  // (a pull down lets him through the table he stands on; the lowest too, on to the floor)
  steps(dt, host, g) {
    fit(host, g);
    const p = host.player, L = lets.get(g) ?? { y: 0, left: 0, was: false, on: false, pulled: false, pushes: 0 }; lets.set(g, L); const pull = !!host.tug, G = host.glass?.(), r = g.round;
    if (r instanceof Pours && ((G?.on && (!L.on || (G.pushes && G.pushes !== L.pushes))) || host.flick || pull)) r.touched = true; if (r instanceof Pours) r.pulled = L.pulled; L.on = !!G?.on; L.pushes = G?.pushes ?? 0;
    if (g.part === 'opens' && r instanceof Pours) r.slips(dt, p);
    // (the last round: the tables are cleared away)
    if (r instanceof Sits) { for (const f of host.platforms) if (TEA.tops.some((k) => k === f.y)) f.broken = true; return; }
    if (pull && !L.was && p.grounded && g.part !== 'end') { const on = TEA.tops.find((y) => Math.abs(p.y - y) < 6); if (on !== undefined) { L.y = on; L.left = 0.3; L.pulled = true; } }
    if (r instanceof Pours && r.chairs && !r.easy && !r.gift.taken && p.hp < p.maxHp && Math.abs(p.x - r.gift.x) < 34 && p.y <= r.gift.y + 40 && p.y > r.gift.y - 24) { r.gift.taken = true; p.hp++; sound.playHeartPickup(); }
    L.was = pull; if (L.left > 0) L.left -= dt; for (const f of host.platforms) { const y = TEA.tops.find((k) => k === f.y); if (y !== undefined) f.broken = L.left > 0 && y === L.y; }
  },
  draw(c: C2, layer: PieceLayer, host, g) {
    const t = host.t, v = host.view, z = seated(g), L = leaves(g, t), went = (what: () => void) => { c.save(); c.globalAlpha = L!.a; what(); c.restore(); }, gone = () => { if (L && !L.slides && layer === 'world') went(() => { shade(c, L.S.x, L.S.y, 44, 0.45, 0.2); put(c, 'armchair', L.S.x, L.S.y + (L.S.k === 'has' ? 4 : 1), L.S.way); }); if (L && layer === 'front') went(() => { if (!L.slides && L.S.k === 'has') put(c, 'armchairFront', L.S.x, L.S.y + 5, L.S.way); tucked(c, L.S, t, H0(g), true); }); };
    if (z) { last(c, layer, host, g, z); gone(); return; } const r = g.round as Pours, S = r.chair;
    if (layer === 'front') { poured(c, t, g, r, g.need, v.w > v.h); if (r.shows !== null) wayDown(c, t, r.shows, host.player); }
    if (layer === 'front' && S?.k === 'has') { put(c, 'armchairFront', S.x, S.y + 5, S.way); tucked(c, S, t, H0(g)); } if (layer === 'front') gone();
    if (layer !== 'world') return; drawParlour(c, CX, F, v);
    const at = r.at, wide = v.w > v.h, H = hangs.get(g) ?? { x: CX, y: TEA.tops[2] - 70, t }, to = faceY(wide, at ? at.p.table : null), face = faceOf(g); /* (he stands before her face: she looks round him) */ const him = host.player, before = him.y < TEA.tops[2] + 60 && Math.abs(him.x - CX) < 74 ? (him.x > CX ? -1 : 1) * 46 : 0; H.x += (CX + (before || (at ? -at.way * 24 : 0)) - H.x) * Math.min(1, (t - H.t) * 6); H.y += (to - H.y) * Math.min(1, (t - H.t) * 7); H.t = t; hangs.set(g, H);
    const need = g.need, flying = (n: number) => r.cups.some((k) => k.phase === 'caught' && k.n === n && k.t < CUP.flies), place = (n: number) => shelf(n, need, wide); const O = onShelf(g, t), since = g.i !== 1 ? 99 : g.part === 'opens' ? (g.count[1].t > 0 ? 99 : g.t) : g.part === 'plays' ? g.count[1].t + GUARD.opens : 99;
    if (since > 2.5 || !away(c, keptIn(g, 0), g.needs[0], need, wide, v.y - 60, since, H)) shelves(c, need, wide, v.y - 60, (n) => n < O.n && !flying(n) && !O.flies.some((q) => q.n === n), r.kept);
    for (const q of O.flies) { const P = place(q.n), u = (t - q.t) / GIVES.takes; cup(c, H.x + (P.x - H.x) * u, H.y - 40 + (P.y - H.y + 40) * u - 50 * Math.sin(Math.PI * u), P.k); }
    const arms: Array<Omit<Hand, 'k'>> = [], from = at ? (at.way > 0 ? TEA.left : TEA.right) - at.way * 14 : 0, tip = at ? Math.min(1, Math.max(0, at.t - 0.35) / 0.3) : 0; if (at) arms.push({ key: at.p, x: from, y: TEA.tops[at.p.table] - 62, pot: { way: at.way, tip } });
    // (and for the first half of its way her arm goes with it: hers still)
    for (const k of r.cups) if (k.phase === 'slides' && ((!k.p.lost && r.way(k) < CUP.hers) || k.up > 4)) arms.push({ key: k, x: k.x - k.way * 24, y: k.y - 16 - k.up });
    for (const k of r.cups) { const y = k.phase === 'saved' ? savedY(k) : null; if (y !== null) arms.push({ key: k, x: k.x - k.way * 14, y: y - 4 }); }
    const tuck = S && tuckArm(S, H); if (tuck) arms.push({ key: 'chair', x: tuck[0], y: tuck[1] });
    drawQueen(c, H.x, H.y, face === 'busy' ? { x: from, y: TEA.tops[at!.p.table] - 40 } : face === 'brave' ? { x: r.cups.find((k) => k.phase === 'broken')?.x ?? host.player.x, y: F } : { x: host.player.x, y: host.player.y - 50 }, t, v.y - 60, reach(g, t, arms).map((h) => armOf(h, H)), face, glowOf(g, t));
    TEA.tops.forEach((y, i) => drawTable(c, TEA.left, TEA.right, y, i === 0, r.cups.filter((k) => k.p.table === i && (k.phase === 'tips' || k.phase === 'slides' || k.phase === 'teeters')).map((k) => k.way), t));
    if (r.chairs && !r.easy && !r.gift.taken) heart(c, r.gift.x, r.gift.y + 3 * Math.sin(t * 3), 1);
    if (S) { const hop = S.k === 'has' ? 0 : 5 * Math.abs(Math.sin(S.t * 14)); if (S.k === 'goes') c.globalAlpha = Math.max(0, 1 - S.t / CHAIR.goes); if (S.k !== 'goes') shade(c, S.x, S.y, 44, 0.45, 0.2); put(c, 'armchair', S.x, S.y - hop + (S.k === 'has' ? 4 : 1), S.way); c.globalAlpha = 1; } gone();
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
