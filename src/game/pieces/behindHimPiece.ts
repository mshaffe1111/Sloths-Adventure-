/**
 * pieces/behindHimPiece — THE ONE BEHIND HIM (behindHim.ts; World 9; ENG-W5D): the knots, the thread he pays out, the spark that burns along it, the lanterns only it lights and the gates that
 * stand open while they burn. It takes no heart: it has him, the thread is burnt back to the knot, and he with it. NAMED STAND-INS, code-drawn, for a gray toy.
 */
import { sound } from '../audio.ts';
import { Behind, BEHIND, type BehindRow } from '../behindHim.ts';
import { glowCopies, glowScaleNow, pickGlow } from '../glow.ts';
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import type { Platform } from '../types.ts';

const C = { stone: '#8b8b98', dark: '#2a2a31', edge: '#c3c3cf', thread: '#e9e4d6', iron: '#17171c', cold: '#4b4b56', warm: '#ffcf7a', hot: '#fff6dc' };
interface Bit { x: number; y: number; vx: number; vy: number; t: number }

export class BehindHimPiece implements StagePiece {
  readonly kind = 'behindHim';
  readonly layers: readonly PieceLayer[] = ['world', 'front'];
  readonly it: Behind;
  /** how far up each gate is (0..1) */
  readonly up: number[];
  /** each lantern's swing (how strong it still is) and since when it burns (s) */
  private readonly swing: number[];
  private readonly since: number[];
  /** since its glint began (s) */
  private readonly glint: number[];
  /** it has him: how long he still burns back (s) */
  burn = 0;
  /** it has stopped, one hop away: since when (s) */
  private still = -1;
  private bits: Bit[] = [];
  private seed = 1;
  private plats: Platform[] = [];
  /** what happened, for the toy's play log and the tests: [s, what] */
  readonly told: Array<{ t: number; what: string; n?: number; x?: number; y?: number }> = [];

  constructor(readonly row: BehindRow, private readonly ids: readonly number[], host: PieceHost) {
    this.it = new Behind(row, BEHIND.late, host.easy ? BEHIND.burnsEasy : BEHIND.burns, host.easy ? BEHIND.halfEasy : BEHIND.half);
    this.up = row.gates.map(() => 0);
    this.swing = row.lanterns.map(() => 0);
    this.since = row.lanterns.map(() => 9);
    this.glint = row.lanterns.map(() => 9);
  }

