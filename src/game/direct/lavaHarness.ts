/**
 * THE CRUST as a toy (flipStep.ts, pieces/flipPiece.ts; World 9, 9-5 in gray; ENG-W5H): `window.__play('9-95')`, DEV only; python3 tools/testlink/build.py --toy w95. In no world's list.
 * A toy HARNESS (generalitycheck.ts exempts *Harness.ts): it names its id. A wall is drawn as text, its top row first; two letters across is one step: `#` red, `o` black, `^` its foot,
 * `*` its way out. Each wall's foot is the last one's way out.
 */
import { FLIP, type FlipRow } from '../flipStep.ts';
import type { DirectLayout, Floor, Setting } from './lay.ts';

export const LAVA_TOY = '9-95';
/** `three`: any way does it. `five`: the way out is up to the right, and so is the hop everybody makes first: it costs nine. Left first, and it is five */
export const WALLS95 = {
  three: ['   *', '  # ', ' #  ', '  # ', ' ^  '],
  five: ['     *', '    # ', ' # #  ', '# #   ', ' ^    '],
} as const;
/** a wall from its picture, its foot at (x, y) */
export function wallOf(pic: readonly string[], x: number, y: number, o: Partial<FlipRow> = {}): FlipRow {
  const foot = pic[pic.length - 1].indexOf('^'), at = (r: number, c: number) => ({ x: x + (c - foot) * FLIP.dx, y: y - (pic.length - 1 - r) * FLIP.dy });
  const steps: FlipRow['steps'] = [], black: number[] = [];
  let out: FlipRow['out'];
  for (let r = pic.length - 2; r >= 0; r--) [...pic[r]].forEach((ch, c) => {
    if (ch === '*') out = at(r, c);
    if (ch === 'o') black.push(steps.length);
    if (ch === '#' || ch === 'o') steps.push(at(r, c));
  });
  return { steps, foot: { x, y }, bed: y + 200, ...(black.length ? { black } : {}), ...(out ? { out } : {}), ...o };
}
export function lavaToyLayout(_s: Setting, walls: readonly (readonly string[])[] = [WALLS95.three, WALLS95.five]): DirectLayout {
  const F = 1700, x0 = 620, style = 'moss_stone' as const, flips: FlipRow[] = [];
  let x = x0, y = F;
  for (const w of walls) { const row = wallOf(w, x, y); flips.push(row); x = row.out!.x; y = row.out!.y; }
  const ledges: Floor[] = flips.slice(0, -1).map((r) => ({ x0: r.out!.x - 44, x1: r.out!.x + 44, y: r.out!.y, thin: 40, style }));
  const width = 1700;
  return {
    width, height: 2050, gray: true, spawn: { x: 300, floor: F }, exit: { x: x + 190, floor: y },
    beats: [{ name: 'the steps', x0: 0, x1: width, floors: [{ x0: 0, x1: width, y: F, style }, ...ledges, { x0: x - 44, x1: x + 330, y, thin: 40, style }], flips }],
  };
}
