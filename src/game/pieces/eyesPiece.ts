/**
 * pieces/eyesPiece — the AMBER EYE PAIRS of a stage on the piece hook (eyes.ts; W3-KIT K4; direct/lay.ts lays them). Scenery far back:
 * drawn on 'under' (behind the ground and every platform), each pair resting, blinking on its own count, and sliding away into the dark
 * when he comes near. No hit box: it never hurts him, never sees him and nothing reads it. In a dark zone a pair opens its own small
 * light as its lids open (zones.ts lights, `far`: the dark shows the eyes; the light never lights HIM, so a prowler's 'lit = seen' and
 * the bots' lit landings do not change by a pixel). A respawn puts every pair back as it started.
 *
 * The picture is the catalog's w3-props#catEyes (w3Art.ts), open; half and shut are a lid drawn over each eye in the fur's own dark
 * (one path, no clip). Until the sheet has loaded: two amber eyes drawn in code, the same lids.
 */
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import type { GeneratedStage } from '../stageGenerator.ts';
import type { Zone } from '../zones.ts';
import { EYES, eyeShow, eyeStep, newEyeRun, type EyePair, type EyeRun, type EyeShow } from '../eyes.ts';
import { drawW3Piece, w3Height } from '../w3Art.ts';

type Light = NonNullable<Zone['lights']>[number];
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

  constructor(stage: GeneratedStage, readonly pairs: readonly EyePair[]) {
    const zones = (stage.zones ?? []).filter((z) => z.kind === 'dark');
    for (const z of zones) if (z.lights) z.lights = z.lights.filter((l) => !OURS.has(l));
    this.runs = pairs.map(newEyeRun);
    this.lights = pairs.map((e) => {
      const z = zones.find((q) => e.x >= q.x0 && e.x <= q.x1 && e.y >= q.top && e.y <= q.bottom);
      if (!z) return null;
      const l: Light = { x: e.x, y: e.y, r: 0, far: true };
      OURS.add(l);
      (z.lights ??= []).push(l);
      return l;
    });
    this.place();
  }

  /** what pair `i` shows now (the tests and the pictures read it) */
  at(i: number): EyeShow {
    return eyeShow(this.pairs[i], this.runs[i], this.show);
  }

  private place() {
    for (let i = 0; i < this.pairs.length; i++) {
      const l = this.lights[i];
      if (!l) continue;
      const s = this.at(i);
      l.x = s.x;
      l.y = s.y;
      l.r = EYES.glow * ((this.pairs[i].w ?? EYES.w) / EYES.w) * s.alpha * (1 - s.lid);
    }
  }

  step(dt: number, host: PieceHost) {
    for (let i = 0; i < this.pairs.length; i++) eyeStep(this.pairs[i], this.runs[i], dt, host.player.x - this.pairs[i].x);
    this.place();
  }

  respawn() {
    for (let i = 0; i < this.pairs.length; i++) Object.assign(this.runs[i], newEyeRun(this.pairs[i]));
    this.place();
  }

  draw(ctx: CanvasRenderingContext2D, _layer: PieceLayer, host: PieceHost) {
    const v = host.view, x0 = v.x - 120, x1 = v.x + v.w / v.zoom + 120;
    for (let i = 0; i < this.pairs.length; i++) {
      const s = this.at(i);
      if (s.x < x0 || s.x > x1) continue;
      drawEyes(ctx, s.x, s.y, this.pairs[i].w ?? EYES.w, s.lid, s.alpha);
    }
  }
}

export const EYES_PIECE: PieceKind = {
  id: 'eyes',
  start(stage) {
    return stage.eyes?.length ? new EyesPiece(stage, stage.eyes) : null;
  },
};
