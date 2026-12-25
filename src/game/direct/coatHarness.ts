/**
 * 9-6 IN GRAY: "THEY DON'T WANT ME. THEY WANT MY MUD!" (ENG-W9HEAT for the lead, 12-25; reference/design/v2/w9-picks.md; mudCoat.ts, pieces/coatPiece.ts, lay.ts Beat.coat). One question: does a child
 * find by himself that who gets the coat is a step, and is it fun to choose? `window.__play('9-96')` or `?fixture=w96`, DEV only, in no world's list; as one page:
 * python3 tools/testlink/build.py --toy w96. A toy HARNESS (generalitycheck.ts exempts *Harness.ts): it names its id.
 *
 *   1  mud, hot ground, and a big one under a ledge too high for him: he has no coat, scratches his ear and looks sideways. Pokey stands still beside him, and gives. He sleeps, and is the step
 *   2  mud, and a greedy little one on the way to the next big one: a hop goes over him, and that hop is the game now, for somebody else needs the coat
 *   3  THE CHOICE: two big ones. The first sits under a shelf: from his back up on to it, and over, high and short, with petals. The other sits under the ledge, past more mud, hot ground and a greedy
 *      little one: low and long. Whoever gets none looks after him
 *   4  a big one, and beside him a small one, too tired. He gives his coat on (or Pokey gave it to the small one himself). The next is his, and he is the step
 *   5  up there: a paw, a splash of mud on his head, a cloud
 */
import type { CoatRow } from '../mudCoat.ts';
import type { CoolRow, HotRow } from '../heatGround.ts';
import type { DirectLayout, Floor, Setting } from './lay.ts';

export const COAT_TOY = '9-96';
const F = 2000, UP = 222;
/** each place, from its left end: how long; its mud; who sits and who grabs; what is hot. The ledges are too high for his double jump, and a big one's back brings him up */
export const COAT_TOY_ROW = {
  up: UP,
  floors: [{ x0: 0, x1: 1240, y: F }, { x0: 1240, x1: 2250, y: F - UP }, { x0: 2250, x1: 3700, y: F - 2 * UP }, { x0: 3700, x1: 4560, y: F - 3 * UP }, { x0: 4560, x1: 5260, y: F - 4 * UP }].map((f): Floor => ({ ...f, style: 'moss_stone' })),
  /** 3's shelf: from the first big one's back up through it, along, and over a gap to the ledge */
  shelf: { x0: 2790, x1: 3500, y: F - 3 * UP },
  coat: {
    puddles: [{ x: 430, w: 130, y: F }, { x: 1470, w: 130, y: F - UP }, { x: 2480, w: 130, y: F - 2 * UP }, { x: 3075, w: 130, y: F - 2 * UP }, { x: 3930, w: 130, y: F - 3 * UP }],
    hunters: [
      { x: 1152, y: F, who: 'big', left: true },
      { x: 1800, y: F - UP, who: 'small', left: true }, { x: 2162, y: F - UP, who: 'big', left: true },
      { x: 2880, y: F - 2 * UP, who: 'big', left: true }, { x: 3380, y: F - 2 * UP, who: 'small', left: true }, { x: 3612, y: F - 2 * UP, who: 'big', left: true },
      { x: 4472, y: F - 3 * UP, who: 'big', gives: 4282, left: true },
    ],
    paw: { x: 4800, y: F - 4 * UP },
  } as CoatRow,
  hot: [{ x0: 560, x1: 880, y: F }, { x0: 1560, x1: 1960, y: F - UP }, { x0: 2570, x1: 2730, y: F - 2 * UP }, { x0: 3165, x1: 3490, y: F - 2 * UP }, { x0: 4020, x1: 4190, y: F - 3 * UP }] as HotRow[],
  flags: [{ x: 1330, floor: F - UP }, { x: 2340, floor: F - 2 * UP }, { x: 3790, floor: F - 3 * UP }],
  petals: [2960, 3050, 3140, 3230, 3320, 3410, 3600].map((x) => ({ x, floor: F - 3 * UP - (x === 3600 ? 60 : 0), n: 1 })),
  exit: 5080, width: 5260,
} as const;
export function coatToyLayout(_s: Setting): DirectLayout {
  const T = COAT_TOY_ROW;
  // (mud and whoever may sleep: cool places he makes himself, and has learned by the second one)
  const cools: CoolRow[] = [...T.coat.puddles.map((q): CoolRow => ({ kind: 'earth', x: q.x, w: q.w, y: q.y })), ...T.coat.hunters.map((h): CoolRow => ({ kind: 'earth', x: h.x, w: 112, y: h.y }))];
  return {
    width: T.width, height: F + 260, spawn: { x: 150, floor: F }, exit: { x: T.exit, floor: F - 4 * UP }, gray: true,
    beats: [{ name: 'the ash fields', x0: 0, x1: T.width, floors: [...T.floors, { ...T.shelf, style: 'moss_stone', thin: 24 }], coat: T.coat, hot: [...T.hot], cools, flags: [...T.flags], petals: [...T.petals] }],
  };
}
