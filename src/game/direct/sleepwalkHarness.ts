/**
 * SLEEPWALKERS, a gray toy (8-7 "Lemmings"; ENG-W6HERD; sleepwalk.ts, pieces/sleepwalkPiece.ts, direct/lay.ts DirectLayout.sleepwalk): `?fixture=sleepwalk`, or its own page,
 * python3 tools/testlink/build.py --toy w87. DEV only; in no world's list. A toy HARNESS (generalitycheck.ts exempts *Harness.ts): it names its id.
 *   bridge   the bridge alone: four little ones, two gaps, a bed. He hangs in the first till they are over, and runs ahead of them to the second
 */
import type { DirectLayout, Floor, Setting } from './lay.ts';
import type { Box, SleepRow } from '../sleepwalk.ts';

export const SLEEP_TOY = '8-70';
export type SleepWay = 'bridge';
const F = 1000, GAP = 116;
const boxes = (floors: readonly Floor[], height: number): Box[] => floors.map((f) => ({ x0: f.x0, x1: f.x1, y: f.y, bottom: f.y + (f.thin ?? height - f.y) }));
export function sleepLayout(_way: SleepWay = 'bridge', _s: Setting = 'normal'): DirectLayout {
  const width = 1500, height = 1500, a = 420, b = a + GAP + 290, floors: Floor[] = [[0, a], [a + GAP, b], [b + GAP, width]].map(([x0, x1]) => ({ x0, x1, y: F, style: 'moss_stone', thin: 60 }));
  const sleepwalk: SleepRow = { boxes: boxes(floors, height), gaps: [{ x0: a, x1: a + GAP, y: F }, { x0: b, x1: b + GAP, y: F }], dens: [{ x: 190, y: F, dir: 1, n: 4, wait: 0.2 }], nest: { x: b + GAP + 260, y: F }, enough: 4 };
  return { width, height, spawn: { x: 60, floor: F }, exit: { x: width - 60, floor: F }, gray: true, endsSelf: true, sleepwalk, beats: [{ name: 'the bridge', x0: 0, x1: width, floors }] };
}
