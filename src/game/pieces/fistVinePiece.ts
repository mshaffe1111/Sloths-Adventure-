/**
 * pieces/fistVinePiece — THE VINES ROLLED UP IN STONE FISTS on the piece hook (ENG-W6LEAF; fistVine.ts has the rule; direct/lay.ts Beat.fists lays them):
 * hears his foot on the toe, lets the vine down (Vine.off), draws both. `log`: what each did and when (game time), for the tests. It never hurts him,
 * and names no stage.
 */
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import type { GeneratedStage } from '../stageGenerator.ts';
import type { Vine } from '../types.ts';
import { sound } from '../audio.ts';
import { breathNow } from '../faceStone.ts';
import { FIST, fistLook, hangs, loose, newFistRun, onToe, stepFist, type FistEvent, type FistRun, type FistVineLaid } from '../fistVine.ts';
import { drawFist, drawLoose, drawToe, warmFist } from '../fistVineArt.ts';

const BOX = { x0: 0, y0: 0, x1: 0, y1: 0 };

export class FistVinePiece implements StagePiece {
  readonly kind = 'fistVine';
  readonly layers: readonly PieceLayer[] = ['world'];
  runs: FistRun[];
  readonly log: Array<{ t: number; row: number; what: Exclude<FistEvent, null> }> = [];
  private readonly vines: Array<Vine | undefined>;
  private readonly his = { x: 0, y: 0 };

  constructor(readonly rows: readonly FistVineLaid[], stage: Pick<GeneratedStage, 'vines'>) {
    this.runs = rows.map(newFistRun);
    this.vines = rows.map((l) => stage.vines.find((v) => v.id === l.vineId));
    for (const v of this.vines) if (v) v.off = true;
    warmFist();
  }
  settle() { warmFist(); }

  step(dt: number, host: PieceHost) {
    const p = host.player;
    this.rows.forEach((l, i) => {
      // (from a little before its toe till the vine is down the fist stays in the clear view with him: sideways it hung behind the bar at the top)
      const V = l.vine, d = Math.sign(V.x - l.toe.x);
      if (this.runs[i].phase !== 'down' && Math.abs(p.y - l.toe.floor) < FIST.near && (p.x - l.toe.x) * d > -FIST.near && (V.x - p.x) * d > -40) {
        BOX.x0 = Math.min(p.x, V.x) - 50; BOX.x1 = Math.max(p.x, V.x) + 50; BOX.y0 = V.top - FIST.h; BOX.y1 = Math.max(p.y, l.toe.floor) + 8;
        host.focus(BOX);
      }
      const ev = stepFist(this.runs[i], dt, onToe(l, p.x, p.y, p.grounded), breathNow(host.easy));
      if (!ev) return;
      this.log.push({ t: host.t, row: i, what: ev });
      if (ev === 'heard') sound.playStoneHears();
      else if (ev === 'opens') sound.playKnock();
      else if (ev === 'down') { const v = this.vines[i]; if (v) v.off = false; sound.playVineGrab(); }
    });
  }

  /** a put-back rolls every one of them up again: the way is whole, and is asked again */
  respawn() { this.runs = this.rows.map(newFistRun); for (const v of this.vines) if (v) v.off = true; }

  /** while it wakes and lets go, no card lies over the fist or where the vine comes down */
  guideWants(out: Array<{ x0: number; y0: number; x1: number; y1: number }>) {
    this.rows.forEach((l, i) => { const r = this.runs[i]; if (r.phase === 'breath' || r.phase === 'fall') out.push({ x0: l.vine.x - 56, y0: l.vine.top - FIST.h, x1: l.vine.x + 56, y1: l.vine.bottom }); });
  }

  draw(ctx: CanvasRenderingContext2D, _layer: PieceLayer, host: PieceHost) {
    const v = host.view, p = host.player, x0 = v.x - 60, x1 = v.x + v.w + 60, y0 = v.y - 60, y1 = v.y + v.h / v.zoom + 60, his = this.his;
    his.x = p.x; his.y = p.y - 50;
    this.rows.forEach((l, i) => {
      const r = this.runs[i], look = fistLook(l, r), V = l.vine, t = loose(r);
      if (l.toe.x + 40 > x0 && l.toe.x - 40 < x1 && l.toe.floor > y0 && l.toe.floor - 40 < y1) drawToe(ctx, l.toe.x, l.toe.floor, r.phase !== 'rolled');
      if (Math.max(V.x, V.x + l.arm) + 66 < x0 || Math.min(V.x, V.x + l.arm) - 66 > x1 || V.top - 90 > y1 || V.bottom + (l.drop ?? 0) < y0) return;
      const len = hangs(l, t), all = V.bottom - V.top;
      if (t > 0) {
        const on = p.climbing && Math.abs(p.x - V.x) < 6, s = Math.max(0, t - FIST.fall);
        drawLoose(ctx, V.x, V.top - 12, len + 12, (l.drop ? 46 : 14) * Math.exp(-1.6 * s) * Math.sin(5 * s), on ? p.y : V.top, look.green);
      }
      drawFist(ctx, V.x, V.top, l.arm, look, t > 0 ? Math.max(0, 1 - len / all) : 1, his, r.phase === 'breath' && r.t > r.breath - 0.25 ? 1.6 * Math.sin(r.t * 60) : 0);
    });
  }
}

export const FIST_VINE_PIECE: PieceKind = { id: 'fistVine', start: (stage) => (stage.fists?.length ? new FistVinePiece(stage.fists, stage) : null) };
