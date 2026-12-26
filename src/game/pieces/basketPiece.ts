/**
 * pieces/basketPiece — TWO IN ONE BASKET and THE OTTERS WHO LOOK running on a stage (basketRow.ts, ENG-W6BASKET; direct/lay.ts Beat.lunch, Beat.sits).
 * The engine gives it one thing no piece had: his input before he moves (steer), for a sloth in a basket walks, stops and gets out by rules of his own.
 * Everything else is the hook's. All of it from the stage's rows; no stage id, world number or x of its own.
 */
import { sound } from '../audio.ts';
import { drawDotFrame, flyFrame, warmDot } from '../dotSprite.ts';
import type { FocusBox, PieceHost, PieceHurt, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import type { GeneratedStage } from '../stageGenerator.ts';
import type { OpenWaterRow } from '../openWater.ts';
import { PHYS } from '../physics.ts';
import { drawAfter, drawRiser, drawWarning, warmRings } from '../ringsArt.ts';
import { grayAt, ringsAt, RISERS } from '../ringsUp.ts';
import {
  BASKET, BASKET_BROKE, DRIFT, driftMid, BASKET_CAUGHT, BASKET_IN, BASKET_GIFT, BASKET_LOOKED, BASKET_ROLLED, COMES, GIFT, ROLL, SAID, feetOf, floorUnder, frontOf, LEAVES, LOOK, lookAt, lookTimes, NEAR, placeOf, pullAt, QUEUE, SIT, sitAt, sitArc,
  SITTER_SEEN, spearTimes, STILL, breathUp, DASH, NAP, plainReach, runsOf, NAP_PETAL, noseOf, type NapRow, type LunchRow, type LookPhase, type LookTimes, type OtterAt, type SitPhase, type SitRow,
} from '../basketRow.ts';
import type { Collectible, Platform } from '../types.ts';
import { inLight, LIGHT, lightAt, type LightNow, type LitSpan, litSpans } from '../basketLight.ts';
import { BASKET_FRAMES, LAMP, put, putLantern, putLeaper, putNapper, putOtter, putSleeper, putPost, warmBaskets } from '../basketArt.ts';

/** his speed's share while he is held: nothing to see (at 0 itself the run code would brake him backward) */
const HELD = 1e-4;
/** upright he sees this far ahead of him, more than behind (px) */
const AHEAD = 290;
/** his basket hides an otter this near his middle; and he shuffles this much farther on before his thumb is off (px) */
const HIDES = 74, STEPS = 60;
/** the engine's input state, as far as this reads and writes it */
export interface BasketInput { left: boolean; right: boolean; up: boolean; down: boolean; jumpPressed: boolean; jumpHeld: boolean; punchPressed: boolean; kickPressed: boolean; megaPunchPressed: boolean }
/** come back, he has moved once he is this far from there (px), or has jumped */
const MOVED = 10;
/** an otter in the way of a rolling basket: he jumps when it is this near, and is down this far behind it, this high (px) */
const JUMP = { sees: 120, past: 95, high: 150 } as const;
/** an otter's face over his feet (px) */
const FACE = 70;
export interface BasketNow { row: number; home: { x: number; y: number }; x: number; y: number; /** just got out of: not to be stepped into till he is clear of it */ left: boolean; gone: boolean; /** fish on its lid, and how long the last has been falling onto it */ fish: number; fishT: number }
export interface RowNow {
  row: LunchRow; t: LookTimes;
  /** seconds since he came; NaN: it waits for him */
  clock: number;
  phase: LookPhase; s: number; u: number; since: number;
  /** whose turn it is: his place in the row's otters (-1: nobody's yet), and which way he turns to look (1: right) */
  who: number; side: 1 | -1;
  /** this look is the sleepy one's first: it catches nobody; and whether he has had it */
  mild: boolean; slept: boolean;
  /** how long into this look he has been seen moving, or out of a basket (s) */
  seen: number;
  /** over: his basket broke */
  done: boolean;
  /** the line's pull this round (0..1), and how many rafts it has come up in all */
  pull: number; bites: number;
  /** a row whose otters light one side each (LunchRow.sweep): each one's light now */
  lights?: LightNow[];
  /** and what each one's light lies on, both sides of him, to its full reach */
  lies?: LitSpan[][];
  /** its long runs (LunchRow.dash): each one's start, and the next safe place */
  dashes?: Array<{ from: { x: number; y: number }; to: { x: number; y: number } }>;
  /** the roll (LunchRow.roll): not yet, on its way, dizzy at the bottom, or over; how far it has come (px), its way (px/s), since when (s); its foot, and how fast it falls */
  roll?: { at: 'before' | 'goes' | 'dizzy' | 'over'; s: number; v: number; t: number; y: number; vy: number };
  /** the lunch hidden in it (LunchRow.gift): done; the visit now: how long (s), and from where he came to where he stands */
  gift?: { done: boolean; t: number; x: number; to: number };
  /** the raft that drifts (LunchRow.drift): its floor, its own basket, how fast it goes now (px/s), how long he has sat still on it (s) */
  raft?: { plat: Platform; basket: BasketNow; v: number; sat: number };
}
export interface SitNow { row: SitRow; water: OpenWaterRow; top: number; clock: number; phase: SitPhase; u: number; done: boolean; short: boolean }

export class BasketPiece implements StagePiece {
  readonly kind = 'basket';
  readonly layers: readonly PieceLayer[] = ['world', 'front'];
  readonly rows: RowNow[];
  readonly baskets: BasketNow[] = [];
  readonly sitters: SitNow[] = [];
  /** the water's top round each otter's post */
  private readonly posts = new Map<object, number>();
  /** who sleeps on the water, and its top there */
  readonly naps: Array<{ row: NapRow; y: number; /** the petal on his nose; how long it has been off it (s), or -1; how much it flutters, 0 to 1 */ petal?: Collectible; off: number; stir: number }> = [];
  /** the basket he is in, or null; how long he has been in it (s) */
  worn: BasketNow | null = null;
  wornT = 0;
  /** the one he was last in */
  private last: BasketNow | null = null;
  /** caught: how long ago (s), by whom, at which of the row's otters */
  caught: { t: number; row: RowNow; who: number; x: number; y: number; was: BasketNow | null; /** what the otter says, and when it had been read (NaN: not yet) */ say?: string; read?: number } | null = null;
  /** where he is put back, on this stretch: where he came onto it, or last got into a basket, sat through a look or got out, and in which one */
  back: { x: number; y: number; basket: BasketNow; row: RowNow } | null = null;
  /** what the guide may point at (stagePiece.types.ts guideThings): the otter who speaks, or nobody */
  readonly guideThings: Array<{ kind: 'otter'; x: number; y: number }> = [];
  private readonly face = { kind: 'otter' as const, x: 0, y: 0 };
  /** where he came back, until he has moved from it */
  private still: number | null = null;
  private putBack = false;
  /** what an otter has said to him as he caught him (LunchRow.caughtSay): kept through every put-back of this play */
  private readonly told = new Set<string>();
  private tries = 0;
  /** after a put-back: how long the view still holds the otter who caught him (s) */
  private showT = 0;
  private showAt: OtterAt | null = null;
  private broke: { x: number; y: number; t: number } | null = null;
  private popped: { x: number; y: number; n: number; t: number } | null = null;
  private moved = 0;
  /** he pushes on at the raft's edge: the basket rocks where it stands, and whoever looks sees it */
  private strains = false;
  /** she has her wings over her eyes from here on (LunchRow.blind) */
  blind = false;
  /** a catch not yet paid for: Normal, a heart; Easy, the put-back alone (the lead, 12-23) */
  private due = false;
  private readonly easy: boolean;

  private readonly floors: readonly Platform[];
  constructor(stage: GeneratedStage, host: PieceHost) {
    this.floors = stage.platforms;
    const easy = (this.easy = host.easy), water = stage.openWater ?? [];
    for (const row of stage.lunch ?? []) for (const o of row.otters) { const g = o.post ? grayAt(water, o.x, 20) : undefined; if (g) this.posts.set(o, g.y); }
    this.rows = (stage.lunch ?? []).map((row) => ({ row, t: lookTimes(row, easy), clock: NaN, phase: 'free', s: 0, u: 0, since: -1, who: -1, side: 1, mild: false, slept: false, seen: 0, done: false, pull: 0, bites: 0, ...(row.roll ? { roll: { at: 'before' as const, s: 0, v: 0, t: 0, y: 0, vy: 0 } } : {}), ...(row.gift !== undefined ? { gift: { done: false, t: -1, x: 0, to: 0 } } : {}), ...(row.dash ? { dashes: runsOf(row, stage.platforms).filter((q) => q.to.x - q.from.x > plainReach(lookTimes(row, easy))) } : {}), ...(row.sweep ? { lights: row.otters.map((_, i) => lightAt(row.sweep!, i, 0, easy)), lies: row.otters.map((o) => litSpans(stage.platforms, water, o.x, feetOf(o, row.floor), row.sweep!.reach)) } : {}) }));
    this.rows.forEach((r, i) => { for (const p of r.row.at) { const h = placeOf(p, r.row.floor); this.baskets.push({ row: i, home: h, x: h.x, y: h.y, left: false, gone: false, fish: 0, fishT: 9 }); } });
    this.rows.forEach((r, i) => {
      const d = r.row.drift;
      if (!d) return;
      const h = driftMid(d), basket: BasketNow = { row: i, home: h, x: h.x, y: h.y, left: false, gone: false, fish: 0, fishT: 9 };
      this.baskets.push(basket);
      r.raft = { plat: stage.platforms.find((p) => p.art === 'kit' && p.width === DRIFT.w && Math.abs(p.x - d.x0) < 1 && Math.abs(p.y - d.floor) < 1)!, basket, v: 0, sat: 0 };
    });
    for (const row of stage.sitters ?? []) {
      const w = grayAt(water, row.from, 30)!;
      const top = Math.min(...stage.platforms.filter((p) => p.type === 'solid' && !p.bed && row.stump >= p.x && row.stump <= p.x + p.width && p.y < w.y && p.y > w.y - 160).map((p) => p.y));
      this.sitters.push({ row, water: w, top, clock: NaN, phase: 'quiet', u: 0, done: false, short: false });
    }
    for (const row of stage.naps ?? []) {
      const at = row.petal && noseOf(row), petal = at ? stage.collectibles.find((c) => c.type === 'flower' && c.held && Math.abs(c.x - at.x) < 1 && Math.abs(c.y - at.y) < 1) : undefined;
      this.naps.push({ row, y: row.floor ?? water.find((w) => w.kind === 'clear' && row.x > w.x0 && row.x < w.x1)!.y, ...(petal ? { petal } : {}), off: petal && !petal.collected ? -1 : 99, stir: 0 });
    }
    warmBaskets();
    warmDot();
    if (this.rows.some((r) => r.row.queue) || this.sitters.length) warmRings(['spear']);
  }

  // ── what the engine asks before he moves ──

  /** his thumb while he is in a basket, or being tipped out of one: what is left of it, and his speed's share (a side held is never let go of for him: it
   *  carries him on as soon as he may) */
  steer(inp: BasketInput, host: PieceHost): number {
    const p = host.player;
    if (this.caught) { this.hush(inp); inp.jumpPressed = false; p.vx = 0; return HELD; }
    const b = this.worn;
    if (!b) return 1;
    if (this.rolling()) { this.hush(inp); inp.jumpPressed = inp.jumpHeld = false; p.vx = 0; return HELD; }
    // (a flick up: out of it, and that flick is his jump, as from any floor; nothing jumps with a basket on in the air)
    if (inp.jumpPressed) {
      if (p.grounded) { this.out(host); return 1; }
      inp.jumpPressed = false;
    }
    this.hush(inp);
    inp.jumpHeld = false;
    const dir = inp.left ? -1 : inp.right ? 1 : 0;
    this.strains = false;
    // (on the raft, the basket stands whole on it: no nearer an edge than its own half, but for the bank it lies against)
    if (p.grounded) for (const r of this.rows) {
      const f = r.raft?.plat;
      if (!f || Math.abs(p.y - f.y) > 6 || p.x < f.x || p.x > f.x + DRIFT.w) continue;
      if (dir === 1 && f.x < r.row.drift!.x1 - DRIFT.w && p.x >= f.x + DRIFT.w - BASKET.half) { p.vx = 0; this.strains = true; return HELD; }
      if (dir === -1 && f.x > r.row.drift!.x0 && p.x <= f.x + BASKET.half) { p.vx = 0; this.strains = true; return HELD; }
    }
    // (the lip: he cannot see his feet, so the basket will not go over a drop he cannot bump down)
    if (p.grounded) for (const d of [-1, 1] as const) if ((dir === d || p.vx * d > 0) && !floorUnder(host.platforms, p.x + d * 7, p.y, BASKET.bump)) { p.vx = 0; return dir === d || !dir ? HELD : BASKET.speed; }
    const most = PHYS.maxRun * BASKET.speed;
    if (Math.abs(p.vx) > most) p.vx = Math.sign(p.vx) * most;
    return BASKET.speed;
  }
  /** the row whose basket is rolling with them in it, or lies there dizzy */
  rolling(): RowNow | undefined { return this.rows.find((r) => r.roll?.at === 'goes' || r.roll?.at === 'dizzy'); }
  private hush(inp: BasketInput) { inp.up = inp.down = inp.punchPressed = inp.kickPressed = inp.megaPunchPressed = false; }

  /** Dot is out in the stage: in the basket, or by his shoulder with her cheeks showing: no second one by him */
  dotOut(): boolean { return !!this.worn || !!this.caught || this.rows.some((r) => !Number.isNaN(r.clock) && !r.done); }

  private into(b: BasketNow, host: PieceHost) {
    // (each line goes once he has done what it says)
    host.did?.('hide');
    if (this.last && this.last !== b && this.last.row === b.row) host.did?.('over');
    this.last = b;
    this.worn = b; this.wornT = 0; b.left = false;
    this.back = { x: b.x, y: b.y, basket: b, row: this.rows[b.row] };
    host.moment?.(BASKET_IN);
    sound.playLand(0.5);
  }
  private out(host: PieceHost) {
    const b = this.worn!, p = host.player;
    if (p.grounded) { b.x = p.x; b.y = p.y; }
    b.left = true;
    this.back = { x: b.x, y: b.y, basket: b, row: this.rows.find((r) => !Number.isNaN(r.clock)) ?? this.rows[b.row] };
    this.worn = null;
    if (b.fish) { this.popped = { x: p.x, y: p.y, n: b.fish, t: 0 }; b.fish = 0; }
    sound.playLeafPickup();
  }

  // ── one step ──

  step(dt: number, host: PieceHost) {
    const p = host.player;
    this.px = p.x; this.py = p.y;
    if (this.broke && (this.broke.t += dt) > 1.2) this.broke = null;
    if (this.popped && (this.popped.t += dt) > 1) this.popped = null;
    for (const b of this.baskets) b.fishT += dt;
    if (this.showT > 0) { this.showT -= dt; if (this.showAt) this.hold(host, this.showAt); }
    for (const q of this.sitters) this.stepSitter(q, dt, host);
    for (const q of this.naps) if (q.petal) this.stepPetal(q, dt, host);
    if (this.caught) { this.stepCaught(dt, host); return; }
    if (this.worn) {
      this.wornT += dt;
      // (a vine, a swim, a knock, a jump pressed as he came down: whatever lifts him has him out of it, and it stays where it last stood)
      const roll = this.rows.find((r) => r.roll && r.roll.at !== 'over');
      if (roll) this.stepRoll(roll, dt, host);
      if (p.climbing || p.isVineSwinging || p.hanging || p.swim || p.vy < -60) this.out(host);
      else if (p.grounded) { this.worn.x = p.x; this.worn.y = p.y; }
    } else this.stepIn(host);
    for (const r of this.rows) if (r.raft) this.stepRaft(r, dt, host);
    // (he sits where a long run starts: the picture opens until the next safe place is in it)
    if (this.worn && p.grounded) for (const r of this.rows) for (const { from, to } of r.done ? [] : r.dashes ?? []) if (p.x > from.x - DASH.near && p.x < from.x + 12 && Math.abs(p.y - from.y) < BASKET.bump) host.frame({ x0: p.x - 6, x1: to.x + DASH.past, y0: Math.min(p.y, to.y) - 130, y1: Math.max(p.y, to.y) + 24, wide: DASH.wide });
    this.moved = !p.grounded || Math.abs(p.vx) > STILL || (this.strains && !!this.worn) ? this.moved + dt : 0;
    if (this.still !== null && (Math.abs(p.x - this.still) > MOVED || p.vy < -60)) this.still = null;
    if (this.still === null) for (const r of this.rows) if (!r.row.sweep) this.stepRow(r, dt, host);
    for (const r of this.rows) if (r.row.sweep) { this.stepSweep(r, dt, host); if (this.caught) return; }
    for (const { row: { blind, x0 } } of this.rows) if (blind !== undefined && (blind === true ? p.x > x0 - COMES : typeof blind === 'number' ? p.x > blind : !!host.had?.(blind))) this.blind = true;
    this.speaks();
  }

  /** the petal on a sleeper's nose: up and down with his breath; it flutters while somebody stands by him; a hop there has it off, and it flies to him who hopped */
  private stepPetal(q: BasketPiece['naps'][number], dt: number, host: PieceHost) {
    const c = q.petal!, p = host.player, n = noseOf(q.row), near = Math.abs(p.x - n.x) < NAP.reach && p.y > q.y - 260 && p.y < q.y + 6;
    if (c.collected && q.off < 0) { q.off = 99; return; } // (picked up before: he comes back to a flag past it)
    if (q.off >= 0) q.off += dt;
    if (c.collected || !c.held) return;
    if (q.off < 0) {
      q.stir += ((near ? 1 : 0) - q.stir) * Math.min(1, dt * 6);
      c.x = n.x + 2.4 * q.stir * Math.sin(host.t * 17); c.y = n.y - NAP.lift * breathUp(host.t + q.row.x * 0.013) - 5 * q.stir * (0.5 + 0.5 * Math.sin(host.t * 11));
      if (!near || p.grounded || p.swim || p.climbing || p.y > q.y - NAP.over) return;
      q.off = 0; host.moment?.(NAP_PETAL);
      return;
    }
    // (up off his nose on the air of the hop, then to him, faster and faster: never away from him)
    const tx = p.x - c.x, ty = p.y - 30 - c.y, d = Math.hypot(tx, ty), v = q.off < 0.16 ? 0 : 260 + 1500 * (q.off - 0.16);
    if (v === 0) { c.y -= 190 * dt; return; }
    if (d < 24 + v * dt) { c.x = p.x; c.y = p.y - 24; delete c.held; return; }
    c.x += (tx / d) * v * dt; c.y += (ty / d) * v * dt;
  }

  /** the face of the otter who speaks (`story: 'Otter'`, speaker.ts): whose ears are up; his look over it is still he, till the next one's turn; the one on the
   *  stump while he sits there. One at the most */
  private speaks() {
    this.guideThings.length = 0;
    let at: { x: number; y: number } | null = null;
    for (const r of this.rows) {
      const o = r.row.otters[r.who];
      if (o && this.px > r.row.x0 - COMES && this.px < r.row.x1 + LEAVES && (!at || r.phase !== 'free')) at = { x: o.x, y: feetOf(o, o.floor ?? r.row.floor) - FACE };
    }
    for (const q of this.sitters) if (q.phase === 'sit') at = { x: q.row.stump, y: q.top - FACE };
    if (at) { this.face.x = at.x; this.face.y = at.y; this.guideThings.push(this.face); }
  }
  private stepIn(host: PieceHost) {
    const p = host.player;
    if (p.climbing || p.isVineSwinging || p.hanging || p.swim) return;
    for (const b of this.baskets) {
      if (b.gone) continue;
      const dx = Math.abs(p.x - b.x);
      if (b.left) { if (dx > BASKET.clear || (!p.grounded && p.vy > 0 && p.y < b.y - 24)) b.left = false; else continue; }
      if (dx > BASKET.in) continue;
      if (p.grounded ? Math.abs(p.y - b.y) > 6 : !(p.vy > 0 && p.y > b.y - 40 && p.y < b.y + 6)) continue;
      this.into(b, host);
      return;
    }
  }

  private stepRow(r: RowNow, dt: number, host: PieceHost) {
    const p = host.player, w = r.row;
    if (r.done || r.roll?.at === 'goes' || r.roll?.at === 'dizzy') return;
    if (r.gift && r.gift.t >= 0 && this.stepGift(r, dt, host)) return;
    if (Number.isNaN(r.clock)) {
      if (!(p.x > w.x0 - COMES && p.x < w.x1 && Math.abs(p.y - w.floor) < 320)) return;
      // (put back inside a long run he gets the time that follows a look, all of it: from the row's own beginning it is 0.8 s less, and nobody makes the run in that. DIRECT-65)
      r.clock = w.dash && !this.easy && p.x >= w.x0 ? r.t.first + r.t.ears + r.t.look : 0;
      if (this.worn && p.grounded) this.back = { x: p.x, y: p.y, basket: this.worn, row: r };
    } else if (p.x < w.x0 - LEAVES || p.x > w.x1 + LEAVES) { this.rest(r); return; }
    // (out past the end nobody can catch him: no new ears go up for him there, nor her cheeks, which we have taught him mean freeze. The clock waits at the
    //  very end of the free time: back inside, the ears are the first thing he gets. DIRECT-65)
    if (!(p.x > w.x1 && r.phase === 'free' && lookAt(r.clock + dt, r.t).phase === 'ears')) r.clock += dt;
    if (w.breaks !== undefined && this.worn && p.x >= w.breaks && p.grounded) { this.burst(r, host); return; }
    const was = r.phase, now = lookAt(r.clock, r.t);
    r.phase = now.phase; r.s = now.s; r.u = now.u; r.since = now.since;
    // (he goes by on a raft: the light goes with him, and he sees nothing)
    if (r.raft && r.phase === 'look' && was === 'look') r.side = p.x < w.otters[r.who].x ? -1 : 1;
    // (on a raft that goes: by where he will be when the look comes, or it falls behind him)
    if (r.phase === 'ears' && was !== 'ears') this.turnOf(r, r.raft ? Math.min(w.drift!.x1 - DRIFT.w / 2, p.x + r.raft.v * (r.t.ears + r.t.look / 2)) : p.x);
    if (r.phase === 'look') {
      if (was !== 'look') r.seen = 0;
      const there = p.x >= w.x0 && p.x <= w.x1 && Math.abs(p.y - w.floor) < 320;
      if (there && (!this.worn || this.moved > 0)) r.seen += dt; else r.seen = Math.max(0, r.seen - dt);
      if (r.seen > r.t.grace && !r.mild && p.invincibleTimer <= 0) { this.catch(r, host); return; }
    }
    if (was === 'look' && r.phase === 'free' && r.gift && !r.gift.done && r.gift.t < 0 && r.who === w.gift && this.comesOver(r, dt)) return;
    if (was === 'look' && r.phase === 'free') {
      if (r.mild) { r.mild = false; r.slept = true; }
      host.moment?.(BASKET_LOOKED);
      if (this.worn && p.grounded && p.x >= w.x0 && p.x <= w.x1) {
        host.did?.('still');
        // (he sat it out: this is where he comes back to, and somebody has put a fish on the lid)
        this.back = { x: p.x, y: p.y, basket: this.worn, row: r };
        if (this.worn.fish < 3) { this.worn.fish++; this.worn.fishT = 0; }
      }
    }
    if (w.queue) this.stepQueue(r, was, host);
  }

  /** over the lip it goes by itself, bump by bump, to a stop; dizzy; and then the ears of the one it lies in front of are the first thing they get */
  private stepRoll(r: RowNow, dt: number, host: PieceHost) {
    const q = r.roll!, { from, to } = r.row.roll!, p = host.player;
    if (q.at === 'before') {
      if (!(p.grounded && p.x > from - 12 && p.x < from + 60)) return;
      Object.assign(q, { at: 'goes', s: p.x - from, v: ROLL.v0, t: 0, y: p.y, vy: 0 });
      r.clock = NaN; r.phase = 'free'; r.since = -1; r.seen = 0; this.still = null;
      sound.playWhoosh();
    }
    q.t += dt;
    p.vx = 0; this.moved = 0;
    if (q.at === 'goes') {
      const left = to - from - q.s, was = Math.floor((q.s * 2) / ROLL.round);
      q.v = Math.max(40, Math.min(ROLL.most, q.v + ROLL.gain * dt, Math.sqrt(2 * ROLL.brake * Math.max(0, left))));
      q.s = Math.min(to - from, q.s + q.v * dt);
      // (it goes its own way down, not his, and off a step only once all of him is past its edge: at the edge his feet would be set back onto it)
      const under = floorUnder(host.platforms, Math.max(from - 20, from + q.s - host.player.width / 2 - 8), q.y - 1, 400)?.y ?? q.y;
      q.vy += PHYS.gravDown * dt; q.y = Math.min(under, q.y + q.vy * dt); if (q.y >= under) q.vy = 0;
      p.x = from + q.s; p.y = q.y; p.vy = 0; p.grounded = q.vy === 0; p.facing = 1;
      if (Math.floor((q.s * 2) / ROLL.round) !== was) { sound.playLand(0.6); host.shake(0.06); }
      if (q.s < to - from) return;
      Object.assign(q, { at: 'dizzy', t: 0 });
      host.moment?.(BASKET_ROLLED);
      return;
    }
    if (q.t < ROLL.dizzy || !p.grounded) return;
    // (his place from now on: nobody rolls it twice)
    Object.assign(q, { at: 'over', t: 0 });
    this.back = { x: p.x, y: p.y, basket: this.worn!, row: r };
    r.clock = r.t.first; r.phase = 'free';
  }

  /** he has sat out the look of the one with his lunch: over he comes, and they go on holding still till it is hidden */
  private comesOver(r: RowNow, dt: number): boolean {
    const o = r.row.otters[r.row.gift!], b = this.worn;
    if (!b || r.mild || Math.abs(o.x - this.px) > GIFT.far || Math.abs((o.floor ?? r.row.floor) - this.py) > 8 || Math.abs(o.x - this.px) < GIFT.off) return false;
    Object.assign(r.gift!, { t: 0, x: o.x, to: this.px + (o.x > this.px ? GIFT.off : -GIFT.off) });
    r.clock -= dt; r.phase = 'look'; r.since = -1;
    return true;
  }
  /** the visit; true while it holds the row's clock */
  private stepGift(r: RowNow, dt: number, host: PieceHost): boolean {
    const g = r.gift!, walk = Math.abs(g.to - g.x) / GIFT.walk, p = host.player, was = g.t, there = walk + GIFT.lid * 0.7;
    g.t += dt;
    if (g.done) { if (g.t > 2 * walk + GIFT.lid + GIFT.round) g.t = -1; return false; }
    this.hold(host, r.row.otters[r.row.gift!]);
    if (!this.worn || this.moved > 0) r.seen += dt; else r.seen = Math.max(0, r.seen - dt);
    if (r.seen > r.t.grace && p.invincibleTimer <= 0) { g.t = -1; this.catch(r, host); return true; }
    if (was < there && g.t >= there) { p.hp = Math.min(p.maxHp, p.hp + 1); sound.playHeartPickup(); host.moment?.(BASKET_GIFT); }
    if (g.t > walk + GIFT.lid + GIFT.round) { g.done = true; return false; }
    return true;
  }

  /** the raft: it goes while he sits still in a basket on it, on to the far bank; he left on the near bank, it comes home to him */
  private stepRaft(r: RowNow, dt: number, host: PieceHost) {
    const q = r.raft!, d = r.row.drift!, p = host.player, f = q.plat, end = d.x1 - DRIFT.w, aboard = p.grounded && Math.abs(p.y - f.y) < 6 && p.x > f.x - 4 && p.x < f.x + DRIFT.w + 4;
    const going = f.x > d.x0 + 0.5 && f.x < end - 0.5;
    q.sat = aboard && this.worn && Math.abs(p.vx) <= STILL ? q.sat + dt : 0;
    const to = aboard ? (going || (this.worn && q.sat > DRIFT.still) ? end : f.x) : p.grounded && p.x < f.x - 4 && p.x < d.x0 + 20 ? d.x0 : f.x;
    const left = Math.abs(to - f.x), way = to < f.x ? -1 : 1, most = aboard ? DRIFT.v : DRIFT.v * DRIFT.home;
    // (it gathers way, and loses it as it comes in)
    q.v = left <= 0 ? 0 : Math.max(24, Math.min(most, q.v + (most / DRIFT.ease) * dt, Math.sqrt(2 * (DRIFT.v / DRIFT.ease) * left)));
    const dx = way * Math.min(left, q.v * dt);
    if (!dx) return;
    if (going === false && aboard && way > 0) sound.playSplash(2);
    f.x += dx;
    if (aboard && host.standingOnId === f.id) p.x += dx;
    for (const b of this.baskets) if (b !== this.worn && !b.gone && Math.abs(b.y - f.y) < 4 && b.x > f.x - dx - 4 && b.x < f.x - dx + DRIFT.w + 4) b.x += dx;
  }
  /** back at the near bank, its basket on it */
  private raftHome(r: RowNow) { const q = r.raft!; q.plat.x = r.row.drift!.x0; q.v = q.sat = 0; if (q.basket !== this.worn) { q.basket.x = q.basket.home.x; q.basket.y = q.basket.home.y; q.basket.left = q.basket.gone = false; } }

  /** the lights that shine one way: they go on from the moment he can see the first, whatever he does. Seen in one, moving or out of a basket: caught by him whose light it is */
  private stepSweep(r: RowNow, dt: number, host: PieceHost) {
    const p = host.player, w = r.row, s = w.sweep!, near = p.x > w.x0 - LIGHT.comes && p.x < w.x1 + LEAVES && Math.abs(p.y - w.floor) < 320;
    if (!near) { r.clock = NaN; return; }
    r.clock = Number.isNaN(r.clock) ? 0 : r.clock + dt;
    let by = -1;
    w.otters.forEach((o, i) => {
      const was = r.lights![i], now = (r.lights![i] = lightAt(s, i, r.clock, this.easy));
      if (near && Math.abs(o.x - p.x) < 420 && now.ears >= 0 && was.ears < 0) sound.playKnock();
      if (inLight(s, o.x, now, p.x) && Math.abs(p.y - w.floor) < 320) by = i;
    });
    // (he cannot time what he cannot see: the ones ahead of him whose lights he has to read are in the picture with him)
    const last = w.otters.reduce((m, o) => (o.x > p.x - LIGHT.feet && o.x - p.x < LIGHT.view ? Math.max(m, o.x) : m), -Infinity);
    if (last > -Infinity && p.x > w.x0 - 80) host.frame({ x0: p.x - 60, y0: w.floor - 170, x1: last + 60, y1: w.floor + 40 });
    if (by >= 0 && (!this.worn || this.moved > 0)) r.seen += dt; else r.seen = Math.max(0, r.seen - 2 * dt);
    if (r.seen > r.t.grace && by >= 0 && p.invincibleTimer <= 0) { r.who = by; r.side = r.lights![by].side; r.seen = 0; this.catch(r, host); }
  }

  /** whose turn: of those an upright phone shows him (and his own basket does not hide; if it hides the only one, the next ahead), the next after the last who looked; the sleepy one has the first */
  private turnOf(r: RowNow, x: number) {
    const o = r.row.otters, seen = o.map((q, i) => i).filter((i) => Math.abs(o[i].x - x) <= NEAR), clear = seen.filter((i) => o[i].x - x < -HIDES || o[i].x - x > HIDES + STEPS), on = o.map((q, i) => i).filter((i) => o[i].x - x > NEAR && o[i].x - x <= AHEAD), near = clear.length ? clear : on.length ? on : seen, all = near.length ? near : [o.reduce((m, q, i) => (Math.abs(q.x - x) < Math.abs(o[m].x - x) ? i : m), 0)];
    const sleepy = o.findIndex((q) => q.sleepy);
    r.mild = sleepy >= 0 && !r.slept;
    // (the one whose nose it stopped under; the one with his lunch, while he still has it and is near enough to bring it)
    const nose = r.roll?.at === 'over' && r.roll.t === 0 ? r.row.roll!.otter : -1, lunch = r.gift && !r.gift.done && this.worn && Math.abs(o[r.row.gift!].x - x) < GIFT.far - 30 ? r.row.gift! : -1;
    if (nose >= 0) r.roll!.t = 1;
    r.who = r.mild ? sleepy : nose >= 0 ? nose : lunch >= 0 ? lunch : all.find((i) => i > r.who) ?? all[0];
    r.side = x < o[r.who].x ? -1 : 1;
    r.seen = 0;
    if (Math.abs(o[r.who].x - this.px) < 520) sound.playKnock();
  }

  private stepQueue(r: RowNow, was: LookPhase, host: PieceHost) {
    const q = r.row.queue!, p = host.player, pull = r.since < 0 ? 0 : pullAt(r.since, this.easy), d = (pull - r.pull) * q.pitch, f = frontOf(q), drawn = (x: number) => (f.way < 0 ? Math.max(q.x0 + 14, x - d) : Math.min(q.x1 - 14, x + d));
    if (d > 0 && p.grounded && p.x > q.x0 && p.x < q.x1 && Math.abs(p.y - q.floor) < 4) p.x = drawn(p.x);
    // (a basket he left on the line goes with it)
    if (d > 0) for (const b of this.baskets) if (b !== this.worn && !b.gone && b.x > q.x0 && b.x < q.x1 && Math.abs(b.y - q.floor) < 4) b.x = drawn(b.x);
    // (upright the view shows little behind him: while the front raft is near enough to matter, he, it and the spear are one picture)
    if (f.way < 0 ? p.x > q.x0 - 40 && p.x < q.x0 + QUEUE.near : p.x < q.x1 + 40 && p.x > q.x1 - QUEUE.near) host.frame({ x0: f.way < 0 ? q.x0 - 8 : p.x - 70, y0: q.floor - 190, x1: f.way < 0 ? p.x + 70 : q.x1 + 8, y1: q.floor + 60 });
    if (r.phase === 'ears' && was === 'free' && r.pull === 1) {
      r.bites++;
      // (it has eaten one with him on the line, and he is past the front: he has it)
      if (this.worn && (f.way < 0 ? p.x > q.x0 + q.pitch : p.x > q.x0 && p.x < q.x1 - q.pitch)) host.did?.('line');
    }
    r.pull = pull;
    const s = this.spear(r), then = this.spearWas;
    this.spearWas = s.phase;
    if (s.phase !== then && Math.abs(f.x - p.x) < 590) { if (s.phase === 'rings') sound.playSplash(2); else if (s.phase === 'rise') { sound.playSplash(0); host.shake(0.08); } }
  }
  private spearWas = 'quiet';
  /** the queue's spear now, by the free time since the look ended */
  spear(r: RowNow) { return ringsAt(r.since, spearTimes(this.easy), RISERS.spear.high); }

  hurts(host: PieceHost): PieceHurt | null {
    const p = host.player;
    if (this.due) { this.due = false; return { amount: 1, fromX: this.caught?.x ?? p.x, hold: true }; }
    if (p.invincibleTimer > 0 || this.caught) return null;
    for (const r of this.rows) {
      const q = r.row.queue;
      if (!q || r.since < 0 || r.done) continue;
      const x = frontOf(q).x, s = this.spear(r);
      // (what gray costs, once: the spear comes out of it; back to the ground he boarded from)
      if (s.top > 30 && Math.abs(p.x - x) < QUEUE.half && p.y <= q.floor + 6 && p.y > q.floor - s.top + 10) return { amount: 1, fromX: x, toRoot: true };
    }
    return null;
  }

  // ── caught, and what comes after ──

  private catch(r: RowNow, host: PieceHost) {
    const p = host.player, b = this.worn;
    this.caught = { t: 0, row: r, who: r.who, x: p.x, y: p.y, was: b };
    if (b) { b.x = p.x; b.y = p.y; if (b.fish) this.popped = { x: p.x, y: p.y, n: b.fish, t: 0 }; b.fish = 0; }
    this.worn = null;
    p.vx = 0;
    this.due = !this.easy;
    host.moment?.(BASKET_CAUGHT);
    this.speaks();
    const say = r.row.caughtSay;
    if (say && host.says && !this.told.has(say) && this.tries < SAID.tries) { this.tries++; this.caught.say = say; this.caught.read = NaN; host.says(say, 'Otter'); }
    sound.playKnock();
  }
  /** the guide has shown this line long enough to read (engine.ts takeShown) */
  heard(text: string) { if (this.rows.some((r) => r.row.caughtSay === text)) this.told.add(text); }
  private stepCaught(dt: number, host: PieceHost) {
    const c = this.caught!, o = c.row.row.otters[c.who], p = host.player;
    c.t += dt;
    this.hold(host, o);
    // (caught over a gap he hangs there, startled: down in the gray he would pay for the one mistake twice)
    if (!p.grounded && !p.swim && !floorUnder(host.platforms, p.x, p.y, 400)) { p.x = c.x; p.y = c.y; p.vx = 0; p.vy = -PHYS.gravUp * dt; }
    // (his word is said while he stands there, and goes with the put-back: it is no line for an empty basket)
    if (c.say && Number.isNaN(c.read) && this.told.has(c.say)) c.read = c.t;
    if (c.t < (c.say ? Math.max(LOOK.tip, Math.min(SAID.most, Number.isNaN(c.read!) ? SAID.most : c.read! + SAID.more)) : LOOK.tip)) return;
    if (c.say) { host.passTip?.(c.say); c.say = undefined; }
    // (caught on the raft: he is back in the basket on it at the near bank, and `respawn` brings it there, to go again)
    if (c.row.raft) { const b = c.row.raft.basket; this.back = { ...b.home, basket: b, row: c.row }; }
    const at = this.back?.row === c.row ? this.back : (this.back = null);
    this.putBack = !!at;
    this.showAt = o;
    if (at) host.setBack(at.x, at.y, 'loss', !this.easy);
    else {
      // (never got into one here: a little way back out of the stretch)
      const x = c.row.row.x0 - 30;
      host.setBack(x, floorUnder(host.platforms, x, p.y - 160, 400)?.y ?? p.y, 'loss', !this.easy);
    }
    // (a set-back with nothing lost puts no piece back by itself: engine.ts softFall)
    this.respawn(host);
    this.putBack = false;
    this.showAt = o;
    this.showT = 1.6;
  }
  /** fallen in the gray among lights that shine one way: back on the bank before them, never on a pillar they sweep (StagePiece.fallBack) */
  fallBack(x: number): { x: number; y: number } | null {
    const r = this.rows.find((q) => q.row.sweep && x >= q.row.x0 - 30 && x <= q.row.x1), at = r && r.row.x0 - 30, f = r && floorUnder(this.floors, at!, r.row.floor - 160, 400);
    return f ? { x: at!, y: f.y } : null;
  }
  /** him and the otter who caught him, in one picture */
  private hold(host: PieceHost, o: OtterAt) {
    const p = host.player, y = feetOf(o, o.floor ?? p.y), box: FocusBox = { x0: Math.min(p.x - 60, o.x - 60), y0: Math.min(p.y, y) - 130, x1: Math.max(p.x + 60, o.x + 60), y1: Math.max(p.y, y) + 24 };
    if (Math.abs(o.x - p.x) < 620) host.frame(box);
  }
  /** his basket comes to bits: he stands there, and so does everybody */
  private burst(r: RowNow, host: PieceHost) {
    const b = this.worn!;
    b.gone = true;
    this.worn = null;
    this.broke = { x: b.x, y: b.y, t: 0 };
    if (b.fish) this.popped = { x: b.x, y: b.y, n: b.fish, t: 0 };
    r.done = true; r.phase = 'free'; r.since = -1; r.pull = 0;
    host.moment?.(BASKET_BROKE);
    sound.playCrumble();
  }
  private rest(r: RowNow) { r.clock = NaN; r.phase = 'free'; r.s = r.u = r.seen = r.pull = 0; r.since = -1; r.mild = false; r.done = false; }

  respawn(host: PieceHost) {
    const at = this.putBack ? this.back : null;
    // NOBODY COMES BACK WHERE HE CANNOT WIN (the lead, 12-23; DIRECT-65 found it: gray set him back inside a stretch whose lid had broken, with no
    // basket, and everybody looked again). A lid that has broken stays broken for him who comes back past the row's start; back before it the row is whole
    const over = this.rows.map((r) => r.done && host.player.x >= r.row.x0);
    for (const [i, r] of this.rows.entries()) if (!over[i]) this.rest(r);
    for (const b of this.baskets) if (!over[b.row]) { b.x = b.home.x; b.y = b.home.y; b.left = b.gone = false; b.fish = 0; }
    for (const r of this.rows) { if (r.gift && !r.gift.done) r.gift.t = -1; if (r.roll) { const again = host.player.x < r.row.roll!.from; Object.assign(r.roll, { at: again ? 'before' : 'over', s: 0, v: 0, t: again ? 0 : 1 }); } }
    for (const r of this.rows) if (r.raft && !(host.player.x > r.row.drift!.x1 - 10)) this.raftHome(r);
    for (const q of this.sitters) if (!q.done) { q.clock = NaN; q.phase = 'quiet'; q.u = 0; q.short = false; }
    // (his last heart went with the catch: the otter's word goes with it)
    if (this.caught?.say) host.passTip?.(this.caught.say);
    this.caught = null; this.due = false; this.worn = null; this.broke = null; this.moved = 0;
    this.spearWas = 'quiet';
    // (caught: they put the lid back on him)
    if (at) { at.basket.x = at.x; at.basket.y = at.y; this.worn = at.basket; this.wornT = 0; } else {
      this.back = null; this.showT = 0;
      // (inside a stretch they still look at: he has a basket on, the last one he had come to)
      const p = host.player, i = this.rows.findIndex((r) => !r.done && p.x >= r.row.x0 && p.x <= r.row.x1 && Math.abs(p.y - r.row.floor) < 320), own = this.baskets.filter((b) => b.row === i).sort((a, b) => a.home.x - b.home.x), b = own.filter((q) => q.home.x <= p.x + BASKET.in).pop() ?? own[0];
      if (b) { b.x = p.x; b.y = p.y; this.worn = this.last = b; this.wornT = 0; this.back = { x: p.x, y: p.y, basket: b, row: this.rows[i] }; }
    }
    // (and no look, nor any clock of theirs, starts until he has moved)
    this.still = host.player.x;
    // (a sleepy one is sleepy again for him on Easy)
    if (host.easy) for (const r of this.rows) r.slept = false;
  }

  // ── the sitter ──

  private stepSitter(q: SitNow, dt: number, host: PieceHost) {
    if (q.done) return;
    const p = host.player, near = Math.abs(p.x - q.row.from), t = spearTimes(this.easy).rings, stay = q.row.stay ?? SIT.sit, from = q.row.near ?? SIT.near;
    if (Number.isNaN(q.clock)) { if (near < from) q.clock = -0.35; else return; }
    q.clock += dt;
    // (started from farther off than an upright phone shows: his rings go on until the two of them fit one picture, however slowly somebody comes, and the view opens
    //  to him then and holds him till he is by. Whoever comes sees him leap, miss, and sit)
    const seen = Math.abs(p.x - q.row.stump) < SIT.view;
    if (q.row.near !== undefined && !seen) q.clock = q.phase === 'quiet' || q.phase === 'rings' ? Math.min(q.clock, t - 0.02) : q.clock;
    const was = q.phase, now = sitAt(q.clock, t, stay);
    q.phase = now.phase; q.u = now.u;
    // (somebody lands beside him: off he goes)
    if (q.phase === 'sit' && p.grounded && Math.abs(p.y - q.top) < 6 && Math.abs(p.x - q.row.stump) < 90) { q.clock = t + SIT.leap + stay; q.phase = 'flop'; q.u = 0; }
    if (q.row.near !== undefined && seen && (q.phase === 'rings' || q.phase === 'leap' || q.phase === 'sit')) host.frame({ x0: Math.min(p.x, q.row.stump, q.row.from) - 40, y0: Math.min(p.y, q.top) - 130, x1: Math.max(p.x, q.row.stump, q.row.from) + 40, y1: Math.max(p.y, q.water.y) + 20 });
    if (was !== q.phase && near < Math.max(420, from)) {
      if (q.phase === 'rings') sound.playSplash(2);
      else if (q.phase === 'leap') sound.playSplash(0);
      else if (q.phase === 'sit') { sound.playLand(0.6); host.moment?.(SITTER_SEEN); }
      else if (q.phase === 'done') sound.playSplash(1);
    }
    if (q.phase === 'done' && q.clock > t + SIT.leap + stay + SIT.flop + 0.8) {
      if (q.row.every === undefined) q.done = true;
      else { const every = q.row.every * (this.easy ? 1.3 : 1); if (q.clock > every) q.clock = near < 420 ? -0.01 : NaN; }
    }
  }

  // ── what the guide keeps off ──

  /** the basket he goes to next is what the moment is about: no card on it */
  guideWants(out: Array<{ x0: number; y0: number; x1: number; y1: number }>) {
    for (const b of this.baskets) if (b !== this.worn && !b.gone && b.x > this.px - 60 && b.x < this.px + 420) out.push({ x0: b.x - 52, y0: b.y - 84, x1: b.x + 64, y1: b.y });
  }
  /** the otter whose turn it is, the queue's spear, the sitter: no card on a warning */
  guideDangers(out: Array<{ x0: number; y0: number; x1: number; y1: number }>) {
    for (const r of this.rows) {
      if (Number.isNaN(r.clock) || r.done) continue;
      r.row.otters.forEach((o) => { if (Math.abs(o.x - this.px) < 420) { const y = feetOf(o, r.row.floor); out.push({ x0: o.x - 34, y0: y - 122, x1: o.x + 34, y1: y }); } });
      const q = r.row.queue;
      if (q && Math.abs(frontOf(q).x - this.px) < 620) out.push({ x0: frontOf(q).x - 44, y0: q.floor - 150, x1: frontOf(q).x + 44, y1: q.floor + 40 });
    }
    // (the basket he is, whose cheeks are the warning)
    if (this.worn) out.push({ x0: this.px - 56, y0: this.py - 128, x1: this.px + 56, y1: this.py });
    for (const q of this.sitters) if (!q.done && !Number.isNaN(q.clock) && q.phase !== 'done' && Math.abs(q.row.from - this.px) < 560) out.push({ x0: Math.min(q.row.from, q.row.stump) - 44, y0: q.top - 130, x1: Math.max(q.row.from, q.row.stump) + 44, y1: q.water.y + 20 });
  }
  private px = NaN;
  private py = 0;

  // ── drawing ──

  draw(ctx: CanvasRenderingContext2D, layer: PieceLayer, host: PieceHost) {
    const v = host.view, x0 = v.x - 160, x1 = v.x + v.w + 160, on = (x: number, room = 0) => x > x0 - room && x < x1 + room;
    if (layer === 'world') {
      for (const r of this.rows) if (r.row.x1 > x0 && r.row.x0 < x1) this.drawRow(ctx, r, host, on);
      for (const b of this.baskets) if (b !== this.worn && !b.gone && on(b.x) && !(this.caught?.was === b)) this.drawOpen(ctx, b);
      for (const q of this.sitters) if (on(q.row.from) || on(q.row.stump)) this.drawSitter(ctx, q);
      for (const n of this.naps) if (on(n.row.x)) if (n.row.floor !== undefined) { const part = (q: readonly [number, number]) => { const u = (n.off - q[0]) / q[1]; return u > 0 && u < 1 ? u : -1; }, t = host.t + n.row.x * 0.013, f = n.row.face ?? -1; putSleeper(ctx, n.row.x, n.y, f, t, NAP.breath, breathUp(t), part(NAP.eye), Math.max(-1, Math.min(1, (this.px - n.row.x - f * 45) / 70)), part(NAP.rub)); } else putNapper(ctx, n.row.x, n.y, n.row.face ?? -1, host.t + n.row.x * 0.013, NAP.breath);
      return;
    }
    for (const r of this.rows) {
      const q = r.row.queue;
      if (!q || r.done || r.since < 0 || !on(frontOf(q).x)) continue;
      const x = frontOf(q).x, y = q.floor + BASKET_FRAMES.raft.h, s = this.spear(r), t = spearTimes(this.easy);
      if (s.phase === 'rings') drawWarning(ctx, x, y, s.u, r.since, q.pitch / 2 + 6);
      else if (s.phase !== 'quiet') {
        drawRiser(ctx, 'spear', x, y, s.top + BASKET_FRAMES.raft.h, s.phase, s.u);
        // (it has the basket: up on its point, which shows through the lid, and down with it)
        const up = Math.max(0, s.top - 90), a = Math.sin(r.since * 26) * 0.05;
        ctx.save(); ctx.translate(x, q.floor - up); ctx.rotate(a); put(ctx, 'basket', 2, 0, 0, 0.78); put(ctx, 'lid', 1, 2, -49, 0.78); ctx.restore();
      }
      const after = (r.since - t.rings - t.up) / 0.7;
      if (after >= 0 && after < 1) drawAfter(ctx, x, y, after, q.pitch / 2);
    }
    if (this.popped) this.drawPopped(ctx, this.popped);
    if (this.broke) this.drawBroke(ctx, this.broke);
    if (this.caught) put(ctx, 'start', 0, this.caught.x, this.caught.y - 92, 1.2, 1.2, Math.max(0, 1 - this.caught.t / LOOK.tip));
    if (!this.worn && !this.caught && this.dotOut()) this.drawDotBy(ctx, host);
  }

  /** the warning now, 0..1: her cheeks and their ears, one clock */
  private puff(): { k: number; look: boolean } {
    if (this.blind) return { k: 0, look: this.rows.some((r) => !Number.isNaN(r.clock) && !r.done && r.phase === 'look') };
    // (by a light that shines one way: when it is about to come over onto him)
    for (const r of this.rows) if (r.lights && !Number.isNaN(r.clock)) for (const [i, n] of r.lights.entries()) if (n.ears >= 0 && Math.abs(this.px - r.row.otters[i].x) < r.row.sweep!.reach && (this.px - r.row.otters[i].x) * n.side < LIGHT.feet) return { k: Math.min(1, n.ears / 0.16), look: false };
    for (const r of this.rows) if (!r.lights && !Number.isNaN(r.clock) && !r.done) { if (r.phase === 'ears') return { k: Math.min(1, r.s / 0.16), look: false }; if (r.phase === 'look') return { k: 1, look: true }; if (r.since >= 0 && r.since < 0.25) return { k: 1 - r.since / 0.25, look: false }; }
    return { k: 0, look: false };
  }

  private drawRow(ctx: CanvasRenderingContext2D, r: RowNow, host: PieceHost, on: (x: number, room?: number) => boolean) {
    const w = r.row, live = !Number.isNaN(r.clock) && !r.done, hot = live && r.phase !== 'free', t = host.t;
    if (w.passer) this.drawPasser(ctx, r, host);
    if (r.lights) { this.drawSweep(ctx, r, host, on); return; }
    w.otters.forEach((o, i) => {
      if (!on(o.x, 200)) return;
      if (r.gift && r.gift.t >= 0 && i === w.gift) { this.drawGift(ctx, r, t); return; }
      const y = feetOf(o, w.floor), mine = live && i === r.who, away: 1 | -1 = mine ? (r.side === 1 ? -1 : 1) : this.px < o.x ? 1 : -1;
      const asleep = !!o.sleepy && !r.slept;
      // (the basket comes rolling at him: up he goes, clean over it, and down behind it)
      if (r.roll?.at === 'goes' && o.x > w.roll!.from && o.x < w.roll!.to) {
        const d = o.x - w.roll!.from - r.roll.s, u = (JUMP.sees - d) / (JUMP.sees + JUMP.past);
        if (u > 0 && u < 1) { putLantern(ctx, false, o.x + away * -32, y, away === 1 ? -1 : 1); putOtter(ctx, 'caught', o.x, y - JUMP.high * 4 * u * (1 - u), 1); if (u < 0.5) put(ctx, 'start', 0, o.x, y - JUMP.high * 4 * u * (1 - u) - 100, 1, 1, 1 - 2 * u); return; }
      }
      // (each watcher has his own lantern, and it is lit for one thing only: he is the one who looks now)
      const out: 1 | -1 = this.px < o.x ? -1 : 1, lx = o.x + out * (o.post ? 17 : 32), lit = mine && hot;
      if (lit) put(ctx, 'glow', 0, lx + out * LAMP.out, y - LAMP.up + 90, 1, 1, r.phase === 'ears' ? Math.min(1, r.s * 6) : 1);
      putLantern(ctx, lit, lx, y, out);
      if (o.post) putPost(ctx, o.x, y, (this.posts.get(o) ?? w.floor + BASKET_FRAMES.raft.h - 4) - y);
      if (this.caught?.row === r && this.caught.who === i) { const u = this.caught.t; putOtter(ctx, 'caught', o.x, y - Math.max(0, 26 * (1 - Math.abs(u * 5 - 1))), away === 1 ? -1 : 1); put(ctx, 'start', 0, o.x, y - 100, 1.1, 1.1, Math.max(0, 1 - u)); return; }
      if (mine && r.phase === 'ears') {
        // (ears first: he starts up a little, and they spring over his head; the sleepy one gets to his feet for it)
        const k = Math.min(1, r.s / 0.14), hop = 9 * Math.sin(Math.min(1, r.s / 0.28) * Math.PI);
        const up = asleep ? 0.55 + 0.45 * Math.min(1, r.s / 0.5) : 1;
        put(ctx, 'ears', 0, o.x + away * 6, y - hop - 75 * up, 1, (0.3 + 0.7 * k) * (1 + 0.08 * Math.sin(r.s * 30)));
        putOtter(ctx, 'ears', o.x, y - hop, away, up, out);
        put(ctx, 'start', 0, o.x + away * 3, y - hop - 104, 1, 1, 1 - r.u);
      } else if (mine && r.phase === 'look') {
        this.drawBeam(ctx, o.x + r.side * 40, y - 68, r.side, r.mild ? 0.35 : Math.min(1, r.s * 8), r.raft ? Math.max(0.12, Math.min(1, Math.abs(this.px - o.x) / 110)) : 1);
        put(ctx, 'ears', 0, o.x + r.side * 38, y - 66, 0.88);
        putOtter(ctx, 'look', o.x, y, away, 1, out);
      } else if (asleep) {
        putOtter(ctx, 'sleep', o.x, y, away, 1 + 0.03 * Math.sin(t * 2.2));
      } else putOtter(ctx, 'idle', o.x, y, away, 1 + 0.012 * Math.sin(t * 2.6 + i));
    });
    if (r.raft) {
      const f = r.raft.plat, bob = Math.sin(t * 1.7) * 0.9;
      put(ctx, 'raft', 0, f.x + DRIFT.w / 2, f.y + BASKET_FRAMES.raft.h + bob * 0.5, DRIFT.w / BASKET_FRAMES.raft.w);
      const k = Math.min(1, r.raft.v / DRIFT.v); if (k > 0.05) for (const [x, s] of [[f.x + DRIFT.w + 6, 1], [f.x - 14, 0.7], [f.x - 52, 0.45]] as const) put(ctx, 'foam', 0, x + 3 * Math.sin(t * 7 + x), f.y + 36, s, s, k * s);
    }
    // (the line in front of them: they look over it)
    if (w.queue) this.drawLine(ctx, r, host.t);
  }
  /** the one with his lunch, on his way over, at the lid, looking round, and home */
  private drawGift(ctx: CanvasRenderingContext2D, r: RowNow, t: number) {
    const g = r.gift!, o = r.row.otters[r.row.gift!], y = feetOf(o, r.row.floor), walk = Math.abs(g.to - g.x) / GIFT.walk, c = g.t, to = g.to > g.x ? 1 : -1, back = c - walk - GIFT.lid - GIFT.round, out: 1 | -1 = this.px < o.x ? -1 : 1;
    putLantern(ctx, true, o.x + out * 32, y, out);
    const going = c < walk || back > 0, x = c < walk ? g.x + to * GIFT.walk * c : back > 0 ? g.to - to * Math.min(Math.abs(g.to - g.x), GIFT.walk * back) : g.to, at = c - walk, him = -Math.sign(g.to - this.px) as 1 | -1;
    // (looking round: over one shoulder, over the other, and over the first again)
    const round = at - GIFT.lid, face = (back > 0 ? -to : c < walk ? to : round > 0 && round < GIFT.round ? (Math.floor((round / GIFT.round) * 3) % 2 ? him : -him) : him) as 1 | -1, hop = going ? Math.abs(Math.sin(c * 13)) * 5 : 0;
    putOtter(ctx, round > 0 && round < GIFT.round ? 'ears' : 'idle', x, y - hop, face, 1);
    // (the lunch: held up over his head on the way, and in under the lid)
    if (c < walk) put(ctx, 'lunch', 0, x + to * 22, y - 58 - hop);
    else if (at < GIFT.lid * 0.7) { const u = at / (GIFT.lid * 0.7); put(ctx, 'lunch', 0, x + him * (22 + (GIFT.off - 22) * u), y - 58 - 60 * 4 * u * (1 - u) - 14 * u); }
    void t;
  }
  /** each with his lamp held out on the side it lights, the light from it down to the floor, and a bright patch lying there as far as it goes; it swings over by his feet */
  private drawSweep(ctx: CanvasRenderingContext2D, r: RowNow, host: PieceHost, on: (x: number, room?: number) => boolean) {
    const w = r.row, reach = w.sweep!.reach, t = host.t;
    w.otters.forEach((o, i) => {
      if (!on(o.x, reach)) return;
      const y = feetOf(o, w.floor), n = r.lights![i], sw = n.over < 1 ? Math.cos(n.over * Math.PI) * n.side : n.side, side: 1 | -1 = sw < 0 ? -1 : 1, lx = o.x + sw * 20;
      if (this.caught?.row === r && this.caught.who === i) { const u = this.caught.t; putLantern(ctx, true, lx, y, side); putOtter(ctx, 'caught', o.x, y - Math.max(0, 26 * (1 - Math.abs(u * 5 - 1))), side); put(ctx, 'start', 0, o.x, y - 100, 1.1, 1.1, Math.max(0, 1 - u)); return; }
      // (on the ground: from past his feet to as far as it lies; as it goes over it draws in to him and out again on the other side)
      const far = reach * Math.abs(sw), a = Math.abs(sw);
      if (far > LIGHT.feet + 20) { this.drawBeam(ctx, o.x + side * 28, y - 70, side, a, (far - 28) / BASKET_FRAMES.beam.w, 0.7);
        // (on the top of each floor it lies on, and a faint gleam on the water between them; DIRECT-65's pillars)
        for (const q of r.lies![i]) { const x0 = Math.max(q.x0, side > 0 ? o.x : o.x - far), x1 = Math.min(q.x1, side > 0 ? o.x + far : o.x); if (x1 - x0 > 6) { const flat = Math.min(q.wet ? 0.6 : 1, (x1 - x0) / 64); put(ctx, 'patch', 0, (x0 + x1) / 2, q.y + (q.wet ? 6 : -1) + 10 * flat, (x1 - x0) / BASKET_FRAMES.patch.w, flat, q.wet ? a * 0.4 : a); } }
      }
      put(ctx, 'glow', 0, lx + side * LAMP.out, y - LAMP.up + 90, 1, 1, 1);
      putLantern(ctx, true, lx, y, side);
      if (n.ears >= 0) {
        const k = Math.min(1, n.ears / 0.14), hop = 9 * Math.sin(Math.min(1, n.ears / 0.28) * Math.PI);
        put(ctx, 'ears', 0, o.x + side * 6, y - hop - 75, 1, (0.3 + 0.7 * k) * (1 + 0.08 * Math.sin(n.ears * 30)));
        putOtter(ctx, 'ears', o.x, y - hop, side);
        put(ctx, 'start', 0, o.x + side * 3, y - hop - 104, 1, 1, Math.max(0, 1 - n.ears));
      } else putOtter(ctx, 'idle', o.x, y, side, 1 + 0.012 * Math.sin(t * 2.6 + i));
    });
  }
  private drawBeam(ctx: CanvasRenderingContext2D, x: number, y: number, side: 1 | -1, a: number, long = 1, tall = 1) {
    ctx.save(); ctx.translate(x, y - 32);
    ctx.scale(side * long, tall);
    put(ctx, 'beam', 0, 150, 150, 1, 1, a);
    ctx.restore();
  }

  /** the queue: raft by raft from the front, each with its basket, the whole line sliding up as the front one goes under */
  private drawLine(ctx: CanvasRenderingContext2D, r: RowNow, t: number) {
    const q = r.row.queue!, n = Math.round((q.x1 - q.x0) / q.pitch), s = this.spear(r), off = r.pull * q.pitch, sx = q.pitch / BASKET_FRAMES.raft.w, f = frontOf(q);
    const taken = r.since >= 0 && s.phase !== 'rings' && !r.done;
    for (let i = 0; i <= n; i++) {
      // (counted from the front, whichever end that is: it goes under as the line comes up; a new one comes up out of the water at the other end)
      const sink = i === 0 ? r.pull : i === n ? 1 - r.pull : 0;
      if (i === n && r.pull <= 0) continue;
      const x = f.x - f.way * (i === n ? (n - 1) * q.pitch : q.pitch * i - (i === 0 ? 0 : off)), y = q.floor + sink * 46, bob = Math.sin(t * 1.7 + (i + r.bites) * 1.9) * 0.9;
      if (sink < 1) {
        if (!(i === 0 && taken)) { put(ctx, 'basket', 2, x, y + 3 + bob, 0.78, 0.78, 1 - sink); put(ctx, 'lid', 1, x, y - 45 + bob, 0.78, 0.78, 1 - sink); }
        put(ctx, 'raft', 0, x, y + BASKET_FRAMES.raft.h, sx, 1, 1 - sink);
      }
    }
  }

  /** another basket, going the other way; it stops when he should */
  private drawPasser(ctx: CanvasRenderingContext2D, r: RowNow, host: PieceHost) {
    const [a, b] = r.row.passer!, t = r.t, every = t.ears + t.look + t.free, c = Number.isNaN(r.clock) ? 0 : r.clock;
    // (it walks only in the free time, so its way is the free time there has been)
    const c1 = Math.max(0, c - t.first), laps = Math.floor(c1 / every), free = Math.min(c, t.first) + laps * t.free + Math.max(0, c1 - laps * every - t.ears - t.look);
    const u = Math.min(1, (free * 70) / Math.abs(b - a)), x = a + (b - a) * u, y = floorUnder(host.platforms, x, r.row.floor - 60, 200)?.y ?? r.row.floor, go = r.phase === 'free' && u < 1 && u > 0;
    const hop = go ? Math.abs(Math.sin(free * 11)) * 3 : 0;
    put(ctx, 'basket', 0, x, y - hop, 0.86); put(ctx, 'lid', 0, x, y - 54 - hop, 0.86);
    // (somebody small and bright is in it. Nobody ever says who)
    put(ctx, 'glow', 0, x + 14, y - hop + 6, 0.42, 0.42, 0.85 + 0.15 * Math.sin(host.t * 3.4));
  }

  private drawOpen(ctx: CanvasRenderingContext2D, b: BasketNow) {
    put(ctx, 'basket', 0, b.x, b.y + 2);
    // (its lid leans on it: open, come in)
    ctx.save(); ctx.translate(b.x + 47, b.y - 26); ctx.rotate(1.12); put(ctx, 'lid', 0, 0, 14, 0.82); ctx.restore();
  }

  /** the two of them in it */
  private drawWorn(ctx: CanvasRenderingContext2D, host: PieceHost) {
    const p = host.player, b = this.worn!, going = Math.abs(p.vx) > STILL || this.strains, { k, look } = this.puff(), t = host.t;
    const step = going ? Math.sin(t * 15) : 0, lift = Math.abs(step) * 4, drop = Math.min(1, this.wornT / 0.18), squash = p.grounded ? 1 + 0.12 * Math.max(0, 1 - this.wornT / 0.25) : 0.96;
    const roll = this.rolling()?.roll;
    if (roll) { this.drawRoll(ctx, p.x, p.y, roll, t); return; }
    // (moving: it waddles, feet out under it, both heads up; a look: heads down, the lid nearly shut, and only her cheeks will not go in)
    const y = p.y - lift + 2, shiver = look ? Math.sin(t * 60) * 0.7 : k > 0 ? Math.sin(t * 46) * 1.6 * k : 0, tilt = step * 0.055;
    this.duck += ((look ? 1 : 0) - this.duck) * 0.45;
    const down = 13 * this.duck + (going ? 0 : 3) + (1 - drop) * 30, puffed = k >= 0.15, swell = puffed ? 0.3 + 0.75 * k + (k >= 1 ? 0.05 * Math.sin(t * 34) : 0) : 0;
    if (going) for (const d of [-1, 1]) put(ctx, 'foot', 0, p.x + d * 15 + step * d * 5, p.y + 3 - (d * step > 0 ? 3 : 0));
    ctx.save(); ctx.translate(p.x + shiver, y); ctx.rotate(tilt); ctx.scale(squash, 2 - squash);
    // (his eyes to the left, her face to the right. The warning: her head comes up over the rim and her cheeks swell out of it, and the lid goes up on her side)
    // (her eyes covered: her head up in the gap all the time, for there is nothing it warns of any more)
    const up = this.blind ? 0.5 * (1 - this.duck) : k, her = -69 + down * (1 - 0.8 * up) - 17 * up;
    put(ctx, 'gap', 0, 0, -46, 0.94, Math.max(0.35, (52 - down + 3 * up) / 46));
    put(ctx, 'pokey', this.duck > 0.5 ? 2 : going ? 1 : 0, -23, -49 + down * 0.8, 1);
    // (her crown and both her eyes stand clear over the two of them, and her beak between: it is Dot who holds her breath)
    drawDotFrame(ctx, 'surprise', 24 + 3 * k, her + 0.5 * k, 0.7 + 0.13 * k, -1);
    if (puffed) put(ctx, 'cheeks', 0, 19 + 3 * k, her + 9 + 14 * swell, 0.86 * swell);
    if (this.blind) put(ctx, 'wings', 0, 20, her + 7 + (look ? 0.9 * Math.sin(t * 40) : 0.5 * Math.sin(t * 3)), 0.8);
    put(ctx, 'basket', 1, 0, 0);
    // (somebody lifts it, and lets something in)
    const g = this.rows.find((r) => r.gift && r.gift.t >= 0 && !r.gift.done), at = g ? g.gift!.t - Math.abs(g.gift!.to - g.gift!.x) / GIFT.walk : -1, ajar = at > 0 && at < GIFT.lid ? 20 * Math.sin((at / GIFT.lid) * Math.PI) : 0;
    ctx.translate(0, -ajar - 102 + down * (1.6 - 0.9 * up) - (this.blind ? 14 : 24) * up - (1 - drop) * 46); ctx.rotate(-0.2 * up + (going ? step * 0.04 : 0));
    put(ctx, 'lid', 2, 0, 14);
    for (let i = 0; i < b.fish; i++) { const f = i === b.fish - 1 ? Math.max(0, 1 - b.fishT / 0.3) : 0; put(ctx, 'fish', i % 2, (i === 1 ? 14 : i === 2 ? -3 : -13), -6 - (i === 2 ? 11 : 0) - f * 90, 1, 1, 1 - f * 0.6); }
    ctx.restore();
  }
  /** over and over, the lid held down, an eye at the gap; and then it lies there, and everything goes round but the basket */
  private drawRoll(ctx: CanvasRenderingContext2D, x: number, y: number, q: NonNullable<RowNow['roll']>, t: number) {
    const all = this.rolling()!.row.roll!, long = all.to - all.from, turns = Math.max(1, Math.round(long / ROLL.round)), a = q.at === 'goes' ? (q.s / long) * turns * 2 * Math.PI : 0.16 * Math.exp(-q.t * 5) * Math.sin(q.t * 26);
    ctx.save(); ctx.translate(x, y - 42); ctx.rotate(a); ctx.translate(0, 44);
    put(ctx, 'gap', 0, 0, -46, 0.94, 0.5); put(ctx, 'pokey', q.at === 'goes' ? 2 : 0, -23, -44, 1); drawDotFrame(ctx, 'surprise', 24, -61, 0.7, -1);
    put(ctx, 'basket', 1, 0, 0); put(ctx, 'lid', 2, 0, -66);
    ctx.restore();
    if (q.at === 'dizzy') for (let i = 0; i < 3; i++) { const u = t * 7 + i * 2.1; put(ctx, 'start', 0, x + 40 * Math.cos(u), y - 100 + 7 * Math.sin(u), 0.4, 0.4, 0.9); }
  }
  /** how far down in it their heads are (0..1), eased */
  private duck = 0;

  drawHero(ctx: CanvasRenderingContext2D, host: PieceHost): boolean {
    if (this.worn) { this.drawWorn(ctx, host); return true; }
    if (this.caught?.was) {
      // (tipped out: the basket on its side behind him)
      const c = this.caught, u = Math.min(1, c.t / 0.3);
      ctx.save(); ctx.translate(c.x - 58 * u, c.y - 36 - 9 * u - 22 * Math.sin(u * Math.PI)); ctx.rotate(-1.5 * u); put(ctx, 'basket', 0, 0, 38); ctx.restore();
      ctx.save(); ctx.translate(c.x - 128 * u, c.y - 74 * (1 - u) - 34 * Math.sin(u * Math.PI)); ctx.rotate(-0.12 * u); put(ctx, 'lid', 0, 0, 5, 0.95); ctx.restore();
    }
    return false;
  }

  /** her by his shoulder while he is out of a basket on a watched stretch: her cheeks are the warning there too */
  private drawDotBy(ctx: CanvasRenderingContext2D, host: PieceHost) {
    const p = host.player, { k } = this.puff(), x = p.x - p.facing * 34, y = p.y - 96 + Math.sin(host.t * 3) * 3;
    drawDotFrame(ctx, k > 0.15 ? 'gasp' : flyFrame(host.t), x, y, 0.42, p.facing);
    if (k >= 0.15) put(ctx, 'cheeks', 0, x + p.facing * 9, y + 6, 0.2 + 0.26 * k);
  }

  private drawPopped(ctx: CanvasRenderingContext2D, q: { x: number; y: number; n: number; t: number }) {
    for (let i = 0; i < q.n; i++) { const d = [-1, 1, 0.3][i], v = q.t; ctx.save(); ctx.translate(q.x + d * 130 * v, q.y - 70 - 300 * v + 620 * v * v); ctx.rotate(d * v * 7); put(ctx, 'fish', i % 2, 0, 13, 1, 1, Math.min(1, (1 - v) * 4)); ctx.restore(); }
  }
  private drawBroke(ctx: CanvasRenderingContext2D, q: { x: number; y: number; t: number }) {
    const v = q.t, a = Math.min(1, (1.2 - v) * 3);
    for (const d of [-1, 1]) { ctx.save(); ctx.translate(q.x + d * (20 + 70 * Math.min(1, v * 3)), q.y); ctx.rotate(d * Math.min(1, v * 4) * 1.4); put(ctx, 'basket', 0, 0, 10, 0.55, 0.8, a); ctx.restore(); }
    ctx.save(); ctx.translate(q.x, q.y - 60 - 260 * v + 420 * v * v); ctx.rotate(v * 9); put(ctx, 'lid', 0, 0, 14, 1, 1, a); ctx.restore();
  }

  private drawSitter(ctx: CanvasRenderingContext2D, q: SitNow) {
    if (q.done || q.phase === 'quiet') return;
    const { row, water: w, top, u } = q, room = Math.max(26, Math.min(row.from - w.x0, w.x1 - row.from, Math.abs(row.stump - row.from) - 20));
    if (q.phase === 'rings') drawWarning(ctx, row.from, w.y, u, q.clock, room);
    else if (q.phase === 'leap' || q.phase === 'flop') {
      const at = sitArc(row, w.y, top, q.phase, u);
      putLeaper(ctx, q.phase === 'flop' ? 2 : u < 0.55 ? 0 : 1, at.x, at.y - SIT.tall, Math.abs(at.x - row.stump) < 40 ? top + 4 : w.y);
    } else if (q.phase === 'sit') {
      // (down with a bump, and then he looks at you)
      const s = q.u * (row.stay ?? SIT.sit), sq = s < 0.18 ? 0.72 + 0.28 * (s / 0.18) : 1;
      const f = this.px < row.stump ? -1 : 1;
      putOtter(ctx, 'blush', row.stump, top + 1, f, sq);
      // (red to the ears, one drop of sweat running down: what he wanted was the water)
      put(ctx, 'blush', 0, row.stump + f * 17, top - 49 * sq, 1, 1, Math.min(1, s * 3));
      const v = (s * 0.9) % 1;
      if (s > 0.25) put(ctx, 'sweat', 0, row.stump - f * 7, top - 80 + 26 * v, 1, 1, 1 - v * v);
      if (s < 0.5) put(ctx, 'start', 0, row.stump, top - 92, 1, 1, 1 - s * 2);
    } else { const a = (q.clock - spearTimes(this.easy).rings - SIT.leap - (row.stay ?? SIT.sit) - SIT.flop) / 0.7; if (a >= 0 && a < 1) drawAfter(ctx, row.from, w.y, a, room); }
  }
}

export const BASKET_PIECE: PieceKind = { id: 'basket', start: (stage, host) => (stage.lunch?.length || stage.sitters?.length || stage.naps?.length ? new BasketPiece(stage, host) : null) };
