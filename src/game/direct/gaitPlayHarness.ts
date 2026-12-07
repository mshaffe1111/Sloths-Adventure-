/**
 * The walking giant's toy row, PLAYED (a test HARNESS: generalitycheck.ts exempts *Harness.ts): lists the toy (gaitHarness.ts) as a
 * direct level under its own id while a test runs, with its config found by id (realPlay.ts withFixtureConfig), so the real engine and
 * the bots build it exactly as the game builds a direct level. Never a stage of the game: the listing is taken off again.
 */
import { DIRECT_LEVELS } from './registry.ts';
import type { DirectLevel } from './lay.ts';
import { GAIT_LEVEL, GAIT_TOY, gaitCfg } from './gaitHarness.ts';
import { withFixtureConfig } from '../realPlay.ts';

export function withGaitToy<T>(fn: () => T, level: DirectLevel = GAIT_LEVEL): T {
  if (DIRECT_LEVELS[GAIT_TOY]) throw new Error(`withGaitToy: ${GAIT_TOY} is already a direct level`);
  DIRECT_LEVELS[GAIT_TOY] = level;
  try { return withFixtureConfig(gaitCfg, fn); } finally { delete DIRECT_LEVELS[GAIT_TOY]; }
}
