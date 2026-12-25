/**
 * slabRow — A STONE WITH A LETTER IN IT (7-5's first beat, any World 7 floor; ENG-W7SENTRY, DIRECT-63's plan, ruled by the lead 12-23): a cut stone set flush in the floor, a letter in its
 * front face, packed with dust. His loud step on it shakes the dust out, in a small heap below, and the letter stays clean and dark, after a lost try too. The stone never moves:
 * in World 7 a face answers, a crack gives, and plain stone is plain stone. It asks nothing and costs nothing. The rule alone, plain and pure; pieces/slabPiece.ts runs and draws it.
 */
export const SLAB = {
  /** px: the stone, its letter (from edge to edge of its cuts), and the letter's middle under the floor */
  wide: 220, high: 110, letter: { w: 60, h: 80, at: 58, cut: 13 },
  /** the dust runs out in this long (s) */
  runs: 0.6,
  /** two of them this far apart, middle to middle, at the least (px) */
  apart: 250,
} as const;
export interface SlabRow { x: number; floor: number; letter: string }
/** straight cuts of a chisel, on a grid 4 wide and 6 high: every letter of the alphabet */
export const CUTS: Record<string, ReadonlyArray<ReadonlyArray<readonly [number, number]>>> = {
  A: [[[0, 6], [0, 2], [2, 0], [4, 2], [4, 6]], [[0, 4], [4, 4]]], B: [[[0, 0], [0, 6], [3, 6], [4, 5], [4, 4], [3, 3], [0, 3]], [[0, 0], [3, 0], [4, 1], [4, 2], [3, 3]]], C: [[[4, 1], [3, 0], [1, 0], [0, 1], [0, 5], [1, 6], [3, 6], [4, 5]]],
  D: [[[0, 0], [0, 6], [2, 6], [4, 4], [4, 2], [2, 0], [0, 0]]], E: [[[4, 0], [0, 0], [0, 6], [4, 6]], [[0, 3], [3, 3]]], F: [[[4, 0], [0, 0], [0, 6]], [[0, 3], [3, 3]]], G: [[[4, 1], [3, 0], [1, 0], [0, 1], [0, 5], [1, 6], [3, 6], [4, 5], [4, 3], [2, 3]]],
  H: [[[0, 0], [0, 6]], [[4, 0], [4, 6]], [[0, 3], [4, 3]]], I: [[[2, 0], [2, 6]], [[1, 0], [3, 0]], [[1, 6], [3, 6]]], J: [[[4, 0], [4, 5], [3, 6], [1, 6], [0, 5]]], K: [[[0, 0], [0, 6]], [[4, 0], [0, 3], [4, 6]]], L: [[[0, 0], [0, 6], [4, 6]]],
  M: [[[0, 6], [0, 0], [2, 3], [4, 0], [4, 6]]], N: [[[0, 6], [0, 0], [4, 6], [4, 0]]], O: [[[1, 0], [3, 0], [4, 1], [4, 5], [3, 6], [1, 6], [0, 5], [0, 1], [1, 0]]], P: [[[0, 6], [0, 0], [3, 0], [4, 1], [4, 2], [3, 3], [0, 3]]],
  Q: [[[1, 0], [3, 0], [4, 1], [4, 5], [3, 6], [1, 6], [0, 5], [0, 1], [1, 0]], [[2, 4], [4, 6]]], R: [[[0, 6], [0, 0], [3, 0], [4, 1], [4, 2], [3, 3], [0, 3]], [[2, 3], [4, 6]]], S: [[[4, 1], [3, 0], [1, 0], [0, 1], [0, 2], [4, 4], [4, 5], [3, 6], [1, 6], [0, 5]]],
  T: [[[0, 0], [4, 0]], [[2, 0], [2, 6]]], U: [[[0, 0], [0, 5], [1, 6], [3, 6], [4, 5], [4, 0]]], V: [[[0, 0], [2, 6], [4, 0]]], W: [[[0, 0], [1, 6], [2, 3], [3, 6], [4, 0]]], X: [[[0, 0], [4, 6]], [[4, 0], [0, 6]]], Y: [[[0, 0], [2, 3], [4, 0]], [[2, 3], [2, 6]]], Z: [[[0, 0], [4, 0], [0, 6], [4, 6]]],
};
export class Slab {
  /** since his step on it (s); NaN: nobody yet */
  t = NaN;
  constructor(readonly row: SlabRow) {}
  /** how much of the dust is out (0..1) */
  get out(): number { return Number.isNaN(this.t) ? 0 : Math.min(1, this.t / SLAB.runs); }
  /** one step; true as his foot comes down on it the first time */
  step(dt: number, him: { x: number; y: number; grounded: boolean }): boolean {
    if (!Number.isNaN(this.t)) { this.t += dt; return false; }
    if (!him.grounded || Math.abs(him.y - this.row.floor) > 4 || Math.abs(him.x - this.row.x) > SLAB.wide / 2) return false;
    this.t = 0; return true;
  }
}
/** what is wrong with them, in words. `floors`: flat, and `deep` px of front under them */
export function slabFaults(rows: readonly SlabRow[], floors: ReadonlyArray<{ x0: number; x1: number; y: number; deep: number }>): string[] {
  const bad: string[] = [];
  rows.forEach((r, i) => {
    const name = `the stone '${r.letter}' at x ${r.x}`, f = floors.find((q) => Math.abs(q.y - r.floor) < 1 && q.x0 <= r.x - SLAB.wide / 2 && q.x1 >= r.x + SLAB.wide / 2);
    if (!CUTS[r.letter]) bad.push(`${name}: one letter, A to Z`);
    if (!f) bad.push(`${name}: no floor under all ${SLAB.wide} px of it at y ${r.floor}`); else if (f.deep < SLAB.high + 20) bad.push(`${name}: its floor is ${f.deep} px deep: ${SLAB.high + 20} or more, for the stone and the heap below it`);
    if (rows.slice(i + 1).some((q) => Math.abs(q.floor - r.floor) < 200 && Math.abs(q.x - r.x) < SLAB.apart)) bad.push(`${name}: the next one is under ${SLAB.apart} px from it`);
  });
  return bad;
}
