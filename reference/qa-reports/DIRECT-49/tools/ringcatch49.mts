import '../../../../src/game/headlessDom.ts';
import { generateStage } from '../../../../src/game/stageGenerator.ts';
import { generateAllLevels } from '../../../../src/game/worldsData.ts';
import { ringCatchFaults } from '../../../../src/game/spire/ringCatch.ts';
import { RealPlay } from '../../../../src/game/realPlay.ts';
import { setDifficulty } from '../../../../src/game/difficulty.ts';
const cfg = { ...generateAllLevels().find((l) => l.id === '4-9')!, unlocked: true };
for (const s of ['normal', 'easy'] as const) {
  setDifficulty(s);
  const st = generateStage(cfg, s) as any;
  const f = ringCatchFaults(st.spire, () => new RealPlay('4-9', 1));
  // (a block taller than a ring: a pillar or a buttress, down to the bed)
  const walls = st.platforms.filter((p: any) => p.height > 300);
  let wall = 0; const other: string[] = [];
  for (const m of f) {
    const x = Number(/at x (\d+)/.exec(m)![1]), y = Number(/y (\d+)\)/.exec(m)![1]), right = m.includes('right end');
    // (the floor's end abuts a wall standing over its level: the drop's spot, just past the end, is inside it)
    const inWall = walls.some((p: any) => p.y < y && (right ? Math.abs(p.x - x) <= 1 : Math.abs(p.x + p.width - x) <= 1));
    if (inWall) wall++; else other.push(m);
  }
  console.log(`${s}: ${f.length} faults; ${wall} a drop placed inside a wall the floor's end abuts; others ${other.length}: ${JSON.stringify(other)}`);
}
