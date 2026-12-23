import '../../src/game/headlessDom.ts';
import { validateStage } from '../../src/game/levelCheck.ts';
import { layDirect } from '../../src/game/direct/lay.ts';
import { setDifficulty } from '../../src/game/difficulty.ts';
import { threadFixtureLevel } from '../../src/game/threadFixtureStage.ts';
import { HERD_TOYS } from '../../src/game/direct/herdHarness.ts';
import { neighbourView } from '../../src/game/neighbours.ts';
for (const [id, lay] of HERD_TOYS) for (const s of ['normal','easy'] as const) { setDifficulty(s); const st = layDirect(threadFixtureLevel(id), lay(s), s); const v = validateStage(st); console.log(id, s, JSON.stringify(v.errors).slice(0,400)); }
