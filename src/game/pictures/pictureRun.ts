/**
 * pictureRun — THE FRAME ROUND A CARVED PICTURE (ENG-W7DIG): he goes in through a wall in the stage, the stage holds still behind it, the
 * picture fills the screen and plays by its own rules (picture.ts), and he comes out where he stood, with it finished or not. The engine
 * steps and draws the one that is open (engine.ts stepPicture) and gives it one way at a time from the thumb. One frame for every such
 * game: nothing here knows which one is playing. It is the same square picture both ways up: turned, only its place moves.
 */
import { isLean } from '../lean.ts'; // (ENG-LIGHT)
import type { Material } from './materials.ts';
import type { PictureGame, PictureLook, Way } from './picture.ts';

export const FRAME = {
  /** the picture grows out of its wall and goes back into it over this long, and stays up this long once done (s) */
  grow: 0.45, hold: 1.1,
  /** HE LEAPS IN (READ-1 did not know which one was him; the lead, 12-23): from where he stands in the hall, as big as he is there (px), into his square and small, so long (s), so high over the
   *  straight way (css px), while the light goes from the one in the hall */
  leap: 0.75, him: 96, arc: 46,
  /** one that `stays` is handed over this long after it is done (s) */
  handed: 0.4,
  /** how dark the stage lies under it, round the picture (0 to 1) */
  dim: 0.72,
  /** upright he stands whole in the hall under it: the floor he is on comes this far below the picture (world px, over his head and ears) */
  under: 122,
  /** clear of the screen's edges (css px). Upright it sits right under the hearts (`hud`: where they are shown) and the foot of the screen, at
   *  least this much of it and no more than a share of a short phone, is his thumb's; sideways the hearts and the thumb are beside it */
  tall: { top: 66, hud: 132, side: 4, foot: 240, share: 0.3 }, wide: { top: 8, foot: 8, side: 120 },
} as const;
export interface Rect { x: number; y: number; w: number; h: number }

/** the biggest whole-pixel cells a picture gets on a screen, and where it sits */
export function pictureRect(cols: number, rows: number, w: number, h: number, hud: boolean): Rect & { cell: number } {
  const T = FRAME.tall, W = FRAME.wide, tall = h > w, top = tall ? (hud ? T.hud : T.top) : W.top;
  const cell = Math.max(8, Math.floor(tall ? Math.min((w - 2 * T.side) / cols, (h - top - Math.min(T.foot, h * T.share)) / rows) : Math.min((w - 2 * W.side) / cols, (h - top - W.foot) / rows)));
  return { cell, w: cell * cols, h: cell * rows, x: Math.round((w - cell * cols) / 2), y: tall ? top : Math.round((h - cell * rows) / 2) };
}

export class PictureRun {
  phase: 'in' | 'play' | 'hold' | 'out' | 'over' = 'in';
  t = 0;
  /** all that has happened in it, and when (s played): the play log */
  readonly log: Array<{ t: number; what: string }> = [];
  /** seconds he has played it */
  played = 0;

  /** the hearts were shown over it as it was last drawn */
  private hud = false;
  /** `stays`: finished, it does not go back into its wall: something out there goes on with it (`look`) */
  constructor(readonly game: PictureGame, readonly material: Material, private readonly over: () => void, private readonly stays = false) {}
  /** itself as it stands, for whoever goes on with it */
  look(): PictureLook {
    const g = this.game, m = this.material, hud = this.hud;
    return {
      round: m.round, rect: (w, h) => pictureRect(g.cols, g.rows, w, h, hud),
      world: (ctx, w, h) => this.world(ctx, w, h), free: () => { const b = this.kept; this.kept = null; if (b && 'width' in b.cv) (b.cv as HTMLCanvasElement).width = (b.cv as HTMLCanvasElement).height = 0; },
      draw: (ctx, x, y, w, h, show) => { ctx.save(); ctx.translate(x, y); ctx.scale(w / g.cols, h / g.rows); g.draw(ctx, 1, m, show); ctx.restore(); },
      piece: g.drawPiece && ((ctx, q, x, y, w, h) => { ctx.save(); ctx.translate(x, y); ctx.scale(w, h); g.drawPiece!(ctx, q, m); ctx.restore(); }),
      ...(g.found ? { found: g.found } : {}),
      him: g.drawHim && ((ctx, at, whole, rubbing) => g.drawHim!(ctx, m, at, whole, rubbing)),
    };
  }

  /** a rule that can draw him alone has him leap in */
  private get leaps(): boolean { return !!this.game.drawHim && !!this.game.place; }
  /** the whole screen is the picture's: the stage behind it need not be drawn */
  get full(): boolean { return this.phase === 'play' || this.phase === 'hold'; }

  step(dt: number, way: Way | null, tap = false) {
    this.t += dt;
    const go = (p: PictureRun['phase']) => { this.phase = p; this.t = 0; };
    if (this.phase === 'in') { if (this.t >= (this.leaps ? FRAME.leap : FRAME.grow)) go('play'); }
    else if (this.phase === 'play') {
      this.played += dt;
      if (tap) this.game.tap?.();
      const said = this.game.step(dt, way);
      for (const what of said) if (this.log.length < 4000) this.log.push({ t: this.played, what });
      if (this.game.done) go('hold');
      else if (said.includes('leave')) go('out');
    } else if (this.phase === 'hold') { if (this.t >= (this.stays ? FRAME.handed : FRAME.hold)) { if (this.stays) { go('over'); this.over(); } else go('out'); } }
    else if (this.phase === 'out' && this.t >= FRAME.grow) { go('over'); this.over(); }
  }

