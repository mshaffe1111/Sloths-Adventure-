/** pieces/tiptoePiece — grandmother's footsteps on the piece hook (tiptoe.ts has the rules, tiptoeArt.ts the look; direct/lay.ts Beat.tiptoe lays it; ENG-W6LIGHTS, for 8-8). Names no stage; hurts nobody */
import { sound } from '../audio.ts';
import { drawHeroSprite } from '../heroSprite.ts';
import type { FocusBox, PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import type { GeneratedStage } from '../stageGenerator.ts';
import type { PlayerState } from '../types.ts';
import { TIP, Tiptoe, tipY, type TipEvent, type TipRow } from '../tiptoe.ts';
import { drawTipFront, drawTipHeld, drawTiptoe, tipSway } from '../tiptoeArt.ts';

/** its storeys, as platforms */
export const layTiptoe = (r: TipRow, put: (p: { x: number; y: number; width: number; height: number }) => number): number[] => r.doors.slice(1).map((_, k) => put({ x: r.x0, y: tipY(r, k + 1), width: r.x1 - r.x0, height: TIP.thick }));
/** the step he is caught in, at each door another: a long stride; on one leg, the other just off the floor; the other long stride, under her beak */
const STRIDES = [3.2, 1.6, 5.6] as const;
export class TiptoePiece implements StagePiece {
  readonly kind = 'tiptoe'; readonly layers: readonly PieceLayer[] = ['world', 'front']; readonly oneScreen: FocusBox; readonly run: Tiptoe; readonly log: Array<TipEvent & { t: number }> = [];
  /** he stands in the step he was caught in, on one leg, as long as she looks */
  private caught: { vx: number; facing: PlayerState['facing'] } | null = null; private spot = { x: 0, y: 0 };
  constructor(row: TipRow, easy: boolean, on = false) { this.run = new Tiptoe(row, easy, on); this.oneScreen = { x0: row.x0 - 20, x1: row.x1 + 20, y0: tipY(row, row.doors.length) - 26, y1: row.y + 26, foot: 0.7 }; }
  step(dt: number, host: PieceHost) {
    const p = host.player, went = { vx: p.vx, facing: p.facing }, g = host.glass?.(), s = this.run.step(dt, { x: p.x, y: p.y, vx: p.vx, vy: p.vy, grounded: p.grounded, push: g ? g.pushes !== 0 : !!host.steer });
    for (const e of s.out) { this.log.push({ ...e, t: host.t }); this.tell(e); }
    if (s.to) Object.assign(p, { x: s.to.x, y: s.to.y, vx: 0, vy: 0, facing: s.to.d, grounded: true });
    if (this.run.held) { if (!this.caught) { this.caught = went; this.spot = { x: p.x, y: p.y }; } p.vx = 0; p.facing = this.caught.facing; } else this.caught = null;
  }
  /** the bark at both sides, the bough over his head; and he stands where he was caught */
  rock(host: PieceHost) {
    const p = host.player, r = this.run.row; if (this.caught) { Object.assign(p, { x: this.spot.x, y: this.spot.y, vx: 0, vy: 0, grounded: true }); return; }
    p.x = Math.max(r.x0 + 19, Math.min(r.x1 - 19, p.x)); const roof = tipY(r, this.run.at + 1) + TIP.thick + TIP.tall; if (p.y < roof) { p.y = roof; p.vy = Math.max(0, p.vy); }
  }
  private tell(e: TipEvent) { switch (e.what) { case 'has': sound.playPuzzle('lift'); break; case 'eye': sound.playWhoosh(); break; case 'up': sound.playKnock(); break; case 'down': sound.playWhoosh(); break; case 'through': sound.playTreeClimb(); break; case 'home': sound.playExitChime(); break; case 'gift': case 'pat': case 'shut': break; } }
  /** seen, or in the way up: he stands, whatever his thumb does */
  holdsHim() { return this.run.held; }
  drawHero(ctx: CanvasRenderingContext2D, host: PieceHost) {
    if (this.run.via > 0) return true; if (!this.caught || !this.run.stare) return false; const p = host.player, f = this.caught.facing, k = this.run.at % STRIDES.length;
    ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(tipSway(host.t)); ctx.translate(-p.x, -p.y);
    const ok = drawHeroSprite(ctx, { ...p, vx: this.caught.vx, facing: f, walkCycle: STRIDES[k] }, host.t); if (ok) drawTipHeld(ctx, this.run, host.t, { x: p.x, y: p.y, facing: f }, 0); ctx.restore(); return ok;
  }
  draw(ctx: CanvasRenderingContext2D, layer: PieceLayer, host: PieceHost) { if (layer === 'world') drawTiptoe(ctx, this.run, host.view, host.t, host.player); else drawTipFront(ctx, this.run, host.t, host.player); }
}
export const TIPTOE_PIECE: PieceKind = { id: 'tiptoe', start: (stage: GeneratedStage, host) => (stage.tiptoe ? new TiptoePiece(stage.tiptoe, host.easy) : null) };
