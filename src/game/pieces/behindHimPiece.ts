/**
 * pieces/behindHimPiece — THE ONE BEHIND HIM (behindHim.ts; World 9; ENG-W5D): the knots, the thread he pays out, the spark that burns along it, the lanterns only it lights and the gates that
 * stand open while they burn. It takes no heart: it has him, the thread is burnt back to the knot, and he with it. NAMED STAND-INS, code-drawn, for a gray toy.
 */
import { sound } from '../audio.ts';
import { Behind, BEHIND, type BehindRow } from '../behindHim.ts';
import { glowCopies, glowScaleNow, pickGlow } from '../glow.ts';
import { drawHeroSprite, heroStill } from '../heroSprite.ts';
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import type { Platform } from '../types.ts';

const C = { stone: '#8b8b98', dark: '#2a2a31', edge: '#c3c3cf', thread: '#e9e4d6', iron: '#17171c', cold: '#4b4b56', warm: '#ffcf7a', hot: '#fff6dc' };
/**
 * HE HOLDS ON, in his own sheet's pose (climb_6: one foot braced, both paws before him, the one over the other). Where the middle between his paws is in it, from his feet, facing right, and how
 * far each is from there: the ring is as big as that, and hangs that high, so that one closes over the top of it and one round its foot.
 */
const GRIP = { pose: 'climb_6', x: 26, up: 80, r: 11 } as const;
/** AT THE DOOR: he goes into its light, it stands there a step longer, and goes in after him, by his hop (s from his touch) */
export const DOOR_OUT = { him: 0.55, fades: 0.3, waits: 0.6, goes: 0.5, all: 1.35 } as const;
interface Bit { x: number; y: number; vx: number; vy: number; t: number }

