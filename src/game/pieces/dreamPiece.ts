/**
 * pieces/dreamPiece — TWO WORLDS ON ONE TREE, on the piece hook (dream.ts has the rule; direct/lay.ts Beat.dreams lays it). Gray: it paints its whole picture itself, the world he is in
 * full, the other as a thin line; while his hands are off, the other one grows out of the flower in a ring. Names no stage.
 */
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import type { Platform } from '../types.ts';
import { sound } from '../audio.ts';
import { count, DREAM, letGo, TAPIR, under, type Bloom, type Bough, type DreamLaid, type World } from '../dream.ts';

type Ctx = CanvasRenderingContext2D;
/** gray, but each world with a cast of its own: "where am I?" is answered by the whole picture */
const LOOK = {
  awake: { sky: '#262b38', far: '#2d3343', bough: '#7d7872', top: '#a59e94', trunk: '#4a4744', line: 'rgba(226, 214, 255, 0.55)' },
  dream: { sky: '#6a5a86', far: '#7a6998', bough: '#e6def6', top: '#ffffff', trunk: '#4a4744', line: 'rgba(38, 32, 58, 0.55)' },
} as const;
const other = (w: World): World => (w === 'awake' ? 'dream' : 'awake');

export class DreamPiece implements StagePiece {
  readonly kind = 'dream';
  readonly layers: readonly PieceLayer[] = ['world', 'front', 'screen'];
  world: World = 'awake';
  /** the bloom he hangs on, since when, and how far it is bent by a thumb (-1..1) */
  hangs: { i: number; t: number; bend: number } | null = null;
  /** both thumbs off for this long (s) */
  off = 0;
  doors = 0;
  falls = 0;
  /** what happened, for the tests and the page */
  readonly log: Array<{ t: number; what: string; at: number }> = [];
  /** it may not catch him again till he has been down, or this long has gone (s) */
  private free = 0;
  private last = 0;
  private stood: { x: number; y: number } | null = null;
  private dim = 0;
  /** the tapir: where it is (its middle, its feet), its pace, and since when it lies */
  readonly tapir: { x: number; y: number; vx: number; vy: number; lies: number; face: 1 | -1 } | null;
  /** the ring that has just closed the old world: it runs on past the picture's edge */
  private wash = 0;
  private from: { x: number; y: number } = { x: 0, y: 0 };

  constructor(readonly row: DreamLaid, host: PieceHost) {
    this.tapir = row.tapir ? { x: row.tapir.x, y: row.tapir.floor, vx: 0, vy: 0, lies: 9, face: -1 } : null;
    this.set(host, 'awake');
    if (row.opens !== undefined) this.hang(host, row.opens);
  }
  private plat(host: PieceHost, id: number): Platform { return host.platforms.find((q) => q.id === id)!; }
  /** which boughs hold him now */
  private set(host: PieceHost, w: World) {
    this.world = w;
    for (const k of ['awake', 'dream'] as const) for (const id of this.row.ids[k]) this.plat(host, id).broken = k !== w;
    if (this.row.tapirId !== null) {
      const q = this.plat(host, this.row.tapirId), t = this.tapir!;
      q.broken = w === 'dream';
      if (w === 'awake') Object.assign(q, { x: t.x - TAPIR.w / 2, y: t.y - TAPIR.h });
    }
  }
  private hang(host: PieceHost, i: number) {
    this.hangs = { i, t: 0, bend: 0 };
    this.last = i;
    this.off = 0;
    this.log.push({ t: host.t, what: `hangs ${this.world}`, at: i });
  }
  need(): number { return letGo(this.doors); }
  /** how far through the door he is (0..1) */
  through(): number { return this.hangs ? this.off / this.need() : 0; }

