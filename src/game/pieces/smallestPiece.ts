/** pieces/smallestPiece — who watches him come in, and the smallest one with her jar of light (smallest.ts has the rule; troopPaint.ts paints; 8-3, ENG-W5E) */
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import { sound } from '../audio.ts';
import { setJarHero } from '../heroSprite.ts';
import { jarFrame, jarHeroImage } from '../jarHero.ts';
import { SMALLEST, smallRun, smallStep, type SmallestRow, type SmallRun } from '../smallest.ts';
import { paintBaby, paintFly, paintGaze, paintGlow, paintJar, painted } from '../troopPaint.ts';
import { LENT, type BabiesRow } from '../babies.ts';

export class SmallestPiece implements StagePiece {
  readonly kind = 'smallest';
  readonly layers: readonly PieceLayer[] = ['world'];
  /** how far each pair of eyes is open (0..1) */
  private readonly open: number[];
  readonly small: SmallRun | undefined;
  /** he has her light */
  private lent = false;
  private asked = false;
  constructor(readonly row: SmallestRow, private readonly his: BabiesRow | undefined) { this.open = (row.pairs ?? []).map(() => 0); this.small = row.quiet && smallRun(row.quiet); }
  private get hers(): boolean { return !!this.his && LENT.has(this.his); }
  step(dt: number, host: PieceHost) {
    const p = host.player, r = this.row;
    r.pairs?.forEach((q, i) => { if (this.open[i] > 0 || p.x > q.x - SMALLEST.opens) this.open[i] = Math.min(1, this.open[i] + dt / SMALLEST.lids); });
    if (this.small && r.quiet) {
      const was = this.small.part, thumb = host.held, calm = p.grounded && Math.abs(p.vx) < 6 && !thumb?.steer && !thumb?.jump && Math.abs(p.y - r.quiet.floor) < 8;
      smallStep(this.small, r.quiet, p.x, calm, dt); if (this.small.part !== was && this.small.part === 'looks') sound.playRoadStepSoft(12);
    }
    // (he with the jar in his paws: asked for on the way there, so that it is in when she lends it to him)
    if (painted() && this.his && !this.asked && p.x > this.his.x - 2600) { this.asked = true; jarHeroImage(); }
    if (painted() && this.hers && !this.lent) { const img = jarHeroImage(); if (img) { this.lent = true; setJarHero({ img, frame: jarFrame }); } }
  }
  draw(ctx: CanvasRenderingContext2D, _l: PieceLayer, host: PieceHost) {
    if (!painted()) return;
    const v = host.view, r = this.row, p = host.player, t = host.t, sees = (x: number, y: number, m: number) => x > v.x - m && x < v.x + v.w + m && y > v.y - m && y < v.y + v.h + m;
    r.pairs?.forEach((q, i) => { if (this.open[i] > 0 && sees(q.x, q.y, 60)) paintGaze(ctx, q.x, q.y, q.k, this.open[i], { x: p.x - q.x, y: p.y - 45 - q.y }, t, i); });
    const s = this.small, q = r.quiet;
    if (s && q && sees(s.x, q.floor, 160) && !this.hers) {
      const runs = s.part === 'comes' || s.part === 'back', hop = runs ? Math.abs(Math.sin(t * 15)) * 7 : 0, up = s.part === 'looks' ? Math.min(1, s.since * 4) * Math.min(1, (SMALLEST.looks - s.since) * 5) : 0, d = Math.sign(p.x - s.x) || 1, x = s.x, y = q.floor - 21 - hop, jar = { x: x + d * (17 + 3 * up), y: y + 4 - 44 * up };
      paintGlow(ctx, jar.x, jar.y, 74 + 5 * Math.sin(t * 3)); paintBaby(ctx, x, y, runs ? 0.12 * Math.sin(t * 15) : 0.04 * Math.sin(t * 2), p.x - x, p.y - 62 - y, Math.max(0.25, up), d); paintJar(ctx, jar.x, jar.y, 0.52);
    }
    const l = r.lights; if (!l || l.x1 < v.x || l.x0 > v.x + v.w || l.floor < v.y - 100 || l.floor > v.y + v.h + 400) return;
    // (every other one is nodding off: she sinks, starts up, and sinks again)
    for (let i = 0, x = l.x0; x < l.x1; x += 118, i++) { const nods = i % 2, u = (t * 0.16 + i * 0.37) % 1, y = l.floor - 150 - ((i * 53) % 120) + (nods ? 34 * Math.min(1, u * 1.25) ** 2 - (u > 0.8 ? 34 * Math.sin(((u - 0.8) / 0.2) * Math.PI * 0.5) : 0) : 9 * Math.sin(t * 1.7 + i)); if (x > v.x - 40 && x < v.x + v.w + 40) paintFly(ctx, x + 14 * Math.sin(t * 0.7 + i), y, nods ? 0.35 + 0.65 * Math.max(0, (u - 0.8) * 5) : 1); }
    if (this.hers) paintGlow(ctx, p.x + p.facing * 14, p.y - 44, 150 + 8 * Math.sin(t * 3));
  }
}
export const SMALLEST_PIECE: PieceKind = { id: 'smallest', start: (stage) => (stage.smallest ? new SmallestPiece(stage.smallest, stage.babies) : null) };
