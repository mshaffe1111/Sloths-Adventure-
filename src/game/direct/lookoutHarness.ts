/**
 * THE COLLARED LOOKOUT on one toy row (ENG-48A P1; 4-8 "Her Cliff, Floor by Floor" in World 4's mix, floor I: "knock fruit down; slip past
 * while it eats. Its fur bristles first, the fair warning"; the lead's ruling A, 12-15: the lookout is a GATEKEEPER at its stair-head):
 * `window.__play('4-60')`, DEV only; in no world's list. A toy HARNESS (generalitycheck.ts exempts *Harness.ts): it names its id. On World
 * 4's own config (4-1's look).
 * A floor, a fruit tree just outside the lookout's watch, the lookout sitting at the foot of the stair (a climb up the rock), the ledge above
 * with the shrine. Unfed it will not let him up; seen in the open it bristles, then screeches and shoos him back a step. Knock the fruit
 * down: it goes to eat, sees nothing, and he slips up the stair.
 * Read by lookoutRow.test.ts (the real engine, both settings) and tools/inspect/bots48.ts.
 */
import type { DirectLayout, Setting } from './lay.ts';

export const LOOKOUT_TOY = '4-60';
export const LOOKOUT_ROW = {
  floor: 700, width: 2400, spawn: 160, tree: 1040, monkey: 1160, watch: [1060, 1200] as const, climb: 1200, ledge: 420, ledge0: 1230,
  exit: 1900,
} as const;

export function lookoutToyLayout(_setting: Setting): DirectLayout {
  const T = LOOKOUT_ROW;
  return {
    width: T.width, height: 1100, spawn: { x: T.spawn, floor: T.floor }, exit: { x: T.exit, floor: T.ledge },
    beats: [{
      name: 'A the collared lookout', x0: 0, x1: T.width,
      floors: [{ x0: 0, x1: T.ledge0, y: T.floor, style: 'moss_stone' }, { x0: T.ledge0, x1: T.width, y: T.ledge, style: 'moss_stone' }],
      climbs: [{ x: T.climb, top: T.ledge, bottom: T.floor }],
      fruit: [{ x: T.tree, floor: T.floor }],
      monkeys: [{ job: 'lookout', x: T.monkey, floor: T.floor, x0: T.watch[0], x1: T.watch[1], stair: T.climb }],
      notches: [{ x: T.ledge0 + 60, floor: T.floor, n: 1 }],
    }],
  };
}
