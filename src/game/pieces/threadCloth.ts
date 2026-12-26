/**
 * pieces/threadCloth — THE CLOTH AT THE END OF HIS WAY (World 9's 9-8; ENG-W5D; behindHimPiece.ts has one when its row does): it hangs empty before the way out. He stops before it; what followed him
 * goes along his whole way once more, on the cloth, and it is a bird (threadPicture.ts). It comes back beside him, they look, he takes the cloth down, and behind it is the door. Nobody says a word.
 * A tap while it sews: quicker. A tap at the picture: on. NAMED STAND-INS, code-drawn; the thread is his own way and stays so.
 */
import { sound } from '../audio.ts';
import { inThread, Sewing, thing } from '../threadPaint.ts';
import type { PieceHost } from '../stagePiece.types.ts';
import { sew, type Dot2, type Stitch } from '../threadPicture.ts';

/** he stops so far before it (px); how wide and high it is; it flies there, sews, comes back, they look, he takes it down (s); how much quicker for a tap */
export const CLOTH = { stops: 158, w: 236, h: 226, there: 0.5, sews: 7.2, back: 0.6, looks: 3, down: 0.8, quick: 3 } as const;
const T1 = CLOTH.there, T2 = T1 + CLOTH.sews, T3 = T2 + CLOTH.back, T4 = T3 + CLOTH.looks, T5 = T4 + CLOTH.down;
const C = { linen: '#d8d0bd', weave: 'rgba(90,80,60,0.16)', hem: '#a99f88', pole: '#17171c', wood: '#6d6d7a', thread: '#2f8f6a', gold: '#d9a441', green: 'rgba(60,160,110,0.30)', rose: 'rgba(205,70,130,0.34)' };

export class ThreadCloth {
  /** since he stopped before it (s); -1: not yet */
  t = -1;
  private rate = 1;
  private sewn: Stitch[] = [];
  private from: Dot2 = { x: 0, y: 0 };
  private ticks = 0;
  /** in paint: his way, stitch by stitch, on a picture of its own */
  private readonly thread = new Sewing(CLOTH.w, CLOTH.h);
  constructor(readonly x: number, readonly floor: number) {}
  get done() { return this.t >= T5; }
  /** he stands before it, and it is not down yet */
  get holds() { return this.t >= 0 && !this.done; }
  /** a place in the picture's box, out there */
  private at(q: Dot2): Dot2 { return { x: this.x - CLOTH.w / 2 + 14 + (q.x / 100) * (CLOTH.w - 28), y: this.floor - CLOTH.h + 12 + (q.y / 100) * (CLOTH.h - 34) }; }
  /** how much of it is sewn (0..1): it sets off gently and comes to rest */
  private get far() { const u = Math.max(0, Math.min(1, (this.t - T1) / CLOTH.sews)); return u * u * (3 - 2 * u) * 0.35 + u * 0.65; }
  /** where it is while it sews; null: beside him, as ever */
  needle(beside: Dot2): Dot2 | null {
    if (this.t < 0 || this.t >= T3 || !this.sewn.length) return null;
    const mix = (a: Dot2, b: Dot2, u: number, hop: number): Dot2 => ({ x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u - Math.sin(Math.PI * u) * hop });
    if (this.t < T1) return mix(this.from, this.at(this.sewn[0]), this.t / T1, 40);
    if (this.t < T2) return this.at(this.sewn[Math.min(this.sewn.length - 1, Math.floor(this.far * this.sewn.length))]);
    return mix(this.at(this.sewn[this.sewn.length - 1]), beside, (this.t - T2) / CLOTH.back, 40);
  }
  /** `way`: his whole way; `it`: where it is now, beside him */
  step(dt: number, host: PieceHost, way: readonly Dot2[], it: Dot2) {
    const p = host.player;
    if (this.done) return;
    if (this.t < 0) {
      if (Math.abs(p.y - this.floor) > 6 || !p.grounded || p.x < this.x - CLOTH.stops) return;
      this.t = 0; this.from = { ...it }; this.sewn = sew(way);
    }
    const was = this.t;
    this.t += dt * this.rate;
    p.vx = 0; p.facing = 1;
    host.frame({ x0: this.x - CLOTH.stops - 70, x1: this.x + CLOTH.w / 2 + 30, y0: this.floor - CLOTH.h - 40, y1: this.floor + 26 });
    // (its own small sound, all the while it sews: a stitch, and a stitch)
    if (this.t > T1 && this.t < T2 && Math.floor(this.far * 34) !== this.ticks) { this.ticks = Math.floor(this.far * 34); sound.playStep(); }
    if (was < T2 && this.t >= T2) { this.rate = 1; sound.playPuzzle('chime'); }
    if (was < T4 && this.t >= T4) { this.rate = 1; sound.playPuzzle('pop'); }
  }
  tap(): boolean { if (!this.holds) return false; if (this.t < T2) this.rate = CLOTH.quick; else if (this.t >= T3 + 0.6 && this.t < T4) this.t = T4; return true; }

