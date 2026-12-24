/**
 * 8-5 "NEXT BRANCH" in gray (ENG-W5F; the lead's picks of 12-24): DEV only, in no world's list. A toy HARNESS (generalitycheck.ts exempts *Harness.ts): it names its id.
 *  1 THE FIRST GAP   wide, its far bank higher than any double jump: one moth, one bud, which tells him when.
 *  2 THE STAIRS      four buds, each higher, each throwing her higher: one moth up a cliff. The first tells, the others only open a little as she is over them.
 *  3 THE LAST GAP    four kicks on one moth over uneven buds: one low, one high and a little behind him. From the third grab she has had enough: she turns her back and flies the other way, right over that
 *                    one. Over, she comes down beside him, looks at him, and he says sorry once more. Then she goes.
 *  4 NO MOTH IS LEFT only the great moon, much too near.
 */
import type { MothRow } from '../moth.ts';
import type { Beat, DirectLayout, Floor, Setting } from './lay.ts';

export const MOTH_TOY = '8-95';
/** the first bank's end; her line over a bank, and where she waits past its edge; how deep her buds stand under her line */
export const MOTH_ROW = { edge: 620, line: 128, waits: 150, deep: 250, bank: 430 } as const;
export const FIRST_GAP = { gap: 700, up: 190, line: 214, waits: 140, bud: 170 } as const;
export const STAIRS = { first: 110, every: 230, rise: 50, on: 130, n: 4, near: 54, gap: 1130, up: 202 } as const;
/** each bud: how far on from where she waits, how much lower than the rest, how far on it throws her */
export const LAST_GAP = { gap: 1200, enough: 3, buds: [{ at: 110, low: 0, on: 200 }, { at: 440, low: 60, on: 250, near: 36 }, { at: 560, low: -40, on: 150, near: 52 }, { at: 730, low: 20, on: 210, near: 36 }] } as const;
export const GREAT_MOON = { off: 285, up: 150, r: 150 } as const;

const down = (x0: number, x1: number, y: number, H: number): Floor => ({ x0, x1, y, style: 'moss_stone', thin: H - y });
const firstMoth = (a: number, b: number, F: number): MothRow => { const y = F - FIRST_GAP.line, x = a + FIRST_GAP.waits; return { x, y, x1: b - 40, buds: [{ x: x + FIRST_GAP.bud, y: y + MOTH_ROW.deep, on: 150, tells: true }], free: true }; };
const stairsMoth = (a: number, b: number, F: number): MothRow => { const S = STAIRS, y = F - MOTH_ROW.line, x = a + MOTH_ROW.waits; return { x, y, x1: b - 40, buds: Array.from({ length: S.n }, (_, k) => ({ x: x + S.first + k * S.every, y: y + MOTH_ROW.deep - k * S.rise, on: S.on, rise: S.rise, near: S.near, ...(k ? {} : { tells: true as const }) })) }; };
const lastMoth = (a: number, b: number, F: number): MothRow => { const y = F - MOTH_ROW.line, x = a + MOTH_ROW.waits; return { x, y, x1: b - 40, enough: LAST_GAP.enough, parts: true, buds: LAST_GAP.buds.map((q) => ({ x: x + q.at, y: y + MOTH_ROW.deep + q.low, on: q.on, ...('near' in q ? { near: q.near } : {}) })) }; };

export type MothPart = 'whole' | 'first' | 'stairs' | 'last';
export function mothLayout(part: MothPart, _s: Setting): DirectLayout {
  const F0 = part === 'whole' || part === 'first' ? 1700 : 1300, H = F0 + 560, beats: Beat[] = [], moths: MothRow[] = [], bank = MOTH_ROW.bank;
  let x: number = MOTH_ROW.edge, F = F0;
  const beat = (name: string, x0: number, x1: number, y: number, flag: number) => beats.push({ name, x0, x1, floors: [down(x0, x1, y, H)], flags: [{ x: flag, floor: y }] });
  beat('the bank', 0, x, F, 330);
  /** a gap, and the bank past it */
  const gap = (name: string, wide: number, up: number, moth: (a: number, b: number, F: number) => MothRow) => { const a = x, b = a + wide; moths.push(moth(a, b, F)); F -= up; x = b + bank; beats[beats.length - 1].x1 = b; beat(name, b, x, F, b + (moths[moths.length - 1].parts ? 300 : 150)); };
  if (part === 'whole' || part === 'first') gap('over the first gap', FIRST_GAP.gap, FIRST_GAP.up, firstMoth);
  if (part === 'whole' || part === 'stairs') gap('up the stairs', STAIRS.gap, STAIRS.up, stairsMoth);
  if (part === 'whole' || part === 'last') gap('no moth is left', LAST_GAP.gap, 0, lastMoth);
  const moon = part === 'whole' || part === 'last', width = x + (moon ? 900 : 60);
  beats[beats.length - 1].x1 = width;
  return { width, height: H, spawn: { x: 200, floor: F0 }, exit: { x: moon ? width - 120 : x - 60, floor: F }, // (the level's wall stands at it: past the moon)
    gray: 'night', fall: 'heart', beats, moths, ...(moon ? { endsSelf: true as const, greatMoth: { x: x + GREAT_MOON.off, y: F - GREAT_MOON.up, r: GREAT_MOON.r } } : {}) };
}
