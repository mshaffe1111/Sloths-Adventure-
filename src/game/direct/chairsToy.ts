/** ENG-W5C's toys in the real engine, for their tests and the toy bar (a toy's stage is laid only while it is built) */
import { DIRECT_LEVELS } from './registry.ts';
import { withFixtureConfig, RealPlay } from '../realPlay.ts';
import { setDifficulty } from '../difficulty.ts';
import { threadFixtureLevel } from '../threadFixtureStage.ts';
import type { DirectLayout, Setting } from './lay.ts';
import type { ChairsPlay } from '../w5ChairsPlay.ts';
import type { SoftState } from '../w5Kit.ts';

export function onChairToy<X>(id: string, lay: (s: Setting) => DirectLayout, setting: Setting, fn: () => X): X {
  setDifficulty(setting);
  DIRECT_LEVELS[id] = { id, layouts: [{ normal: lay('normal'), easy: lay('easy') }] };
  try {
    return withFixtureConfig(threadFixtureLevel(id), fn);
  } finally {
    delete DIRECT_LEVELS[id];
  }
}
export const chairToy = (id: string, lay: (s: Setting) => DirectLayout, setting: Setting): RealPlay => onChairToy(id, lay, setting, () => new RealPlay(id, 1));
export const w5Of = (sim: RealPlay) => (sim.e as unknown as { w5: { held: boolean; softNow: SoftState; chairs: ChairsPlay; stumpView: { spotFull(i: number): boolean } } }).w5;
