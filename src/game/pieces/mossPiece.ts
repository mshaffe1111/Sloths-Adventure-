/**
 * pieces/mossPiece — THE MOSS SLIDE's runs drawn on a stage (ENG-47A piece 1; mossSlide.ts is the slide, direct/lay.ts Beat.moss lays
 * them, GeneratedStage.moss). 'back': in the world behind the platforms, over the ground's earth: each run's rock body down to the view's
 * foot, and its wet-moss crust along the surface. And THE SPEED CAMERA (piece 3, mossSlide.ts MOSS_CAM): each step he is fast on the
 * moss, or in the air off it, the view is framed round him and the ground he will be on in a second (host.frame).
 *
 * STAND-IN DRAWING (the lead's ruling, 12-15: "draw with plain stand-ins, nothing final in code" until the stills show the real shapes):
 * a flat rock fill and a two-tone crust band. The painted crust strip, top, dip and lip replace it.
 * No stage id, world number, seed or x of its own: all of it from the stage's data.
 */
import type { PieceKind, PieceLayer, PieceHost, StagePiece } from '../stagePiece.types.ts';
import type { GeneratedStage } from '../stageGenerator.ts';
import { MOSS, mossCamBox, mossPath, MOSS_CAM, type MossPath } from '../mossSlide.ts';
import { PHYS } from '../physics.ts';

/** the stand-in's look: the crust's depth (px) and its colours */
export const MOSS_LOOK = { crust: 16, sheen: 4, rock: '#3b4a3f', crustFill: '#4f7d3a', sheenFill: '#9fd07a', every: 8 } as const;

class MossPiece implements StagePiece {
  readonly kind = 'moss';
  readonly layers: readonly PieceLayer[] = ['back'];
  private readonly paths: MossPath[];

  constructor(stage: GeneratedStage) {
    this.paths = (stage.moss ?? []).map(mossPath);
  }

  /** off the moss in the air (thrown or jumped), framed until he is down */
  private flying = false;

  step(_dt: number, host: PieceHost) {
    const p = host.player;
    if (p.sliding !== undefined) this.flying = true;
    else if (p.grounded || p.climbing || p.hanging || p.isVineSwinging) this.flying = false;
    if (!this.flying || Math.abs(p.vx) < MOSS_CAM.from * PHYS.maxRun) return;
    const plats = host.platforms;
    host.frame(mossCamBox(this.paths, p.x, p.y, p.vx, (x, above) => {
      let best = NaN;
      for (const q of plats) if (!q.broken && x >= q.x && x <= q.x + q.width && q.y > above && !(q.y >= best)) best = q.y;
      return best;
    }));
  }

  draw(ctx: CanvasRenderingContext2D, _layer: PieceLayer, host: PieceHost) {
    const v = host.view, vx0 = v.x - 40, vx1 = v.x + v.w / v.zoom + 40, foot = v.y + v.h / v.zoom + 40;
    const step = Math.max(1, Math.round(MOSS_LOOK.every / MOSS.ds));
    for (const m of this.paths) {
      if (m.x1 < vx0 || m.x0 > vx1) continue;
      // (the rows in view, every MOSS_LOOK.every px along)
      let j0 = 0, j1 = m.x.length - 1;
      while (j0 < j1 && m.x[j0] < vx0) j0++;
      while (j1 > j0 && m.x[j1] > vx1) j1--;
      j0 = Math.max(0, j0 - 1);
      j1 = Math.min(m.x.length - 1, j1 + 1);
      // the rock body, down to the view's foot
      ctx.fillStyle = MOSS_LOOK.rock;
      ctx.beginPath();
      ctx.moveTo(m.x[j0], foot);
      for (let j = j0; j <= j1; j += step) ctx.lineTo(m.x[j], m.y[j]);
      ctx.lineTo(m.x[j1], m.y[j1]);
      ctx.lineTo(m.x[j1], foot);
      ctx.closePath();
      ctx.fill();
      // the crust and its wet sheen, as bands along the surface
      for (const [w, fill] of [[MOSS_LOOK.crust, MOSS_LOOK.crustFill], [MOSS_LOOK.sheen, MOSS_LOOK.sheenFill]] as const) {
        ctx.strokeStyle = fill;
        ctx.lineWidth = w;
        ctx.lineJoin = 'round';
        ctx.beginPath();
        // (offset down by half the band, so its top is the surface he slides on)
        for (let j = j0; j <= j1; j += step) {
          const nx = -Math.sin(m.a[j]), ny = Math.cos(m.a[j]);
          const x = m.x[j] + (nx * w) / 2, y = m.y[j] + (ny * w) / 2;
          if (j === j0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
    }
  }
}

export const MOSS_PIECE: PieceKind = {
  id: 'moss',
  start(stage: GeneratedStage): StagePiece | null {
    return stage.moss?.length ? new MossPiece(stage) : null;
  },
};
