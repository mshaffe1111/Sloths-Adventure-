/**
 * pieces/sunPiece — THE HILL'S SHADOW AND THE GREAT LEAVES on the piece hook (sunLeaves.ts has the rule; direct/lay.ts Beat.sun lays it; 8-1, a gray toy: ENG-W5T). A leaf in the light is a floor, one in the
 * shadow is none. It never hurts him: who falls is back at his last tree, and the shadow with him, waiting for his thumb. Names no stage.
 */
import { sound } from '../audio.ts';
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import { Sun, SUN, type SunRow } from '../sunLeaves.ts';
import type { Platform } from '../types.ts';

export interface SunLaid { row: SunRow; ids: number[] }
type Put = (box: { x: number; y: number; width: number; height: number }) => number;
export const laySun = (row: SunRow, put: Put): SunLaid => ({ row, ids: row.leaves.map((l) => { const w = l.w ?? SUN.wide; return put({ x: l.x - w / 2, y: l.y, width: w, height: SUN.thick }); }) });

export type SunWhat = 'petal' | 'tree' | 'leaps' | 'falls' | 'on' | 'up';
export class SunPiece implements StagePiece {
  readonly kind = 'sun';
  readonly layers: readonly PieceLayer[] = ['world', 'front'];
  readonly sun: Sun;
  readonly log: Array<{ t: number; what: SunWhat; x: number; leaf?: number }> = [];
  /** the petals he has */
  readonly has = new Set<number>();
  private plats: Platform[] = [];
  /** the leaf he stood on in the last step, or -1 */
  private stood = -1;
  constructor(private readonly laid: SunLaid, host: PieceHost) { this.sun = new Sun(laid.row); this.find(host); this.floors(); }
  private find(host: PieceHost): void { if (this.plats.length && host.platforms.includes(this.plats[0])) return; this.plats = this.laid.ids.map((id) => host.platforms.find((q) => q.id === id)!); }
  private floors(): void { this.plats.forEach((q, i) => { q.broken = !this.sun.holds(i); }); }
  private say(what: SunWhat, host: PieceHost, leaf?: number): void { this.log.push({ t: host.t, what, x: Math.round(host.player.x), ...(leaf !== undefined ? { leaf } : {}) }); }

  step(dt: number, host: PieceHost): void {
    this.find(host);
    const p = host.player, S = this.sun, on = p.grounded ? this.laid.ids.indexOf(host.standingOnId) : -1, trees = S.row.trees;
    // he leaps off a leaf that folds, and is flung up
    if (this.stood >= 0 && !p.grounded && p.vy < -200 && S.leaves[this.stood].is === 'folds') {
      const way = host.steer || (Math.abs(p.vx) > 60 ? Math.sign(p.vx) : 0);
      host.toss?.(SUN.leap.up, way ? way * SUN.leap.on : p.vx);
      sound.playBounce(); this.say('leaps', host, this.stood);
    }
    const over = p.grounded || p.vy < -620 ? -1 : S.leaves.findIndex((l) => l.is === 'folds' && Math.abs(p.x - l.row.x) < (l.row.w ?? SUN.wide) / 2 + 6 && p.y <= l.row.y + 4 && p.y > l.row.y - 210);
    S.step(dt, !!host.steer || p.vy < -100, over);
    trees.forEach((t, i) => { if (i > S.tree && p.grounded && Math.abs(p.x - t.x) < (t.w ?? 150) / 2 + 20 && Math.abs(p.y - t.y) < 8) { S.reach(i); this.say('tree', host, i); } });
    if (on >= 0 && on !== this.stood) { const w = S.leaves[on].row.way, last = [...this.log].reverse().find((q) => q.what === 'on' || q.what === 'up' || q.what === 'tree' || q.what === 'falls'); if (w && last?.what !== w) this.say(w, host, on); }
    S.leaves.forEach((l, i) => { if (!l.row.petal || this.has.has(i) || l.is === 'shut') return; if (Math.hypot(p.x - l.row.x, p.y - p.height / 2 - (l.row.y - 46)) < SUN.near) { this.has.add(i); this.say('petal', host, i); host.petal?.(l.row.x, l.row.y - 46); } });
    this.stood = on;
    this.floors();
    // under the lowest thing between his last tree and the next: gone
    const from = trees[S.tree], to = trees[S.tree + 1] ?? from;
    if (p.y > Math.max(from.y, to.y) + (S.row.deep ?? 330)) { this.say('falls', host); this.back(); host.setBack(from.x, from.y); }
    // the view: him, more of what comes than of what is gone, and both ways, the low and the high
    let top = Math.min(from.y, to.y), low = Math.max(from.y, to.y); for (const l of S.leaves) if (l.row.x > from.x - 60 && l.row.x < to.x + 60) { top = Math.min(top, l.row.y); low = Math.max(low, l.row.y); }
    host.frame({ x0: p.x - 170, x1: p.x + 330, y0: Math.max(top - 130, p.y - 460), y1: Math.min(low + 90, p.y + 330), still: 'both' });
  }
  private back(): void { this.sun.again(); this.stood = -1; this.floors(); }
  respawn(): void { this.back(); }

