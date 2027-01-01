/**
 * pieces/twoHandsPiece — A THING IN EACH HAND (twoHands.ts; World 9; ENG-W5D): what lies about, what he carries, the shapes in the dust and the doors they work. NAMED STAND-INS, code-drawn, for a
 * gray toy. Each thing is known by its SHAPE, never by a colour.
 */
import { sound } from '../audio.ts';
import { HANDS2, TwoHands, type HandsEvent, type HoardRow, type ThingKind } from '../twoHands.ts';
import { HoardTools, type ToolEvent } from '../hoardTools.ts';
import { drawHeroSprite } from '../heroSprite.ts';
import { glowCopies, glowScaleNow, pickGlow } from '../glow.ts';
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import type { Platform, Vine } from '../types.ts';
import { hoardPainted, paintBars, paintDusk, paintHis, paintHotTop, paintHotWall, paintCoal, paintCord, paintEyes99, paintHooks, paintHouse, paintPipe, paintPlank, paintRope, paintSlab, paintThing, paintUnder, paintWorn } from '../hoardPaint.ts'; // (ART-W6: in paint)
import { wearW9 } from '../w9Paint.ts';

const C = { iron: '#17171c', bar: '#c3c3cf', dust: '#8d8a86', hole: '#3a3a42', lid: '#b9bcc9', stick: '#a58f78', sock: '#d9d2c4', rim: '#26262c', lit: '#fff6dc', cord: '#17171c' };

/** a thing, standing on (0, 0), about 34 high; `one`: all of it in this one colour (its shape in the dust) */
export function drawThing(ctx: CanvasRenderingContext2D, kind: ThingKind, one?: string) {
  if (hoardPainted()) { paintThing(ctx, kind, !!one); return; }
  ctx.lineCap = ctx.lineJoin = 'round';
  const part = (make: () => void, c: string, w = 3) => { ctx.beginPath(); make(); ctx.strokeStyle = one ?? C.rim; ctx.lineWidth = one ? 1 : w; ctx.fillStyle = one ?? c; ctx.fill(); ctx.stroke(); };
  if (kind === 'lid') {
    part(() => ctx.arc(0, -15, 15, 0, 7), C.lid);
    part(() => ctx.arc(0, -15, 5, 0, 7), one ?? '#6d7080');
  } else if (kind === 'stick') {
    part(() => { ctx.moveTo(-15, -2); ctx.lineTo(-10, 0); ctx.lineTo(15, -33); ctx.lineTo(9, -36); ctx.closePath(); }, C.stick);
    part(() => { ctx.moveTo(0, -18); ctx.lineTo(-8, -25); ctx.lineTo(-5, -28); ctx.lineTo(4, -22); ctx.closePath(); }, C.stick);
  } else {
    part(() => { ctx.moveTo(-9, -36); ctx.lineTo(5, -36); ctx.lineTo(5, -14); ctx.quadraticCurveTo(18, -12, 18, -5); ctx.quadraticCurveTo(18, 0, 11, 0); ctx.lineTo(-3, 0); ctx.quadraticCurveTo(-10, -1, -9, -10); ctx.closePath(); }, C.sock);
    if (!one) { ctx.strokeStyle = '#6c6a75'; ctx.lineWidth = 3; for (const y of [-29, -22]) { ctx.beginPath(); ctx.moveTo(-8, y); ctx.lineTo(4, y); ctx.stroke(); } }
  }
}

export class TwoHandsPiece implements StagePiece {
  readonly kind = 'twoHands';
  readonly layers: readonly PieceLayer[] = ['wall', 'world', 'front'];
  readonly it: TwoHands;
  readonly tools: HoardTools;
  /** he is in this hoard (HoardsPiece) */
  on = true;
  /** how far out the eyes in the lying sock are (0..1), and to which side they look */
  private awake = 0; private seen: 1 | -1 = -1;
  private readonly trail: number[] = [];
  private limp0 = false;
  /** since a sock hop, a bounce, a clang (s) */
  private hopT = 9; private clangT = 9;
  private readonly ev: ToolEvent[] = [];
  /** how far up each door is (0..1) */
  readonly up: number[];
  private readonly glow: number[];
  private plats: Platform[] = [];
  /** the look ahead has been: it comes this long after he stands there (s) */
  private looks = 0;
  /** the one in the box he goes by (HoardRow.peeps): in it; how far out it looks (0..1); since it first did (s) */
  readonly peep = { in: false, out: 0, t: -1 };
  /** the one in the sock is awake: its eyes are seen (HoardsPiece, from the third sock on) */
  eyes = false;
  /** the way he last went, for the hand on a vine */
  private open = 0;
  private stirs = -1;
  /** THE LOOSE BOARDS, plank by plank: how far each is down (px), and how far tipped by what falls through (0..1) */
  private readonly planks: Array<{ x: number; w: number; y: number; dip: number; tip: number; lean: number }> = [];
  private onPlank = -1;
  private readonly under: (x: number, y: number) => number;
  /** since each rope was let down (s) */
  private readonly fell: Array<number | undefined> = [];
  /** since somebody has moved into the sock in the wall (s) */
  private lives = 0;
  /** how long he has been before what he is to find (s); it was said */
  private readonly puzzled: number[] = [];
  readonly told: Array<{ t: number; what: string; n?: number }> = [];

