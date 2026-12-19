import '../../src/game/headlessDom.ts';
import { generateStage } from '../../src/game/stageGenerator.ts';
import { generateAllLevels } from '../../src/game/worldsData.ts';
import { validateStage } from '../../src/game/levelCheck.ts';
import { spireKindFaults } from '../../src/game/spire/spireKinds.ts';
import { spireDoorFaults } from '../../src/game/spire/spireDoor.ts';
import { ringCatchFaults, ringEdges } from '../../src/game/spire/ringCatch.ts';
import { RealPlay } from '../../src/game/realPlay.ts';
import { setDifficulty } from '../../src/game/difficulty.ts';
const cfg = { ...generateAllLevels().find((l) => l.id === '4-9')!, unlocked: true };
const catchToo = process.argv.includes('--catch');
for (const s of ['normal', 'easy'] as const) {
  setDifficulty(s);
  const st = generateStage(cfg, s) as any;
  console.log(`${s}: direct=${st.direct} width=${st.levelWidth ?? cfg.levelWidth} plats=${st.platforms.length} vines=${st.vines.length}`);
  console.log(`  spireKindFaults: ${JSON.stringify(spireKindFaults(st))}`);
  console.log(`  spireDoorFaults: ${JSON.stringify(spireDoorFaults(st.spire, st.platforms))}`);
  const v = validateStage(st);
  console.log(`  validateStage errors ${v.errors.length}: ${JSON.stringify(v.errors.slice(0, 12))}`);
  console.log(`  warnings ${(v.warnings ?? []).length}: ${JSON.stringify((v.warnings ?? []).slice(0, 6))}`);
  if (catchToo) {
    const make = () => new RealPlay('4-9', 1);
    // (ringEdges reads ONE turn of a repeating toy; 4-9's rings do not repeat: the window is the whole strip)
    const W = Math.max(...st.platforms.map((p: any) => p.x + p.width)) + 2;
    const S = { ...st.spire, r: W / (2 * Math.PI), x0: 0, turns: 1 };
    const e = ringEdges(S, make().e.platforms).length;
    const f = ringCatchFaults(S, make);
    console.log(`  ringCatch: ${e} edges, faults ${f.length}: ${JSON.stringify(f.slice(0, 12))}`);
  }
}
