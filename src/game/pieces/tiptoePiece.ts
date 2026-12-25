/** pieces/tiptoePiece — grandmother's footsteps on the piece hook (tiptoe.ts has the rules, tiptoeArt.ts the look; direct/lay.ts Beat.tiptoe lays it; ENG-W6LIGHTS, a trial for 8-8). Names no stage; hurts nobody */
import { sound } from '../audio.ts';
import { drawHeroSprite } from '../heroSprite.ts';
import type { FocusBox, PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import type { GeneratedStage } from '../stageGenerator.ts';
import type { PlayerState } from '../types.ts';
import { Tiptoe, type TipEvent, type TipRow } from '../tiptoe.ts';
import { drawTipFront, drawTipHeld, drawTiptoe, tipSway } from '../tiptoeArt.ts';

export class TiptoePiece implements StagePiece {
  readonly kind = 'tiptoe'; readonly layers: readonly PieceLayer[] = ['world', 'front']; readonly oneScreen: FocusBox; readonly run: Tiptoe; readonly log: Array<TipEvent & { t: number }> = [];
  /** the step he was caught in: he stands in it, on one leg, as long as she looks */
  private caught: { vx: number; facing: PlayerState['facing'] } | null = null; stride = 3.2;
  constructor(row: TipRow, easy: boolean) { this.run = new Tiptoe(row, easy); this.oneScreen = { x0: row.x0, x1: row.x1, y0: row.y - 300, y1: row.y + 26, foot: 0.64 }; }
  step(dt: number, host: PieceHost) {
    const p = host.player, r = this.run.row, went = { vx: p.vx, facing: p.facing }; for (const e of this.run.step(dt, p)) { this.log.push({ ...e, t: host.t }); this.tell(e); }
    p.x = Math.max(r.x0 + 19, Math.min(r.x1 - 19, p.x)); if (this.run.held > 0) { this.caught ??= went; p.vx = 0; p.facing = this.caught.facing; } else this.caught = null;
  }
  private tell(e: TipEvent) { switch (e.what) { case 'has': sound.playPuzzle('lift'); break; case 'eye': sound.playWhoosh(); break; case 'up': sound.playKnock(); break; case 'down': sound.playWhoosh(); break; case 'home': sound.playExitChime(); break; case 'shut': break; } }
  /** seen: he stands, whatever his thumb does */
  holdsHim() { return this.run.held > 0; }
  drawHero(ctx: CanvasRenderingContext2D, host: PieceHost) {
    if (!this.caught || this.run.held <= 0) return false; const p = host.player, f = this.caught.facing;
    ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(tipSway(host.t)); ctx.translate(-p.x, -p.y);
    const ok = drawHeroSprite(ctx, { ...p, vx: this.caught.vx, facing: f, walkCycle: this.stride }, host.t); if (ok) drawTipHeld(ctx, this.run, host.t, { x: p.x, y: p.y, facing: f }); ctx.restore(); return ok;
  }
  draw(ctx: CanvasRenderingContext2D, layer: PieceLayer, host: PieceHost) { if (layer === 'world') drawTiptoe(ctx, this.run, host.view, host.t, host.player); else drawTipFront(ctx, this.run, host.t, host.player); }
}
export const TIPTOE_PIECE: PieceKind = { id: 'tiptoe', start: (stage: GeneratedStage, host) => (stage.tiptoe ? new TiptoePiece(stage.tiptoe, host.easy) : null) };
