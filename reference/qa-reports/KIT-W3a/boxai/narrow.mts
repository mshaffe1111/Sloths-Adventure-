import '/home/user/Sloths-Adventure-/src/game/headlessDom.ts';
import { generateAllLevels } from '/home/user/Sloths-Adventure-/src/game/worldsData.ts';
import { generateStage, setLayoutVariant } from '/home/user/Sloths-Adventure-/src/game/stageGenerator.ts';
import { paintedBank } from '/home/user/Sloths-Adventure-/src/game/w1Pits.ts';
import { loadSeedList } from '/home/user/Sloths-Adventure-/src/game/gen2/seedList.ts';
await loadSeedList('3-1');
const cfg = generateAllLevels().find((l) => l.id === '3-1')!;
setLayoutVariant(1);
const st = generateStage(cfg);
const banks = st.platforms.filter(paintedBank);
console.log('seed', (st as any).gen2?.seed, 'banks', banks.length);
for (const p of banks) {
  const under = banks.filter((q) => q !== p && q.y > p.y + 2 && q.x < p.x + p.width && q.x + q.width > p.x);
  if (p.width < 60 || !under.length) console.log(JSON.stringify({ id: p.id, x: Math.round(p.x), y: p.y, w: Math.round(p.width), h: p.height, style: p.style, soil: p.soil, under: under.length }));
}