  draw(ctx: CanvasRenderingContext2D, layer: PieceLayer, host: PieceHost): void {
    const S = this.sun, v = host.view;
    if (layer === 'world') {
      S.leaves.forEach((l, i) => {
        const { x, y } = l.row, w = l.row.w ?? SUN.wide;
        if (x + w < v.x || x - w > v.x + v.w) return;
        // (shut: rolled up, hanging; open: flat; folding: it shivers and droops)
        const k = l.is === 'shut' ? Math.max(0, 1 - l.t / 0.16) : 1, shake = l.is === 'folds' ? Math.sin(l.t * 60) * 3 : 0, dip = l.is === 'folds' ? 10 * (l.t / SUN.droop) : 0;
        ctx.save();
        ctx.translate(x + shake, y);
        ctx.strokeStyle = '#4a4a55'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, 6); ctx.quadraticCurveTo(-10, 40, 0, 74); ctx.stroke();
        const half = 12 + (w / 2 - 12) * k, sag = (1 - k) * 34 + dip;
        ctx.fillStyle = l.is === 'shut' ? '#5b5b69' : l.is === 'folds' ? '#b98a3e' : '#d9c46c';
        ctx.beginPath(); ctx.moveTo(-half, sag); ctx.quadraticCurveTo(0, -4 - (1 - k) * 6, half, sag); ctx.quadraticCurveTo(half * 0.6, sag + 20, 0, 22 + (1 - k) * 20); ctx.quadraticCurveTo(-half * 0.6, sag + 20, -half, sag); ctx.fill();
        ctx.lineWidth = 2.5; ctx.strokeStyle = '#26262b'; ctx.stroke();
        if (l.row.petal && !this.has.has(i) && l.is !== 'shut') { ctx.fillStyle = '#e8568a'; ctx.beginPath(); ctx.ellipse(0, -46 + Math.sin(host.t * 3 + i) * 4, 13, 9, 0.5, 0, 7); ctx.fill(); ctx.stroke(); }
        ctx.restore();
      });
      return;
    }
    // the shadow of the hill: all that is left of its edge, and under it. What is still in the sun is gold
    const y0 = v.y - 20, y1 = v.y + v.h + 20, a = S.edge(y0), b = S.edge(y1), x0 = Math.min(a, b, v.x) - 20, x1 = Math.max(a, b, v.x + v.w) + 20;
    ctx.save();
    const shape = (side: number): void => { ctx.beginPath(); ctx.moveTo(side, y0); ctx.lineTo(a, y0); ctx.lineTo(b, y1); ctx.lineTo(side, y1); ctx.closePath(); };
    ctx.fillStyle = 'rgba(255, 206, 96, 0.17)'; shape(x1); ctx.fill();
    ctx.fillStyle = 'rgba(40, 32, 78, 0.58)'; shape(x0); ctx.fill();
    ctx.strokeStyle = 'rgba(255, 226, 140, 0.95)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(a, y0); ctx.lineTo(b, y1); ctx.stroke();
    ctx.restore();
  }
}
export const SUN_PIECE: PieceKind = { id: 'sun', start: (stage, host) => (stage.sun ? new SunPiece(stage.sun, host) : null) };