  /** the stage round it as it was drawn last, for whoever takes the picture over (`stays`) */
  private kept: { cv: CanvasImageSource; w: number; h: number; down: number } | null = null;
  /** is its kept stage somebody else's now, to give back (PictureLook.free) */
  get lent(): boolean { return this.stays && this.game.done; }
  private world(ctx: CanvasRenderingContext2D, w: number, h: number): boolean {
    const k = this.kept, was = ctx.globalAlpha;
    if (!k || Math.abs(k.w - w) > 1 || Math.abs(k.h - h) > 1) return false;
    this.stood(ctx, k.cv, w, h, k.down);
    ctx.globalAlpha = was * FRAME.dim; ctx.fillStyle = this.material.round; ctx.fillRect(0, 0, w, h); ctx.globalAlpha = was;
    return true;
  }
  /** the stage as it stood, slid `down`; what that leaves bare at the top is the hall's own wall */
  private stood(ctx: CanvasRenderingContext2D, from: CanvasImageSource, w: number, h: number, down: number) {
    if (isLean()) {
      // (a small soft picture enlarged: plain smoothing, plainDraw.ts; and of the one that lies under, only what the other leaves bare at the top. 16 of a carving's 22 ms)
      const fine = ctx.imageSmoothingQuality, cv = from as HTMLCanvasElement, top = Math.min(h, down + 2);
      ctx.imageSmoothingQuality = 'low';
      if (down > 0) ctx.drawImage(cv, 0, 0, cv.width, (top * cv.height) / h, 0, 0, w, top);
      ctx.drawImage(cv, 0, down, w, h);
      ctx.imageSmoothingQuality = fine;
    } else {
      ctx.drawImage(from, 0, 0, w, h);
      if (down > 0) ctx.drawImage(from, 0, down, w, h);
    }
  }

  /** draw it on a screen `w` x `h` css px, grown out of its wall's place `wall` (css px) */
  draw(ctx: CanvasRenderingContext2D, w: number, h: number, wall: Rect, hud: boolean, back: { cv: CanvasImageSource; /** where he stands on the screen (css px), and the stage's scale */ feet: number; x?: number; z: number } | null = null) {
    this.hud = hud;
    const g = this.game, R = pictureRect(g.cols, g.rows, w, h, hud);
    const e = (v: number) => { const c = Math.max(0, Math.min(1, v)); return c * c * (3 - 2 * c); };
    const u = this.phase === 'in' ? e(this.t / FRAME.grow) : this.phase === 'out' ? 1 - e(this.t / FRAME.grow) : this.phase === 'over' ? 0 : 1;
    ctx.save();
    // (the hall he stands in goes on round it, dimmed: `back`, the stage as it stood. It slides down as the picture grows, so that he stands
    //  whole under it and is not cut off at the neck; what that leaves bare at the top is the hall's own wall.)
    if (back) {
      const down = h > w ? Math.max(0, R.y + R.h + FRAME.under * back.z - back.feet) * u : 0;
      this.stood(ctx, back.cv, w, h, down);
      if (u === 1) this.kept = { cv: back.cv, w, h, down };
    }
    ctx.globalAlpha = u * FRAME.dim;
    ctx.fillStyle = this.material.round;
    const leap = this.phase === 'in' && this.leaps && back?.x !== undefined ? e(this.t / FRAME.leap) : 1, down = back && h > w ? Math.max(0, R.y + R.h + FRAME.under * back.z - back.feet) * u : 0;
    const big = back && { x: back.x ?? 0, y: back.feet + down - FRAME.him * 0.44 * back.z, s: FRAME.him * back.z };
    // (it goes dark round him first, and over him last)
    ctx.beginPath(); ctx.rect(0, 0, w, h);
    if (leap < 1) { const r = big!.s * 0.85 * (1 - leap); ctx.moveTo(big!.x + r, big!.y); ctx.arc(big!.x, big!.y, r, 0, Math.PI * 2); }
    ctx.fill('evenodd');
    ctx.globalAlpha = 1;
    // (from the wall's own picture, which has the same shape, to the screen's)
    const x = wall.x + (R.x - wall.x) * u, y = wall.y + (R.y - wall.y) * u, cell = (wall.w / g.cols) * (1 - u) + R.cell * u;
    ctx.translate(x, y);
    if (leap >= 1) { g.draw(ctx, cell, this.material); ctx.restore(); return; }
    // (himself on his way, from the big one to the little one)
    g.draw(ctx, cell, this.material, { since: () => -1, wide: 1 });
    ctx.restore();
    const to = g.place!(), a = x + to.x * cell, b = y + to.y * cell, s = big!.s + (cell - big!.s) * leap;
    ctx.save();
    ctx.translate(big!.x + (a - big!.x) * leap, big!.y + (b - big!.y) * leap - Math.sin(Math.PI * leap) * FRAME.arc);
    ctx.scale(s, s);
    g.drawHim!(ctx, this.material, { x: 0, y: 0 }, 1, false);
    ctx.restore();
  }
}