/** the ring he holds, or the last */
const R0 = (rings: BehindRow['rings'], k: number) => rings![k >= 0 ? k : rings!.findIndex((l) => l.last)];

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
  /** IT STANDS BESIDE HIM (the last ring): where it is */
  private readonly friend = { x: 0, y: 0, from: 0, high: 0, side: 1 as 1 | -1 };
  /** since he touched the door (s), or -1; and where they both were */
  private out = -1;
  private outAt = { x: 0, fx: 0, fy: 0 };
  private bits: Bit[] = [];
  private seed = 1;
  private plats: Platform[] = [];
  /** what happened, for the toy's play log and the tests: [s, what] */
  readonly told: Array<{ t: number; what: string; n?: number; x?: number; y?: number }> = [];

  constructor(readonly row: BehindRow, private readonly ids: readonly number[], host: PieceHost, private readonly door = 0) {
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
    if (this.out >= 0) { this.outside(dt, p); return; }
    // IT HAS HIM: a moment, seen: what it lit still burns, and the thread burns back past him to the knot
    if (this.burn > 0) {
      this.burn -= dt;
      p.vx = 0; p.vy = 0;
      if (this.burn <= 0) { const K = it.home; it.back(); host.setBack(K.x, K.floor, 'loss'); }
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
      else if (e.what === 'stays') { const z = it.it!; Object.assign(this.friend, { x: z.x, y: z.y - BEHIND.up, from: z.x, high: z.y - BEHIND.up, side: z.x < p.x ? -1 : 1 }); sound.playPuzzle('hum'); }
      else if (e.what === 'dark') sound.playPuzzle('drop');
      else if (e.what === 'zing') {
        this.burn = BEHIND.burnt;
        for (let k = 0; k < 14; k++) this.spray(e.x, e.y, 190);
        host.shake(0.18);
        sound.playPuzzle('snap');
        return;
      }
    }
    if (it.stays) this.comes(dt, host);
    this.look(host);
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
  exit(host: PieceHost) { if (!this.it.stays) return; this.out = 0; this.outAt = { x: host.player.x, fx: this.friend.x, fy: this.friend.y }; }
  exitHolds(): boolean { return this.out >= 0 && this.out < DOOR_OUT.all; }
  skip() { if (this.out >= 0) this.out = DOOR_OUT.all; }
  /** how much of him, and of it, is still to be seen at the door (1..0) */
  get seen(): { him: number; it: number } {
    const D = DOOR_OUT, left = (from: number) => Math.max(0, Math.min(1, 1 - (this.out - from) / D.fades));
    return this.out < 0 ? { him: 1, it: 1 } : { him: left(D.him - D.fades), it: left(D.waits + D.goes - D.fades * 0.6) };
  }
  private outside(dt: number, p: PieceHost['player']) {
    const D = DOOR_OUT, A = this.outAt, F = this.friend, was = this.out;
    this.out += dt;
    // (it comes to a stand where he stood, looks after him, and does as he did)
    const u = Math.max(0, Math.min(1, (this.out - D.waits) / D.goes)), k = Math.min(1, this.out / 0.3), near = A.x - 14, y = p.y - 30;
    F.x = A.fx + (near - A.fx) * k + (this.door - near) * u;
    F.y = A.fy + (y - A.fy) * k - Math.sin(Math.PI * u) * 30;
    if (was < D.waits && this.out >= D.waits) { this.told.push({ t: this.it.t, what: 'follows' }); sound.playPuzzle('hum'); }
  }
  /** the ring he has in his paws now, or null: and where he stands to it, drawn (a step from where he is at the most: he pushes on the stone it hangs on) */
  get grips(): { x: number; y: number; stands: number; side: 1 | -1 } | null {
    const it = this.it;
    if (!(it.stays ? it.stood < BEHIND.turns : it.held)) return null;
    const l = R0(this.row.rings, it.ring), x = l.x + l.side * 30;
    return { x, y: l.floor - GRIP.up, stands: x - l.side * GRIP.x, side: l.side };
  }
  /** it pulls at him, and he and the ring with it */
  private tug(host: PieceHost) { return this.it.stays ? 0 : Math.sin(host.t * 16) * 1.2; }
  drawHero(ctx: CanvasRenderingContext2D, host: PieceHost): boolean {
    if (this.out >= 0) {
      const p = host.player, u = Math.min(1, this.out / DOOR_OUT.him), a = this.seen.him;
      if (a <= 0) return true;
      ctx.save(); ctx.globalAlpha *= a;
      const drew = drawHeroSprite(ctx, { ...p, x: this.outAt.x + (this.door - this.outAt.x) * u, vx: 150 * p.facing, walkCycle: p.walkCycle + this.out * 13, grounded: true, noShadow: true, cheerAt: undefined } as typeof p, host.t);
      ctx.restore();
      return drew;
    }
    const g = this.grips;
    if (!g || this.burn > 0) return false;
    ctx.save();
    ctx.translate(g.stands + this.tug(host) * 0.6, host.player.y); ctx.scale(g.side, 1);
    const drew = heroStill(ctx, GRIP.pose);
    ctx.restore();
    return drew;
  }
  /** (it has him; or it stands beside him, and he looks at it) */
  get beside(): { x: number; y: number } | null { return this.it.stays ? this.friend : null; }
  holdsHim() { return this.burn > 0 || (this.it.stays && this.it.stood < BEHIND.opens); }
  /** It comes the last bit in one hop, his hop, and stands there as he stands; he turns round and looks. Then it goes with him, hop for hop, a moment after him, at his side */
  private comes(dt: number, host: PieceHost) {
    const p = host.player, t = this.it.stood, F = this.friend, B = BEHIND, to = p.x + F.side * 40;
    if (t < B.opens) { p.vx = 0; p.facing = t < B.turns ? (-F.side as 1 | -1) : F.side; }
    if (t < B.hop) { const u = t / B.hop; F.x = F.from + (to - F.from) * u; F.y = F.high + (p.y - 30 - F.high) * u - Math.sin(Math.PI * u) * 30; return; }
    // (as he stands: as high as his heart, and it breathes as he does; as he walks, at his side and no further behind)
    const k = Math.min(1, dt * 7);
    F.x += (to + p.vx * 0.12 - F.x) * k; F.y += (p.y - 30 + Math.sin(host.t * 3.1) * 2.5 - F.y) * (p.grounded ? Math.min(1, dt * 9) : Math.min(1, dt * 5));
  }
  /** sideways a lamp may hang over the picture while he waits at its gate: then the view holds both */
  private look(host: PieceHost) {
    const p = host.player, v = host.view;
    if (v.w <= v.h || !p.grounded) return;
    this.row.gates.forEach((g, k) => {
      if (g.out || this.up[k] > 0.9 || Math.abs(p.x - g.x) > 110 || Math.abs(p.y - g.floor) > 12) return;
      let y0 = p.y - 100, x0 = Math.min(p.x, g.x) - 40, x1 = Math.max(p.x, g.x) + 40;
      for (const n of g.by) { const l = this.row.lanterns[n]; y0 = Math.min(y0, l.y - 34); x0 = Math.min(x0, l.x - 30); x1 = Math.max(x1, l.x + 30); }
      if (y0 < p.y - 230) host.frame({ x0, x1, y0, y1: p.y + 24, wide: 1.32 });
    });
  }
  respawn() { this.burn = 0; if (!this.it.stays) this.it.back(); }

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
      const l = R.lanterns[n], y = Math.min(g.top, l.y - 74), way = [[l.x, l.y - (l.near ? 33 : 22)], [l.x, y], [g.x, y], [g.x, g.top]] as const, on = it.lit[n] > 0;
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
    // the rings: on the stone he pushes against, where his paws are as he holds on
    for (const [k, l] of (R.rings ?? []).entries()) {
      // (it hangs on its gate, and goes up with it)
      const x = l.x + l.side * 30, mine = it.ring === k || (it.stays && !!l.last), g = R.gates.findIndex((q) => q.floor === l.floor && Math.abs(q.x - x) < 12), up = g < 0 ? 0 : this.up[g];
      if (up > 0.55) continue;
      const y = l.floor - GRIP.up - (g < 0 ? 0 : up * (R.gates[g].floor - R.gates[g].top));
      const hx = x + (mine ? this.tug(host) : 0);
      ctx.fillStyle = C.iron; ctx.fillRect(hx - 4, y - GRIP.r - 14, 8, 14);
      ctx.strokeStyle = C.iron; ctx.lineWidth = 9; ctx.beginPath(); ctx.arc(hx, y, GRIP.r, 0, 7); ctx.stroke();
      ctx.strokeStyle = mine ? C.warm : C.stone; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(hx, y, GRIP.r, 0, 7); ctx.stroke();
    }
    R.lanterns.forEach((l, k) => {
      const on = it.lit[k] > 0, a = this.swing[k] * 0.4 * Math.sin(host.t * 9);
      ctx.save();
      // (one that hangs high is a big one: it is touched from further off)
      const big = l.near ? 1.5 : 1;
      ctx.translate(l.x, l.y - 22 * big); ctx.rotate(a); ctx.scale(big, big);
      if (on) this.glow(ctx, 0, 22, 95 + 10 * Math.sin(host.t * 13), 0.55 + 0.35 * it.left(k));
      ctx.fillStyle = C.iron; ctx.fillRect(-13, 2, 26, 5); ctx.fillRect(-13, 37, 26, 5); ctx.fillRect(-13, 2, 3, 38); ctx.fillRect(10, 2, 3, 38);
      ctx.fillStyle = on ? '#7a5b2c' : C.cold; ctx.fillRect(-10, 7, 20, 30);
      // (its flame goes down as it burns: how long it still burns is seen)
      if (on) { const h = 8 + 18 * it.left(k); ctx.fillStyle = C.warm; ctx.beginPath(); ctx.ellipse(0, 36 - h / 2, 6.5, h / 2, 0, 0, 7); ctx.fill(); ctx.fillStyle = C.hot; ctx.beginPath(); ctx.ellipse(0, 36 - h * 0.35, 3.5, h * 0.3, 0, 0, 7); ctx.fill(); }
      else { ctx.strokeStyle = C.iron; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, 36); ctx.lineTo(1, 28); ctx.stroke(); }
      ctx.restore();
    });
    // THE THREAD, where he went: from it (or from the knot, till it comes) to his wrist
    const T = it.thread, p = host.player;
    if (T.length > 1 && this.burn <= 0 && !it.stays) this.line(ctx, [...T.map((w) => ({ x: w.x, y: w.y - BEHIND.up })), { x: p.x - p.facing * 6, y: p.y - 26 }], C.thread, 2.6);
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
    if (it.stays) { const F = this.friend, a = this.seen.it; if (a <= 0) return; this.glow(ctx, F.x, F.y, 40 + 3 * Math.sin(host.t * 3.1), 0.95 * a); ctx.globalAlpha = a; ctx.fillStyle = C.hot; ctx.beginPath(); ctx.arc(F.x, F.y, BEHIND.r + 1, 0, 7); ctx.fill(); return; }
    if (!q) return;
    const y = q.y - BEHIND.up;
    // (he holds on: it is small, and slow, and hangs back)
    if (it.held) { this.glow(ctx, q.x, y, 19 + 3 * Math.sin(host.t * 6), 0.75); ctx.fillStyle = C.hot; ctx.beginPath(); ctx.arc(q.x, y, BEHIND.r * 0.65, 0, 7); ctx.fill(); return; }
    // (it waits while he rests: small, and it breathes)
    if (it.rests) this.glow(ctx, q.x, y, 24 + 5 * Math.sin(host.t * 3), 0.7); else this.glow(ctx, q.x, y, 34 + 4 * Math.sin(host.t * 31), 0.95);
    ctx.fillStyle = C.hot;
    ctx.beginPath(); ctx.arc(q.x, y, BEHIND.r, 0, 7); ctx.fill();
  }
}

export const BEHIND_PIECE: PieceKind = { id: 'behindHim', start: (stage, host) => (stage.behind ? new BehindHimPiece(stage.behind.row, stage.behind.gates, host, stage.exitTotemX) : null) };
