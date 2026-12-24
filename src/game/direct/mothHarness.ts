/**
 * 8-5 "NEXT BRANCH" in gray (ENG-W5F; the lead's picks of 12-24): DEV only, in no world's list. A toy HARNESS (generalitycheck.ts exempts *Harness.ts): it names its id. FIRST ALONE: one moth, one gap, four
 * hops wide, nothing under it. px over the bank's top F.
 */
import type { DirectLayout, Floor, Setting } from './lay.ts';

export const MOTH_TOY = '8-95';
const F = 1000;
/** the gap; where she waits (past the edge) and how high her line is over the banks */
export const MOTH_GAP = { bank: 620, gap: 1380, waits: 150, line: 128, beyond: 700 } as const;
/** buds under her line: the first this far on from where she waits, then one every `every`; so deep under her line; each throws her `on` */
export const MOTH_BUDS = { first: 110, every: 320, deep: 250, on: 200, n: 4 } as const;
/** the first gap: wide, and its far bank higher than any double jump; one bud */
export const FIRST_GAP = { gap: 470, up: 190, line: 214, waits: 140, bud: 100 } as const;
export function firstGapLayout(_s: Setting): DirectLayout {
  const G = FIRST_GAP, a = MOTH_GAP.bank, b = a + G.gap, height = F + 620, y = F - G.line;
  const block = (x0: number, x1: number, top: number): Floor => ({ x0, x1, y: top, style: 'moss_stone', thin: height - top });
  return {
    width: b + MOTH_GAP.beyond, height, spawn: { x: 200, floor: F }, exit: { x: b + 420, floor: F - G.up }, gray: 'night', fall: 'heart',
    beats: [{ name: 'the first gap', x0: 0, x1: b + MOTH_GAP.beyond, floors: [block(0, a, F), block(b, b + MOTH_GAP.beyond, F - G.up)], flags: [{ x: 330, floor: F }] }],
    moths: [{ x: a + G.waits, y, x1: b - 40, buds: [{ x: a + G.waits + G.bud, y: y + MOTH_BUDS.deep, on: 60 }] }],
  };
}
export function mothGapLayout(_s: Setting, buds = true): DirectLayout {
  const G = MOTH_GAP, a = G.bank, b = a + G.gap, height = F + 620;
  const block = (x0: number, x1: number, y: number): Floor => ({ x0, x1, y, style: 'moss_stone', thin: height - y });
  return {
    width: b + G.beyond, height, spawn: { x: 200, floor: F }, exit: { x: b + 420, floor: F }, gray: 'night', fall: 'heart',
    beats: [{ name: 'the last gap', x0: 0, x1: b + G.beyond, floors: [block(0, a, F), block(b, b + G.beyond, F)], flags: [{ x: 330, floor: F }] }],
    moths: [{ x: a + G.waits, y: F - G.line, x1: b - 40, ...(buds ? { buds: Array.from({ length: MOTH_BUDS.n }, (_, k) => ({ x: a + G.waits + MOTH_BUDS.first + k * MOTH_BUDS.every, y: F - G.line + MOTH_BUDS.deep, on: MOTH_BUDS.on })) } : {}) }],
  };
}
