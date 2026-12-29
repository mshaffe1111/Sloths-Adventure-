/** pieces/knotPiece — THE KNOT on the piece hook (knot.ts has the rule; direct/lay.ts Beat.knot lays it; ENG-W6LIGHTS, 12-26, a gray trial for 1-10). His body a plain line. Names no stage */
import { sound } from '../audio.ts';
import { drawDotFrame, flyFrame, warmDot } from '../dotSprite.ts';
import { Knot, KNOT, type KnotEvent, type KnotRow, type Pt } from '../knot.ts';
import type { FocusBox, PieceHost, PieceHurt, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import type { GeneratedStage } from '../stageGenerator.ts';

/** his middle over his feet (px): that is what is followed */
const MID = 40;
const INK = '#33333a', BODY = '#8f8f99', BACK = '#a9a9b2', DARK = '#5c5c66';
export class KnotPiece implements StagePiece {
  readonly kind = 'knot'; readonly layers: readonly PieceLayer[] = ['world', 'front']; readonly oneScreen: FocusBox; readonly helps = true; readonly neverOnEasy = true; readonly knot: Knot; readonly log: Array<KnotEvent & { t: number }> = []; private bit = false; private gone = -1;
  constructor(readonly row: KnotRow, private readonly easy: boolean, at: Pt) { this.knot = new Knot(row, easy, { x: at.x, y: at.y - MID }); const top = Math.min(...row.boughs.map((b) => b.y)); this.oneScreen = { x0: row.x0, x1: row.x1, y0: top - 175, y1: row.floor + 26, foot: 0.7 }; warmDot(); }
  step(dt: number, host: PieceHost) {
    const p = host.player, s = this.knot.step(dt, { x: p.x, y: p.y - MID, grounded: p.grounded }); this.bit = s.bites; if (this.knot.mode === 'tied' && this.gone < 0) this.gone = host.t;
    for (const e of s.out) { this.log.push({ ...e, t: host.t }); switch (e.what) { case 'turn': sound.playPuzzle('lift'); break; case 'rears': sound.playWhoosh(); break; case 'strikes': sound.playKnock(); break; case 'gk': sound.playLog(); host.shake(0.3); break; case 'tied': sound.playExitChime(); break; default: } }
  }
  /** the sides of the room */
  rock(host: PieceHost) { const p = host.player; p.x = Math.max(this.row.x0 + 19, Math.min(this.row.x1 - 19, p.x)); }
  hurts(): PieceHurt | null { if (!this.bit || this.easy) return null; this.bit = false; return { amount: 1, fromX: this.knot.head.x }; }
  guideWants(out: Array<{ x0: number; y0: number; x1: number; y1: number }>) { const h = this.knot.head; out.push({ x0: h.x - 50, y0: h.y - 50, x1: h.x + 50, y1: h.y + 50 }); }
  draw(ctx: CanvasRenderingContext2D, layer: PieceLayer, host: PieceHost) { if (layer === 'world') { this.back(ctx); this.line(ctx); this.head(ctx, host.t); } else this.front(ctx, host.t); }
  /** the wood, and his hollow with what is left of him in it */
  private back(c: CanvasRenderingContext2D) {
    const r = this.row, k = this.knot; c.save(); c.lineJoin = c.lineCap = 'round';
    for (const b of r.boughs) { c.fillStyle = '#6f6f79'; c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.roundRect(b.x0, b.y, b.x1 - b.x0, b.thick, 8); c.fill(); c.stroke(); }
    for (const s of r.stumps ?? []) { c.fillStyle = '#6f6f79'; c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.roundRect(s.x0, r.floor - s.up, s.x1 - s.x0, s.up + 2, [8, 8, 0, 0]); c.fill(); c.stroke(); }
    c.fillStyle = '#3a3a42'; c.beginPath(); c.ellipse(r.hole.x, r.hole.y, 40, 46, 0, 0, 7); c.fill();
    // (what is not out lies coiled: rings, as many as there is of him)
    const left = k.coil, rings = left / 130; for (let i = 0; i < rings; i++) { const w = Math.min(1, rings - i), y = r.hole.y + 32 - i * 13; c.strokeStyle = INK; c.lineWidth = 17; c.globalAlpha = w; c.beginPath(); c.ellipse(r.hole.x + 12, y, 36 - i * 2, 8, 0, 0, 7); c.stroke(); c.strokeStyle = i % 2 ? BODY : BACK; c.lineWidth = 12; c.stroke(); } c.restore();
  }
  /** his line as it is drawn: each time round a little further out, a spiral */
  private get pts(): Pt[] {
    const k = this.knot, r = this.row, bends = k.leash.bends, body = k.body, n = body.length - 2;
    // (so far out each corner lies; his head between two of them, or on the way to Pokey, by as much as it is on its way: or the line folds back on itself as he comes past a corner)
    const off = (i: number): Pt => { const q = bends[i]; if (!q) return { x: 0, y: 0 }; const b = r.boughs[q.of], o = (i / 4) * KNOT.lay; return { x: q.x < b.x0 ? -o : o, y: q.y < b.y ? -o : o }; };
    return body.map((q, i) => { if (!i) return q; if (i <= n) { const o = off(i - 1); return { x: q.x + o.x, y: q.y + o.y }; } if (n < 1) return q; const a = bends[n - 1], z = bends[n] ?? k.leash.end, f = Math.min(1, Math.hypot(q.x - a.x, q.y - a.y) / Math.max(1, Math.hypot(z.x - a.x, z.y - a.y))), o = off(n - 1), w = off(n); return { x: q.x + o.x + (w.x - o.x) * f, y: q.y + o.y + (w.y - o.y) * f }; });
  }
  private get pull(): boolean { return this.knot.mode === 'gk' || this.knot.mode === 'tied'; }
  private line(c: CanvasRenderingContext2D) {
    const pts = this.pts, pull = this.pull; c.save(); c.lineJoin = c.lineCap = 'round'; const path = () => { c.beginPath(); pts.forEach((q, i) => { if (!i) c.moveTo(q.x, q.y); else if (i === pts.length - 1) c.lineTo(q.x, q.y); else { const a = pts[i - 1], b = pts[i + 1], R = Math.min(16, Math.hypot(q.x - a.x, q.y - a.y) / 2, Math.hypot(b.x - q.x, b.y - q.y) / 2); c.arcTo(q.x, q.y, b.x, b.y, R); } }); };
    path(); c.strokeStyle = INK; c.lineWidth = KNOT.thick; c.stroke(); c.strokeStyle = BODY; c.lineWidth = KNOT.thick - 6; c.stroke(); c.strokeStyle = pull ? '#fff' : BACK; c.lineWidth = 4; c.setLineDash([3, 20]); c.stroke(); c.setLineDash([]); c.restore();
  }
  /** his head: Pokey is before it, always to be seen */
  private head(c: CanvasRenderingContext2D, t: number) {
    const k = this.knot, pts = this.pts, pull = this.pull; c.save(); c.lineJoin = c.lineCap = 'round';
    // (his head: at him it looks; reared it is up and shakes; wound up, its eyes come out)
    const h = pts.at(-1)!, to = k.mode === 'rears' || k.mode === 'strikes' ? k.aim : k.leads ? k.dotAt() : k.leash.end, f = to.x < h.x ? -1 : 1, up = k.mode === 'rears' ? Math.min(1, k.since / 0.3) : 0, x = h.x - f * 16 * up + (up ? Math.sin(t * 40) * 1.6 : 0), y = h.y - 26 * up;
    if (up) { c.strokeStyle = INK; c.lineWidth = KNOT.thick; c.beginPath(); c.moveTo(h.x, h.y); c.quadraticCurveTo(h.x - f * 14, h.y - 4, x, y); c.stroke(); c.strokeStyle = BODY; c.lineWidth = KNOT.thick - 6; c.stroke(); }
    c.translate(x, y); c.scale(f, 1); c.fillStyle = up ? '#c9c9d0' : BACK; c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.ellipse(4, 0, 27, 19, 0, 0, 7); c.fill(); c.stroke();
    const open = k.mode === 'strikes' ? 1 : up ? 0.5 : pull ? 0.7 : 0; if (open) { c.fillStyle = INK; c.beginPath(); c.moveTo(6, 4); c.lineTo(32, -4 * open); c.lineTo(30, 6 + 10 * open); c.closePath(); c.fill(); }
    if (pull) { c.strokeStyle = DARK; c.lineWidth = 5; c.beginPath(); c.moveTo(24, 8); c.quadraticCurveTo(36, 12, 34, 24 + 2 * Math.sin(t * 9)); c.stroke(); }
    const e = pull ? 8 : 5.5; c.fillStyle = '#fff'; c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.arc(8, -9, e, 0, 7); c.fill(); c.stroke(); c.fillStyle = INK; c.beginPath(); c.arc(8 + (pull ? 0 : 2), -9, pull ? 2.2 : 2.8, 0, 7); c.fill(); c.restore();
  }
  /** what he says, and Dot */
  private front(c: CanvasRenderingContext2D, t: number) {
    const k = this.knot, { x, y } = this.pts.at(-1)!;
    if (k.mode === 'gk') { c.save(); c.font = '800 34px Outfit, sans-serif'; c.textAlign = 'center'; c.lineWidth = 7; c.strokeStyle = '#fffbe8'; c.fillStyle = INK; const s = Math.min(1, k.since / 0.12); c.translate(x, y - 40); c.scale(s, s); c.strokeText('gk!', 0, 0); c.fillText('gk!', 0, 0); c.restore(); }
    if (k.dot >= 0) { const d = k.dotAt(), q = k.dotAt(Math.min(1, k.dot + 0.02)); if (!drawDotFrame(c, flyFrame(t), d.x, d.y, 0.55, q.x < d.x ? -1 : 1)) { c.fillStyle = '#2f9e6b'; c.beginPath(); c.arc(d.x, d.y, 10, 0, 7); c.fill(); } }
  }
  /** wound up, so long since (s), or -1 */
  over(t: number): number { return this.gone < 0 ? -1 : t - this.gone; }
}
export const KNOT_PIECE: PieceKind = { id: 'knot', start: (stage: GeneratedStage, host) => (stage.knot ? new KnotPiece(stage.knot, host.easy, { x: stage.spawnX, y: stage.knot.floor }) : null) };
