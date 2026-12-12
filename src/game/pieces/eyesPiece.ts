/**
 * pieces/eyesPiece — the AMBER EYE PAIRS of a stage on the piece hook (eyes.ts; W3-KIT K4; direct/lay.ts lays them). Scenery FAR BACK:
 * small and dim, on a layer that scrolls slower than his ground (eyes.ts eyeDrawn), each pair resting, blinking on its own count, and
 * sliding away into the dark when he comes near. No hit box: it never hurts him, never sees him and nothing reads it.
 *
 * Drawn twice, cheaply:
 *   'under'  the catalog's picture (w3-props#catEyes, w3Art.ts) behind the ground and every platform, with a lid over each eye in the
 *            fur's own dark (one path, no clip). In the dark it is under the veil with everything else: unseen, its dark patch too;
 *   'glow'   the two amber eyes alone, over the dark veil: they glow and light NOTHING (no hole is cut in the dark, so no wall behind
 *            them is lit and he is never lit by them). Their lids close them as the picture's do.
 * A respawn puts every pair back as it started.
 */
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import { EYES, eyeDrawn, eyeShow, eyeStep, newEyeRun, type EyePair, type EyeRun, type EyeShow } from '../eyes.ts';
import { drawW3Piece, w3Height } from '../w3Art.ts';


/** where the eyes are in the picture, as shares of its width and height: each eye's middle and half-size (measured on w3-props#catEyes) */
const EYE = { xs: [0.27, 0.68], y: 0.515, rx: 0.098, ry: 0.15 } as const;
/** the fur round the eyes (the picture's own dark), for the lids */
const FUR = 'rgb(27, 23, 26)';
const LASH = 'rgba(8, 6, 8, 0.9)';
const TAU = Math.PI * 2;

/** draw one pair (world px): the picture (or the code eyes), then a lid over each eye, closed by `lid` (0 open .. 1 shut) */
export function drawEyes(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, lid: number, alpha: number): void {
  if (alpha <= 0.01) return;
  const h = w3Height('catEyes', w) || w * 0.525;
  const left = x - w / 2, top = y - h * EYE.y;
  ctx.save();
  ctx.globalAlpha *= alpha;
  const painted = drawW3Piece(ctx, 'catEyes', x, top + h, w, 1);
  if (!painted) {
    // (the sheet has not loaded: two amber eyes with a slit each)
    ctx.fillStyle = 'rgb(232, 150, 44)';
    ctx.beginPath();
    for (const s of EYE.xs) { ctx.moveTo(left + w * s + w * EYE.rx, y); ctx.ellipse(left + w * s, y, w * EYE.rx, h * EYE.ry, 0, 0, TAU); }
    ctx.fill();
    ctx.fillStyle = 'rgb(20, 12, 8)';
    ctx.beginPath();
    for (const s of EYE.xs) { ctx.moveTo(left + w * s + w * 0.014, y); ctx.ellipse(left + w * s, y, w * 0.014, h * EYE.ry * 0.86, 0, 0, TAU); }
    ctx.fill();
  }
  if (lid > 0.02) {
    // the lids: from over each eye down to a line that drops as it shuts (a curve through the eye's corners; shut, the whole eye)
    const rx = w * EYE.rx * 1.16, ry = h * EYE.ry * 1.2;
    const edge = y - ry + 2 * ry * Math.min(1, lid);
    ctx.fillStyle = FUR;
    ctx.beginPath();
    for (const s of EYE.xs) {
      const cx = left + w * s;
      ctx.moveTo(cx - rx, y);
      ctx.ellipse(cx, y, rx, ry, 0, Math.PI, TAU);
      ctx.quadraticCurveTo(cx, 2 * edge - y, cx - rx, y);
    }
    ctx.fill();
    // the lash line along the lid's edge, so a half-shut eye reads as narrowed and a shut one as a closed eye, not a hole
    ctx.strokeStyle = LASH;
    ctx.lineWidth = Math.max(1, w * 0.014);
    ctx.beginPath();
    for (const s of EYE.xs) {
      const cx = left + w * s;
      ctx.moveTo(cx + rx, y);
      ctx.quadraticCurveTo(cx, 2 * edge - y, cx - rx, y);
    }
    ctx.stroke();
  }
  ctx.restore();
}

