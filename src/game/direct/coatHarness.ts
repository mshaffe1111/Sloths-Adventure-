/**
 * 9-6 IN GRAY: "THEY DON'T WANT ME. THEY WANT MY MUD!" (ENG-W9HEAT for the lead, 12-25; reference/design/v2/w9-picks.md; mudCoat.ts, pieces/coatPiece.ts, lay.ts Beat.coat). One question: does a child
 * find by himself that who gets the coat is a step, and is it fun to choose? `window.__play('9-96')` or `?fixture=w96`, DEV only, in no world's list; as one page:
 * python3 tools/testlink/build.py --toy w96. A toy HARNESS (generalitycheck.ts exempts *Harness.ts): it names its id.
 *
 *   1  mud, and one small hump on the way: the coat is gone, and somebody sleeps in it. More mud, and a big hump right under a ledge too high for him: whoever goes on meets him, and he is the step
 *   2  THE TURN: the mud lies before a fork. Below, a small greedy one; above, a way over his head. Only the big one behind both is under the next ledge: the coat has to be carried past the wrong one
 *   3  the hard one, and the real choice: no big one under the ledge. He lies in the middle, under a shelf, a greedy one on each side; hot ground all the way, and the coat dries. Each one that gets
 *      it is one less: who fails has it easier
 *   4  the last: a big one with a small tired one beside him. The coat is handed on. The next is his own, and he is the step
 *   5  up there: a paw, a splash of mud on his head, a cloud
 */
import type { CoatRow } from '../mudCoat.ts';
import type { CoolRow, HotRow } from '../heatGround.ts';
import type { DirectLayout, Floor, Setting } from './lay.ts';

export const COAT_TOY = '9-96';
const F = 2000, UP = 252;
/** the ledges: each too high for his double jump, and a big one's back brings him up */
export const COAT_TOY_ROW = {
  up: UP,
  floors: [{ x0: 0, x1: 1500, y: F }, { x0: 1500, x1: 2760, y: F - UP }, { x0: 2760, x1: 4040, y: F - 2 * UP }, { x0: 4040, x1: 5000, y: F - 3 * UP }, { x0: 5000, x1: 5700, y: F - 4 * UP }].map((f): Floor => ({ ...f, style: 'moss_stone' })),
  /** 3's shelf: from the middle one's back up through it, and over a gap to the ledge */
  fork: { x0: 1905, x1: 2320, y: F - UP - 108 },
  shelf: { x0: 3400, x1: 3850, y: F - 3 * UP },
  coat: {
    puddles: [{ x: 430, w: 130, y: F }, { x: 1105, w: 130, y: F }, { x: 1720, w: 130, y: F - UP }, { x: 2960, w: 130, y: F - 2 * UP }, { x: 4250, w: 130, y: F - 3 * UP }],
    hunters: [
      { x: 800, y: F, who: 'small', left: true }, { x: 1412, y: F, who: 'big', left: true },
      { x: 2110, y: F - UP, who: 'small', left: true }, { x: 2672, y: F - UP, who: 'big', left: true },
      { x: 3275, y: F - 2 * UP, who: 'small', left: true }, { x: 3540, y: F - 2 * UP, who: 'big', left: true }, { x: 3978, y: F - 2 * UP, who: 'small', left: true },
      { x: 4912, y: F - 3 * UP, who: 'big', gives: 4640, left: true },
    ],
    paw: { x: 5240, y: F - 4 * UP },
  } as CoatRow,
  hot: [{ x0: 610, x1: 980, y: F }, { x0: 1190, x1: 1310, y: F }, { x0: 1810, x1: 2440, y: F - UP }, { x0: 3050, x1: 3820, y: F - 2 * UP }, { x0: 4340, x1: 4540, y: F - 3 * UP }] as HotRow[],
  flags: [{ x: 1590, floor: F - UP }, { x: 2850, floor: F - 2 * UP }, { x: 4130, floor: F - 3 * UP }],
  exit: 5520, width: 5700,
} as const;
export function coatToyLayout(_s: Setting): DirectLayout {
  const T = COAT_TOY_ROW;
  // (mud and whoever may sleep: cool places he makes himself, and has learned by the second one)
  const cools: CoolRow[] = [...T.coat.puddles.map((q): CoolRow => ({ kind: 'earth', x: q.x, w: q.w, y: q.y })), ...T.coat.hunters.map((h): CoolRow => ({ kind: 'earth', x: h.x, w: 112, y: h.y }))];
  return {
    width: T.width, height: F + 260, spawn: { x: 150, floor: F }, exit: { x: T.exit, floor: F - 4 * UP }, gray: true,
    beats: [{ name: 'the ash fields', x0: 0, x1: T.width, floors: [...T.floors, { ...T.fork, style: 'moss_stone', thin: 14 }, { ...T.shelf, style: 'moss_stone', thin: 24 }], coat: T.coat, hot: [...T.hot], cools, flags: [...T.flags] }],
  };
}