  step(dt: number, host: PieceHost) {
    const p = host.player, it = this.it;
    if (!this.plats.length || !host.platforms.includes(this.plats[0])) this.plats = this.ids.map((id) => host.platforms.find((q) => q.id === id)!);
    for (let k = 0; k < this.swing.length; k++) { this.swing[k] = Math.max(0, this.swing[k] - dt * 0.7); this.since[k] += dt; this.glint[k] += dt; }
    for (const b of this.bits) { b.t -= dt; b.x += b.vx * dt; b.y += b.vy * dt; b.vy += 260 * dt; }
    if (this.bits.length) this.bits = this.bits.filter((b) => b.t > 0);
    this.gates(dt, p);
    if (this.still >= 0) this.still += dt;
    // IT HAS HIM: a moment, seen: what it lit still burns, and the thread burns back past him to the knot
    if (this.burn > 0) {
      this.burn -= dt;
      p.vx = 0; p.vy = 0;
      if (this.burn <= 0) { const K = it.home; it.back(); host.setBack(K.x, K.floor); }
      return;
    }
    for (const e of it.step(dt, { x: p.x, y: p.y, facing: p.facing, grounded: p.grounded, climbing: !!p.climbing, steer: host.steer ?? 0 })) {
      this.told.push({ t: it.t, what: e.what, ...('lantern' in e ? { n: e.lantern } : 'knot' in e ? { n: e.knot } : {}), ...(e.what === 'zing' ? { x: Math.round(p.x), y: Math.round(p.y) } : {}) });
      if (e.what === 'ties') { sound.playPuzzle('knot'); const K = it.home; host.respawnAt(K.x, K.floor); }
      else if (e.what === 'comes') sound.playPuzzle('pop');
      else if (e.what === 'hops') sound.playStep();
      else if (e.what === 'passes') { this.swing[e.lantern] = 1; if (it.lit[e.lantern] <= 0) sound.playPuzzle('press'); }
      else if (e.what === 'lights') { this.swing[e.lantern] = 1; this.since[e.lantern] = 0; sound.playPuzzle('chime'); }
      else if (e.what === 'glints') this.glint[e.lantern] = 0;
      else if (e.what === 'holds') sound.playPuzzle('knot');
      else if (e.what === 'stays') { this.still = 0; sound.playPuzzle('hum'); }
      else if (e.what === 'dark') sound.playPuzzle('drop');
      else if (e.what === 'zing') {
        this.burn = BEHIND.burnt;
        for (let k = 0; k < 14; k++) this.spray(e.x, e.y, 190);
        host.shake(0.18);
        sound.playPuzzle('snap');
        return;
      }
    }
    if (it.it && !it.stays && !it.rests && Math.floor(it.t * 20) !== Math.floor((it.t - dt) * 20)) this.spray(it.it.x, it.it.y - BEHIND.up, 60);
  }
  private spray(x: number, y: number, v: number) { const s = this.seed++, r = (k: number) => { const q = Math.sin(s * 91.7 + k * 13.1) * 43758.5; return q - Math.floor(q); }; this.bits.push({ x, y, vx: (r(1) - 0.5) * 2 * v, vy: -r(2) * v, t: 0.25 + r(3) * 0.3 }); }

  /** a gate goes up into the stone over it while its lanterns burn, and never comes down on him */
  private gates(dt: number, p: PieceHost['player']) {
    this.row.gates.forEach((g, k) => {
      const q = this.plats[k], open = this.it.open(k), under = Math.abs(p.x - g.x) < BEHIND.gate / 2 + 26 && p.y > g.top && p.y < g.floor + 8, was = this.up[k];
      this.up[k] = open ? Math.min(1, was + dt / BEHIND.moves) : under ? was : Math.max(0, was - dt / BEHIND.moves);
      if (open && was === 0) { sound.playPuzzle('gate'); this.told.push({ t: this.it.t, what: 'opens', n: k }); }
      if (!open && was > 0 && this.up[k] === 0) { sound.playKnock(); this.told.push({ t: this.it.t, what: 'shuts', n: k }); }
      q.broken = this.up[k] >= 1;
      q.height = Math.max(1, (g.floor - g.top) * (1 - this.up[k]));
    });
  }
  holdsHim() { return this.burn > 0; }
  /** on a level that ends by itself: a moment after it has stopped */
  ends() { return this.still > 2.6; }
  respawn() { this.burn = 0; this.it.back(); }

