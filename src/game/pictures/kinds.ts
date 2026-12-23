/** kinds — every carved picture there is, by its name (a level's row names one: direct/lay.ts Beat.pictures). A picture is a RULE with
 *  its layout (here) in a MATERIAL (materials.ts), both named by the row. A new old-style game is one file of rules, one drawing and one line here; the frame (pictureRun.ts) is not touched for it. */
import { sound } from '../audio.ts';
import type { PictureGame, PictureKind, Way } from './picture.ts';
import { DIG_BIG, DIG_SMALL, DigGame, type DigEvent, type DigSpec } from './dig.ts';
import type { Material } from './materials.ts';
import { drawDig } from './digArt.ts';

const DIG_SOUND: Readonly<Record<DigEvent, () => void>> = {
  dig: () => sound.playStep(), seed: () => sound.playFruitPickup(), wobble: () => sound.playRockWarn(), fall: () => {}, land: () => sound.playRock(),
  one: () => sound.playFlowerPickup(4), two: () => sound.playSuperHeart(), rub: () => { sound.playPuzzle('reset'); }, drawn: () => sound.playRespawn(),
  eyes: () => {}, out: () => sound.playCrumble(), wake: () => sound.playCrumble(), carve: () => { sound.playPuzzle('drop'); }, away: () => sound.playWhoosh(), leave: () => {}, done: () => sound.playShrineUnlocked(),
};
class DigPicture implements PictureGame<DigEvent> {
  readonly game: DigGame;
  constructor(spec: DigSpec, seed: number) { this.game = new DigGame(spec, seed); }
  get cols() { return this.game.cols; }
  get rows() { return this.game.rows; }
  get done() { return this.game.done; }
  get squares() { return this.game.squares; }
  step(dt: number, way: Way | null) { const ev = this.game.step(dt, way); for (const e of ev) DIG_SOUND[e](); return ev; }
  draw(ctx: CanvasRenderingContext2D, cell: number, m: Material) { drawDig(ctx, this.game, cell, m); }
}
const dig = (id: string, spec: DigSpec): PictureKind => ({ id, make: (seed) => new DigPicture(spec, seed) });

export const PICTURE_KINDS: Readonly<Record<string, PictureKind>> = Object.fromEntries([
  dig('dig-small', DIG_SMALL), dig('dig', DIG_BIG), dig('dig-seeds', { ...DIG_BIG, end: 'seeds' }), dig('dig-either', { ...DIG_BIG, end: 'either' }),
].map((k) => [k.id, k]));