  constructor(readonly row: HoardRow, private readonly ids: readonly number[], private readonly floors: readonly Platform[], private readonly ropes: readonly Vine[] = []) {
    // (loose boards over a shaft let a thing through, not him)
    const own = new Set(ids);
    const under = (x: number, y: number) => floors.reduce((a, q) => (own.has(q.id) || q.broken || q.height <= 16 || x < q.x || x > q.x + q.width || q.y < y || q.y >= a ? a : q.y), Infinity);
    this.it = new TwoHands(row, under, (x, to, y) => floors.reduce((a, q) => {
      // (stone as tall as a wall, and a door that is not all the way up)
      if (q.broken || (q.height < 50 && !own.has(q.id)) || y <= q.y || y >= q.y + q.height) return a;
      if (x <= q.x && a > q.x - 14) return Math.max(x, q.x - 14);
      return x >= q.x + q.width && a < q.x + q.width + 14 ? Math.min(x, q.x + q.width + 14) : a;
    }, to));
    this.under = under;
    this.tools = new HoardTools(row, this.it, under);
    this.up = row.doors.map(() => 0);
    for (const b of row.loose ?? []) { const n = Math.max(1, Math.round((b.x1 - b.x0) / 34)), w = (b.x1 - b.x0) / n; for (let k = 0; k < n; k++) this.planks.push({ x: b.x0 + w * (k + 0.5), w, y: b.floor, dip: 0, tip: 0, lean: [0.03, -0.045, 0.015, -0.02, 0.05][(k * 3 + this.planks.length) % 5] }); }
    this.glow = row.shapes.map(() => 0);
  }
  private him(host: PieceHost) { const p = host.player; return { x: p.x, y: p.y, facing: p.facing, climbing: !!p.climbing && !p.grounded /* (up at a vine's top he stands: on Easy the vine still has him, and the rule was blind till he took a step) */ }; }
  private tell(e: HandsEvent) {
    this.told.push({ t: this.it.t, what: e.what, n: 'thing' in e ? e.thing : 'rope' in e ? e.rope : e.door });
    if (e.what === 'rope') { this.ropes[e.rope].off = false; this.fell[e.rope] = 0; sound.playPuzzle('drop'); return; }
    if (e.what === 'takes' || e.what === 'out') sound.playPuzzle('pick');
    else if (e.what === 'puts' || e.what === 'throws') { this.open = 0.35; sound.playPuzzle('throw'); }
    else if (e.what === 'lands' || e.what === 'hangs') sound.playPuzzle('drop');
    else if (e.what === 'goes') sound.playPuzzle('pop');
    else if (e.what === 'fits') { this.glow[this.it.things[e.thing].shape] = 1; sound.playPuzzle('snap'); }
    else if (e.what === 'lost') sound.playPuzzle('lost');
    else if (e.what === 'home' || e.what === 'calls') sound.playPuzzle('pop');
    else sound.playPuzzle('gate');
  }
  tap(host: PieceHost): boolean {
    const e = this.it.tap({ ...this.him(host), was: this.trail[0] }, this.tools.worn ? 'sock' : undefined);
    if (!e) return false;
    e.forEach((q) => this.tell(q));
    return true;
  }
  step(dt: number, host: PieceHost) {
    if (!this.plats.length || !host.platforms.includes(this.plats[0])) this.plats = this.ids.map((id) => host.platforms.find((q) => q.id === id)!);
    // (a tap takes hold about four steps after the thumb: engine.ts, the jab's wind-up)
    this.trail.push(host.player.x); if (this.trail.length > 5) this.trail.shift();
    this.open = Math.max(0, this.open - dt);
    { const q = this.it.things.find((o) => o.kind === 'sock' && o.is === 'lies'), at = q?.x ?? this.row.peeps?.x ?? 0, d = host.player.x - at; this.seen = d < 0 ? -1 : 1; /* (it looks at him, and ducks as he is there) */ this.awake += ((q && this.eyes && Math.abs(d) > 74 && Math.abs(d) < 420 ? 1 : 0) - this.awake) * Math.min(1, dt * 8); }
    this.stirs = this.it.held.length < 2 ? this.it.near(this.him(host)) : -1;
    for (let k = 0; k < this.fell.length; k++) { const f = this.fell[k]; if (f !== undefined) this.fell[k] = f + dt; }
    { const h = this.row.hot, k = this.row.shapes.findIndex((s) => s.kind === 'sock'); if (h) host.heat?.()?.hotNow(h.x0, h.x1, h.floor); this.lives = k >= 0 && this.it.filled(k) >= 0 && (this.lives > 0 || Math.abs(host.player.x - this.row.shapes[k].x) > 120) ? this.lives + dt : 0; }
    for (let k = 0; k < this.glow.length; k++) this.glow[k] = Math.max(0, this.glow[k] - dt * 1.4);
    { const h = this.row.hot, x = host.player.x; if (h) this.it.hotSide = this.tools.side || (x < (h.x0 + h.x1) / 2 ? -1 : 1); }
    for (const e of this.it.step(dt, this.him(host))) this.tell(e);
    this.wishes(dt, host); this.hints(dt, host); this.gates(dt, host); this.hotFloor(dt, host); this.sights(dt, host);
    this.creak(dt, host);
    this.work(dt, host);
    const p = host.player, B = this.row.sees;
    // (sideways the usual view is lower than two rooms are high; upright it holds them as it is)
    if (B && this.on && host.view.w > host.view.h) host.frame({ ...B, still: 'both', wide: 1.16 });
    this.row.doors.forEach((d, k) => {
      const q = this.plats[k], open = this.it.open(k), under = Math.abs(p.x - d.x) < HANDS2.under && p.y > d.top && p.y < d.floor + 8;
      this.up[k] = open ? Math.min(1, this.up[k] + dt / HANDS2.moves) : under ? this.up[k] : Math.max(0, Math.min(this.up[k], 0.3) - dt / HANDS2.shuts); /* (from the first moment too low for him: he takes its key from two steps off, running) */
      q.broken = this.up[k] >= 1;
      q.height = Math.max(1, (d.floor - d.top) * (1 - this.up[k]));
    });
  }

