/**
 * pieces/featherPiece — THE DRIFTING FEATHER (ENG-42A P1; 4-2 The Falls in World 4's mix, "a feather drifts down and lands across a gap",
 * the lead's ruling 12-12: it drifts along the line his leaf will fly and settles ON THE FAR LEDGE where he lands; 4-6 reuses it): at each
 * feather the stage lays (GeneratedStage.feathers, from direct/lay.ts Beat.feathers), the first time he passes its `x` it lets go high over
 * the near edge (`from`) and drifts down to the landing (`to`), rocking as it goes, the rocking dying away as it nears; then it lies there
 * for good (a respawn leaves it lying). Scenery only: no hit box, never blocks, no words (the mix's ruling 7: the feather teaches 4-2
 * without words).
 * One painted feather (the Sky Sovereign's, a harpy's flight feather: the lead's, featherArt.ts, catalog w4-42#feather), drawn at its
 * world size and turned in code for its two tilts (ENG-W4 job 2: it replaced the boss effects' gold dart, bossFx 'feather').
 * No stage id, world number, seed or x of its own: all of it from the stage's data.
 */
import type { PieceKind, PieceHost, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import type { GeneratedStage } from '../stageGenerator.ts';
import { FEATHER_ART, FEATHER_HALO, featherHalo, featherPic, warmFeatherArt } from '../featherArt.ts';

/** a feather: where he lets it go (x), where it lets go from (over the near edge, high), and where it lands (x, and that floor) */
export interface FeatherRow { x: number; from: { x: number; y: number }; to: { x: number; floor: number } }

/**
 * the drift's numbers: its length (s: slow, a feather's), the rocking (rad either way, its swings a second, and the share of the drift
 * still left when it has died away), the sway across the line (px), the drawn feather (px long: 0.72 of Pokey, the lead's 64), how far
 * over the floor it lies (px, its middle), and its tilt lying there (rad: one of its two tilts, the other its rocking peak). The drawn
 * size is the picture's (featherArt.ts FEATHER_ART: 64 x 16)
 */
/** the air (world px) Dot's card keeps round a drifting feather's turned box (guideWants) */
export const FEATHER_KEEP = 8;
export const FEATHER = { drift: 5.2, rock: 0.6, swing: 1.6, sway: 34, w: FEATHER_ART.w, lie: 4, rest: 0.12 } as const;

/** where a feather is `since` s after it let go (null before it lets go): its middle and its turn. Past the drift it lies on the landing */
export function featherAt(f: FeatherRow, since: number): { x: number; y: number; rot: number; lying: boolean } | null {
  if (!(since >= 0)) return null;
  const lx = f.to.x, ly = f.to.floor - FEATHER.lie;
  if (since >= FEATHER.drift) return { x: lx, y: ly, rot: FEATHER.rest, lying: true };
  const u = since / FEATHER.drift;
  // (eased in at the start, settling at the end; the rocking and the sway fade out over the last of the drift so it lands still)
  const e = u * u * (3 - 2 * u) * 0.35 + u * 0.65;
  const fade = Math.min(1, (1 - u) / 0.25);
  const s = Math.sin(since * FEATHER.swing * Math.PI);
  return {
    x: f.from.x + (lx - f.from.x) * e + s * FEATHER.sway * fade,
    y: f.from.y + (ly - f.from.y) * e,
    rot: FEATHER.rest + Math.cos(since * FEATHER.swing * Math.PI) * FEATHER.rock * fade,
    lying: false,
  };
}

class FeatherPiece implements StagePiece {
  readonly kind = 'feather';
  readonly layers: readonly PieceLayer[] = ['world'];
  /** when each feather let go (game time), NaN until he passes it; the tests read it */
  readonly at: number[];
  private t = 0;

  constructor(private readonly rows: readonly FeatherRow[]) {
    this.at = rows.map(() => NaN);
    warmFeatherArt();
  }

  step(_dt: number, host: PieceHost): void {
    this.t = host.t;
    this.rows.forEach((f, i) => {
      if (Number.isNaN(this.at[i]) && host.player.x >= f.x) this.at[i] = host.t;
    });
  }

  /** the feathers drifting now (not before they let go, not once they lie): each one's box, its painting turned to its tilt, with a hair
   *  of air (FEATHER_KEEP world px): the thing the stage is about while it drifts, so Dot's card keeps off it */
  guideWants(out: Array<{ x0: number; y0: number; x1: number; y1: number }>): void {
    const { w, h } = FEATHER_ART;
    for (let i = 0; i < this.rows.length; i++) {
      const d = featherAt(this.rows[i], this.t - this.at[i]);
      if (!d || d.lying) continue;
      const c = Math.abs(Math.cos(d.rot)), s = Math.abs(Math.sin(d.rot));
      const hx = (w * c + h * s) / 2 + FEATHER_KEEP, hy = (w * s + h * c) / 2 + FEATHER_KEEP;
      out.push({ x0: d.x - hx, y0: d.y - hy, x1: d.x + hx, y1: d.y + hy });
    }
  }

  /** where each feather is now (null: not let go) */
  where(i: number) {
    return featherAt(this.rows[i], this.t - this.at[i]);
  }

  draw(ctx: CanvasRenderingContext2D, _layer: PieceLayer, host: PieceHost): void {
    const pic = featherPic();
    if (!pic) return;
    const v = host.view, vx0 = v.x - FEATHER.w, vx1 = v.x + v.w / v.zoom + FEATHER.w;
    const { w, h } = FEATHER_ART, glow = featherHalo(), gw = w * FEATHER_HALO.scale, gh = h * FEATHER_HALO.scale;
    for (let i = 0; i < this.rows.length; i++) {
      const d = featherAt(this.rows[i], host.t - this.at[i]);
      if (!d || d.x < vx0 || d.x > vx1) continue;
      // (the painting at its world size about its middle, turned to its tilt; its soft warm halo under it, featherArt.ts FEATHER_HALO)
      ctx.save();
      ctx.translate(d.x, d.y);
      ctx.rotate(d.rot);
      if (glow) ctx.drawImage(glow, -gw / 2, -gh / 2, gw, gh);
      ctx.drawImage(pic, -w / 2, -h / 2, w, h);
      ctx.restore();
    }
  }
}

export const FEATHER_PIECE: PieceKind = {
  id: 'feather',
  start(stage: GeneratedStage): StagePiece | null {
    return stage.feathers?.length ? new FeatherPiece(stage.feathers) : null;
  },
};
