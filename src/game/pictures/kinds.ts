/** kinds — every carved picture there is, by its name (a level's row names one: direct/lay.ts Beat.pictures). A new old-style game is one
 *  file of rules, one drawing and one line here; the frame (pictureRun.ts) is not touched for it. */
import { sound } from '../audio.ts';
import type { PictureGame, PictureKind, Shape, Way } from './picture.ts';
import { DigGame, type DigEnd, type DigEvent, type DigKept } from './dig.ts';
import { drawDig } from './digArt.ts';

const DIG_SOUND: Readonly<Record<DigEvent, () => void>> = {
  dig: () => sound.playStep(), seed: () => sound.playFruitPickup(), wobble: () => sound.playRockWarn(), fall: () => {}, land: () => sound.playRock(),
  one: () => sound.playFlowerPickup(4), two: () => sound.playSuperHeart(), rub: () => { sound.playPuzzle('reset'); }, drawn: () => sound.playRespawn(),
  eyes: () => {}, out: () => sound.playCrumble(), carve: () => { sound.playPuzzle('drop'); }, away: () => sound.playWhoosh(), done: () => sound.playShrineUnlocked(),
};
/** the dug carving, finished its own way: the beasts gone, the seeds gathered, or either */
class DigPicture implements PictureGame<DigEvent> {
  readonly game: DigGame;
  constructor(shape: Shape, seed: number, end: DigEnd, kept?: DigKept) { this.game = new DigGame(shape, seed, end, undefined, kept); }
  get cols() { return this.game.cols; }
  get rows() { return this.game.rows; }
  get done() { return this.game.done; }
  get leaving() { return this.game.leaving; }
  keep() { return this.game.keep(); }
  step(dt: number, way: Way | null) { const ev = this.game.step(dt, way); for (const e of ev) DIG_SOUND[e](); return ev; }
  draw(ctx: CanvasRenderingContext2D, cell: number) { drawDig(ctx, this.game, cell); }
}
const dig = (id: string, end: DigEnd): PictureKind => ({ id, make: (shape, seed, kept) => new DigPicture(shape, seed, end, kept as DigKept | undefined) });

export const PICTURE_KINDS: Readonly<Record<string, PictureKind>> = Object.fromEntries([dig('dig', 'beasts'), dig('dig-seeds', 'seeds'), dig('dig-either', 'either')].map((k) => [k.id, k]));