  step(dt: number, host: PieceHost) {
    const p = host.player, b = this.row.blooms;
    this.dim = Math.max(0, this.dim - dt / 0.35);
    this.free = Math.max(0, this.free - dt);
    if (this.wash > 0) { this.wash += dt; if (this.wash > 0.5) this.wash = 0; }
    if (this.hangs) {
      const h = this.hangs, was = this.off, on = !!host.glass?.().on && h.t < DREAM.rests;
      h.t += dt;
      h.bend += ((host.steer ?? 0) - h.bend) * Math.min(1, dt * 6);
      this.off = count(this.off, !on, this.need(), dt);
      if (was === 0 && this.off > 0) sound.playWindChime();
      if (this.off >= this.need()) this.goThrough(host);
    } else {
      if (p.grounded) this.free = 0;
      const i = p.grounded || this.free > 0 || p.vy < -330 ? -1 : b.findIndex((q) => Math.abs(q.x - p.x) < DREAM.near && p.y - (q.y + DREAM.arm) > -DREAM.above && p.y - (q.y + DREAM.arm) < DREAM.below);
      if (i >= 0) { this.hang(host, i); sound.playVineGrab(); }
      else if (p.y > this.row.mist) {
        // (the mist sets him back on the last bough he stood on in this world. Has he stood on none since the door, he woke, or slept, over nothing: he hangs on that flower again as he came to it)
        this.falls++; this.dim = 1;
        this.log.push({ t: host.t, what: 'falls', at: Math.round(p.x) });
        if (this.stood) host.setDown?.(this.stood.x, this.stood.y, p.facing as 1 | -1);
        else { if (this.doors > 0) { this.doors--; this.set(host, other(this.world)); } this.hang(host, this.last); host.setDown?.(b[this.last].x, b[this.last].y + DREAM.arm, p.facing as 1 | -1); }
      } else if (p.grounded && host.standingOnId >= 0) {
        // (a hand's width in from its end)
        const q = this.plat(host, host.standingOnId);
        if (q) this.stood = { x: Math.max(q.x + Math.min(34, q.width / 2), Math.min(q.x + q.width - Math.min(34, q.width / 2), p.x)), y: q.y };
      }
    }
    this.moveTapir(dt, host);
    // (upright he sees two steps ahead, or the next flower is a leap in the dark)
    const d = this.row.way?.(p.x, p.y) ?? 1, y = this.hangs ? b[this.hangs.i].y + 130 : p.y;
    host.frame({ x0: p.x - (d > 0 ? 150 : 350), x1: p.x + (d > 0 ? 350 : 150), y0: y - 300, y1: y + 170, wide: 1.45, rate: 2.2 });
    const lit = !!this.hangs;
    if (lit !== !!p.noShadow) p.noShadow = lit || undefined;
  }
  /** the other world is all there is, and his hands open */
  private goThrough(host: PieceHost) {
    const p = host.player, i = this.hangs!.i, q = this.row.blooms[i], to = other(this.world);
    if (to === 'awake' && this.tapir) this.lieDown(i, host);
    this.set(host, to);
    this.hangs = null; this.off = 0; this.doors++; this.free = 0.7; this.stood = null;
    this.wash = 0.001; this.from = { x: q.x, y: q.y };
    p.grips = undefined;
    Object.assign(p, { vx: 0, vy: 40, grounded: false });
    sound.playLand(0.5);
    this.log.push({ t: host.t, what: to === 'dream' ? 'asleep' : 'awake', at: i });
  }
  /** it lies down where he wakes: on the first bough of the waking tree under that bloom */
  private lieDown(i: number, host: PieceHost) {
    const t = this.tapir!, q = this.row.blooms[i], r = this.row, near = Math.abs(t.x - q.x) < 700 && Math.abs(t.y - q.y) < 700, x = near ? q.x : t.x;
    const y = under([...r.awake, ...r.both], x, near ? q.y + 60 : t.y - 60);
    if (y === null) { t.x = r.tapir!.x; t.y = r.tapir!.floor; } else { t.x = x; t.y = y; }
    t.vx = t.vy = 0; t.lies = 0;
    this.log.push({ t: host.t, what: 'tapir lies', at: Math.round(t.x) });
  }
  private moveTapir(dt: number, host: PieceHost) {
    const t = this.tapir, p = host.player;
    if (!t) return;
    t.lies += dt;
    if (this.world === 'awake') return;
    // (a dream has no weight: it swims after him through the air, and waits under the flower he hangs on)
    const h = this.hangs, q = h && this.row.blooms[h.i], tx = q ? q.x : p.x - p.facing * 150, ty = q ? q.y + 268 : p.y - 6, dx = tx - t.x, dy = ty - t.y, d = Math.hypot(dx, dy), v = Math.min(TAPIR.pace, d * 2.6);
    if (this.doors <= 0 || Math.hypot(p.x - t.x, p.y - t.y) > 900) return;
    const k = Math.min(1, dt * 5);
    t.vx += ((d > 4 ? (dx / d) * v : 0) - t.vx) * k; t.vy += ((d > 4 ? (dy / d) * v : 0) - t.vy) * k;
    t.x += t.vx * dt; t.y += t.vy * dt;
    if (Math.abs(p.x - t.x) > 12) t.face = p.x > t.x ? 1 : -1;
  }
  places(host: PieceHost): boolean {
    const h = this.hangs, p = host.player;
    if (!h) return false;
    if (p.vy < -100) {
      // (a flick: he is off it, the way his thumb steers)
      this.hangs = null; this.off = 0; this.free = 0.6; p.grips = undefined;
      p.vx = (host.steer || 0) * 210;
      this.log.push({ t: host.t, what: 'hops off', at: h.i });
      return false;
    }
    const q = this.row.blooms[h.i], u = this.through(), a = 0.24 * h.bend + 0.05 * Math.sin(host.t * 1.9), slip = u > 0.75 ? ((u - 0.75) / 0.25) ** 2 * 16 : 0;
    Object.assign(p, { x: q.x + 14 * h.bend + Math.sin(a) * DREAM.arm, y: q.y + Math.cos(a) * DREAM.arm + slip, vx: 0, vy: 0, drawDx: 0, grounded: true, grips: a });
    if (host.steer) p.facing = host.steer;
    return true;
  }
  respawn(host: PieceHost) { this.hangs = null; this.off = 0; host.player.grips = undefined; }

