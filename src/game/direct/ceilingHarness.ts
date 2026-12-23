/**
 * CEILINGS THAT STOP HIS HEAD, a gray toy (7-2; ENG-W6LIGHTS; ceilingStone.ts, pieces/ceilingPiece.ts, direct/lay.ts Beat.ceilings): `window.__play('7-86')` or `?fixture=ceiling`, DEV only; in
 * no world's list. A toy HARNESS (generalitycheck.ts exempts *Harness.ts): it names its id. DIRECT-52's first two floors and nothing else: he comes in under the wall's left side; over him a
 * face and two plain stones; over that two plain ones and a face; a petal in the far corner of each; and at the top the way out, to the right.
 */
import type { DirectLayout, Floor, Setting } from './lay.ts';
import { CEIL } from '../ceilingStone.ts';

export const CEILING_TOY = '7-86';
export const CEILING_WORDS = { name: 'Knock on the Ceiling', description: 'He hops, and bumps his head.' } as const;
const F = 1000, X = 560;
export const CEILING_WALL = { floor: F, x: X, w: 3 * CEIL.w, side: CEIL.w, spawn: 220 } as const;
/** where the petal lies that he runs for while the i-th floor over him draws its breath: as far from the face as he can run on stone, so never over a hole he came by, nor beyond one */
export function petalAt(rows: readonly string[], i: number): number {
  const X0 = CEILING_WALL.x, face = Math.max(0, rows[i].indexOf('F')), under = i ? rows[i - 1] : 'p'.repeat(rows[i].length);
  let a = face, b = face;
  while (a > 0 && under[a - 1] === 'p') a--;
  while (b < under.length - 1 && under[b + 1] === 'p') b++;
  return face - a > b - face ? X0 + a * CEIL.w + 50 : X0 + (b + 1) * CEIL.w - 50;
}
/** any wall of such floors: its rows from the lowest, `storey` px each */
export function ceilingLayout(rows: readonly string[] = ['Fpp', 'ppF'], storeys: readonly number[] = rows.map(() => CEIL.storey), on: ReadonlyArray<readonly number[]> = []): DirectLayout {
  const S = CEILING_WALL, w = rows[0].length * CEIL.w, right = S.x + w, ys: number[] = [];
  rows.reduce<number>((y, _, i) => { ys.push(y - storeys[i]); return ys[i]; }, F);
  const top = ys[ys.length - 1], width = right + 700, slab = (x0: number, x1: number, y: number, thin?: number): Floor => ({ x0, x1, y, style: 'moss_stone', ...(thin ? { thin } : {}) });
  return {
    width, height: S.floor + 400, spawn: { x: S.spawn, floor: S.floor }, exit: { x: right + 420, floor: top }, gray: true,
    beats: [{
      name: 'a wall of floors', x0: 0, x1: width, flags: [{ x: 420, floor: S.floor }],
      // (its left side stands on one more stone, over his head: he walks in under it, and it stops him as the others do. Its right side goes up to the last floor and on: the way out)
      floors: [slab(0, right, S.floor), slab(right, width, top, S.floor + 400 - top), slab(S.x - S.side, S.x, top - 260, ys[0] - top + 260)],
      ceilings: [{ x: S.x - S.side, y: ys[0], stones: 'p' }, ...rows.map((stones, i) => ({ x: S.x, y: ys[i], stones, ...(on[i]?.length ? { petals: on[i] } : {}) }))],
      // (one to run for while a face draws its breath; a cracked one has its own on it)
      petals: rows.flatMap((stones, i) => (stones.includes('F') ? [{ x: petalAt(rows, i), floor: i ? ys[i - 1] : S.floor, n: 1 }] : [])),
    }],
  };
}
/** 7-6's roof he knocks on (DIRECT-52): cracked stones, a petal on the first, and one that holds beside them */
export const crackedLayout = (): DirectLayout => ceilingLayout(['ccp'], [CEIL.storey], [[0]]);
/** 7-2's stair behind the wall (DIRECT-52): in by a doorway, up round the end of every beam, a foothold half way up each rise, and out at the top over the doorway's own wall. `n` beams, odd */
export const STAIR = { x: 260, w: 540, gape: 72, peg: 44, wall: 26, door: 132, floor: F } as const;
export function beamLayout(n = 3, h = 495): DirectLayout {
  const S = STAIR, x0 = S.x, x1 = x0 + S.w, top = F - h, rise = h / (n + 1), y = (k: number) => Math.round(F - k * rise), width = x1 + 900;
  const thin = (a: number, b: number, at: number): Floor => ({ x0: a, x1: b, y: at, style: 'moss_stone', thin: 14 });
  return {
    width, height: F + 400, spawn: { x: x1 + 420, floor: F }, exit: { x: x1 + 760, floor: top }, gray: true,
    beats: [{
      name: 'a stair of beams', x0: 0, x1: width, flags: [{ x: x1 + 330, floor: F }],
      floors: [{ x0: 0, x1: width, y: F, style: 'moss_stone' }, { x0: 0, x1: x0, y: top - 200, style: 'moss_stone', thin: h + 200 }, thin(x1 + S.wall, width, top), thin(x1 - S.gape, x1, top),
        ...Array.from({ length: n + 1 }, (_, k) => { const a = k % 2 ? x1 - S.peg : x0; return thin(a, a + S.peg, Math.round(F - (k + 0.5) * rise)); })],
      beams: [...Array.from({ length: n }, (_, k) => ({ x0: x0 + (k % 2 ? 0 : S.gape), x1: x1 - (k % 2 ? S.gape : 0), y: y(k + 1), thick: 16 })), { x0, x1: x1 - S.gape, y: top, thick: 16 }, { x0: x1, x1: x1 + S.wall, y: top, thick: h - S.door }],
      petals: Array.from({ length: n }, (_, k) => ({ x: k % 2 ? x0 + 120 : x1 - 120, floor: y(k + 1), n: 1 })),
    }],
  };
}
export const ceilingToyLayout = (_s: Setting): DirectLayout => ceilingLayout();
