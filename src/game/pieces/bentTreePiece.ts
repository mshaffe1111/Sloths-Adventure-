/**
 * pieces/bentTreePiece — THE BENT TREE running on a stage (bentTree.ts, ENG-STEPFOOT; direct/lay.ts Beat.bentTrees): he comes to its foot and is up on its tip; his
 * thumb is the tree's till he is thrown and down again. A throw into nothing puts him back on the same tree, at once and for nothing. Gray only so far.
 */
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import type { GeneratedStage } from '../stageGenerator.ts';
import { PHYS } from '../physics.ts';
import { sound } from '../audio.ts';
import { vibrate } from '../haptics.ts';
import { BENT, pullOf, PullThumb, throwOf, tipAt, type BentTreeRow, type Pull } from '../bentTree.ts';

const NEAR = 26, /** a miss is looked at this long (s) */ LOOK = 0.45;
export interface Shot { k: number; side: -1 | 1; turn: number; x: number; y: number; fell: boolean; t: number }
export class BentTreePiece implements StagePiece {
  readonly kind = 'bentTree';
  readonly layers: readonly PieceLayer[] = ['world'];
  readonly thumb = new PullThumb();
  /** every throw so far: how far bent, and where he came down */
  readonly shots: Shot[] = [];
  /** the tree he is on, or was thrown by */
  at: BentTreeRow | null = null;
  state: 'off' | 'on' | 'whips' | 'flies' | 'lost' = 'off';
  pull: Pull | null = null;
  private t = 0;
  private gone: Pull | null = null;
  private v = { vx: 0, up: 0 };
  /** each tree's own sway after a throw */
  private readonly sway = new Map<BentTreeRow, { t: number; k: number; side: -1 | 1 }>();
  /** where he let go last, under each tree; where he came down */
  private readonly leaf = new Map<BentTreeRow, { x: number; t: number }>();
  private puff: { x: number; y: number; t: number } | null = null;
  constructor(readonly rows: readonly BentTreeRow[], readonly pit: number) {}

  private sit(host: PieceHost, k: number, side: -1 | 1) {
    const r = this.at!, q = tipAt(k, side);
    Object.assign(host.player, { x: r.x + q.x, y: r.floor + q.y, vx: 0, vy: 0, grounded: true });
  }
  private open(r: BentTreeRow, host: PieceHost) { this.at = r; this.state = 'on'; this.pull = null; this.t = 0; this.thumb.reset(); host.thumbs?.(this.thumb); }
  private shut(host: PieceHost) { this.state = 'off'; this.pull = null; host.thumbs?.(null); }

  step(dt: number, host: PieceHost) {
    const p = host.player;
    this.t += dt;
    for (const s of this.sway.values()) s.t += dt;
    for (const l of this.leaf.values()) l.t += dt;
    if (this.puff) this.puff.t += dt;
    if (this.state === 'off') {
      const g = this.at?.goal, d = this.at ? p.x - this.at.x : 0;
      this.home = g && p.grounded && d > g.x0 && d < g.x1 ? this.home + dt : 0;
      const r = p.grounded ? this.rows.find((q) => Math.abs(p.x - q.x) < NEAR && Math.abs(p.y - q.floor) < 6) : undefined;
      if (r) { this.open(r, host); sound.playLand(1); }
      return;
    }
    const r = this.at!;
    // (the whole of what a full bend can reach is in the picture before he pulls, and stays)
    host.frame({ x0: r.x - 100, x1: r.x + r.far + 70, y0: r.floor - 420, y1: r.floor + 120, wide: 2 });
    if (this.state === 'on') {
      const T = this.thumb;
      // (a tap is no pull: the tree only shivers. Off it he is thrown, to either side, never dropped)
      if (T.tapped) { T.tapped = false; this.sway.set(r, { t: 0, k: 0.12, side: 1 }); sound.playStep(); }
      const said = T.let ? pullOf(T.let.dx, T.let.dy, p.facing) : null;
      T.let = null;
      if (said) { this.gone = said; this.state = 'whips'; this.t = 0; this.leaf.set(r, { x: r.x + tipAt(said.k, said.side).x, t: 0 }); vibrate(12); sound.playWhoosh(); return; }
      const was = this.pull?.k ?? 0;
      this.pull = pullOf(T.dx, T.dy, p.facing);
      if (this.pull) { p.facing = -this.pull.side as 1 | -1; if (Math.floor(this.pull.k * 6) !== Math.floor(was * 6)) { sound.playStep(); vibrate(5); } }
      this.sit(host, this.pull?.k ?? 0, this.pull?.side ?? 1);
      return;
    }
    if (this.state === 'whips') {
      const g = this.gone!, u = Math.min(1, this.t / BENT.whip);
      this.sit(host, g.k * (1 - u), g.side);
      if (u < 1) return;
      this.v = throwOf(r, g);
      this.sway.set(r, { t: 0, k: g.k, side: g.side });
      host.toss?.(this.v.up, this.v.vx);
      this.state = 'flies'; this.t = 0;
      return;
    }
    // (he fell: nothing goes dark. The place he went down in is looked at for a moment, and he is on the tree again)
    if (this.state === 'lost') { Object.assign(p, { vx: 0, vy: 0, y: this.pit + 60 }); if (this.t >= LOOK) this.open(r, host); return; }
    // (he flies: the throw is the tree's to the end, nobody steers it)
    if (this.t > 2 * dt && p.grounded) { this.down(host, false); return; }
    if (p.y > this.pit) { this.down(host, true); return; }
    p.vx = this.v.vx + Math.sign(this.v.vx) * PHYS.airStop * dt;
  }
  private down(host: PieceHost, fell: boolean) {
    const p = host.player, r = this.at!, g = this.gone!;
    this.shots.push({ k: g.k, side: g.side, turn: g.turn, x: Math.round(p.x - r.x), y: Math.round(p.y - r.floor), fell, t: host.t });
    this.puff = { x: p.x, y: fell ? this.pit - 40 : p.y, t: 0 };
    if (!fell) this.shut(host);
    else { this.state = 'lost'; this.t = 0; }
    p.vx = 0;
    if (fell) sound.playSplash(1); else { sound.playLand(1); }
  }
  private home = 0;
  /** he has stood where it was to throw him for a moment */
  ends() { return this.home > 0.9; }
  respawn(host: PieceHost) { if (this.state !== 'off') this.shut(host); }

