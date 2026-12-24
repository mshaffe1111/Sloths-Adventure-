/**
 * pieces/sunPiece — THE LAST PATCH OF SUN AND ITS LEAVES on the piece hook (sunLeaves.ts has the rule; direct/lay.ts Beat.sun lays it; 8-1, a gray toy: ENG-W5T). A leaf in the light is a floor, one out of it is
 * none. It never hurts him: who falls is back at the flag, and the sun with him, waiting for his thumb. Names no stage.
 */
import { sound } from '../audio.ts';
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import { Sun, SUN, type SunRow } from '../sunLeaves.ts';
import type { Platform } from '../types.ts';

export interface SunLaid { row: SunRow; ids: number[] }
type Put = (box: { x: number; y: number; width: number; height: number }) => number;
export const laySun = (row: SunRow, put: Put): SunLaid => ({ row, ids: row.leaves.map((l) => { const w = l.w ?? SUN.wide; return put({ x: l.x - w / 2, y: l.y, width: w, height: SUN.thick }); }) });

export type SunWhat = 'petal' | 'sets off' | 'thrown' | 'leaps' | 'falls' | 'gone';
export class SunPiece implements StagePiece {
  readonly kind = 'sun';
  readonly layers: readonly PieceLayer[] = ['world', 'front'];
  readonly sun: Sun;
  readonly log: Array<{ t: number; what: SunWhat; x: number; leaf?: number }> = [];
  /** the petals in the air: from which leaf, since when */
  readonly pops: Array<{ leaf: number; t: number }> = [];
  private plats: Platform[] = [];
  /** the leaf he stood on in the last step, or -1 */
  private stood = -1;
  private flag = 0;
  constructor(private readonly laid: SunLaid, host: PieceHost) { this.sun = new Sun(laid.row); this.find(host); this.floors(); }
  private find(host: PieceHost): void { if (this.plats.length && host.platforms.includes(this.plats[0])) return; this.plats = this.laid.ids.map((id) => host.platforms.find((q) => q.id === id)!); }
  private floors(): void { this.plats.forEach((q, i) => { q.broken = !this.sun.holds(i); }); }
  private say(what: SunWhat, host: PieceHost, leaf?: number): void { this.log.push({ t: host.t, what, x: Math.round(host.player.x), ...(leaf !== undefined ? { leaf } : {}) }); }

  step(dt: number, host: PieceHost): void {
    this.find(host);
    const p = host.player, S = this.sun, on = p.grounded ? this.laid.ids.indexOf(host.standingOnId) : -1, thumb = !!host.steer || p.vy < -100, begun = S.on;
    // BEHIND: he leaps off a leaf that folds
    if (this.stood >= 0 && !p.grounded && p.vy < -200 && S.leaves[this.stood].is === 'folds') {
      const way = host.steer || (Math.abs(p.vx) > 60 ? Math.sign(p.vx) : 0);
      host.toss?.(SUN.leap.up, way ? way * SUN.leap.on : p.vx);
      sound.playBounce(); this.say('leaps', host, this.stood);
    }
    const over = p.grounded || p.vy < -620 ? -1 : S.leaves.findIndex((l) => l.is === 'folds' && Math.abs(p.x - l.row.x) < (l.row.w ?? SUN.wide) / 2 + 6 && p.y <= l.row.y + 4 && p.y > l.row.y - 210), { opened } = S.step(dt, thumb, over);
    if (S.on && !begun) this.say('sets off', host);
    // IN FRONT: he comes down on one that has only just opened, or it opens as he goes by it
    let thrown = on >= 0 && this.stood !== on && S.leaves[on].is === 'open' && S.leaves[on].t < SUN.fresh ? on : -1;
    for (const i of opened) { const l = S.leaves[i].row, w = (l.w ?? SUN.wide) / 2 + 14; if (!p.grounded && p.vy > -40 && Math.abs(p.x - l.x) < w && p.y > l.y - 12 && p.y < l.y + SUN.early) { p.y = l.y; thrown = i; } }
    if (thrown >= 0) { host.toss?.(SUN.throws); p.jumpsLeft = 1; sound.playBounce(); this.say('thrown', host, thrown); }
    for (const i of opened) if (S.on) this.pops.push({ leaf: i, t: 0 });
    for (const q of [...this.pops]) {
      q.t += dt; const at = this.popAt(q);
      if (Math.hypot(p.x - at.x, p.y - p.height / 2 - at.y) < SUN.petal.near) { this.say('petal', host, q.leaf); host.petal?.(at.x, at.y); } else if (q.t < SUN.petal.for) continue;
      this.pops.splice(this.pops.indexOf(q), 1);
    }
    this.stood = thrown >= 0 ? -1 : on;
    this.floors();
    // the last flag he has stood by
    this.laid.row.flags.forEach((f, i) => { if (i > this.flag && p.grounded && Math.abs(p.x - f.x) < 60 && Math.abs(p.y - f.y) < 8) this.flag = i; });
    if (p.y > S.at.y + (this.laid.row.deep ?? 420)) { this.say('falls', host); this.back(); const f = this.laid.row.flags[this.flag]; host.setBack(f.x, f.y); }
    if (S.done && this.log[this.log.length - 1]?.what !== 'gone' && !this.log.some((q) => q.what === 'gone')) this.say('gone', host);
    // the view is the sun's: it holds the whole patch, and more of what comes than of what is gone
    const r = S.r, ahead = 90;
    host.frame({ x0: S.at.x - r - 24, x1: S.at.x + r + ahead, y0: S.at.y - 250, y1: S.at.y + 230, still: 'both' });
  }
  popAt(q: { leaf: number; t: number }): { x: number; y: number } { const l = this.sun.row.leaves[q.leaf]; return { x: l.x, y: l.y - 14 - SUN.petal.up * q.t + (SUN.petal.g * q.t * q.t) / 2 }; }
  private back(): void { this.pops.length = 0; this.sun.again(this.laid.row.flags[this.flag].s); this.stood = -1; this.floors(); }
  respawn(): void { this.back(); }

