/**
 * WHAT FELL LIES IN HIS WAY (7-6; the lead, DIRECT-58 and SCOUT's rule of 12-23: never over 4 s with nothing to do; ENG-W7DIG on ENG-W6LIGHTS's dugHall.ts). A tunnel he dug is 1.1 s a square on the flat, so on a
 * flat stretch of more than LUMP.every squares a lump of what fell lies on its floor, a hop high: he hops on to it or over it. Where it lies is his own doing, so it is known only when his hall has fallen.
 * Never two in a square, never beside a wall he may climb, on a crust, on the heap, under a drop (`dropsOn`), where a petal lies, or in the way out; and one under a crust is gone when that crust comes down on it (dugHallPiece.ts). Pure.
 */
import { BAY, dugCols, leftOf, rockAt, thinKey, thinOf, topOf, type DugHall } from './dugHall.ts';

export const LUMP = {
  /** he never walks more than this many squares of one floor with nothing in his way (1.1 s each) */
  every: 3,
  /** how high and how wide it is (px): over what a run steps up on by itself, under half of what a hop clears beneath a tunnel's roof */
  up: 34, wide: 64,
  /** its block goes on this far down into the floor (px): the engine lets him walk in under anything low (WALL_H) */
  root: 40,
} as const;
/** a stone of his carving on its edge; the hat off a sleeper's head; a root that came down with the earth */
export type LumpLook = 'tile' | 'hat' | 'root';
export const LOOKS: readonly LumpLook[] = ['tile', 'hat', 'root'];
export interface Lump { c: number; r: number; look: LumpLook; /** a crust came down on it */ gone?: boolean }
export const lumpBox = (h: DugHall, q: Lump) => ({ x: leftOf(h, q.c) + (BAY.w - LUMP.wide) / 2, y: topOf(h, q.r + 1) - LUMP.up, w: LUMP.wide, h: LUMP.up });
/** a hall can need no more than this many */
export const mostLumps = (h: DugHall): number => Math.ceil(dugCols(h) / LUMP.every) * (h.rows.length - 1);

/** the flat stretches under the hall's floor: a row, its first square and its last (one the way out runs on through goes on to the hall's side) */
export function flats(h: DugHall): Array<{ r: number; a: number; b: number }> {
  const out: Array<{ r: number; a: number; b: number }> = [], n = dugCols(h), floor = (c: number, r: number) => c < n && !rockAt(h, c, r) && rockAt(h, c, r + 1);
  for (let r = 1; r < h.rows.length; r++) for (let c = 0; c < n; c++) if (floor(c, r)) { const a = c; while (floor(c + 1, r)) c++; out.push({ r, a, b: c }); }
  return out;
}
/** can he come down on to the floor of this square: it is open up to the hall itself, or over it a floor ends at its side that he can walk off. A room of his two squares high is no drop */
export function dropsOn(h: DugHall, c: number, r: number): boolean {
  for (let k = r - 1; ; k--) {
    if (k < 1) return true;
    if (rockAt(h, c, k)) return false;
    for (const d of [-1, 1]) if (c + d >= 0 && c + d < dugCols(h) && !rockAt(h, c + d, k) && rockAt(h, c + d, k + 1)) return true;
  }
}
/** may a lump lie on the floor of this square */
export function lumpMay(h: DugHall, c: number, r: number, thin: ReadonlySet<number>, taken: ReadonlyArray<{ c: number; r: number }> = []): boolean {
  if (rockAt(h, c, r) || !rockAt(h, c, r + 1) || thin.has(thinKey(h, c, r + 1))) return false;
  // (a wall beside it, or a drop over it: he climbs there, or comes down there)
  if (rockAt(h, c - 1, r) || rockAt(h, c + 1, r) || dropsOn(h, c, r)) return false;
  // (open over it, with a wall up there at its side: his hop would take hold of that wall)
  if (!rockAt(h, c, r - 1) && (rockAt(h, c - 1, r - 1) || rockAt(h, c + 1, r - 1))) return false;
  if (r === h.out && c >= h.falls!.door.c) return false;
  return !h.rubble?.some((q) => q.x === c && q.y === r + 1) && !taken.some((q) => q.c === c && q.r === r);
}
/** the lumps of a hall that has fallen. `taken`: squares where something lies already (his petals). `first`: the look of the first of them, the next one's is always another */
export function dugLumps(h: DugHall, taken: ReadonlyArray<{ c: number; r: number }> = [], first = 0): Lump[] {
  const thin = new Set(thinOf(h)), out: Lump[] = [];
  for (const { r, a, b } of flats(h)) {
    const can = Array.from({ length: b - a + 1 }, (_, i) => a + i).filter((c) => lumpMay(h, c, r, thin, taken));
    // (`last`: the square before the first one that is still bare)
    for (let last = a - 1; b - last > LUMP.every && can.length;) {
      const rest = can.filter((c) => c > last), one = rest.filter((c) => c - last - 1 <= LUMP.every && b - c <= LUMP.every), mid = (last + 1 + b) / 2;
      if (!rest.length) break;
      // (one is enough: the nearest to its middle. Else as far on as may be, and again from there)
      const near = rest.filter((c) => c - last - 1 <= LUMP.every), c = one.length ? one.sort((p, q) => Math.abs(p - mid) - Math.abs(q - mid))[0] : near.at(-1) ?? rest[0];
      out.push({ c, r, look: LOOKS[(first + out.length) % LOOKS.length] });
      last = c;
    }
  }
  return out;
}
/** the longest walk on one floor with nothing in his way (squares), for the checks: a petal is no hop */
export function longestBare(h: DugHall, lumps: readonly Lump[]): number {
  return Math.max(0, ...flats(h).flatMap(({ r, a, b }) => { const at = [a - 1, ...lumps.filter((q) => q.r === r && q.c >= a && q.c <= b).map((q) => q.c).sort((p, q) => p - q), b + 1]; return at.slice(1).map((c, i) => c - at[i] - 1); }));
}
