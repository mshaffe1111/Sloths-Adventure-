/**
 * THE GUARD AT THE STAIR-HEAD on one toy row (ENG-48A P2; 4-8 "Her Cliff, Floor by Floor" in World 4's mix: "a guard at the stair-head;
 * wait for a gust and it tumbles aside on its ledge, never over a drop"): `window.__play('4-61')`, DEV only; in no world's list. A toy
 * HARNESS (generalitycheck.ts exempts *Harness.ts): it names its id. On World 4's own config (4-1's look).
 * A floor, a chime post, a gust lane over the guard's beat, the guard pacing at the foot of the stair (a climb up the rock), and the
 * ledge above with the shrine. The gust blows `dir` (the toy's own: both ways are proven, guardRow.test.ts).
 * Read by guardRow.test.ts (the real engine, both settings, both winds) and tools/inspect/bots48.ts.
 */
import type { DirectLayout, Setting } from './lay.ts';

export const GUARD_TOY = '4-61';
export const GUARD_ROW = {
  floor: 700, width: 2400, spawn: 160, chime: 900, lane0: 760, lane1: 1560, guard: 1300, beat: [1200, 1400] as const,
  climb: 1500, ledge: 420, ledge0: 1530, exit: 2100,
  /** the gust's cycle (s): its first knock comes about 2 s after he has walked up to the guard, so he meets it on its feet and waits */
  period: 9,
} as const;

export function guardToyLayout(_setting: Setting, dir: 1 | -1 = 1): DirectLayout {
  const T = GUARD_ROW;
  return {
    width: T.width, height: 1100, spawn: { x: T.spawn, floor: T.floor }, exit: { x: T.exit, floor: T.ledge },
    beats: [{
      name: 'A the guard at the stair-head', x0: 0, x1: T.width,
      floors: [{ x0: 0, x1: T.ledge0, y: T.floor, style: 'moss_stone' }, { x0: T.ledge0, x1: T.width, y: T.ledge, style: 'moss_stone' }],
      climbs: [{ x: T.climb, top: T.ledge, bottom: T.floor }],
      gusts: [{ x0: T.lane0, x1: T.lane1, floor: T.floor, dir, chimes: [T.chime], period: T.period }],
      monkeys: [{ job: 'guard', x: T.guard, floor: T.floor, x0: T.beat[0], x1: T.beat[1] }],
      notches: [{ x: T.ledge0 + 60, floor: T.floor, n: 2 }],
    }],
  };
}
