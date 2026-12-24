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

export type SunWhat = 'petal' | 'tree' | 'leaps' | 'falls' | 'on' | 'up' | 'out' | 'shuts' | 'feather';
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
  /** he is at the last tree so long (s) */
  private up_ = 0;
  /** the height he last stood at */
  private floor = 0;
  /** the small one set off from its last leaf so long ago (s) */
  private hop = 9;
  constructor(private readonly laid: SunLaid, host: PieceHost) { this.sun = new Sun(laid.row); this.floor = laid.row.trees[0].y; this.find(host); this.floors(); }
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
    const own = trees[S.tree], /* (the last way's ground ends under this bough) */ foot = Math.max(own.y, trees[S.tree - 1]?.ground ?? 0), home = on < 0 && Math.abs(p.x - own.x) < (own.w ?? 150) / 2 + 60 && p.y < foot + 8 && p.y > own.y - 260;
    S.step(dt, !!host.steer || p.vy < -100, over, home || (p.climbing && own.vine ? 'vine' : false));
    const last = trees.length - 1;
    // the end: the light goes out; the leaves that lay open for him shut, one after another; somebody small slips away; a feather comes down
    if (S.leaves.some((l) => l.row.kept)) {
      if (S.tree === last && S.out < 0 && (this.up_ += dt) > SUN.end.after) { S.out = 0; this.say('out', host); }
      const at = S.kept.find((l) => l.is !== 'shut');
      if (at && S.out > 0.5 && this.hop > SUN.end.hop && p.x > at.row.x - SUN.end.near) { S.letGo(); this.hop = 0; sound.playLeafPickup(); this.say('shuts', host); if (!S.kept.some((l) => l.is !== 'shut')) this.say('feather', host); }
      this.hop += dt;
    }
    trees.forEach((t, i) => { if (i > S.tree && p.grounded && ((Math.abs(p.x - t.x) < (t.w ?? 150) / 2 + 20 && Math.abs(p.y - t.y) < 8) || /* (down from the high way he may come to its first leaf before its bough) */ (on >= 0 && (S.leaves[on].row.of ?? -1) >= i))) { S.reach(i); this.say('tree', host, i); } });
    if (on >= 0 && on !== this.stood) { const w = S.leaves[on].row.way, last = [...this.log].reverse().find((q) => q.what === 'on' || q.what === 'up' || q.what === 'tree' || q.what === 'falls'); if (w && last?.what !== w) this.say(w, host, on); }
    S.leaves.forEach((l, i) => { if (!l.row.petal || this.has.has(i) || l.is === 'shut') return; if (Math.hypot(p.x - l.row.x, p.y - p.height / 2 - (l.row.y - 46)) < SUN.near) { this.has.add(i); this.say('petal', host, i); host.petal?.(l.row.x, l.row.y - 46); } });
    this.stood = on;
    this.floors();
    // under the lowest thing between his last tree and the next: gone
    const from = trees[S.tree], to = trees[S.tree + 1] ?? from;
    if (p.y > Math.max(from.y, to.y) + (S.row.deep ?? 330)) { this.say('falls', host); this.back(); host.setBack(from.x, from.y); }
    // the view: him, more of what comes than of what is gone, and both ways, the low and the high. It stands still over one tree's question; up the last trunk it goes a leaf at a time
    if (p.grounded) this.floor = p.y;
    const tall = from.y - to.y > 500, mine = S.leaves.filter((l) => l.row.of === S.tree).map((l) => l.row.y), upright = host.view.h > host.view.w;
    const y0 = tall ? this.floor - 400 : Math.min(from.y, to.y, ...mine) - 110, y1 = tall ? this.floor + 130 : Math.max(from.y, to.y, ...mine, from.ground ?? 0) + 80;
    host.frame({ x0: p.x - (tall ? 260 : 110), x1: p.x + (tall ? 260 : 590), y0, y1, foot: upright ? 0.72 : 0.95, still: 'both' });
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
    if (S.out >= 0) {
      // (all is dusk; the sky keeps a little)
      ctx.save(); ctx.fillStyle = `rgba(40, 32, 78, ${(0.58 * Math.min(1, S.out / 0.8)).toFixed(3)})`; ctx.fillRect(v.x - 20, v.y - 20, v.w + 40, v.h + 40); ctx.restore();
      // somebody small sits on the next leaf; a hop on to the one after, and from the last away over the trees. What is left is a feather
      const kept = S.kept, n = kept.findIndex((l) => l.is !== 'shut'), gone = n < 0 ? this.hop : 0, to = kept[n < 0 ? kept.length - 1 : n].row, was = n > 0 ? kept[n - 1].row : to, k = n > 0 ? Math.min(1, this.hop / SUN.end.hop) : 1;
      if (gone < 1.6) {
        const x = was.x + (to.x - was.x) * k + gone * 300, y = was.y + (to.y - was.y) * k - Math.sin(k * Math.PI) * 56 - gone * 210;
        ctx.save(); ctx.translate(x, y); ctx.fillStyle = '#17132c';
        ctx.beginPath(); ctx.ellipse(0, -13, 11, 13, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(7, -27, 8, 0, 7); ctx.fill(); ctx.beginPath(); ctx.moveTo(13, -31); ctx.lineTo(23, -26); ctx.lineTo(13, -22); ctx.fill();
        if (k < 1 || gone > 0) { const w = Math.sin(S.out * 30) * 14; ctx.beginPath(); ctx.moveTo(-2, -20); ctx.lineTo(-27, -20 - w); ctx.lineTo(-4, -6); ctx.fill(); }
        ctx.restore();
      }
      if (gone > 0) { const end = S.row.trees[S.row.trees.length - 1].y - 6, y = Math.min(end, to.y - 70 + gone * 120), q = (y - to.y + 70) / 90; ctx.save(); ctx.translate(to.x + 330 + Math.sin(q * 2.6) * 34, y); ctx.rotate(y < end ? Math.cos(q * 2.6) * 0.6 : 0.1); ctx.fillStyle = '#f4ecd8'; ctx.strokeStyle = '#26262b'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(0, 0, 17, 5, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-24, 0); ctx.lineTo(14, 0); ctx.stroke(); ctx.restore(); }
      return;
    }
    // the shadow of the hill: all that is left of its edge, and under it. What is still in the sun is gold
    const y0 = v.y - 20, y1 = v.y + v.h + 20, a = S.edge(y0), b = S.edge(y1), x0 = Math.min(a, b, v.x) - 20, x1 = Math.max(a, b, v.x + v.w) + 20;
    ctx.save();
    const shape = (side: number): void => { ctx.beginPath(); ctx.moveTo(side, y0); ctx.lineTo(a, y0); ctx.lineTo(b, y1); ctx.lineTo(side, y1); ctx.closePath(); };
    ctx.fillStyle = 'rgba(255, 206, 96, 0.17)'; shape(x1); ctx.fill();
    ctx.fillStyle = 'rgba(40, 32, 78, 0.58)'; shape(x0); ctx.fill();
    if (S.trunk) { const q = Math.max(0, S.trunk.ahead), w = Math.max(0, S.trunk.ahead + S.trunk.wide - q); ctx.fillStyle = 'rgba(40, 32, 78, 0.58)'; ctx.beginPath(); ctx.moveTo(a + q, y0); ctx.lineTo(a + q + w, y0); ctx.lineTo(b + q + w, y1); ctx.lineTo(b + q, y1); ctx.closePath(); ctx.fill(); }
    ctx.strokeStyle = 'rgba(255, 226, 140, 0.95)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(a, y0); ctx.lineTo(b, y1); ctx.stroke();
    ctx.restore();
  }
}
export const SUN_PIECE: PieceKind = { id: 'sun', start: (stage, host) => (stage.sun ? new SunPiece(stage.sun, host) : null) };
