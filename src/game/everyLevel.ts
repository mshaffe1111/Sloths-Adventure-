/**
 * EVERY LEVEL OF THE GAME, for the tests that go over them all: the hundred of the ten worlds and the secret ones (secret.ts), which `generateAllLevels()` does not name (W8-PITCH-2, 12-31).
 * A new secret level goes on SECRETS, and every test that asks this list asks it too; levelS1.test.ts holds the list to the registry's. Only tests use it.
 */
import type { DirectLevel } from './direct/lay.ts';
import { DIRECT_LEVELS, SECRET_LEVELS } from './direct/registry.ts';
import { THORNBARK_LEVEL } from './secret.ts';
import type { LevelConfig } from './types.ts';
import { generateAllLevels } from './worldsData.ts';

export const SECRETS: readonly LevelConfig[] = [THORNBARK_LEVEL];
export const everyLevel = (): LevelConfig[] => [...generateAllLevels(), ...SECRETS];
/** a level's laid row, a secret one's too */
export const laidRow = (l: LevelConfig): DirectLevel | undefined => (l.secret ? SECRET_LEVELS : DIRECT_LEVELS)[l.id];