  draw(ctx: CanvasRenderingContext2D, layer: PieceLayer, host: PieceHost): void {
    const S = this.sun, v = host.view;
    if (layer === 'world') {
      for (const l of S.leaves) {
        const { x, y } = l.row, w = l.row.w ?? SUN.wide;
        if (x + w < v.x || x - w > v.x + v.w) continue;
        // (shut: rolled up, hanging; open: flat; just open: it overshoots; folding: it shivers and droops)
        const k = l.is === 'bud' ? Math.max(0, 1 - l.t / 0.16) : l.is === 'open' ? Math.min(1, l.t / 0.12) : 1, shake = l.is === 'folds' ? Math.sin(l.t * 60) * 3 : 0, dip = l.is === 'folds' ? 10 * (l.t / SUN.droop) : 0;
        ctx.save();
        ctx.translate(x + shake, y);
        ctx.strokeStyle = '#4a4a55'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, 6); ctx.quadraticCurveTo(-10, 40, 0, 74); ctx.stroke();
        const half = 12 + (w / 2 - 12) * k, sag = (1 - k) * 34 + dip;
        ctx.fillStyle = l.is === 'bud' ? '#5b5b69' : l.is === 'folds' ? '#a08a4e' : l.t < SUN.fresh ? '#fff3b8' : '#c9b66a';
        ctx.beginPath(); ctx.moveTo(-half, sag); ctx.quadraticCurveTo(0, -4 - (1 - k) * 6, half, sag); ctx.quadraticCurveTo(half * 0.6, sag + 20, 0, 22 + (1 - k) * 20); ctx.quadraticCurveTo(-half * 0.6, sag + 20, -half, sag); ctx.fill();
        ctx.lineWidth = 2.5; ctx.strokeStyle = '#26262b'; ctx.stroke();
        ctx.restore();
      }
      for (const q of this.pops) { const at = this.popAt(q); ctx.globalAlpha = Math.min(1, (SUN.petal.for - q.t) * 4); ctx.fillStyle = '#e8568a'; ctx.strokeStyle = '#26262b'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.ellipse(at.x, at.y, 13, 9, q.t * 5, 0, 7); ctx.fill(); ctx.stroke(); ctx.globalAlpha = 1; }
      return;
    }
    // all is dusk but the patch
    const r = S.r * (S.done ? 0 : 1), tall = SUN.tall * S.at.big;
    ctx.save();
    ctx.fillStyle = 'rgba(44, 36, 82, 0.56)';
    ctx.beginPath(); ctx.rect(v.x - 20, v.y - 20, v.w + 40, v.h + 40);
    if (r > 1) ctx.ellipse(S.at.x, S.at.y, r, tall, 0, 0, Math.PI * 2, true);
    ctx.fill('evenodd');
    if (r > 1) { ctx.fillStyle = 'rgba(255, 214, 110, 0.20)'; ctx.beginPath(); ctx.ellipse(S.at.x, S.at.y, r, tall, 0, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = 'rgba(255, 226, 140, 0.9)'; ctx.lineWidth = 4; ctx.stroke(); }
    ctx.restore();
  }
}
export const SUN_PIECE: PieceKind = { id: 'sun', start: (stage, host) => (stage.sun ? new SunPiece(stage.sun, host) : null) };
