import '../../src/game/headlessDom.ts';
import { generateAllLevels } from '../../src/game/worldsData.ts';
import { generateStage, setLayoutVariant } from '../../src/game/stageGenerator.ts';
import { easyStage } from '../../src/game/easyMode.ts';
import { withGoals } from '../../src/game/goals.ts';
import { walkUnderSlotsAll } from '../../src/game/levelCheck.ts';
const want = process.argv.slice(2); // e.g. 1-1:normal:3
for (const w of want) {
  const [id, s, v] = w.split(':');
  const c = generateAllLevels().find((q) => q.id === id)!;
  setLayoutVariant(Number(v));
  const st = s === 'easy' ? easyStage(withGoals(generateStage({ ...c, unlocked: true }, 'easy'))) : withGoals(generateStage({ ...c, unlocked: true }, 'normal'));
  setLayoutVariant(null);
  console.log(`== ${w} gen2=${!!(st as any).gen2} keys=${Object.keys(st).join(',')}`);
  for (const q of walkUnderSlotsAll(st)) {
    console.log(q.text);
    const m = /shelf (\d+)-(\d+) y(\d+)/.exec(q.id)!;
    const x0 = +m[1], y = +m[3];
    const near = st.platforms.filter((p) => p.x < x0 + 900 && p.x + p.width > x0 - 400 && Math.abs(p.y - y) < 200);
    for (const p of near) console.log(`   ${p.id} x${Math.round(p.x)}-${Math.round(p.x + p.width)} y${Math.round(p.y)} h${p.height} ${p.type} tag=${p.tag} style=${p.style} ${Object.keys(p).filter(k=>!['id','x','y','width','height','type','tag','style'].includes(k)).join(',')}`);
  }
}