  draw(ctx: CanvasRenderingContext2D, host: PieceHost) {
    if (this.done) return;
    const { w, h } = CLOTH, x = this.x, y = this.floor - h, down = Math.max(0, (this.t - T4) / CLOTH.down), p = host.player;
    ctx.save();
    // (its poles stay till it is down, and go with it)
    ctx.globalAlpha = 1 - Math.max(0, down * 2 - 1);
    const paint = inThread(); if (paint) { for (const s of [-1, 1]) thing(ctx, 'pole', x + s * (w / 2 + 9), this.floor + 1, s > 0); thing(ctx, 'yard', x, y - 7); } else {
    ctx.strokeStyle = C.pole; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(x - w / 2 - 8, this.floor); ctx.lineTo(x - w / 2 - 8, y - 10); ctx.moveTo(x + w / 2 + 8, this.floor); ctx.lineTo(x + w / 2 + 8, y - 10); ctx.moveTo(x - w / 2 - 20, y - 4); ctx.lineTo(x + w / 2 + 20, y - 4); ctx.stroke();
    ctx.strokeStyle = C.wood; ctx.lineWidth = 5; ctx.stroke(); }
    ctx.globalAlpha = 1;
    if (down > 0) {
      // (into his satchel, smaller and smaller)
      const u = down * down * (3 - 2 * down), k = 1 - 0.93 * u;
      ctx.translate(x + (p.x - x) * u, this.floor - h / 2 + (p.y - 34 - (this.floor - h / 2)) * u - Math.sin(Math.PI * u) * 26); ctx.rotate(-0.5 * u); ctx.scale(k, k); ctx.translate(-x, -(this.floor - h / 2));
      if (down > 0.94) ctx.globalAlpha = (1 - down) / 0.06;
    }
    const sway = Math.sin(host.t * 1.3) * 2;
    if (paint) { ctx.transform(1, 0, sway / h, 1, (-sway * y) / h, 0); thing(ctx, 'cloth', x - w / 2, y); for (let i = 0; i < 6; i++) thing(ctx, 'loop', x - w / 2 + 14 + i * 41.6, y - 2); this.picture(ctx, true); ctx.restore(); return; }
    ctx.beginPath(); ctx.moveTo(x - w / 2, y); ctx.lineTo(x + w / 2, y); ctx.quadraticCurveTo(x + w / 2 + sway, this.floor - h / 2, x + w / 2 - 2 + sway, this.floor - 5); ctx.quadraticCurveTo(x, this.floor + 1, x - w / 2 + 2 + sway, this.floor - 5); ctx.quadraticCurveTo(x - w / 2 + sway, this.floor - h / 2, x - w / 2, y); ctx.closePath();
    ctx.fillStyle = C.linen; ctx.fill(); ctx.strokeStyle = C.pole; ctx.lineWidth = 4; ctx.stroke(); ctx.strokeStyle = C.hem; ctx.lineWidth = 2; ctx.stroke();
    ctx.strokeStyle = C.weave; ctx.lineWidth = 1; ctx.beginPath(); for (let i = 1; i < 12; i++) { ctx.moveTo(x - w / 2 + (w * i) / 12, y + 4); ctx.lineTo(x - w / 2 + (w * i) / 12 + sway, this.floor - 8); } ctx.stroke();
    this.picture(ctx);
    ctx.restore();
  }
  private picture(ctx: CanvasRenderingContext2D, paint = false) {
    const q = this.sewn, n = Math.floor(this.far * q.length);
    if (n < 2) return;
    // (whole, she takes on her colors)
    const color = Math.max(0, Math.min(1, (this.t - T2) / 1));
    if (color > 0) {
      const line = (from: number, to: number) => { ctx.beginPath(); for (let i = from; i < to; i++) { const a = this.at(q[i]); if (i === from) ctx.moveTo(a.x, a.y); else ctx.lineTo(a.x, a.y); } ctx.closePath(); };
      const body = q.findIndex((s, i) => i > 0 && s.under);
      ctx.save(); line(0, body); ctx.clip(); ctx.globalAlpha *= color; ctx.fillStyle = C.green; ctx.fillRect(this.x - CLOTH.w / 2, this.floor - CLOTH.h, CLOTH.w, CLOTH.h);
      const throat = this.at({ x: 31, y: 46 }); ctx.fillStyle = C.rose; ctx.beginPath(); ctx.ellipse(throat.x, throat.y, 24, 15, 0.5, 0, 7); ctx.fill(); ctx.restore();
    }
    if (paint) { this.thread.draw(ctx, this.x - CLOTH.w / 2, this.floor - CLOTH.h, q, n, (i) => this.at(q[i])); return; }
    ctx.lineCap = ctx.lineJoin = 'round';
    ctx.beginPath();
    for (let i = 0; i < n; i++) { const a = this.at(q[i]); if (q[i].under) ctx.moveTo(a.x, a.y); else ctx.lineTo(a.x, a.y); }
    ctx.strokeStyle = 'rgba(40,30,20,0.35)'; ctx.lineWidth = 5; ctx.save(); ctx.translate(0, 1.5); ctx.stroke(); ctx.restore();
    ctx.strokeStyle = C.thread; ctx.lineWidth = 3.4; ctx.stroke();
    // (stitch by stitch)
    ctx.strokeStyle = C.gold; ctx.lineWidth = 1.5; ctx.setLineDash([5, 4]); ctx.stroke(); ctx.setLineDash([]);
  }
}