/** the two eyes alone, glowing (view px): a soft amber round each, the eye, its slit; closed by `lid` (0 open .. 1 shut) */
export function drawEyeGlow(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, lid: number, alpha: number): void {
  const open = 1 - Math.min(1, lid);
  if (alpha <= 0.01 || open <= 0.04) return;
  const h = w3Height('catEyes', w) || w * 0.525;
  const left = x - w / 2, rx = w * EYE.rx, ry = h * EYE.ry * open;
  ctx.save();
  ctx.globalAlpha *= alpha;
  // (a soft amber round each eye, kept inside the gap between them: two glows, never one pair of goggles)
  ctx.fillStyle = 'rgba(255, 170, 48, 0.14)';
  ctx.beginPath();
  for (const s of EYE.xs) { ctx.moveTo(left + w * s + rx * 1.7, y); ctx.ellipse(left + w * s, y, rx * 1.7, ry * 1.6 + rx * 0.3, 0, 0, TAU); }
  ctx.fill();
  ctx.fillStyle = 'rgb(240, 164, 52)';
  ctx.beginPath();
  for (const s of EYE.xs) { ctx.moveTo(left + w * s + rx, y); ctx.ellipse(left + w * s, y, rx, ry, 0, 0, TAU); }
  ctx.fill();
  ctx.fillStyle = 'rgb(28, 14, 6)';
  ctx.beginPath();
  for (const s of EYE.xs) { ctx.moveTo(left + w * s + rx * 0.2, y); ctx.ellipse(left + w * s, y, rx * 0.2, ry * 0.86, 0, 0, TAU); }
  ctx.fill();
  ctx.restore();
}

export class EyesPiece implements StagePiece {
  readonly kind = 'eyes';
  readonly layers: readonly PieceLayer[] = ['under', 'glow'];
  readonly runs: EyeRun[];
  private readonly show: EyeShow = { x: 0, y: 0, lid: 0, alpha: 0 };
  private readonly spot = { x: 0, y: 0 };

  constructor(readonly pairs: readonly EyePair[]) {
    this.runs = pairs.map(newEyeRun);
  }

  /** what pair `i` shows now, in its own place (the tests and the pictures read it) */
  at(i: number): EyeShow {
    return eyeShow(this.pairs[i], this.runs[i], this.show);
  }

  /**
   * where pair `i` is DRAWN now (world px): along the way, its place moved toward the view's middle by its depth, plus its slide. Its
   * height is its own (a layer that also slid up and down would carry it behind the ground under it: it is drawn behind every floor)
   */
  drawnAt(i: number, view: PieceHost['view'], out: { x: number; y: number } = { x: 0, y: 0 }): { x: number; y: number } {
    const e = this.pairs[i], s = this.at(i), d = e.depth ?? EYES.depth;
    out.x = eyeDrawn(e.x, view.x + view.w / view.zoom / 2, d) + (s.x - e.x);
    out.y = s.y;
    return out;
  }

  step(dt: number, host: PieceHost) {
    // (a pair that leaves in the light reads the kit's glowing things: a bead lying, landed or flying, a lit cradle; eyes.ts `lit`)
    const lights = this.pairs.some((p) => p.lit !== undefined) ? host.kitLights?.() : undefined;
    for (let i = 0; i < this.pairs.length; i++) eyeStep(this.pairs[i], this.runs[i], dt, host.player.x - this.pairs[i].x, lights);
  }

  respawn() {
    for (let i = 0; i < this.pairs.length; i++) Object.assign(this.runs[i], newEyeRun(this.pairs[i]));
  }

  draw(ctx: CanvasRenderingContext2D, layer: PieceLayer, host: PieceHost) {
    const v = host.view, x0 = v.x - 60, x1 = v.x + v.w / v.zoom + 60;
    for (let i = 0; i < this.pairs.length; i++) {
      const s = this.at(i), lid = s.lid, alpha = s.alpha;
      if (alpha <= 0.01) continue;
      const at = this.drawnAt(i, v, this.spot);
      if (at.x < x0 || at.x > x1) continue;
      const w = this.pairs[i].w ?? EYES.w;
      if (layer === 'glow') drawEyeGlow(ctx, at.x - v.x, at.y - v.y, w, lid, alpha * EYES.dim);
      else drawEyes(ctx, at.x, at.y, w, lid, alpha * EYES.dim);
    }
  }
}

export const EYES_PIECE: PieceKind = {
  id: 'eyes',
  start(stage) {
    return stage.eyes?.length ? new EyesPiece(stage.eyes) : null;
  },
};
