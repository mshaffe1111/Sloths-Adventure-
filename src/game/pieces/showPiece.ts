/**
 * pieces/showPiece — DOT SHOWS THE WAY OVER (ENG-42A P7; 4-2 The Falls in World 4's mix: "Dot flies the first gap ahead of him to show
 * where it lands, once"): at each spot the stage lays (GeneratedStage.shows, from direct/lay.ts Beat.shows), the first time he stands at
 * it on this visit, she flies from by his head across to where he will land (`to`: over its floor), hovers there a moment, and flies back
 * to him. No words, no hold, no hit box: play goes on while she flies. A respawn never shows it again.
 * She is drawn on the stage (dotSprite.ts, her flying frames, a faint trail as 4-3's knot flight has), and the guide draws no second Dot
 * while she is out (`dotLight`: DotLight.held, as pieces/clawPiece.ts).
 * No stage id, world number, seed or x of its own: all of it from the stage's data.
 */
import type { PieceKind, PieceHost, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import type { GeneratedStage } from '../stageGenerator.ts';
import type { DotLight } from '../dotLight.ts';
import { drawDotFrame, flyFrame, warmDot } from '../dotSprite.ts';

/** a spot she shows the way from: where he stands (x, his feet's floor) and where he will land (x, its floor) */
export interface ShowSpot { x: number; floor: number; to: { x: number; floor: number } }

/**
 * the flight's numbers: out to the landing (s), hovering over it (s), back to him (s); how near his spot counts as there (px across, px of
 * his feet over its floor); her height over his feet by his head and over the landing's floor (px); the arc's rise over the straight line
 * (px); her drawn size (dotSprite.ts scale, as the knot flight's); the room the view keeps round him and the landing while she is out (px)
 */
export const SHOW = { out: 1.2, hover: 0.8, back: 1.0, near: 60, feet: 30, head: 92, over: 70, arc: 70, k: 0.6, room: 60 } as const;

const smooth = (u: number) => u * u * (3 - 2 * u);

/** where she is `since` s into a show from his head at (hx, hy) (null: she is back with him), and the way she faces */
export function showAt(s: ShowSpot, hx: number, hy: number, since: number): { x: number; y: number; face: -1 | 1 } | null {
  if (!(since >= 0) || since >= SHOW.out + SHOW.hover + SHOW.back) return null;
  const lx = s.to.x, ly = s.to.floor - SHOW.over;
  const face: -1 | 1 = lx >= hx ? 1 : -1;
  if (since < SHOW.out) {
    const e = smooth(since / SHOW.out);
    return { x: hx + (lx - hx) * e, y: hy + (ly - hy) * e - SHOW.arc * Math.sin(e * Math.PI), face };
  }
  if (since < SHOW.out + SHOW.hover) return { x: lx, y: ly + Math.sin((since - SHOW.out) * 7) * 3, face };
  const e = smooth((since - SHOW.out - SHOW.hover) / SHOW.back);
  return { x: lx + (hx - lx) * e, y: ly + (hy - ly) * e - SHOW.arc * Math.sin(e * Math.PI), face: face === 1 ? -1 : 1 };
}

class ShowPiece implements StagePiece {
  readonly kind = 'show';
  readonly layers: readonly PieceLayer[] = ['front'];
  /** each spot's start (game time), NaN until it is shown; the tests read it */
  readonly at: number[];
  /** where she is now (null: with him) */
  dot: { x: number; y: number; face: -1 | 1 } | null = null;
  private trail: Array<{ x: number; y: number }> = [];

  constructor(private readonly spots: readonly ShowSpot[]) {
    warmDot();
    this.at = spots.map(() => NaN);
  }

  step(_dt: number, host: PieceHost): void {
    const p = host.player;
    // (he may come to the next spot while she is still out from the last: she flies the new one, and `to` is that one's landing, for the view)
    let dot: ShowPiece['dot'] = null, to: ShowSpot['to'] | null = null;
    for (let i = 0; i < this.spots.length; i++) {
      const s = this.spots[i];
      if (Number.isNaN(this.at[i]) && Math.abs(p.x - s.x) <= SHOW.near && Math.abs(p.y - s.floor) <= SHOW.feet) this.at[i] = host.t;
      const d = showAt(s, p.x, p.y - SHOW.head, host.t - this.at[i]);
      if (d) { dot = d; to = s.to; }
    }
    this.dot = dot;
    if (dot) this.trail = [{ x: dot.x, y: dot.y }, ...this.trail].slice(0, 5);
    // (the view takes in him and her landing while she is out: upright, a landing 430 px ahead was off the screen and her flight showed
    //  nothing, ENG-42A's stills. The engine eases wider as far as a readable Pokey allows, and back once she is home)
    if (to) host.frame({ x0: Math.min(p.x, to.x) - SHOW.room, x1: Math.max(p.x, to.x) + SHOW.room, y0: Math.min(p.y, to.floor) - SHOW.head - SHOW.room, y1: Math.max(p.y, to.floor) + 10 });
    else this.trail = [];
  }

  draw(ctx: CanvasRenderingContext2D, _layer: PieceLayer, host: PieceHost): void {
    const d = this.dot;
    if (!d) return;
    // (soft glows along her path, fading behind her: the flight reads, with no drawn line)
    ctx.save();
    ctx.fillStyle = '#a7f3d0';
    this.trail.slice(1).forEach((q, i) => {
      ctx.globalAlpha = 0.35 * (1 - i / 4);
      ctx.beginPath();
      ctx.arc(q.x, q.y, 5 - i, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();
    if (!drawDotFrame(ctx, flyFrame(host.t), d.x, d.y, SHOW.k, d.face)) {
      ctx.fillStyle = '#10b981';
      ctx.beginPath();
      ctx.arc(d.x, d.y, 11, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  dotLight(_host: PieceHost, out: DotLight): void {
    if (!this.dot) return;
    out.on = true;
    out.held = true;
    out.x = this.dot.x;
    out.y = this.dot.y;
  }
}

export const SHOW_PIECE: PieceKind = {
  id: 'show',
  start(stage: GeneratedStage): StagePiece | null {
    return stage.shows?.length ? new ShowPiece(stage.shows) : null;
  },
};
