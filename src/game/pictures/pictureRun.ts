/**
 * pictureRun — THE FRAME ROUND A CARVED PICTURE (ENG-W7DIG): he goes in through a wall in the stage, the stage holds still behind it, the
 * picture fills the screen and plays by its own rules (picture.ts), and he comes out where he stood, with it finished or not. The engine
 * steps and draws the one that is open (engine.ts stepPicture) and gives it one way at a time from the thumb. One frame for every such
 * game: nothing here knows which one is playing. Turned on its side, the phone starts the picture again in its other shape, with what he
 * has finished still finished.
 */
import type { PictureGame, PictureKind, Shape, Way } from './picture.ts';

export const FRAME = {
  /** the picture grows out of its wall and goes back into it over this long, and stays up this long once done (s) */
  grow: 0.45, hold: 1.1,
  /** clear of the screen's edges (css px): upright its top and sides, sideways the same; more at the top under the game's own HUD */
  tall: { top: 66, side: 4, foot: 14 }, wide: { top: 8, side: 62, foot: 8 },
  hud: { tall: 132, wide: 74 },
} as const;
export interface Rect { x: number; y: number; w: number; h: number }

/** the biggest whole-pixel cells a picture gets on a screen, and where it sits */
export function pictureRect(cols: number, rows: number, w: number, h: number, hud: boolean): Rect & { cell: number } {
  const tall = h > w, m = tall ? FRAME.tall : FRAME.wide, top = hud ? (tall ? FRAME.hud.tall : FRAME.hud.wide) : m.top;
  const cell = Math.max(8, Math.floor(Math.min((w - 2 * m.side) / cols, (h - top - m.foot) / rows)));
  return { cell, w: cell * cols, h: cell * rows, x: Math.round((w - cell * cols) / 2), y: Math.round(top + (h - top - m.foot - cell * rows) / 2) };
}

export class PictureRun {
  phase: 'in' | 'play' | 'hold' | 'out' | 'over' = 'in';
  t = 0;
  game: PictureGame;
  /** all that has happened in it, and when (s played): the play log */
  readonly log: Array<{ t: number; what: string }> = [];
  /** seconds he has played it, and how many times the phone was turned */
  played = 0;
  turns = 0;

  constructor(readonly kind: PictureKind, readonly seed: number, public shape: Shape, kept: unknown, private readonly over: (done: boolean, kept: unknown) => void) {
    this.game = kind.make(shape, seed, kept);
  }

  /** the whole screen is the picture's: the stage behind it need not be drawn */
  get full(): boolean { return this.phase === 'play' || this.phase === 'hold'; }

  step(dt: number, way: Way | null, shape: Shape) {
    this.t += dt;
    if (shape !== this.shape && (this.phase === 'in' || this.phase === 'play')) {
      this.shape = shape;
      this.turns++;
      this.game = this.kind.make(shape, this.seed, this.game.keep());
    }
    const go = (p: PictureRun['phase']) => { this.phase = p; this.t = 0; };
    if (this.phase === 'in') { if (this.t >= FRAME.grow) go('play'); }
    else if (this.phase === 'play') {
      this.played += dt;
      for (const what of this.game.step(dt, way)) if (this.log.length < 4000) this.log.push({ t: this.played, what });
      if (this.game.done) go('hold');
      else if (this.game.leaving) go('out');
    } else if (this.phase === 'hold') { if (this.t >= FRAME.hold) go('out'); }
    else if (this.phase === 'out' && this.t >= FRAME.grow) { go('over'); this.over(this.game.done, this.game.keep()); }
  }

  /** draw it on a screen `w` x `h` css px, grown out of its wall's place `wall` (css px) */
  draw(ctx: CanvasRenderingContext2D, w: number, h: number, wall: Rect, hud: boolean) {
    const g = this.game, R = pictureRect(g.cols, g.rows, w, h, hud);
    const e = (v: number) => { const c = Math.max(0, Math.min(1, v)); return c * c * (3 - 2 * c); };
    const u = this.phase === 'in' ? e(this.t / FRAME.grow) : this.phase === 'out' ? 1 - e(this.t / FRAME.grow) : this.phase === 'over' ? 0 : 1;
    ctx.save();
    ctx.globalAlpha = u;
    ctx.fillStyle = '#34343a';
    ctx.fillRect(0, 0, w, h);
    ctx.globalAlpha = 1;
    // (from the wall's own picture, which has the same shape, to the screen's)
    const x = wall.x + (R.x - wall.x) * u, y = wall.y + (R.y - wall.y) * u, cell = (wall.w / g.cols) * (1 - u) + R.cell * u;
    ctx.translate(x, y);
    g.draw(ctx, cell);
    ctx.restore();
  }
}