  /** the look ahead (HoardRow.look); and who looks out at him as he goes by */
  private sights(dt: number, host: PieceHost) {
    const p = host.player, l = this.row.look, q = this.row.peeps;
    if (l && this.on && this.looks >= 0 && p.grounded && p.x > l.x0 && p.x < l.x1 && Math.abs(p.y - l.floor) < 6 && (this.looks += dt) > 0.12) { this.looks = -1; if (host.view.h > host.view.w) { this.told.push({ t: this.it.t, what: 'look' }); host.travel?.({ path: [[l.to[0], l.to[1]]], go: 0.8, hold: 1, back: 0.6, stays: 1.5 /* (a thumb still on its way ended it before it was there) */ }); } }
    if (q && this.peep.in) {
      const near = Math.abs(p.x - q.x) < 170 && Math.abs(p.y - q.floor) < 60;
      if (near && this.peep.t < 0) { this.peep.t = 0; this.told.push({ t: this.it.t, what: 'peeps' }); } else if (this.peep.t >= 0) this.peep.t += dt;
      const up = this.peep.t >= 0 && this.peep.t < 2.6;
      this.peep.out += ((up ? 1 : 0) - this.peep.out) * Math.min(1, dt * 9);
    }
  }
  /** (HoardRow.hints) nobody says a word till he has been there so long; and what it is about is over: gone. It is HELP (host.help), before any chat: sent as a tip it waited behind Flicker's answer, and on Normal, where only help and
   *  first lessons are heard, it was never said at all (found on the page, 12-30) */
  private hints(dt: number, host: PieceHost) {
    this.row.hints?.forEach((h, k) => {
      const t = this.puzzled[k] ?? 0, full = this.it.held.length > 1, p = host.player; if (t < 0) return;
      const on = h.shape !== undefined ? this.it.filled(h.shape) >= 0 : h.holds ? this.tools.has(h.holds) : h.hands === 'free' ? !full : full;
      // (said, and over; or he has found it by himself: never said. With both hands full it waits for the next time)
      if (h.by && this.it.count.put) { if (t >= h.after) host.helped?.(`hoard:${h.text}`); this.puzzled[k] = -1; return; }
      if (!on) { if (t >= h.after) host.helped?.(`hoard:${h.text}`); this.puzzled[k] = t >= h.after || (h.hands !== 'full' && !h.holds /* (he has not got it yet) */) ? -1 : 0; return; }
      if (t >= h.after || p.x < h.x0 || p.x > h.x1 || Math.abs(p.y - h.floor) > 60 || (h.by && !this.it.things.some((q) => q.is === 'lies' && q.free /* (not the one he has just put down: he knows how) */ && Math.abs(q.x - p.x) < 110 && Math.abs(q.y - p.y) < 40))) return;
      this.puzzled[k] = t + dt; if (t + dt >= h.after) { this.told.push({ t: this.it.t, what: 'hint', n: k }); host.help?.(h.text, { key: `hoard:${h.text}`, about: `hoard:${h.text}`, now: true }); }
    });
  }
  /** AT A SHUT GATE, among its holes: what they want; and then which thing is missing, by its name (the lead, 12-30: a shut gate said nothing, or "Flick up"). A thing that goes in begins it anew */
  private readonly gateT: Array<{ t: number; n: number; said: number }> = [];
  private gates(dt: number, host: PieceHost) {
    const R = this.row, p = host.player, H = HANDS2;
    R.doors.forEach((d, k) => {
      if (d.behind || !d.by.length) return;
      const g = (this.gateT[k] ??= { t: 0, n: 0, said: 0 }), miss = d.by.filter((n) => this.it.filled(n) < 0), about = `gate:${Math.round(d.x)}`, got = d.by.length - miss.length;
      if (got !== g.n) { host.helped?.(about); Object.assign(g, { t: 0, n: got, said: 0 }); }
      if (!miss.length || p.x > d.x || p.x < Math.min(...d.by.map((n) => R.shapes[n].x).filter((x) => x > d.x - 460), d.x) - 90 || p.y > d.floor + 6 || p.y < d.floor - 200 || p.climbing) return;
      const was = g.t; g.t += dt;
      if (was < H.gate && g.t >= H.gate && !this.shared.holes) { this.shared.holes = true; g.t = H.gate; host.help?.(GATE_SAYS, { key: `${about}:holes`, about, now: true }); }
      if (g.said < H.times && g.t >= (this.shared.holes && got ? H.name : H.gate + H.name) + g.said * H.repeat) { g.said++; host.help?.(gateNames(miss.map((n) => R.shapes[n].kind), this.it.held.map((i) => this.it.things[i].kind)), { key: `${about}:name:${got}:${g.said}`, about, now: true, ...(g.said < H.times ? { pace: H.repeat } : {}) }); }
    });
  }
  /** BEFORE THE HOT FLOOR WITHOUT THE SOCK: sent back twice, or some time there and no way on: it is said what gets over */
  private hotT = 0; private backs = 0; private was = false; private hotSaid = 0;
  private hotFloor(dt: number, host: PieceHost) {
    const h = this.row.hot, p = host.player; if (!h) return;
    const back = this.tools.sits > 0 || this.tools.trots; if (back && !this.was) this.backs++; this.was = back;
    if (this.tools.has('sock') || p.x > h.x1 - 60) { if (this.hotSaid && this.hotT > 0) host.helped?.('hot'); this.hotT = this.backs = 0; return; }
    if (!back && (p.x < h.x0 - 150 || Math.abs(p.y - h.floor) > 200)) return;
    // (a gate still shut between him and it: first things first; SCOUT-W7 heard it at the double gate)
    if (this.row.doors.some((d, k) => d.x > p.x && d.x < h.x0 && !this.it.open(k))) return;
    this.hotT += dt;
    if (this.hotSaid < HANDS2.times && !back && (this.backs >= HANDS2.sentBack || this.hotT >= HANDS2.hotFor)) { this.hotSaid++; this.hotT = this.hotSaid * -10; this.backs = 0; host.help?.(HOT_SAYS, { key: `hot:${h.x0}:${this.hotSaid}`, about: 'hot', now: true, ...(this.hotSaid < HANDS2.times ? { pace: HANDS2.hotFor + this.hotSaid * 10 } : {}) }); }
  }
  /** what is said once in the whole level, whichever room (HoardsPiece) */
  shared: { holes: boolean } = { holes: false };
  /** they give as he steps on them, one after the other, and tip for what falls through */
  private creak(dt: number, host: PieceHost) {
    if (!this.planks.length) return;
    const p = host.player; let on = -1;
    this.planks.forEach((q, k) => {
      const under = p.grounded && Math.abs(p.y - q.y) < 6 && Math.abs(p.x - q.x) <= q.w / 2;
      if (under) on = k;
      q.dip += ((under ? 5 : p.grounded && Math.abs(p.y - q.y) < 6 && Math.abs(p.x - q.x) < q.w * 1.5 ? 2 : 0) - q.dip) * Math.min(1, dt * 16);
      if (this.it.things.some((t) => t.is === 'falls' && Math.abs(t.x - q.x) < q.w * 0.8 && t.y > q.y - 8 && t.y < q.y + 34)) q.tip = 1; else q.tip = Math.max(0, q.tip - dt * 2.6);
    });
    if (on !== this.onPlank && on >= 0) sound.playStoneClick();
    this.onPlank = on;
  }
  /** the things at work */
  private work(dt: number, host: PieceHost) {
    const p = host.player, H = host.heat?.() ?? null, ev = this.ev, T = this.tools;
    ev.length = 0;
    this.hopT += dt; this.clangT += dt;
    const does = T.step(dt, { x: p.x, y: p.y, vx: p.vx, vy: p.vy, facing: p.facing, grounded: p.grounded, climbing: !!p.climbing, steer: host.steer ?? 0, flick: !!host.upHeld }, !!H?.isHot(p.x, p.y), ev);
    if (T.worn || T.sits > 0 || T.trots) H?.coolHim();
    this.limp0 = !!does.limp;
    if (T.aims && !p.grounded && (p as { jumpsLeft?: number }).jumpsLeft) (p as { jumpsLeft: number }).jumpsLeft = 0; /* (on the stick there is no second hop; from the ground he has his hop as ever) */
    if (does.vy !== undefined) { if (does.vy < p.vy) host.toss?.(-does.vy, does.vx); else p.vy = does.vy; } else if (does.vx !== undefined) p.vx = does.vx;
    for (const e of ev) {
      if (e !== 'coal' && e !== 'fizz' && e !== 'sockHops') this.told.push({ t: this.it.t, what: e });
      if (e === 'in' || e === 'outOf') sound.playPuzzle('wrap');
      else if (e === 'sockHops') { this.hopT = 0; sound.playStep(); }
      else if (e === 'bounces') { this.hopT = 0; sound.playBounce(); }
      else if (e === 'clang') { this.clangT = 0; sound.playStoneClick(); }
      else if (e === 'yelps') { sound.playHiss(0); sound.playLand(0.5); }
      else if (e === 'trots') sound.playStep();
      else if (e === 'bump') sound.playHitImpact(false);
    }
  }
  /** out of the pipe: to the end he is nearer to (his half breadth is 19) */
  rock(host: PieceHost) {
    const p = host.player; if (p.climbing) return;
    for (const q of this.row.pipes ?? []) {
      if (p.y <= q.top + 30 || p.y > q.floor + 4 || p.x + 19 <= q.x0 || p.x - 19 >= q.x1) continue;
      const left = p.x < (q.x0 + q.x1) / 2; p.x = left ? q.x0 - 19 : q.x1 + 19; if (left ? p.vx > 0 : p.vx < 0) p.vx = 0;
    }
  }
  /** (a thing in his hand, or one he could take out: a tap that slid as it landed is a tap) */
  tapSlides(host: PieceHost) { const k = this.it.near(this.him(host)); return this.it.held.length > 0 || (k >= 0 && this.it.filled(k) >= 0); }
  noLeaf() { return this.tools.noLeaf; }
  /** (on his stick, his thumb left up, he goes by a rope and does not take it: with a thing in each hand one would fall. From the ground, up at a rope is up the rope, as ever.
   *  And with both hands full the rope he let down is taken only by a wish: his thumb held up at it (HANDS2.wish), never by a hop. SCOUT-W7, 12-30: every hop there cost him a thing, six in 14 s) */
  carries(host?: PieceHost) {
    if (this.tools.bounce > 0 || this.tools.aims) return true;
    const p = host?.player; if (!p || p.climbing || this.it.held.length < 2) return false;
return this.byRope(p.x, 80) && !(this.upT >= HANDS2.wish || (p.grounded && !!host?.upPush && !host.upHeld /* (a flick begins with both) */));
  }
  private byRope(x: number, near: number) { return !!this.row.ropes?.some((r, k) => Math.abs(x - r.x) < near && !this.ropes[k]?.off); }
  /** how long his thumb has been held up at a rope (s); the hops there with both hands full that took him nowhere */
  private upT = 0; private vain = 0; private air = false; private from = 0;
  private wishes(dt: number, host: PieceHost) {
    const p = host.player, at = this.byRope(p.x, 40); this.upT = (host.upHeld || host.upPush) && at ? this.upT + dt : 0;
    // (hop after hop at the rope, both hands full and no stick in them: how it is done)
    if (this.air && p.grounded && at && this.it.held.length > 1 && !this.it.held.some((i) => this.it.things[i].kind === 'stick') && Math.abs(p.y - this.from) < 6 && ++this.vain === HANDS2.vain) host.help?.(ROPE_SAYS, { key: `rope:${this.row.from ?? 0}`, about: 'rope', now: true });
    if (p.climbing) { if (this.vain >= HANDS2.vain) host.helped?.('rope'); this.vain = -99; }
    if (p.grounded) this.from = p.y; this.air = !p.grounded && !p.climbing;
  }
  stops() { return this.limp0; }
  /** (sat down on the hot floor, or trotting back: his thumb does nothing, no hop either) */
  holdsHim() { return this.tools.sits > 0 || this.tools.trots; }
  respawn() { this.tools.reset(); }
  /** in the sock: him from his middle up, and the sock */
  drawHero(ctx: CanvasRenderingContext2D, host: PieceHost): boolean {
    if (!this.tools.worn) return false;
    const p = host.player, k = Math.min(1, this.hopT / 0.16), sq = p.grounded ? 0.94 + 0.06 * Math.sin(host.t * 7) : 1 + 0.1 * (1 - k), lean = Math.max(-0.16, Math.min(0.16, p.vx * 0.0006));
    ctx.save();
    ctx.translate(p.x, p.y); ctx.rotate(lean); ctx.scale(1 / sq, sq);
    ctx.save(); ctx.beginPath(); ctx.rect(-70, -140, 140, 104); ctx.clip();
    const drew = drawHeroSprite(ctx, { ...p, x: 0, y: 0, vx: 0, grounded: true, drawDx: 0, noShadow: true } as typeof p, host.t);
    ctx.restore();
    if (drew && hoardPainted()) { ctx.scale(p.facing, 1); paintWorn(ctx); }
    else if (drew) {
      ctx.lineJoin = 'round'; ctx.scale(p.facing, 1);
      ctx.fillStyle = C.sock; ctx.strokeStyle = C.rim; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.moveTo(-22, -50); ctx.lineTo(22, -50); ctx.lineTo(17, -16); ctx.quadraticCurveTo(34, -14, 34, -6); ctx.quadraticCurveTo(34, 0, 24, 0); ctx.lineTo(-8, 0); ctx.quadraticCurveTo(-19, -1, -18, -14); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#6c6a75'; ctx.lineWidth = 5; for (const y of [-42, -33]) { ctx.beginPath(); ctx.moveTo(-20, y); ctx.lineTo(20, y); ctx.stroke(); }
    }
    ctx.restore();
    return drew;
  }

