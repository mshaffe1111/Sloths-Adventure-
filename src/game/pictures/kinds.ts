/** kinds — every carved picture there is, by its name (a level's row names one: direct/lay.ts Beat.pictures). A picture is a RULE with
 *  its layout (here) in a MATERIAL (materials.ts), both named by the row. A new old-style game is one file of rules, one drawing and one line here; the frame (pictureRun.ts) is not touched for it. */
import { sound } from '../audio.ts';
import type { PictureGame, PictureKind, PictureShow, Square, Stand, Way } from './picture.ts';
import { DIG_DEEP, DIG_FIRST, DIG_SECOND, DIG_SHORT, DigGame, type DigEvent, type DigSpec } from './dig.ts';
import { MATERIALS, type Material } from './materials.ts';
import { loadCross, putHim } from './crossPaint.ts'; // [ENG-W6MUD]
import { drawDig, drawDigPiece } from './digArt.ts';
import { drawHim } from './himArt.ts';
import { CROSS_FIRST, CROSS_WATER, CrossGame, easier, type CrossEvent, type CrossSpec } from './cross.ts';
import { drawCross } from './crossArt.ts';

const DIG_SOUND: Readonly<Record<DigEvent, () => void>> = {
  dig: () => sound.playStep(), seed: () => sound.playFruitPickup(), wobble: () => sound.playKnock(), fall: () => {}, land: () => sound.playKnock(),
  one: () => sound.playFlowerPickup(4), two: () => sound.playSuperHeart(), rub: () => { sound.playPuzzle('reset'); }, drawn: () => sound.playRespawn(),
  eyes: () => {}, out: () => sound.playCrumble(), wake: () => sound.playCrumble(), carve: () => { sound.playPuzzle('drop'); }, away: () => sound.playWhoosh(), leave: () => {}, done: () => sound.playShrineUnlocked(),
  face: () => sound.playStoneHears(), bump: () => sound.playKnock(), call: () => sound.playFruitWhistle(0.3), tired: () => {},
};
class DigPicture implements PictureGame<DigEvent> {
  readonly game: DigGame;
  constructor(spec: DigSpec, seed: number, stands?: readonly Stand[]) { this.game = new DigGame(spec, seed, stands); }
  get cols() { return this.game.cols; }
  get rows() { return this.game.rows; }
  get done() { return this.game.done; }
  get squares() { return this.game.squares; }
  get found() { return this.game.seeds.filter((q) => q.got).map((q) => ({ x: q.x, y: q.y, ...(q.prize ? { prize: true as const } : {}) })); }
  get moments() { return this.game.moments; }
  place() { return { x: this.game.him.x + 0.5, y: this.game.him.y + 0.5 }; }
  step(dt: number, way: Way | null) { const ev = this.game.step(dt, way); for (const e of ev) DIG_SOUND[e](); return ev; }
  tap() { this.game.call(); }
  draw(ctx: CanvasRenderingContext2D, cell: number, m: Material, show?: PictureShow) { drawDig(ctx, this.game, cell, m, show); }
  drawPiece(ctx: CanvasRenderingContext2D, q: Square, m: Material) { drawDigPiece(ctx, this.game, q, m); }
  drawHim(ctx: CanvasRenderingContext2D, m: Material, at: { x: number; y: number } | null, whole: number, rubbing: boolean) {
    const h = this.game.him;
    // [ENG-W6MUD] (on carved stone it is himself, as on the board: on his way into the picture he was a toy made of dots)
    if (m === MATERIALS.stone && loadCross()) {
      const x = at ? at.x : h.x + 0.5, y = at ? at.y : h.y + 0.5, was = ctx.globalAlpha; putHim(ctx, x, y, false, false, 0, whole);
      if (rubbing) { ctx.fillStyle = '#d8ccb0'; for (let i = 0; i < 6; i++) { ctx.globalAlpha = was * 0.7 * whole; ctx.beginPath(); ctx.arc(x + Math.cos(i * 2.1) * 0.5, y + 0.6 - 1.2 * whole + Math.sin(i * 3.3) * 0.14, 0.13, 0, Math.PI * 2); ctx.fill(); } ctx.globalAlpha = was; }
      return;
    }
    drawHim(ctx, { x: at ? at.x : h.x + 0.5, y: at ? at.y : h.y + 0.5, facing: 'right', moving: false, t: this.game.t, whole, rubbing, faint: false }, m);
  }
}

const CROSS_SOUND: Readonly<Record<CrossEvent, () => void>> = {
  hop: () => sound.playStep(), bump: () => { sound.playPuzzle('click'); }, step: () => {}, splash: () => sound.playSplash(), sink: () => {}, polite: () => sound.playStoneHears(), turns: () => sound.playKnock(), chip: () => { sound.playPuzzle('reset'); }, drawn: () => sound.playRespawn(), seat: () => sound.playFlowerPickup(4), next: () => sound.playFruitPickup(),
  'put-out': () => sound.playWhoosh(), leave: () => {}, done: () => sound.playShrineUnlocked(),
};
class CrossPicture implements PictureGame<CrossEvent> {
  readonly game: CrossGame;
  constructor(spec: CrossSpec, seed: number) { this.game = new CrossGame(spec, seed); }
  get cols() { return this.game.cols; }
  get rows() { return this.game.rows; }
  get done() { return this.game.done; }
  get squares() { return this.game.squares; }
  step(dt: number, way: Way | null) { const ev = this.game.step(dt, way); for (const e of ev) CROSS_SOUND[e](); return ev; }
  draw(ctx: CanvasRenderingContext2D, cell: number, m: Material) { drawCross(ctx, this.game, cell, m); }
}

const cross = (id: string, spec: CrossSpec): PictureKind => ({ id, make: (seed) => new CrossPicture(spec, seed) });
const dig = (id: string, spec: DigSpec): PictureKind => ({ id, make: (seed, stands) => new DigPicture(spec, seed, stands) });

export const PICTURE_KINDS: Readonly<Record<string, PictureKind>> = Object.fromEntries([
  dig('dig', DIG_FIRST), dig('dig-short', DIG_SHORT), dig('dig-second', DIG_SECOND), dig('dig-deep', DIG_DEEP),
  cross('cross', CROSS_FIRST), cross('cross-easy', easier(CROSS_FIRST)), cross('cross-water', CROSS_WATER), cross('cross-water-easy', easier(CROSS_WATER)),
].map((k) => [k.id, k]));
