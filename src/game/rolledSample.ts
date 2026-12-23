/**
 * rolledSample — A STAGE STILL ROLLED BY THE GENERATOR, FOUND BY WHAT A TEST NEEDS OF IT (tests only; DIRECT-63, 12-23). A test that wants "a rolled
 * stage with a swinging liana" used to name one, 6-3; when that stage was laid by hand the test fell with it, and so will each named next. It asks here:
 * the latest stage of the road that is not a hand-made level and has the thing. None left is a failure, never a skip.
 */
import { DIRECT_LEVELS } from './direct/registry.ts';
import { GEN2_STAGES } from './gen2/game.ts';
import { RealPlay } from './realPlay.ts';
import type { GeneratedStage } from './stageGenerator.ts';

export type Need = 'any' | 'liana' | 'room';
const HAS: Record<Need, (st: GeneratedStage) => boolean> = {
  any: () => true,
  // (its first vine that is no tree, for the tests take that one)
  liana: (st) => (st.vines.find((v) => v.vineType !== 'tree_climb')?.swingAmp ?? 0) > 0,
  room: (st) => !!(st as { kit?: { rooms?: unknown[] } }).kit?.rooms?.length,
};
const found = new Map<Need, string>();
export function rolledSample(need: Need = 'any'): string {
  const had = found.get(need);
  if (had) return had;
  for (const id of Object.keys(GEN2_STAGES).reverse()) if (!DIRECT_LEVELS[id] && HAS[need](new RealPlay(id, 1).stage)) { found.set(need, id); return id; }
  throw new Error(`no rolled stage is left with '${need}': the test that asked needs a thing of its own to stand on`);
}