  draw(ctx: CanvasRenderingContext2D, layer: PieceLayer, host: PieceHost) {
    ctx.save();
    ctx.lineCap = ctx.lineJoin = 'round';
    if (layer === 'world') this.things(ctx, host); else this.spark(ctx, host);
    ctx.restore();
  }
  private things(ctx: CanvasRenderingContext2D, host: PieceHost) {
    const it = this.it, R = this.row;
    // what a lantern works: a cord from it along the stone to its gate, and the light runs along it
    R.gates.forEach((g) => { for (const n of g.by) {
      const l = R.lanterns[n], y = Math.min(g.top, l.y - 60) - 14, way = [[l.x, l.y - 22], [l.x, y], [g.x, y], [g.x, g.top]] as const, on = it.lit[n] > 0;
      const all = way.slice(1).reduce((a, q, i) => a + Math.hypot(q[0] - way[i][0], q[1] - way[i][1]), 0), far = on ? Math.min(all, this.since[n] * 1800) : 0;
      ctx.lineWidth = 4; ctx.strokeStyle = C.iron;
      ctx.beginPath(); way.forEach(([a, b], i) => (i ? ctx.lineTo(a, b) : ctx.moveTo(a, b))); ctx.stroke();
      if (far > 0) { ctx.lineWidth = 3; ctx.strokeStyle = C.warm; ctx.setLineDash([far, all + 9]); ctx.stroke(); ctx.setLineDash([]); }
      // (its glint: one bright bit runs down the cord to the gate, once, so he sees they belong together)
      const u = this.glint[n] / BEHIND.glint;
      if (!on && u < 1) {
        let left = u * all, i = 0;
        while (i < 2 && left > Math.hypot(way[i + 1][0] - way[i][0], way[i + 1][1] - way[i][1])) { left -= Math.hypot(way[i + 1][0] - way[i][0], way[i + 1][1] - way[i][1]); i++; }
        const [a, b] = [way[i], way[i + 1]], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, x = a[0] + ((b[0] - a[0]) * left) / d, yy = a[1] + ((b[1] - a[1]) * left) / d;
        this.glow(ctx, x, yy, 20, 0.9);
        ctx.fillStyle = C.hot; ctx.beginPath(); ctx.arc(x, yy, 4, 0, 7); ctx.fill();
      }
    } });
    R.gates.forEach((g, k) => {
      const h = (g.floor - g.top) * (1 - this.up[k]), w = BEHIND.gate;
      if (h < 2) return;
      ctx.fillStyle = C.iron;
      ctx.fillRect(g.x - w / 2, g.top, w, h);
      ctx.fillStyle = C.edge;
      for (const x of [-6, 0, 6]) ctx.fillRect(g.x + x - 1.5, g.top, 3, Math.max(0, h - 5));
      ctx.fillRect(g.x - w / 2, g.top + h - 6, w, 4);
    });
    // the knots: a round stone peg with the thread wound on it, pale once he has tied it
    R.knots.forEach((q, k) => {
      const mine = k <= it.knot;
      // (it kindles there, a breath long, before it sets off)
      if (k === it.knot && it.coming > 0) this.glow(ctx, q.x, q.floor - BEHIND.up, 12 + 26 * it.coming, it.coming);
      ctx.fillStyle = C.iron; ctx.beginPath(); ctx.roundRect(q.x - 13, q.floor - 40, 26, 40, 8); ctx.fill();
      ctx.fillStyle = C.stone; ctx.beginPath(); ctx.roundRect(q.x - 10, q.floor - 37, 20, 37, 6); ctx.fill();
      ctx.strokeStyle = mine ? C.thread : C.dark; ctx.lineWidth = 3;
      for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(q.x - 11, q.floor - 26 + i * 5); ctx.lineTo(q.x + 11, q.floor - 24 + i * 5); ctx.stroke(); }
    });
    // the last one: a ring on a post against the wall, and his hand on it
    if (R.last) {
      const l = R.last, x = l.x + l.side * 14;
      ctx.fillStyle = C.iron; ctx.beginPath(); ctx.roundRect(x - 6, l.floor - 66, 12, 66, 5); ctx.fill();
      ctx.strokeStyle = it.held || it.stays ? C.thread : C.stone; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(x - l.side * 4, l.floor - 44, 13, 0, 7); ctx.stroke();
    }
    R.lanterns.forEach((l, k) => {
      const on = it.lit[k] > 0, a = this.swing[k] * 0.4 * Math.sin(host.t * 9);
      ctx.save();
      ctx.translate(l.x, l.y - 22); ctx.rotate(a);
      if (on) this.glow(ctx, 0, 22, 95 + 10 * Math.sin(host.t * 13), 0.55 + 0.35 * it.left(k));
      // (a wide one: a hoop round it)
      if (l.near) { ctx.strokeStyle = on ? C.warm : C.iron; ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(0, 24, l.near * 0.8, 13, 0, 0, 7); ctx.stroke(); }
      ctx.fillStyle = C.iron; ctx.fillRect(-13, 2, 26, 5); ctx.fillRect(-13, 37, 26, 5); ctx.fillRect(-13, 2, 3, 38); ctx.fillRect(10, 2, 3, 38);
      ctx.fillStyle = on ? '#7a5b2c' : C.cold; ctx.fillRect(-10, 7, 20, 30);
      // (its flame goes down as it burns: how long it still burns is seen)
      if (on) { const h = 8 + 18 * it.left(k); ctx.fillStyle = C.warm; ctx.beginPath(); ctx.ellipse(0, 36 - h / 2, 6.5, h / 2, 0, 0, 7); ctx.fill(); ctx.fillStyle = C.hot; ctx.beginPath(); ctx.ellipse(0, 36 - h * 0.35, 3.5, h * 0.3, 0, 0, 7); ctx.fill(); }
      else { ctx.strokeStyle = C.iron; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, 36); ctx.lineTo(1, 28); ctx.stroke(); }
      ctx.restore();
    });
    // THE THREAD, where he went: from it (or from the knot, till it comes) to his wrist
    const T = it.thread, p = host.player;
    if (T.length > 1 && this.burn <= 0) this.line(ctx, [...T.map((w) => ({ x: w.x, y: w.y - BEHIND.up })), { x: p.x - p.facing * 6, y: p.y - 26 }], C.thread, 2.6);
  }
  private line(ctx: CanvasRenderingContext2D, q: ReadonlyArray<{ x: number; y: number }>, c: string, w: number) {
    ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath();
    q.forEach((a, i) => (i ? ctx.lineTo(a.x, a.y) : ctx.moveTo(a.x, a.y)));
    ctx.stroke();
  }
  private glow(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, a: number) {
    ctx.globalAlpha = Math.min(1, a);
    ctx.drawImage(pickGlow(glowCopies(C.warm, 'orb', 256), r * 2 * glowScaleNow(ctx)), x - r, y - r, r * 2, r * 2);
    ctx.globalAlpha = 1;
  }
  private spark(ctx: CanvasRenderingContext2D, host: PieceHost) {
    const it = this.it, q = it.it, p = host.player;
    for (const b of this.bits) { ctx.globalAlpha = Math.min(1, b.t * 4); ctx.fillStyle = C.warm; ctx.fillRect(b.x - 1.5, b.y - 1.5, 3, 3); }
    ctx.globalAlpha = 1;
    if (this.burn > 0) {
      // (it runs round him, and back down what was left of the thread to the knot)
      const k = 1 - this.burn / BEHIND.burnt, K = it.home;
      ctx.strokeStyle = C.hot; ctx.lineWidth = 3;
      for (let i = 0; i < 6; i++) { const a = i * 1.05 + host.t * 22, r = 30 + 8 * Math.sin(host.t * 40 + i); ctx.beginPath(); ctx.moveTo(p.x + Math.cos(a) * r, p.y - 30 + Math.sin(a) * r); ctx.lineTo(p.x + Math.cos(a) * (r + 10), p.y - 30 + Math.sin(a) * (r + 10)); ctx.stroke(); }
      const x = p.x + (K.x - p.x) * k * k, y = p.y - 26 + (K.floor - p.y) * k * k;
      this.glow(ctx, x, y, 30, 1);
      return;
    }
    if (!q) return;
    const y = q.y - BEHIND.up;
    // (it waits while he rests: small, and it breathes)
    if (it.rests) this.glow(ctx, q.x, y, 24 + 5 * Math.sin(host.t * 3), 0.7); else this.glow(ctx, q.x, y, 34 + 4 * Math.sin(host.t * 31), 0.95);
    ctx.fillStyle = C.hot;
    ctx.beginPath(); ctx.arc(q.x, y, BEHIND.r, 0, 7); ctx.fill();
  }
}

export const BEHIND_PIECE: PieceKind = { id: 'behindHim', start: (stage, host) => (stage.behind ? new BehindHimPiece(stage.behind.row, stage.behind.gates, host) : null) };
