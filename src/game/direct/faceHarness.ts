/**
 * THREE FACE STONES AND ONE BREATH on one toy row (ENG-W7FACE; faceStone.ts, pieces/facePiece.ts, direct/lay.ts Beat.faces):
 * `window.__play('7-80')` or `?fixture=faces`, DEV only; in no world's list. A toy HARNESS (generalitycheck.ts exempts *Harness.ts): it
 * names its id. On World 7's own config (7-1's look), its stones gray and code-drawn. Plain floor under all of it, no fall, no words.
 *
 *   1 'under his feet'   the slab he stands on has the face: a breath, and it lifts him 230 px (his double jump is 184) to a ledge
 */
import type { DirectLayout, Setting } from './lay.ts';

export const FACE_TOY = '7-80';
const F = 900;
export const FACE_ROW = {
  width: 2000, height: 1300, spawn: 200, floor: F, exit: 1800,
  /** 1: the slab's middle; the ledge it lifts him to starts at its far edge, this high */
  one: { x: 640, rise: 230, ledge: 420 },
} as const;

export function faceToyLayout(_s: Setting): DirectLayout {
  const T = FACE_ROW, one = T.one, wall = one.x + 60;
  return {
    width: T.width, height: T.height, spawn: { x: T.spawn, floor: F }, exit: { x: T.exit, floor: F }, gray: true,
    beats: [{
      name: '1 under his feet', x0: 0, x1: T.width,
      floors: [{ x0: 0, x1: T.width, y: F, style: 'moss_stone' }, { x0: wall, x1: wall + one.ledge, y: F - one.rise, thin: one.rise, style: 'moss_stone' }],
      faces: [{ x: one.x, floor: F, rise: one.rise }],
    }],
  };
}
