/**
 * 9-8, PELL'S THREAD, IN GRAY (World 9; w9-picks.md; ENG-W5D): `window.__play('9-88')`, DEV only; in no world's list. A toy HARNESS (generalitycheck.ts exempts *Harness.ts): it names its id.
 * A tower that folds upward: a plain way it follows him on; a lantern on his way, and a gate he has to wait before; a lantern behind him, so he goes back; one, then two that hang high over bare floor, where only a hop he has no other reason for gets it lit; two for one gate; and the last ring, where it stands beside him and goes out with him.
 */
import type { DirectLayout, Floor, Setting } from './lay.ts';

export const THREAD98_TOY = '9-88';
/** the whole sketch, or from one of its floors on */
export type Way98 = 'whole' | 'turn' | 'hop' | 'row' | 'under' | 'two' | 'last';
/** the way through it, step by step, for the hands (tools/testlink/w98hand.mjs): where he stands; he takes off this near; a knot; a gate he waits for; a vine up to there; the last ring */
export interface Step98 { x: number; y: number; from?: number; knot?: number; gate?: number; near?: number; climb?: true; /** a hop on the spot, and a second in the air */ high?: true; /** the same as he runs that way, from here to where he lands */ leap?: 1 | -1; /** off the edge of this floor, whichever way he lands */ off?: number; hold?: 1 | -1 }
const style = 'moss_stone' as const;
/** a tower 500 wide: all of its width is seen upright. Storeys 176 high, a step half way up at one end, then at the other */
const X0 = 400, X1 = 900, F = 3000, H = 176, UP = 88, T = 24, HIGH = 290;
/** sideways the view is this tall: what it shows of the tower, and of what follows him */
const LAND = 430;
/** past the last gate the tower ends, and he walks out under the sky: so far to the door, about a second and a half of it, with what followed him at his side */
const WIDE = 1400, DOOR = 1236;
const HOP = F - 4 * H, ROW = HOP - HIGH, FAR = ROW - HIGH, DEEP = FAR - H, TWO = DEEP - HIGH, LAST = TWO - H;
/** each storey's floor: the plain way, the lantern on his way, the turn, the hop for its sake (one; then two, and a ring to hold), a dead end with such a lantern in it, two lanterns, the last ring */
export const S98 = { plain: F, back: F - H, first: F - 2 * H, turn: F - 3 * H, hop: HOP, row: ROW, far: FAR, deep: DEEP, two: TWO, last: LAST } as const;
/** (from the hop on the tower is laid as in a mirror: he comes up on the left there) */
const M = (x: number) => X0 + X1 - x, turned = <Q extends { x: number }>(q: Q): Q => ({ ...q, x: M(q.x) });
const KNOTS = [{ x: 450, floor: F }, { x: 610, floor: S98.turn }, ...[{ x: 780, floor: HOP }, { x: 505, floor: ROW }, { x: 610, floor: FAR, eases: 3 }, { x: 650, floor: TWO, eases: 3 }, { x: 650, floor: LAST }].map(turned)];
const FROM: Record<Way98, number> = { whole: 0, turn: 1, hop: 2, row: 3, under: 4, two: 5, last: 6 };
export function behindLayout(_s: Setting, way: Way98 = 'whole'): DirectLayout {
  const S = S98, top = S.last - 240, k = KNOTS[FROM[way]];
  const solid = (x0: number, x1: number, y: number, thin: number): Floor => ({ x0, x1, y, style, thin });
  /** a storey: stone from below too */
  const storey = (x0: number, x1: number, y: number): Floor => ({ x0, x1, y, style, thin: T, roof: true });
  const right = (y: number) => solid(810, X1, y - UP, UP), left = (y: number) => solid(X0, 490, y - UP, UP), mirror = (f: Floor): Floor => ({ ...f, x0: M(f.x1), x1: M(f.x0) });
  return {
    width: WIDE, height: F + 200, spawn: { x: k.x, floor: k.floor }, exit: { x: DOOR, floor: S.last }, gray: 'night', room: { x0: X0, x1: X1, land: LAND, out: { from: M(490) + 14, floor: S.last, x1: DOOR + 90 } },
    beats: [{
      name: 'the thread', x0: 0, x1: WIDE,
      climbs: [{ x: 434, top: S.hop, bottom: S.turn }, ...[{ x: 434, top: S.row, bottom: S.hop }, { x: 862, top: S.far, bottom: S.row }, { x: 438, top: S.two, bottom: S.far }].map(turned)],
      floors: [
        { x0: 0, x1: WIDE, y: F, style }, solid(0, X0, top, F - top), solid(X1, WIDE, S.last, F - S.last),
        right(S.plain), storey(X0, 790, S.back), solid(610, 650, S.back - 60, 60),
        left(S.back), storey(510, X1, S.first),
        right(S.first), storey(X0, 790, S.turn),
        ...[
          // (high over bare floor: he hops for nothing, and a breath later it hops there)
          solid(820, X1, S.hop, 14), storey(X0, 820, S.hop),
          // (two of them, and stone hangs down between: no one hop does for both. At the gate a ring)
          solid(X0, 470, S.row, 14), storey(470, X1, S.row), solid(646, 662, S.far + T, HIGH - T - 106),
          // (the same lantern in a dead end: what follows him comes in as he lands. He hops through and turns: it is in the air as he was, and he runs out under it)
          solid(790, X1, S.far, 14), storey(X0, 790, S.far), solid(844, X1, S.far - UP, 14),
          storey(490, 790, S.deep), solid(490, 502, S.two + T, S.deep - S.two - T),
          solid(X0, 480, S.two, 14), storey(480, X1, S.two), solid(844, X1, S.two - UP, 14),
          // (the last floor: a hop for it to do, the ring, and the way out behind it)
          storey(X0, 790, S.last), solid(580, 608, S.last - 60, 60), solid(X0, 500, top, S.last - 170 - top),
        ].map(mirror),
      ],
      behind: {
        knots: KNOTS,
        lanterns: [{ x: 480, y: S.first - 60, keeps: true }, { x: 758, y: S.turn - 40 }, ...[{ x: 690, y: S.hop - 172, near: 52 }, { x: 570, y: S.row - 172, near: 52 }, { x: 736, y: S.row - 172, near: 52 }, { x: 592, y: S.deep - 172, near: 52, burns: 5 }, { x: 450, y: S.two - 40 }, { x: 820, y: S.two - 40 }].map(turned)],
        gates: [{ x: 768, top: S.first - H + T, floor: S.first, by: [0] }, { x: 476, top: S.turn - H + 14, floor: S.turn, by: [1] },
          ...[{ x: 476, top: S.row + 14, floor: S.hop, by: [2] }, { x: 806, top: S.far + 14, floor: S.row, by: [3, 4] }, { x: 508, top: S.deep + T, floor: S.far, by: [5] }, { x: 696, top: S.last - 170, floor: S.last, by: [6, 7] }, { x: 490, top: S.last - 170, floor: S.last, by: [], out: true as const }].map(turned)],
        rings: [{ x: M(777), floor: S.row, side: -1 }, { x: M(519), floor: S.last, side: 1, last: true }],
      },
    }],
  };
}
const ROUTE: readonly Step98[] = [
  { x: 780, y: F }, { x: 850, y: F - UP }, { x: 750, y: S98.back }, { x: 520, y: S98.back }, { x: 450, y: S98.back - UP }, { x: 545, y: S98.first },
  { x: 734, y: S98.first, gate: 0, near: 24 }, { x: 792, y: S98.first }, { x: 850, y: S98.first - UP }, { x: 760, y: S98.turn },
  { x: 610, y: S98.turn, knot: 1 }, { x: 754, y: S98.turn }, { x: 510, y: S98.turn, gate: 1, near: 24 }, { x: 434, y: S98.turn }, { x: 434, y: S98.hop, climb: true },
  ...([
    { x: 780, y: HOP, knot: 2 }, { x: 690, y: HOP, high: true }, { x: 510, y: HOP, gate: 2, near: 24 }, { x: 434, y: HOP }, { x: 434, y: ROW, climb: true },
    { x: 505, y: ROW, knot: 3 }, { x: 570, y: ROW, high: true }, { x: 736, y: ROW, high: true }, { x: 776, y: ROW, gate: 3, near: 14 }, { x: 862, y: ROW }, { x: 862, y: FAR, climb: true },
    { x: 610, y: FAR, knot: 4 }, { x: 770, y: FAR }, { x: 870, y: FAR - UP, from: 105 }, { x: 755, y: DEEP, from: 105 }, { x: 706, y: DEEP, leap: 1 },
    { x: 820, y: FAR, off: DEEP }, { x: 542, y: FAR, gate: 4, near: 24 }, { x: 438, y: FAR }, { x: 438, y: TWO, climb: true },
    { x: 650, y: TWO, knot: 5 }, { x: 454, y: TWO }, { x: 800, y: TWO }, { x: 870, y: TWO - UP, from: 105 }, { x: 755, y: LAST, from: 105 }, { x: 730, y: LAST, gate: 5, near: 24 },
    { x: 650, y: LAST, knot: 6 }, { x: 519, y: LAST, hold: 1 },
  ] satisfies Step98[]).map(turned),
];
export const behindRoute = (way: Way98): readonly Step98[] => (way === 'whole' ? ROUTE : ROUTE.slice(ROUTE.findIndex((q) => q.knot === FROM[way])));
