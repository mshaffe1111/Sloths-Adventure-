/**
 * pieces/ledgePiece — the LISTENING LEDGES' floor glow (3-4; phrase.ts, ledgeGlow.ts) on the piece hook. A stage that lays listening
 * ledges (GeneratedStage.ledges) gets one: each ledge's floor glows, the width of the ledge, breathing on the stage beat by its index
 * from the stage's bar (PieceHost.bar: the ONE CLOCK), a little brighter on ONE, and steady while he stands on it once its score has
 * shown (phrase.ts scoreShown: the thread piece marks it; a ledge no hum thread names has no score, so it breathes while he stands on it).
 *
 * Drawn on 'glow' (over the dark veil, lighting nothing: a light on the floor in the dark) with ONE picture baked once as the piece
 * starts (a soft oval, a radial gradient made there and never in a frame: PERFORMANCE-RULES §8), added with 'lighter'. It never hurts,
 * holds or moves him. Nothing here names a stage.
 */
import type { GeneratedStage } from '../stageGenerator.ts';
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import type { ListeningLedge } from '../phrase.ts';
import { scoreShown } from '../phrase.ts';
import { LEDGE_GLOW, ledgeGlow } from '../ledgeGlow.ts';

/** the glow's picture: px a side (it is drawn stretched to the ledge's width) and its light at the middle and half way out */
const PIC = { w: 256, h: 64, mid: 'rgba(150, 255, 225, 0.9)', half: 'rgba(90, 230, 200, 0.35)' } as const;
let glowPic: HTMLCanvasElement | null | undefined;
/** the glow's picture, baked once (null where there is no canvas) */
function bakeGlow(): HTMLCanvasElement | null {
  if (glowPic !== undefined) return glowPic;
  if (typeof document === 'undefined') return (glowPic = null);
  const cv = document.createElement('canvas');
  cv.width = PIC.w;
  cv.height = PIC.h;
  const c = cv.getContext('2d');
  if (!c) return (glowPic = null);
  c.setTransform(1, 0, 0, PIC.h / PIC.w, 0, 0);
  const R = PIC.w / 2;
  const g = c.createRadialGradient(R, R, 1, R, R, R);
  g.addColorStop(0, PIC.mid);
  g.addColorStop(0.5, PIC.half);
  g.addColorStop(1, 'rgba(60, 200, 180, 0)');
  c.fillStyle = g;
  c.fillRect(0, 0, PIC.w, PIC.w);
  return (glowPic = cv);
}

/** what a ledge's glow is now: its alpha (for the drawer and the tests' eye) */
const SHOW = new WeakMap<ListeningLedge, number>();
export const ledgeGlowShows = (l: ListeningLedge): number | undefined => SHOW.get(l);

class LedgePiece implements StagePiece {
  readonly kind = 'ledge';
  readonly layers: readonly PieceLayer[] = ['glow'];
  /** the ledges a hum thread names (they have a score to show first) */
  private readonly scored: Set<string>;
  constructor(private readonly stage: GeneratedStage, private readonly ledges: readonly ListeningLedge[]) {
    this.scored = new Set((stage.threads ?? []).map((t) => t.note?.phrase).filter((p): p is string => !!p));
    bakeGlow();
  }

  step(_dt: number, host: PieceHost) {
    const bar = host.bar;
    for (const l of this.ledges) {
      if (!bar) { SHOW.set(l, 0); continue; }
      const on = bar.phrase(l.id).listening;
      // (steady only once a score has shown: a ledge no hum thread names has none, so it breathes on the beat while he stands on it too)
      const steady = on && this.scored.has(l.id) && scoreShown(this.stage, l.id);
      SHOW.set(l, ledgeGlow(host.t, bar.beat, bar.beats, steady));
    }
  }

  draw(ctx: CanvasRenderingContext2D, _layer: PieceLayer, host: PieceHost) {
    const pic = bakeGlow();
    if (!pic) return;
    const v = host.view, x0 = v.x - 100, x1 = v.x + v.w / v.zoom + 100;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const l of this.ledges) {
      if (l.x1 < x0 || l.x0 > x1) continue;
      const a = SHOW.get(l) ?? 0;
      if (a <= 0.01) continue;
      ctx.globalAlpha = a;
      // (in view px: world px less the view's left and top, as every 'glow' piece; its middle a little under the floor's top)
      const w = l.x1 - l.x0 + LEDGE_GLOW.spill * 2;
      ctx.drawImage(pic, l.x0 - LEDGE_GLOW.spill - v.x, l.floor - LEDGE_GLOW.h * 0.6 - v.y, w, LEDGE_GLOW.h);
    }
    ctx.restore();
  }
}

export const LEDGE_PIECE: PieceKind = {
  id: 'ledge',
  start(stage) {
    return stage.ledges?.length ? new LedgePiece(stage, stage.ledges) : null;
  },
};
