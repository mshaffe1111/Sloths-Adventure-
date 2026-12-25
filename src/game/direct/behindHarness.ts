/**
 * 9-8, PELL'S THREAD, IN GRAY (World 9; w9-picks.md; ENG-W5D): `window.__play('9-88')`, DEV only; in no world's list. A toy HARNESS (generalitycheck.ts exempts *Harness.ts): it names its id.
 * A tower that folds upward: a plain way it follows him on; a lantern on his way, and a gate he has to wait before; a lantern behind him, so he goes back; one at the end of a long way round,
 * so he meets it; two that hang high over bare floor, where only a hop he has no other reason for gets it lit; two for one gate; and the last knot, held.
 */
import type { DirectLayout, Floor, Setting } from './lay.ts';

export const THREAD98_TOY = '9-88';
/** the whole sketch, or from one of its knots on */
export type Way98 = 'whole' | 'turn' | 'long' | 'hop' | 'under' | 'two' | 'last';
/** the way through it, step by step, for the hands (tools/testlink/w98hand.mjs): where he stands; he takes off this near; a knot; a gate he waits for; an edge he hops from; a vine up to there */
export interface Step98 { x: number; y: number; from?: number; knot?: number; gate?: number; near?: number; climb?: true; /** a hop on the spot, and a second in the air */ high?: true; /** the same as he runs that way, from here to where he lands */ leap?: 1 | -1; /** off the edge of this floor, whichever way he lands */ off?: number; hold?: 1 | -1 }
const style = 'moss_stone' as const;
/** a tower 500 wide: all of its width is seen upright. Storeys 176 high, a step half way up at one end, then at the other */
const X0 = 400, X1 = 900, F = 3300, H = 176, UP = 88, T = 24, HIGH = 290;
/** sideways the view is this tall: what it shows of the tower, and of what follows him */
const LAND = 430;
/** each storey's floor: the plain way, the lantern on his way, the first turn, the long way round and its dead end, the hop for its sake (one, then two), a dead end with such a lantern in it, two lanterns, the last knot */
export const S98 = { plain: F, back: F - H, first: F - 2 * H, turn: F - 3 * H, long: F - 4 * H, end: F - 5 * H, hop: F - 5 * H - 210, row: F - 5 * H - 210 - HIGH, far: F - 5 * H - 210 - 2 * HIGH, deep: F - 6 * H - 210 - 2 * HIGH, two: F - 6 * H - 210 - 3 * HIGH, last: F - 7 * H - 210 - 3 * HIGH } as const;
const KNOTS = [{ x: 450, floor: S98.plain }, { x: 610, floor: S98.turn }, { x: 690, floor: S98.long }, { x: 780, floor: S98.hop }, { x: 505, floor: S98.row }, { x: 610, floor: S98.far, eases: 3 }, { x: 650, floor: S98.two, eases: 3 }, { x: 650, floor: S98.last }];
const FROM: Record<Way98, number> = { whole: 0, turn: 1, long: 2, hop: 3, under: 5, two: 6, last: 7 };
export function behindLayout(_s: Setting, way: Way98 = 'whole'): DirectLayout {
  const S = S98, top = S.last - 240, k = KNOTS[FROM[way]];
  const solid = (x0: number, x1: number, y: number, thin: number): Floor => ({ x0, x1, y, style, thin });
  /** a storey: stone from below too */
  const storey = (x0: number, x1: number, y: number): Floor => ({ x0, x1, y, style, thin: T, roof: true });
  const right = (y: number) => solid(810, X1, y - UP, UP), left = (y: number) => solid(X0, 490, y - UP, UP);
  return {
    width: 1300, height: F + 200, spawn: { x: k.x, floor: k.floor }, exit: { x: 1200, floor: top }, gray: 'night', endsSelf: true, room: { x0: X0, x1: X1, land: LAND },
    beats: [{
      name: 'the thread', x0: 0, x1: 1300,
      climbs: [{ x: 434, top: S.long, bottom: S.turn }, { x: 862, top: S.hop, bottom: S.long }, { x: 434, top: S.row, bottom: S.hop }, { x: 862, top: S.far, bottom: S.row }, { x: 438, top: S.two, bottom: S.far }],
      floors: [
        { x0: 0, x1: 1300, y: F, style }, solid(0, X0, top, F - top), solid(X1, 1300, top, F - top),
        right(S.plain), storey(X0, 790, S.back), solid(610, 650, S.back - 60, 60),
        left(S.back), storey(510, X1, S.first),
        right(S.first), storey(X0, 790, S.turn),
        // (up the vine and through the boards; over them the way up into the dead end)
        solid(X0, 510, S.long, 14), storey(510, X1, S.long), solid(X0, 456, S.long - UP, 14),
        // (the lantern on a step at its end: up and down takes him a second, so he meets it on the open floor, never in the shaft)
        storey(510, 798, S.end), solid(716, 786, S.end - UP, UP), solid(786, 798, S.end - 186, 186),
        // (high over bare floor: he hops for nothing, and a breath later it hops there)
        solid(820, X1, S.hop, 14), storey(X0, 820, S.hop),
        solid(X0, 470, S.row, 14), storey(470, X1, S.row), solid(704, 736, S.row - 60, 60),
        // (the same lantern in a dead end: what follows him comes in as he lands. He hops through and turns: it is in the air as he was, and he runs out under it)
        solid(790, X1, S.far, 14), storey(X0, 790, S.far), solid(844, X1, S.far - UP, 14),
        storey(490, 790, S.deep), solid(490, 502, S.two + T, S.deep - S.two - T),
        solid(X0, 480, S.two, 14), storey(480, X1, S.two), solid(844, X1, S.two - UP, 14),
        storey(X0, 790, S.last), solid(564, 596, S.last - 60, 60), solid(486, 518, S.last - 60, 60),
      ],
      behind: {
        knots: KNOTS,
        lanterns: [{ x: 480, y: S.first - 60 }, { x: 758, y: S.turn - 40 }, { x: 758, y: S.end - UP - 40 }, { x: 690, y: S.hop - 172, near: 52 }, { x: 575, y: S.row - 172, near: 52 }, { x: 662, y: S.row - 172, near: 52 }, { x: 592, y: S.deep - 172, near: 52, burns: 5 }, { x: 450, y: S.two - 40 }, { x: 820, y: S.two - 40 }],
        gates: [{ x: 768, top: S.first - H + T, floor: S.first, by: [0] }, { x: 476, top: S.turn - H + 14, floor: S.turn, by: [1] }, { x: 792, top: S.long - H + T, floor: S.long, by: [2] }, { x: 476, top: S.row + 14, floor: S.hop, by: [3] }, { x: 806, top: S.far + 14, floor: S.row, by: [4, 5] }, { x: 508, top: S.deep + T, floor: S.far, by: [6] }, { x: 696, top: S.last - 170, floor: S.last, by: [7, 8] }],
        last: { x: 428, floor: S.last, side: -1 },
      },
    }],
  };
}
const ROUTE: readonly Step98[] = [
  { x: 780, y: F }, { x: 850, y: F - UP }, { x: 750, y: S98.back }, { x: 520, y: S98.back }, { x: 450, y: S98.back - UP }, { x: 545, y: S98.first },
  { x: 734, y: S98.first, gate: 0, near: 24 }, { x: 792, y: S98.first }, { x: 850, y: S98.first - UP }, { x: 760, y: S98.turn },
  { x: 610, y: S98.turn, knot: 1 }, { x: 754, y: S98.turn }, { x: 510, y: S98.turn, gate: 1, near: 24 }, { x: 434, y: S98.turn }, { x: 434, y: S98.long, climb: true },
  { x: 690, y: S98.long, knot: 2 }, { x: 530, y: S98.long }, { x: 430, y: S98.long - UP, from: 105 }, { x: 545, y: S98.end, from: 105 }, { x: 690, y: S98.end }, { x: 748, y: S98.end - UP },
  { x: 480, y: S98.long, off: S98.end }, { x: 764, y: S98.long, gate: 2, near: 24 }, { x: 862, y: S98.long }, { x: 862, y: S98.hop, climb: true },
  { x: 780, y: S98.hop, knot: 3 }, { x: 690, y: S98.hop, high: true }, { x: 510, y: S98.hop, gate: 3, near: 24 }, { x: 434, y: S98.hop }, { x: 434, y: S98.row, climb: true },
  { x: 505, y: S98.row, knot: 4 }, { x: 575, y: S98.row, high: true }, { x: 662, y: S98.row, high: true }, { x: 772, y: S98.row, gate: 4, near: 24 }, { x: 862, y: S98.row }, { x: 862, y: S98.far, climb: true },
  { x: 610, y: S98.far, knot: 5 }, { x: 770, y: S98.far }, { x: 870, y: S98.far - UP, from: 105 }, { x: 755, y: S98.deep, from: 105 }, { x: 706, y: S98.deep, leap: -1 },
  { x: 820, y: S98.far, off: S98.deep }, { x: 542, y: S98.far, gate: 5, near: 24 }, { x: 438, y: S98.far }, { x: 438, y: S98.two, climb: true },
  { x: 650, y: S98.two, knot: 6 }, { x: 454, y: S98.two }, { x: 800, y: S98.two }, { x: 870, y: S98.two - UP, from: 105 }, { x: 755, y: S98.last, from: 105 }, { x: 730, y: S98.last, gate: 6, near: 24 },
  { x: 650, y: S98.last, knot: 7 }, { x: 428, y: S98.last, hold: -1 },
];
export const behindRoute = (way: Way98): readonly Step98[] => (way === 'whole' ? ROUTE : ROUTE.slice(ROUTE.findIndex((q) => q.knot === FROM[way])));
