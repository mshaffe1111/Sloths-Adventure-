/**
 * THE WAYS HAND-MADE LEVELS MARK THEMSELVES (ENG-BOTS2, 12-22, for DIRECT-59). The tracer cannot follow a way that a chair, a light or a flower
 * makes: on 5-9 it failed, the bots took the straight line to the shrine and never came to its door. A level that lays its own way has a row here,
 * and every bot run without a route of its own (castBots, levelcost, the lead's play tool) goes by it, before any tracing.
 * A row: the level's id and its way on a setting, a point every 24 px or so, `rope` on a vine.
 */
import { build59 } from '../../src/game/direct/level59.ts';
import { route59 } from '../../src/game/direct/level59Harness.ts';
import { build68, TREE68 } from '../../src/game/direct/level68.ts';

export interface WayPt { x: number; y: number; rope?: true }
export const LAID_WAYS: Record<string, (setting: 'normal' | 'easy') => WayPt[]> = {
  '5-9': (s) => route59(build59(s).way),
  // (6-8: up a climbing root is a rope; lianas, claw roots and the water that carries him no tracer follows once the tide has a clear mark)
  '6-8': (s) => route59(build68(s).marks.way.map(([x, up], i, all) => ({ x, y: TREE68.foot - up, ...(i && all[i - 1][0] === x && up - all[i - 1][1] > 100 ? { rope: true as const } : {}) }))),
};
export const laidWay = (id: string, setting: 'normal' | 'easy'): WayPt[] | undefined => LAID_WAYS[id]?.(setting);
