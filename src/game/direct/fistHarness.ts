/**
 * THREE VINES IN THREE STONE FISTS on one toy row (ENG-W6LEAF; fistVine.ts, pieces/fistVinePiece.ts, direct/lay.ts Beat.fists): `window.__play('7-86')` or
 * `?fixture=fists`, DEV only; in no world's list. A toy HARNESS (generalitycheck.ts exempts *Harness.ts): it names its id. DIRECT-72/OUTSIDE.md's three,
 * at its own sizes, drawn gray: tread on the toe, hop to the cracked sill (it holds one breath), and the vine comes down there; up, and again.
 *   1  a hop of 110      2  a gap of 150      3  the same, and its fist is slow to wake: it lets go of it all at once
 * Under all of it a drop: a heart, and he is back on the last plain sill, every fist shut and every crack whole.
 * 'plain': the first two sills plain, a crack at the third only (OUTSIDE.md's other way, should the crack be a trap).
 */
import type { DirectLayout, Floor, Setting } from './lay.ts';
import type { FistVineRow } from '../fistVine.ts';

export const FIST_TOY = '7-86';
const Y = 1240;
export const FIST_ROW = { height: 1760, floor: Y, spawn: 170, edge: 480, up: 240, hop: 110, gap: 150, crack: 100, side: 50, sill: 130, drop: 210,
  /** the toe's middle this far in from its sill's far edge: the first, and the others (at the middle of a sill of 130 he landed on it off the vine, and it heard him before he meant it) */
  toe: [60, 36],
  /** how long a cracked sill holds him (s). Easy's is a breath and a half: its gaps are shorter, so he lands sooner, and at one breath (2.5) he had LESS time left than on Normal (fistHand.ts) */
  hold: { normal: 2, easy: 3 } } as const;
/** each one's toe, cracked sill and vine, on a setting (Easy: OUTSIDE.md's: the wide gaps 45 shorter, the sills 35 wider) */
export function fistPlaces(s: Setting): { rows: Array<FistVineRow & { crack: [number, number] }>; sills: Array<[number, number]>; top: number; end: number } {
  const T = FIST_ROW, easy = s === 'easy', wide = easy ? 35 : 0, rows = [], sills: Array<[number, number]> = [[0, T.edge]];
  let from = T.edge, y: number = T.floor;
  for (let i = 0; i < 3; i++) {
    const c0 = from + (i ? T.gap - (easy ? 45 : 0) : T.hop), c1 = c0 + T.crack + wide, x = c1 + T.side, next = x + 70;
    const [, b] = sills[i];
    rows.push({ toe: { x: b - T.toe[i ? 1 : 0], floor: y }, vine: { x, top: y - 250, bottom: y - 20 }, arm: 70, crack: [c0, c1] as [number, number], ...(i === 2 ? { drop: T.drop } : {}) });
    from = next + (i < 2 ? T.sill + wide : 560);
    sills.push([next, from]);
    y -= T.up;
  }
  return { rows, sills, top: y, end: from };
}
export function fistToyLayout(s: Setting, plain = false): DirectLayout {
  const T = FIST_ROW, P = fistPlaces(s), floors: Floor[] = P.sills.map(([x0, x1], i) => ({ x0, x1, y: T.floor - T.up * i, style: 'moss_stone', ...(i ? { thin: 40 } : {}) }));
  P.rows.forEach((r, i) => floors.push({ x0: r.crack[0], x1: r.crack[1], y: r.toe.floor, thin: 40, style: 'moss_stone', ...(plain && i < 2 ? {} : { crumble: true, crumbleAfter: T.hold[s] }) }));
  return {
    width: P.end, height: T.height, spawn: { x: T.spawn, floor: T.floor }, exit: { x: P.end - 150, floor: P.top }, gray: true, fall: 'heart',
    beats: [{ name: 'three fists', x0: 0, x1: P.end, floors, fists: P.rows.map(({ crack: _c, ...r }) => r), flags: [{ x: 300, floor: T.floor }] }],
  };
}
