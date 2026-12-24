/**
 * picture — A CARVED PICTURE THAT PLAYS (ENG-W7DIG): one screen with its own small rules, which he goes into through a wall. This is what
 * every such game is to the frame that runs it: a grid, one way at a time from the thumb, a step and a drawing. A game knows nothing of
 * him, the stage, the engine or a world; the frame knows nothing of a game's rules.
 */
import type { Material } from './materials.ts';

export type Way = 'left' | 'right' | 'up' | 'down';
export const WAYS: readonly Way[] = ['left', 'right', 'up', 'down'];
export const DX: Readonly<Record<Way, number>> = { left: -1, right: 1, up: 0, down: 0 };
export const DY: Readonly<Record<Way, number>> = { left: 0, right: 0, up: -1, down: 1 };
export const BACK: Readonly<Record<Way, Way>> = { left: 'right', right: 'left', up: 'down', down: 'up' };

/** a square of a picture's grid */
export interface Square { x: number; y: number; /** the one thing of its kind that lay there (dig.ts `r`), not a seed */ prize?: true }

/** every picture is one board, the same however the phone is held: turned, only its frame moves. It is this many squares wide, and as many high; one alone is lower (dig.ts DIG_SHORT, the lead, 12-23) */
export const BOARD = 9;

/** a picture that falls in on the stage (pieces/dugHallPiece.ts): he is not in it, `since`: how long a column has been gone (s), under 0 while it stands */
export interface PictureShow { since(x: number): number; /** how much wider than high a square of it is drawn: what stands in it keeps its own shape */ wide: number }
export interface PictureGame<E extends string = string> {
  readonly cols: number;
  readonly rows: number;
  /** the picture is finished */
  readonly done: boolean;
  /** what it hands to the stage outside, the same for every rule: the squares, in order (a dig: each one he dug) */
  readonly squares: readonly Square[];
  /** what he has dug up in it so far, by square (PictureLook.found) */
  readonly found?: readonly Square[];
  /** one fixed step: `way` is where the thumb says to go now (null: nowhere). What happened, for the sounds and the log; 'leave' is his
   *  asking to go out by the edge he came in at. Gone back into, it goes on from where he left it */
  step(dt: number, way: Way | null): readonly E[];
  /** moments that have come in it: a line of the stage's may wait on them, and goes once he is out (pieces/picturePiece.ts) */
  readonly moments?: readonly string[];
  /** he tapped, just before this step; a rule that has nothing for it leaves it out */
  tap?(): void;
  /** draw it whole, a cell `cell` px a side, its top left at 0, 0, in its material. */
  draw(ctx: CanvasRenderingContext2D, cell: number, m: Material, show?: PictureShow): void;
  /** the ground of one square with its piece of the carving on it, the square one px (what breaks off carries it) */
  drawPiece?(ctx: CanvasRenderingContext2D, q: Square, m: Material): void;
  /** the middle of him in it, in cells: where he leaps to as it opens (pictureRun.ts) */
  place?(): { x: number; y: number };
  /** him alone, a cell one px: where he is, or `at` (his middle); `whole` and `rubbing` as he is rubbed out and drawn again */
  drawHim?(ctx: CanvasRenderingContext2D, m: Material, at: { x: number; y: number } | null, whole: number, rubbing: boolean): void;
}
/** a finished picture as whatever takes its squares may go on drawing it (the hall that falls, pieces/dugHallPiece.ts): where it stood on a screen this
 *  big (css px), itself drawn into any place and shape, and how the stage was dimmed round it */
export interface PictureLook {
  rect(w: number, h: number): { x: number; y: number; w: number; h: number };
  draw(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, show?: PictureShow): void;
  /** one square of it broken off: its ground, and its piece of the carving */
  piece?(ctx: CanvasRenderingContext2D, q: Square, x: number, y: number, w: number, h: number): void;
  /** him alone (PictureGame.drawHim), whoever asks sets the place and the size */
  him?(ctx: CanvasRenderingContext2D, at: { x: number; y: number } | null, whole: number, rubbing: boolean): void;
  round: string;
  /** the stage as it stood behind it, dimmed, just as it lay round the picture: it stays there while what he dug falls (7-6; the lead, 12-24: one flat slate took its place). False: not kept for a screen this size */
  world?(ctx: CanvasRenderingContext2D, w: number, h: number): boolean;
  /** he is out again: its memory is given back */
  free?(): void;
  /** what he dug up in it, by square: out in the hall each lies where it lay (dugHallPiece.ts) */
  found?: readonly Square[];
}
/** a thing that stands on the picture's top line, or nothing */
export type Stand = 'petal' | 'heart' | null;
/** a kind of picture: a rule with its layout */
export interface PictureKind {
  readonly id: string;
  /** `stands`: what stands on the place it is a picture of, column by column, for a picture that shows it */
  make(seed: number, stands?: readonly Stand[]): PictureGame;
}

/** a small random of its own, so a picture plays the same from the same seed */
export function dice(seed: number): () => number {
  let r = (seed * 7919 + 17) >>> 0;
  return () => (r = (Math.imul(r, 1664525) + 1013904223) >>> 0) / 4294967296;
}
