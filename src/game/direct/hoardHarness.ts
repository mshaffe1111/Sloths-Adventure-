/**
 * 9-9 IN GRAY: WHICH TWO? (World 9; w9-picks.md; ENG-W5D): `window.__play('9-89')`, DEV only; in no world's list. A toy HARNESS (generalitycheck.ts exempts *Harness.ts).
 * Three tools and two hands. The loft: sock, stick and lid; two in his hands at the vine, and one goes down before him. The hot floor lets nobody over but in the sock, so one hand is always taken. Its door
 * WANTS the sock, and he needs it to come back for what he left: that is the riddle. The high ledge: the stick's, once; then a rope hangs there. The low passage a coal rolls through: the lid's, and the lid shuts its hole. (hoardWays.ts plays every order of it.)
 */
import type { DirectLayout, Floor, Setting } from './lay.ts';
import type { HoardMap } from '../hoardWays.ts';

export const HOARD_TOY = '9-89';
const style = 'moss_stone' as const, F = 1000, LOFT = F - 280, TOP = LOFT - 200, LEDGE = F - 230;
export const H99 = { floor: F, loft: LOFT, ledge: LEDGE, vine: 810, start: 640, hot: 1010, cool: 1800, shape: 1988, door: 2080, step: 2420, low: 2580, hole: 2990, last: 3080 } as const;
const L = 0, H = 1, D = 2, R = 3, T = 4, E = 5, X = 6;
export const HOARD_MAP: HoardMap = {
  places: [
    { name: 'the loft', x0: 400, x1: 862, top: TOP, floor: LOFT }, { name: 'the hall', x0: 400, x1: H99.hot, top: LOFT + 14, floor: F }, { name: 'before the door', x0: H99.cool, x1: H99.door, top: LOFT + 14, floor: F }, { name: 'under the ledge', x0: H99.door, x1: H99.step, top: TOP, floor: F },
    { name: 'the ledge', x0: H99.step, x1: H99.low, top: TOP, floor: LEDGE }, { name: 'the low passage', x0: H99.low, x1: H99.last, top: TOP, floor: LEDGE, /* (a coal takes it along) */ sheds: R }, { name: 'out', x0: H99.last, x1: 3420, top: TOP, floor: LEDGE },
  ],
  ways: [
    { from: L, to: H, vine: true, at: H99.vine }, { from: H, to: L, vine: true, at: H99.vine },
    { from: H, to: D, needs: 'sock', at: H99.hot - 40 }, { from: D, to: H, needs: 'sock', at: H99.cool + 40 },
    { from: D, to: R, open: 0, at: H99.door - 40 }, { from: R, to: D, open: 0, at: H99.door + 40 },
    { from: R, to: T, needs: 'stick', makes: 0, at: H99.step - 40 }, { from: R, to: T, rope: 0, vine: true, at: H99.step - 16 }, { from: T, to: R, off: true, at: H99.step + 20 },
    { from: T, to: E, needs: 'lid', at: H99.low - 20 }, { from: T, to: E, open: 1, at: H99.low - 20 }, { from: E, to: T, at: H99.low + 20 },
    { from: E, to: X, open: 1, at: H99.last - 40 },
  ],
  end: X,
};
export function hoardLayout(_s: Setting): DirectLayout {
  const solid = (x0: number, x1: number, y: number, thin: number): Floor => ({ x0, x1, y, style, thin }), G = H99;
  return {
    width: 3420, height: F + 220, spawn: { x: G.start, floor: LOFT }, exit: { x: 3150, floor: LEDGE }, gray: true,
    beats: [{
      name: 'which two', x0: 0, x1: 3420,
      climbs: [{ x: G.vine, top: LOFT, bottom: F }],
      floors: [
        { x0: 0, x1: 3420, y: F, style }, solid(0, 400, TOP, F - TOP), solid(0, 884, TOP - 40, 40), solid(862, 884, TOP, LOFT + 14 - TOP),
        // (loose boards over the shaft: they hold him, and nothing he puts down)
        { x0: 400, x1: 760, y: LOFT, style, thin: 24, roof: true }, solid(760, 884, LOFT, 14),
        // the sock's door, in a wall
        solid(G.door - 10, G.door + 10, TOP, F - 150 - TOP),
        // the ledge, and the low passage
        solid(G.step, 3420, LEDGE, F - LEDGE), solid(G.step - 34, G.step, LEDGE, 14), { x0: G.low, x1: 3420, y: TOP, style, thin: LEDGE - 108 - TOP, roof: true },
      ],
      hot: [],
      hoard: {
        things: [{ kind: 'sock', x: 480, floor: LOFT }, { kind: 'stick', x: 570, floor: LOFT }, { kind: 'lid', x: 706, floor: LOFT }],
        shapes: [{ kind: 'sock', x: G.shape, floor: F }, { kind: 'lid', x: G.hole, floor: LEDGE }],
        doors: [{ x: G.door, top: F - 150, floor: F, by: [0] }, { x: G.last, top: LEDGE - 108, floor: LEDGE, by: [1] }],
        hot: { x0: G.hot, x1: G.cool, floor: F }, ropes: [{ x: G.step - 16, top: LEDGE, bottom: F }],
        coals: [{ from: 1, to: G.step - 34, every: 1.5, v: 230 }],
        map: HOARD_MAP,
      },
    }],
  };
}