  private trunk(ctx: CanvasRenderingContext2D, r: BentTreeRow, k: number, side: -1 | 1) {
    const q = tipAt(k, side), x = r.x, y = r.floor;
    ctx.lineCap = 'round';
    for (const [w, c] of [[20, '#55555e'], [13, '#7d7d88']] as const) {
      ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x, y - BENT.tall * 0.66, x + q.x, y + q.y); ctx.stroke();
    }
    // (its crown: three leaves that stand on past the tip)
    const a = Math.atan2(q.y + BENT.tall * 0.66, q.x);
    ctx.fillStyle = '#6a6a74';
    for (const d of [-0.75, 0, 0.75]) { ctx.save(); ctx.translate(x + q.x, y + q.y); ctx.rotate(a + d); ctx.beginPath(); ctx.ellipse(24, 0, 24, 9, 0, 0, 7); ctx.fill(); ctx.restore(); }
  }
  draw(ctx: CanvasRenderingContext2D, _l: PieceLayer, host: PieceHost) {
    ctx.save();
    for (const r of this.rows) {
      const on = this.at === r, s = this.sway.get(r);
      let k = 0, side: -1 | 1 = 1;
      if (on && this.state === 'on' && this.pull) { k = this.pull.k; side = this.pull.side; }
      else if (on && this.state === 'whips') { k = this.gone!.k * (1 - Math.min(1, this.t / BENT.whip)); side = this.gone!.side; }
      else if (s && s.t < 1.6 && !this.pull) { const w = Math.cos(s.t * 15 + Math.PI / 2) * Math.exp(-s.t * 3) * s.k * 0.6; k = Math.abs(w); side = (Math.sign(w) || 1) * s.side as -1 | 1; }
      this.trunk(ctx, r, k, side);
      const l = this.leaf.get(r);
      if (r.leaf && l) { const u = Math.min(1, l.t / 0.5), y0 = r.floor - BENT.tall * 0.5; ctx.save(); ctx.translate(l.x + Math.sin(u * 9) * 8 * (1 - u), y0 + (r.floor - 5 - y0) * u); ctx.fillStyle = '#26262b'; ctx.beginPath(); ctx.ellipse(0, 0, 17, 6, 0.1, 0, 7); ctx.fill(); ctx.restore(); }
    }
    if (this.puff && this.puff.t < 0.6) { const u = this.puff.t / 0.6; ctx.globalAlpha = 1 - u; ctx.fillStyle = '#f4f4f6'; for (const d of [-1, -0.4, 0.4, 1]) { ctx.beginPath(); ctx.arc(this.puff.x + d * (14 + 46 * u), this.puff.y - 8 - 18 * u * (1 - Math.abs(d) * 0.5), 10 * (1 - u * 0.5), 0, 7); ctx.fill(); } }
    ctx.restore();
    void host;
  }
}
export const BENT_TREE_PIECE: PieceKind = { id: 'bentTree', start: (stage: GeneratedStage) => (stage.bentTrees?.length ? new BentTreePiece(stage.bentTrees, Math.max(...stage.bentTrees.map((q) => q.floor)) + 260) : null) };