  draw(ctx: CanvasRenderingContext2D, layer: PieceLayer, host: PieceHost) {
    if (layer === 'wall') { if (!hoardPainted()) return; const h = this.row.hot, v = host.view, sees = (a: number, b: number) => a < v.x + v.w && b > v.x; if (h && sees(h.x0, h.x1)) paintHotWall(ctx, h.x0, h.x1, h.floor); for (const q of this.row.his ?? []) if (sees(q.x - 120, q.x + 120)) paintHis(ctx, q.n, q.x, q.y); return; }
    ctx.save();
    if (layer === 'world') { if (hoardPainted() && !this.row.from) paintHouse(ctx, host.view, host.platforms); if (hoardPainted()) for (const q of this.row.pipes ?? []) paintPipe(ctx, q.x0, q.x1, q.top, q.floor, host.view.x, host.view.x + host.view.w); this.room(ctx, host.t); } else this.hands(ctx, host);
    ctx.restore();
  }
  private at(ctx: CanvasRenderingContext2D, kind: ThingKind, x: number, y: number, o: { one?: string; turn?: number; k?: number } = {}) {
    ctx.save(); ctx.translate(x, y); if (o.turn) { ctx.translate(0, -16); ctx.rotate(o.turn); ctx.translate(0, 16); } if (o.k) ctx.scale(o.k, o.k);
    drawThing(ctx, kind, o.one);
    ctx.restore();
  }
  private room(ctx: CanvasRenderingContext2D, t: number) {
    const it = this.it, R = this.row, paint = hoardPainted(); if (paint && R.hot) paintHotTop(ctx, R.hot.x0, R.hot.x1, R.hot.floor, t);
    for (const c of R.cracks ?? []) { ctx.fillStyle = C.iron; ctx.beginPath(); ctx.moveTo(c.x0, c.floor); ctx.lineTo(c.x1, c.floor); ctx.lineTo(c.x1 - 7, c.floor + 26); ctx.lineTo(c.x0 + 5, c.floor + 26); ctx.closePath(); ctx.fill(); }
    R.doors.forEach((d, k) => {
      // (a cord from each shape to its door)
      ctx.strokeStyle = it.open(k) ? C.lit : C.cord; ctx.lineWidth = 3;
      for (const n of d.by) { const s = R.shapes[n]; if (paint) { paintCord(ctx, [[s.x, s.floor - 58], [s.x, d.top + 8], [d.x, d.top + 8]], it.open(k)); continue; } ctx.beginPath(); ctx.moveTo(s.x, s.floor - 58); ctx.lineTo(s.x, d.top + 8); ctx.lineTo(d.x, d.top + 8); ctx.stroke(); }
      const h = (d.floor - d.top) * (1 - this.up[k]), w = HANDS2.door;
      if (h < 2) return;
      if (paint) { paintBars(ctx, d.x, d.top, h); return; }
      ctx.fillStyle = C.iron; ctx.fillRect(d.x - w / 2, d.top, w, h);
      ctx.fillStyle = C.bar; for (const x of [-6, 0, 6]) ctx.fillRect(d.x + x - 1.5, d.top, 3, Math.max(0, h - 5));
      ctx.fillRect(d.x - w / 2, d.top + h - 6, w, 4);
    });
    // THE SHAPES: a dusty slab against the wall, and the place where the thing always lay
    R.shapes.forEach((s, k) => {
      const inIt = it.filled(k), hot = inIt < 0 && (R.coals ?? []).some((c) => c.from === k);
      if (paint) paintSlab(ctx, s.x, s.floor, hot); else { ctx.fillStyle = C.iron; ctx.beginPath(); ctx.roundRect(s.x - 28, s.floor - 58, 56, 58, 7); ctx.fill();
      ctx.fillStyle = C.dust; ctx.beginPath(); ctx.roundRect(s.x - 25, s.floor - 55, 50, 52, 5); ctx.fill(); }
      if (!paint || !hot) this.at(ctx, s.kind, s.x, s.floor - 11, { one: C.hole });
      // (it stirs as he stands there with a hand free: it would come out)
      if (inIt >= 0) this.at(ctx, s.kind, s.x, s.floor - 11, { turn: this.stirs === k ? Math.sin(it.t * 11) * 0.13 : 0 });
      if (this.glow[k] > 0) { ctx.globalAlpha = this.glow[k]; ctx.strokeStyle = C.lit; ctx.lineWidth = 5; ctx.beginPath(); ctx.roundRect(s.x - 28, s.floor - 58, 56, 58, 7); ctx.stroke(); ctx.globalAlpha = 1; }
    });
    // LOOSE BOARDS: light between them, no two quite level
    if (this.planks.length) {
      for (const b of R.loose ?? []) { if (paint) { paintUnder(ctx, b.x0, b.x1, b.floor); continue; } ctx.fillStyle = C.hole; ctx.fillRect(b.x0, b.floor - 1, b.x1 - b.x0, 17); ctx.globalAlpha = 0.85; ctx.fillStyle = C.lit; ctx.fillRect(b.x0, b.floor + 1, b.x1 - b.x0, 12); ctx.globalAlpha = 1; }
      for (const [i, q] of this.planks.entries()) { ctx.save(); ctx.translate(q.x, q.y + 6 + q.dip); ctx.rotate(q.lean * (1 + q.dip * 0.4) + 0.9 * q.tip * q.tip); if (paint) { paintPlank(ctx, i * 2 + (i >> 2), q.w); ctx.restore(); continue; } ctx.fillStyle = C.iron; ctx.fillRect(-q.w / 2 + 3, -8, q.w - 6, 16); ctx.fillStyle = C.stick; ctx.fillRect(-q.w / 2 + 5, -6, q.w - 10, 12); ctx.fillStyle = C.iron; ctx.fillRect(-q.w / 2 + 9, -2, 3, 3); ctx.fillRect(q.w / 2 - 12, -2, 3, 3); ctx.restore(); }
    }
    // the ropes: rolled at the top till he stands there, then down
    (R.ropes ?? []).forEach((r, k) => {
      const u = Math.min(1, (this.fell[k] ?? 0) / 0.45), y = r.top + 8 + (r.bottom - r.top - 14) * u;
      if (paint) { paintRope(ctx, r.x, r.top + 4, u > 0 ? y : r.top + 4, u < 1 ? (u > 0 ? y : r.top - 10) : null); return; }
      const line = (c: string, w: number) => { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(r.x, r.top + 4); ctx.lineTo(r.x, y); ctx.stroke(); };
      if (u > 0) { line(C.iron, 8); line(C.stick, 4.5); for (let q = r.top + 34; q < y; q += 34) { ctx.fillStyle = C.iron; ctx.beginPath(); ctx.arc(r.x, q, 6.5, 0, 7); ctx.fill(); ctx.fillStyle = C.stick; ctx.beginPath(); ctx.arc(r.x, q, 4.5, 0, 7); ctx.fill(); } }
      if (u < 1) { const q = u > 0 ? y : r.top - 10; ctx.strokeStyle = C.iron; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(r.x, q, 9, 0, 7); ctx.stroke(); ctx.strokeStyle = C.stick; ctx.lineWidth = 4.5; ctx.stroke(); }
    });
    // SOMEBODY LIVES IN THE SOCK, once it hangs in the wall and he has gone on: two eyes over its rim, and they blink. He comes back for it, and they duck
    { const k = R.shapes.findIndex((s) => s.kind === 'sock'); if (k >= 0 && this.lives > 0.8) { const s = R.shapes[k], u = Math.min(1, (this.lives - 0.8) * 3), shut = this.lives % 3.1 < 0.13;
      if (paint) paintEyes99(ctx, s.x - 1.5, s.floor - 50 - 6 * u, u, shut, 1.5, 0); else
      for (const q of [-7, 3]) { ctx.fillStyle = C.iron; ctx.beginPath(); ctx.arc(s.x + q, s.floor - 50 - 6 * u, 5.5 * u, 0, 7); ctx.fill(); if (!shut) { ctx.fillStyle = C.lit; ctx.beginPath(); ctx.arc(s.x + q, s.floor - 50 - 6 * u, 4 * u, 0, 7); ctx.fill(); ctx.fillStyle = C.iron; ctx.beginPath(); ctx.arc(s.x + q + 1.5, s.floor - 50 - 6 * u, 1.8 * u, 0, 7); ctx.fill(); } } } }
    // the hole a coal comes out of glows till its lid is on; the coals
    for (const c of R.coals ?? []) if (it.filled(c.from) < 0) { const s = R.shapes[c.from]; this.shine(ctx, s.x, s.floor - 26, 42, 0.5 + 0.12 * Math.sin(it.t * 5)); }
    for (const c of this.tools.coals) if (!c.home) this.ahead(ctx, c.x, c.y, Math.sign(c.vx), HANDS2.light);
    for (const c of this.tools.coals) { this.shine(ctx, c.x, c.y - HANDS2.coal, 34, 0.7); ctx.save(); ctx.translate(c.x, c.y - HANDS2.coal); ctx.rotate(c.turn); if (paint) { paintCoal(ctx, HANDS2.coal); ctx.restore(); continue; } ctx.fillStyle = '#3a2a28'; ctx.beginPath(); ctx.arc(0, 0, HANDS2.coal, 0, 7); ctx.fill(); ctx.strokeStyle = '#ff8a3c'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-10, -4); ctx.lineTo(0, 3); ctx.lineTo(9, -5); ctx.moveTo(0, 3); ctx.lineTo(-2, 11); ctx.stroke(); ctx.restore(); }
    // THE HOOKS by the way out: a board on the wall, two hooks; what he hangs up swings a little
    if (R.hooks && paint) paintHooks(ctx, (R.hooks.at[0] + R.hooks.at[1]) / 2, R.hooks.floor - 92);
    else if (R.hooks) { const [a, b] = R.hooks.at, y = R.hooks.floor - 92; ctx.fillStyle = C.iron; ctx.fillRect(a - 34, y - 9, b - a + 68, 18); ctx.fillStyle = C.stick; ctx.fillRect(a - 31, y - 6, b - a + 62, 12); for (const x of [a, b]) for (const [c, w] of [[C.iron, 8], [C.bar, 4]] as const) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x, y + 2); ctx.lineTo(x, y + 16); ctx.arc(x + 6, y + 16, 6, Math.PI, 0, true); ctx.stroke(); } }
    if (R.peeps && paint) { const s = R.peeps, u = this.peep.out; paintSlab(ctx, s.x, s.floor, false); this.at(ctx, 'sock', s.x, s.floor - 11, this.peep.in ? {} : { one: C.hole }); if (this.peep.in && u > 0.05) this.twoEyes(ctx, s.x - 2, s.floor - 50 - 9 * u, u, this.seen); }
    else if (R.peeps) { const s = R.peeps, u = this.peep.out; ctx.fillStyle = C.iron; ctx.beginPath(); ctx.roundRect(s.x - 28, s.floor - 58, 56, 58, 7); ctx.fill(); ctx.fillStyle = C.dust; ctx.beginPath(); ctx.roundRect(s.x - 25, s.floor - 55, 50, 52, 5); ctx.fill(); this.at(ctx, 'sock', s.x, s.floor - 11, this.peep.in ? {} : { one: C.hole }); if (this.peep.in && u > 0.05) this.twoEyes(ctx, s.x - 2, s.floor - 50 - 9 * u, u, this.seen); }
    for (const q of it.things) if (q.kind === 'sock' && q.is === 'comes') { const hop = Math.abs(Math.sin(it.t * 9)), sq = 1 + 0.08 * (hop - 0.5); ctx.save(); ctx.translate(q.x, q.y); ctx.scale(1 / sq, sq); drawThing(ctx, 'sock'); if (this.eyes) this.twoEyes(ctx, -2, -42, 1, 1); ctx.restore(); }
    for (const q of it.things) if (this.eyes && q.kind === 'sock' && q.is === 'lies' && !q.hung) this.twoEyes(ctx, q.x - 2, q.y - 32 - 10 * this.awake, this.awake, this.seen);
    for (const q of it.things) if (q.is === 'lies' || q.is === 'falls') this.at(ctx, q.kind, q.x, q.y - (q.hung ? 40 : 0), { turn: q.is === 'falls' ? q.vy * 0.004 : q.hung ? 0.07 * Math.sin(it.t * 2.2 + q.x) : 0 });
  }
  /** a coal's light on the floor before it, brightest at the coal, still plain at its end */
  private ahead(ctx: CanvasRenderingContext2D, x: number, y: number, way: number, far: number) {
    const n = 5, g = pickGlow(glowCopies('#ff8a3c', 'orb', 128), 90 * glowScaleNow(ctx));
    for (let k = 0; k < n; k++) { const at = x + way * (far - 34) * ((k + 0.7) / n), h = 30 - k * 3; if (Math.abs(this.under(at + way * 30, y - 1) - y) > 2) break; /* (no floor there, no light on it) */ ctx.globalAlpha = 0.62 - 0.07 * k; ctx.drawImage(g, at - 46, y - h * 0.62, 92, h); }
    ctx.globalAlpha = 1;
  }
  /** two eyes, `u` open and out, looking to the left (-1) or right; now and then they blink */
  /** the top of the first floor under (x, y) */
  ground(x: number, y: number) { return this.under(x, y); }
  /** the one in the sock, as it hops along (0, 0 its foot) */
  friend(ctx: CanvasRenderingContext2D) { drawThing(ctx, 'sock'); this.twoEyes(ctx, -2, -42, 1, 1); }
  private twoEyes(ctx: CanvasRenderingContext2D, x: number, y: number, u: number, way: number) {
    if (u < 0.05) return; const shut = this.it.t % 3.1 < 0.13; if (hoardPainted()) { paintEyes99(ctx, x, y, u, shut, 1.5 * way, 0); return; }
    for (const q of [-5, 5]) { ctx.fillStyle = C.iron; ctx.beginPath(); ctx.arc(x + q, y, 5.5 * u, 0, 7); ctx.fill(); if (!shut) { ctx.fillStyle = C.lit; ctx.beginPath(); ctx.arc(x + q, y, 4 * u, 0, 7); ctx.fill(); ctx.fillStyle = C.iron; ctx.beginPath(); ctx.arc(x + q + 1.5 * way, y, 1.8 * u, 0, 7); ctx.fill(); } }
  }
  private shine(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, a: number) { ctx.globalAlpha = a; ctx.drawImage(pickGlow(glowCopies('#ff8a3c', 'orb', 128), r * 2 * glowScaleNow(ctx)), x - r, y - r, r * 2, r * 2); ctx.globalAlpha = 1; }
  /** one in each hand: before him the last he took, behind him the other; on a vine the one hangs from his free hand */
  private hands(ctx: CanvasRenderingContext2D, host: PieceHost) {
    const p = host.player, it = this.it, bob = p.grounded && Math.abs(p.vx) > 20 ? Math.sin(host.t * 18) * 2.5 : 0;
    it.held.forEach((i, n) => {
      const kind = it.things[i].kind;
      // (in the sock it is on him; the stick he bounces on is under him; the lid is held before him where coals come)
      if (kind === 'sock' && this.tools.worn) return;
      if (kind === 'stick' && this.tools.bounce > 0 && !p.grounded) { this.at(ctx, kind, p.x + p.facing * 5, p.y + 14, { turn: 0.62 }); return; }
      if (kind === 'lid' && this.clangT < 0.3) { this.at(ctx, kind, p.x + p.facing * 27, p.y - 4, { k: 1.1 }); return; }
      const side = p.climbing ? -p.facing : n ? p.facing : -p.facing; this.at(ctx, it.things[i].kind, p.x + side * (p.climbing ? 24 : 25), p.y - 14 + (n ? bob : -bob), { k: 0.92, turn: side * 0.12 });
    });
  }
}
/** SEVERAL HOARDS IN ONE LEVEL, one after the other (HoardRow.from): each its own things and its own hands. He is in the last one he has come to, and only that one hears his tap and holds the view */
export const GATE_SAYS = 'Each hole wants its own thing.';
export const HOT_SAYS = 'Too hot! Only the sock gets over.';
export const ROPE_SAYS = 'Hold your thumb up to climb.';
/** what is missing at a gate, by name; and one he has in his hand: that it goes in there */
export const gateNames = (miss: readonly ThingKind[], held: readonly ThingKind[]): string => {
  const has = miss.find((k) => held.includes(k)); if (has) return `The ${has} fits here. Tap!`;
  const names = miss.map((k, i) => `${i ? 'the' : 'The'} ${k}`); return `${names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names.at(-1)} are` : `${names[0]} is`} missing here.`;
};
export class HoardsPiece implements StagePiece {
  readonly kind = 'twoHands';
  readonly layers: readonly PieceLayer[] = ['wall', 'world', 'front'];
  /** Dot's general help ("This way, Pokey! Try over here.") stays quiet: going back for a thing is how this is played, and it has hints of its own (StagePiece.helps) */
  readonly helps = true;
  private n = 0;
  /** the furthest room he has been in; how fast the sock goes up and down on its way */
  private come = -1; private vy = 0;
  constructor(readonly rooms: readonly TwoHandsPiece[], /** where the last room begins that has none (visitPiece.ts), or 0 */ private readonly after = 0) {
    // THERE IS ONLY ONE SOCK (the lead, 12-29: never two in one picture). It is not in a room he has not come to: it hops after him. From its third on its eyes are seen: somebody lives in it
    const shared = { holes: false }; for (const q of rooms) q.shared = shared;
    let n = 0; for (const q of rooms) { const i = q.row.things.findIndex((t) => t.kind === 'sock'); if (i >= 0) { q.eyes = ++n > 2; if (n > 1) Object.assign(q.it.things[i], { is: 'comes', free: false }); } }
  }
  /** as he comes into a room with a place for it: from the hook behind him, or wherever the last one is, or in at the picture's edge */
  private follows(dt: number, host: PieceHost) {
    if (this.n > this.come) {
      const now = this.rooms[this.n]; this.come = this.n;
      const old = this.rooms.slice(0, this.n).flatMap((q) => q.it.things).filter((t) => t.kind === 'sock' && t.is !== 'gone' && t.is !== 'comes').at(-1), i = now.it.things.findIndex((t) => t.kind === 'sock' && t.is === 'comes');
      if ((i >= 0 || now.row.peeps) && this.n > 0) {
        const edge = Math.max(host.view.x - 30, host.player.x - 560), x = old && old.x > edge ? old.x : Math.min(edge, host.player.x - 200), y = old && old.x > edge ? old.y - (old.hung ? 40 : 0) : host.player.y;
        for (const q of this.rooms.slice(0, this.n)) for (const t of q.it.things) if (t.kind === 'sock' && t.is !== 'comes') { t.is = 'gone'; t.hung = false; const h = q.it.held.indexOf(q.it.things.indexOf(t)); if (h >= 0) q.it.held.splice(h, 1); }
        this.way = { x, y, to: i >= 0 ? now.row.things[i].x : now.row.peeps!.x, floor: i >= 0 ? now.row.things[i].floor : now.row.peeps!.floor, i, room: this.n }; this.vy = 0;
      }
    }
    const w = this.way; if (!w) return;
    const q = this.rooms[w.room], t = w.i >= 0 ? q.it.things[w.i] : null;
    if (t && t.is !== 'comes') { this.way = null; return; }
    // (hop after hop, faster than he runs; over an edge it falls, over a step up it hops)
    this.vy += 1500 * dt; w.x = Math.min(w.to, w.x + 640 * dt); w.y += this.vy * dt;
    const f = q.ground(w.x, Math.min(w.y, w.floor) - 60); if (w.y >= f) { w.y = f; this.vy = w.x < w.to ? -210 : 0; if (w.x > host.view.x) sound.playStep(); }
    if (t) { t.x = w.x; t.y = w.y; }
    if (w.x >= w.to && w.y >= w.floor - 1) { this.way = null; if (t) Object.assign(t, { is: 'lies', x: w.to, y: w.floor, vx: 0, vy: 0, free: true }); else q.peep.in = true; }
  }
  /** the one sock on its way */
  way: { x: number; y: number; to: number; floor: number; i: number; room: number } | null = null;
  get now() { return this.rooms[this.n]; }
  get it() { return this.now.it; } get tools() { return this.now.tools; } get row() { return this.now.row; } get up() { return this.now.up; }
  get told() { return this.rooms.flatMap((q) => q.told); }
  private find(host: PieceHost) { const n = this.rooms.findLastIndex((q) => (q.row.from ?? -Infinity) <= host.player.x); this.n = Math.max(0, n); }
  step(dt: number, host: PieceHost) { this.find(host); this.follows(dt, host); this.rooms.forEach((q, k) => { q.on = k === this.n; q.step(dt, host); }); }
  tap(host: PieceHost) { this.find(host); return this.now.tap(host); }
  tapSlides(host: PieceHost) { return this.now.tapSlides(host); }
  rock(host: PieceHost) { for (const q of this.rooms) q.rock(host); }
  noLeaf() { return this.rooms.some((q) => q.noLeaf()); }
  carries(host?: PieceHost) { return this.now.carries(host); }
  /** the general words ("Flick up to hop up or over.", "Too tall for one jump!", "Reach the shrine") are false at every gate of it: what is said in this level are its own (StagePiece.ownWords; SCOUT-W7, the lead, 12-30) */
  readonly ownWords = true;
  stops() { return this.rooms.some((q) => q.stops()); }
  holdsHim() { return this.rooms.some((q) => q.holdsHim()); }
  respawn() { this.rooms.forEach((q) => q.respawn()); }
  drawHero(ctx: CanvasRenderingContext2D, host: PieceHost) { return this.now.drawHero(ctx, host); }
  draw(ctx: CanvasRenderingContext2D, layer: PieceLayer, host: PieceHost) { if (layer === 'wall' && hoardPainted()) paintDusk(ctx, host.view, this.from ??= [...this.rooms.map((q) => q.row.from ?? 0), ...(this.after ? [this.after] : [])]); for (const q of this.rooms) q.draw(ctx, layer, host); const w = this.way; if (w && w.i < 0 && layer === 'world') { ctx.save(); ctx.translate(w.x, w.y); this.rooms[w.room].friend(ctx); ctx.restore(); } }
  private from: number[] | null = null;
}
export const TWO_HANDS_PIECE: PieceKind = { id: 'twoHands', start: (stage, host) => {
  if (stage.hoards?.length) { wearW9(!stage.gray); hoardPainted(); }
  const rooms = (stage.hoards ?? []).map((h) => new TwoHandsPiece(h.row, h.doors, host.platforms, (h.ropes ?? []).map((id) => stage.vines.find((v) => v.id === id)!)));
  return rooms.length > 1 ? new HoardsPiece(rooms, stage.visit ? stage.visit.row.twig - 270 : 0) : rooms[0] ?? null;
} };
