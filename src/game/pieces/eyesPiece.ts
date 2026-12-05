/**
 * pieces/eyesPiece — the AMBER EYE PAIRS of a stage on the piece hook (eyes.ts; W3-KIT K4; direct/lay.ts lays them). Scenery FAR BACK:
 * drawn on 'under' (behind the ground and every platform), small and dim, on a layer that scrolls slower than his ground (eyes.ts
 * eyeDrawn), each pair resting, blinking on its own count, and sliding away into the dark when he comes near. No hit box: it never hurts him, never sees him and nothing reads it. In a dark zone a pair opens its own small
 * hole in the dark, just round the two eyes, as its lids open (zones.ts lights, `far`: the dark shows the eyes; the light never lights HIM, so a prowler's 'lit = seen' and
 * the bots' lit landings do not change by a pixel). A respawn puts every pair back as it started.
 *
 * The picture is the catalog's w3-props#catEyes (w3Art.ts), open; half and shut are a lid drawn over each eye in the fur's own dark
 * (one path, no clip). Until the sheet has loaded: two amber eyes drawn in code, the same lids.
 */
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import type { GeneratedStage } from '../stageGenerator.ts';
import { addDarkLight, darkZoneAt, darkZones, type DarkLight as Light } from './darkLights.ts';
import { EYES, eyeDrawn, eyeShow, eyeStep, newEyeRun, type EyePair, type EyeRun, type EyeShow } from '../eyes.ts';
import { drawW3Piece, w3Height } from '../w3Art.ts';

const OURS = new WeakSet<object>();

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

export class EyesPiece implements StagePiece {
  readonly kind = 'eyes';
  readonly layers: readonly PieceLayer[] = ['under'];
  readonly runs: EyeRun[];
  private readonly lights: Array<Light | null>;
  private readonly show: EyeShow = { x: 0, y: 0, lid: 0, alpha: 0 };
  private readonly spot = { x: 0, y: 0 };

  constructor(stage: GeneratedStage, readonly pairs: readonly EyePair[]) {
    const zones = darkZones(stage.zones, OURS);
    this.runs = pairs.map(newEyeRun);
    this.lights = pairs.map((e) => {
      const z = darkZoneAt(zones, e.x, e.y);
      return z ? addDarkLight(z, { x: e.x, y: e.y, r: 0, far: true }, OURS) : null;
    });
    this.place(null);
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

  /** each pair's opening in the dark: where it is drawn, as wide as its lids are open */
  private place(view: PieceHost['view'] | null) {
    for (let i = 0; i < this.pairs.length; i++) {
      const l = this.lights[i];
      if (!l) continue;
      const s = this.at(i), lid = s.lid, alpha = s.alpha;
      if (view) this.drawnAt(i, view, l);
      l.r = EYES.glow * ((this.pairs[i].w ?? EYES.w) / EYES.w) * alpha * (1 - lid);
    }
  }

  step(dt: number, host: PieceHost) {
    for (let i = 0; i < this.pairs.length; i++) eyeStep(this.pairs[i], this.runs[i], dt, host.player.x - this.pairs[i].x);
    this.place(host.view);
  }

  respawn(host: PieceHost) {
    for (let i = 0; i < this.pairs.length; i++) Object.assign(this.runs[i], newEyeRun(this.pairs[i]));
    this.place(host.view);
  }

  draw(ctx: CanvasRenderingContext2D, _layer: PieceLayer, host: PieceHost) {
    const v = host.view, x0 = v.x - 60, x1 = v.x + v.w / v.zoom + 60;
    // (the view has moved since the step: the openings in the dark are put where the pairs are drawn this frame)
    this.place(v);
    for (let i = 0; i < this.pairs.length; i++) {
      const s = this.at(i), lid = s.lid, alpha = s.alpha;
      if (alpha <= 0.01) continue;
      const at = this.drawnAt(i, v, this.spot);
      if (at.x < x0 || at.x > x1) continue;
      drawEyes(ctx, at.x, at.y, this.pairs[i].w ?? EYES.w, lid, alpha * EYES.dim);
    }
  }
}

export const EYES_PIECE: PieceKind = {
  id: 'eyes',
  start(stage) {
    return stage.eyes?.length ? new EyesPiece(stage, stage.eyes) : null;
  },
};
