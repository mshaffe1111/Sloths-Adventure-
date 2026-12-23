/**
 * picture — A CARVED PICTURE THAT PLAYS (ENG-W7DIG): one screen with its own small rules, which he goes into through a wall. This is what
 * every such game is to the frame that runs it: a grid, one way at a time from the thumb, a step and a drawing. A game knows nothing of
 * him, the stage, the engine or a world; the frame knows nothing of a game's rules.
 */
export type Way = 'left' | 'right' | 'up' | 'down';
export const WAYS: readonly Way[] = ['left', 'right', 'up', 'down'];
export const DX: Readonly<Record<Way, number>> = { left: -1, right: 1, up: 0, down: 0 };
export const DY: Readonly<Record<Way, number>> = { left: 0, right: 0, up: -1, down: 1 };
export const BACK: Readonly<Record<Way, Way>> = { left: 'right', right: 'left', up: 'down', down: 'up' };

/** the two ways a phone is held: a picture is laid out for each */
export type Shape = 'tall' | 'wide';

export interface PictureGame<E extends string = string> {
  readonly cols: number;
  readonly rows: number;
  /** the picture is finished */
  readonly done: boolean;
  /** one fixed step: `way` is where the thumb says to go now (null: nowhere). What happened, for the sounds and the log */
  step(dt: number, way: Way | null): readonly E[];
  /** what he has finished in it, kept when it is drawn again (the phone turned, he went out and came back) */
  keep(): unknown;
  /** he has asked to go out by the edge he came in at */
  readonly leaving: boolean;
  /** draw it whole, a cell `cell` px a side, its top left at 0, 0 */
  draw(ctx: CanvasRenderingContext2D, cell: number): void;
}
/** a kind of picture: made new each time he goes in, and again when the phone is turned */
export interface PictureKind {
  readonly id: string;
  make(shape: Shape, seed: number, kept?: unknown): PictureGame;
}

/** a small random of its own, so a picture plays the same from the same seed */
export function dice(seed: number): () => number {
  let r = (seed * 7919 + 17) >>> 0;
  return () => (r = (Math.imul(r, 1664525) + 1013904223) >>> 0) / 4294967296;
}
