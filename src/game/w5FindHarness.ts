/**
 * Where a World 5 rule is met, for the tests: a soft floor he sits down on in a living level, found BY PROPERTY (a level that holds none THROWS, so a test
 * never passes on nothing), and two laid toys no level's change can take away (a step, a dip).
 */
import { G } from './protoStage.ts';
import { RealPlay } from './realPlay.ts';
import { chairToy } from './direct/chairsToy.ts';
import { CHAIR_TOY } from './direct/chairsHarness.ts';
import type { DirectLayout, Setting } from './direct/lay.ts';
import type { Platform } from './types.ts';

/** the widest soft floor of this level (a moss bed, a bolster, a rug) with nothing hard in his way over it */
export function softPlace(sim: RealPlay, id: string): Platform {
  const q = sim.platforms.filter((s) => s.soft && !s.broken && s.width >= 120).sort((a, b) => b.width - a.width)[0];
  if (!q) throw new Error(`${id} holds no soft floor to walk on`);
  return q;
}
/** put down on its near end he walks to its middle, stops there, and sits; the game time he was held at */
export function sitDown(sim: RealPlay, q: Platform): number {
  sim.stand(q.x + 24, q.y);
  for (let i = 0; i < 60 && sim.p.x < q.x + q.width / 2 - 12; i++) sim.frame({ right: true });
  for (let i = 0; i < 60 && !sim.e.w5.held; i++) sim.frame();
  if (!sim.e.w5.held) throw new Error(`he did not sit at x ${Math.round(sim.p.x)}`);
  return sim.e.gameTime;
}

/** STEPS on World 5's own engine rules, on a laid toy that no level's change can take away (the old hand-built stages held these tests' stumps till 12-22):
 *  open floor at G from x 0, and a solid block `wide` px across standing on it for each height, the first at STEP_X, 500 px apart. `x` = its near face */
export const STEP_X = 1200;
export function stepToy(heights: readonly number[], wide = 80, setting: Setting = 'normal'): { sim: RealPlay; steps: Array<{ x: number; h: number }> } {
  const steps = heights.map((h, i) => ({ x: STEP_X + i * 500, h })), width = STEP_X + heights.length * 500 + 900;
  const lay = (): DirectLayout => ({
    width, height: 900, spawn: { x: 160, floor: G }, exit: { x: width - 200, floor: G },
    beats: [{ name: 'steps', x0: 0, x1: width, floors: [{ x0: 0, x1: width, y: G, style: 'moss_stone' }, ...steps.map((q) => ({ x0: q.x, x1: q.x + wide, y: G - q.h, style: 'moss_stone' as const }))], softBeds: [{ kind: 'mossBed', x: 600, floor: G }] }],
  });
  return { sim: chairToy(CHAIR_TOY, lay, setting), steps };
}
/** a DIP in the same laid way: open floor at G with a pit 110 px deep and 400 across in it, and steps up out of it at its far
 *  side, each `ups` px over the foot; the bank itself is the last step */
export function dipToy(ups: readonly number[]): { sim: RealPlay; pit: { edge: number; far: number } } {
  const edge = 1200, far = 1600, foot = G + 110, n = ups.length;
  const lay = (): DirectLayout => ({
    width: 3000, height: 1000, spawn: { x: 160, floor: G }, exit: { x: 2800, floor: G },
    beats: [{ name: 'dip', x0: 0, x1: 3000, floors: [
      { x0: 0, x1: edge, y: G, style: 'moss_stone' }, { x0: edge, x1: far, y: foot, style: 'moss_stone' }, { x0: far, x1: 3000, y: G, style: 'moss_stone' },
      ...ups.map((u, i) => ({ x0: far - (n - i) * 120, x1: far - (n - i - 1) * 120, y: foot - u, style: 'moss_stone' as const })),
    ], softBeds: [{ kind: 'mossBed', x: 600, floor: G }] }],
  });
  return { sim: chairToy(CHAIR_TOY, lay, 'normal'), pit: { edge, far } };
}
