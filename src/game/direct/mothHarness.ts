/**
 * 8-5 "NEXT BRANCH" in gray (ENG-W5F; the lead's picks of 12-24): DEV only, in no world's list. A toy HARNESS (generalitycheck.ts exempts *Harness.ts): it names its id. FIRST ALONE: one moth, one gap, four
 * hops wide, nothing under it. px over the bank's top F.
 */
import type { DirectLayout, Floor, Setting } from './lay.ts';

export const MOTH_TOY = '8-95';
const F = 1000;
/** the gap; where she waits (past the edge) and how high her line is over the banks */
export const MOTH_GAP = { bank: 620, gap: 1380, waits: 150, line: 128, beyond: 700 } as const;
export function mothGapLayout(_s: Setting): DirectLayout {
  const G = MOTH_GAP, a = G.bank, b = a + G.gap, height = F + 620;
  const block = (x0: number, x1: number, y: number): Floor => ({ x0, x1, y, style: 'moss_stone', thin: height - y });
  return {
    width: b + G.beyond, height, spawn: { x: 200, floor: F }, exit: { x: b + 420, floor: F }, gray: 'night', fall: 'heart',
    beats: [{ name: 'the last gap', x0: 0, x1: b + G.beyond, floors: [block(0, a, F), block(b, b + G.beyond, F)], flags: [{ x: 330, floor: F }] }],
    moths: [{ x: a + G.waits, y: F - G.line, x1: b - 40 }],
  };
}
