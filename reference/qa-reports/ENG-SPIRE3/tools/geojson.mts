// args: out.json then cases "id setting layout target"
import '/home/user/Sloths-Adventure-/src/game/headlessDom.ts';
import fs from 'node:fs';
import { generateAllLevels } from '/home/user/Sloths-Adventure-/src/game/worldsData.ts';
import { generateStage, setLayoutVariant } from '/home/user/Sloths-Adventure-/src/game/stageGenerator.ts';
import { easyStage } from '/home/user/Sloths-Adventure-/src/game/easyMode.ts';
import { withGoals } from '/home/user/Sloths-Adventure-/src/game/goals.ts';
const [out, ...cases] = process.argv.slice(2);
const res: any[] = [];
for (const cs of cases) {
  const [id, setting, v, want] = cs.split(' ');
  const c = generateAllLevels().find((l) => l.id === id)!;
  setLayoutVariant(Number(v));
  const st = setting === 'easy' ? easyStage(withGoals(generateStage({ ...c, unlocked: true }, 'easy'))) : withGoals(generateStage({ ...c, unlocked: true }, 'normal'));
  setLayoutVariant(null);
  const t = st.platforms.find((p) => p.id === Number(want))!;
  const X0 = t.x - 700, X1 = t.x + t.width + 700, Y0 = t.y - 700, Y1 = t.y + 450;
  res.push({ case: cs, target: { id: t.id, x: t.x, y: t.y, w: t.width, h: t.height, type: t.type }, box: [X0, Y0, X1, Y1],
    plats: st.platforms.filter((p) => p.x < X1 && p.x + p.width > X0 && p.y < Y1 && p.y + p.height > Y0).map((p) => ({ id: p.id, x: p.x, y: p.y, w: p.width, h: p.height, type: p.type })),
    vines: st.vines.filter((q) => q.x > X0 && q.x < X1 && q.bottomY > Y0 && q.topY < Y1).map((q) => ({ id: q.id, x: q.x, top: q.topY, bot: q.bottomY, kind: q.vineType })) });
}
fs.writeFileSync(out, JSON.stringify(res));