  draw(c: Ctx, layer: PieceLayer, host: PieceHost) {
    const v = host.view;
    if (layer === 'screen') {
      if (this.dim > 0) { c.fillStyle = `rgba(20, 20, 30, ${this.dim.toFixed(3)})`; c.fillRect(0, 0, v.w, v.h); }
      return;
    }
    if (layer === 'front') { this.flowers(c, host, true); return; }
    this.picture(c, host, this.world);
    // the ring: in it the other world stands whole already
    // (it reaches the furthest corner just as his hands open: there is never a while with nothing happening)
    const u = this.through(), q = this.hangs && this.row.blooms[this.hangs.i];
    if (q && u > 0) this.ring(c, host, q.x, q.y, 34 + (Math.hypot(Math.max(q.x - v.x, v.x + v.w - q.x), Math.max(q.y - v.y, v.y + v.h - q.y)) - 34) * u ** 1.4, other(this.world));
    this.flowers(c, host, false);
    if (this.tapir) this.beast(c, host);
  }
  private ring(c: Ctx, host: PieceHost, x: number, y: number, r: number, w: World) {
    c.save();
    c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.clip();
    this.picture(c, host, w);
    c.restore();
    c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2);
    c.lineWidth = 5; c.strokeStyle = 'rgba(255, 244, 196, 0.9)'; c.stroke();
  }
  private picture(c: Ctx, host: PieceHost, w: World) {
    const L = LOOK[w], v = host.view, x0 = v.x - 40, y0 = v.y - 40, W = v.w + 80, H = v.h + 80, seen = (q: Bough) => q[0] < x0 + W && q[0] + q[2] > x0 && q[1] < y0 + H && q[1] + (q[3] ?? DREAM.bough) > y0;
    c.fillStyle = L.sky; c.fillRect(x0, y0, W, H);
    c.fillStyle = L.far;
    for (let x = Math.floor(x0 / 260) * 260; x < x0 + W; x += 260) c.fillRect(x + 40, y0, 54, H);
    c.fillStyle = L.trunk;
    for (const q of this.row.both) if (seen(q)) { c.fillRect(q[0], q[1], q[2], q[3] ?? DREAM.bough); }
    c.fillStyle = '#6b6660';
    for (const q of this.row.both) if (seen(q)) c.fillRect(q[0], q[1], q[2], 7);
    for (const q of this.row[w]) if (seen(q)) {
      c.fillStyle = L.bough; c.fillRect(q[0], q[1], q[2], q[3] ?? DREAM.bough);
      c.fillStyle = L.top; c.fillRect(q[0], q[1], q[2], 7);
    }
    c.strokeStyle = L.line; c.lineWidth = 2.5;
    for (const q of this.row[other(w)]) if (seen(q)) c.strokeRect(q[0] + 2, q[1] + 2, q[2] - 4, (q[3] ?? DREAM.bough) - 4);
  }
  /** a bloom: a stem out of the dark above, a bud; open while his hands are off. `front`: the petals over his hands */
  private flowers(c: Ctx, host: PieceHost, front: boolean) {
    const v = host.view;
    this.row.blooms.forEach((q: Bloom, i) => {
      if (q.x < v.x - 80 || q.x > v.x + v.w + 80 || q.y < v.y - 200 || q.y > v.y + v.h + 80) return;
      const on = this.hangs?.i === i, u = on ? this.through() : 0, near = !on && Math.abs(host.player.x - q.x) < 260 ? 1 : 0, bend = on ? this.hangs!.bend * 14 : 0, x = q.x + bend, y = q.y;
      if (!front) {
        c.strokeStyle = '#5f8f5a'; c.lineWidth = 7; c.beginPath(); c.moveTo(q.x, y - 150); c.quadraticCurveTo(q.x, y - 60, x, y); c.stroke();
        return;
      }
      const open = on ? 0.35 + 0.65 * Math.min(1, u * 3) : 0.35 + 0.12 * near * Math.sin(host.t * 4), n = 6;
      c.fillStyle = on && u > 0 ? '#ffe9a8' : '#f4b7d2';
      for (let k = 0; k < n; k++) { const a = Math.PI * (0.08 + (0.84 * k) / (n - 1)), s = 15 + 17 * open; c.beginPath(); c.ellipse(x + Math.cos(a) * s * open, y - 4 + Math.sin(a) * s * 0.5 * open, 9, 19, -(a - Math.PI / 2) * open * -1, 0, Math.PI * 2); c.fill(); }
      c.fillStyle = '#fff6d8'; c.beginPath(); c.arc(x, y - 6, 7, 0, Math.PI * 2); c.fill();
    });
  }
  private beast(c: Ctx, host: PieceHost) {
    const t = this.tapir!, sleeps = this.world === 'awake', bob = sleeps ? 0 : Math.sin(host.t * 3) * 7, breath = sleeps ? 1 + 0.03 * Math.sin(host.t * 1.6) : 1;
    c.save();
    c.translate(t.x, t.y + bob); c.scale(-t.face, 1);
    const body = sleeps ? '#8d8f98' : '#c9cbe0', pale = sleeps ? '#c9c9cf' : '#ffffff';
    if (!sleeps) { c.fillStyle = body; for (const k of [0, 1, 2, 3]) { const a = Math.sin(host.t * 7 + k * 1.6) * 10; c.fillRect(-60 + k * 34 + a, -34, 16, 34); } }
    const h = TAPIR.h * breath, y0 = sleeps ? 0 : -26;
    c.fillStyle = body; c.beginPath(); c.roundRect(-TAPIR.w / 2, y0 - h * (sleeps ? 1 : 0.76), TAPIR.w - 26, h * (sleeps ? 1 : 0.76), 38); c.fill();
    c.fillStyle = pale; c.beginPath(); c.roundRect(-30, y0 - h * (sleeps ? 1 : 0.76), 62, h * (sleeps ? 1 : 0.76), 20); c.fill();
    // its head, its nose, its ear; an eye, shut or on him
    c.fillStyle = body; c.beginPath(); c.roundRect(28, y0 - 78, 60, 58, 24); c.fill(); c.beginPath(); c.roundRect(72, y0 - 50, 26, 34, 12); c.fill(); c.beginPath(); c.ellipse(42, y0 - 82, 9, 13, 0, 0, 7); c.fill();
    if (sleeps) { c.strokeStyle = '#3c3e48'; c.lineWidth = 4; c.beginPath(); c.arc(62, y0 - 54, 8, 0.2, Math.PI - 0.2); c.stroke(); }
    else { c.fillStyle = '#ffffff'; c.beginPath(); c.arc(62, y0 - 56, 11, 0, 7); c.fill(); c.fillStyle = '#26262b'; c.beginPath(); c.arc(65, y0 - 56, 5.5, 0, 7); c.fill(); }
    c.restore();
    if (sleeps) for (const k of [0, 1]) { const u = (host.t * 0.4 + k * 0.5) % 1; c.fillStyle = `rgba(230, 230, 240, ${(0.7 * (1 - u)).toFixed(2)})`; c.font = `700 ${Math.round(18 + 14 * u)}px sans-serif`; c.fillText('z', t.x - t.face * 90 + u * 20, t.y - 90 - u * 70); }
  }
}

export const DREAM_PIECE: PieceKind = {
  id: 'dream',
  start(stage, host) { return stage.dream ? new DreamPiece(stage.dream, host) : null; },
};
