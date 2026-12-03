// scratch (ENG-PERCH-a): which stages' perches reach drawPerchArt on the REAL draw path (engine.ts 7798: drawProtoScene only with
// paintKit; vines = proto.ladders ? swingVines (no tree_climb) : plainVines (!v.kit && !isFalseLiana))
import '/home/user/Sloths-Adventure-/src/game/headlessDom.ts';
import { generateAllLevels } from '/home/user/Sloths-Adventure-/src/game/worldsData.ts';
import { generateStage, setLayoutVariant } from '/home/user/Sloths-Adventure-/src/game/stageGenerator.ts';
const ids = process.argv[2].split(',').filter(Boolean);
for (const c of generateAllLevels().filter((c: any) => ids.includes(c.id))) {
  setLayoutVariant(1); const st: any = generateStage({ ...c, unlocked: true }, 'normal'); setLayoutVariant(null);
  const vines = st.vines ?? [];
  const all = vines.filter((v: any) => v.vineType === 'tree_climb' && !v.rope && !v.pair && !v.field);
  const plain = all.filter((v: any) => !v.kit && v.snake?.route !== 'still');
  let n = 0;
  if (!st.proto?.ladders) for (const p of st.platforms) {
    if (p.push || p.art || p.height >= 50 || p.style !== 'branch' || p.width > 220 || p.type === 'fragile') continue;
    if (plain.find((t: any) => t.x >= p.x && t.x <= p.x + p.width && Math.abs(t.topY + 2 - p.y) < 4)) n++;
  }
  console.log([c.id, 'proto', !!st.proto, 'ladders', !!st.proto?.ladders, 'trunkTops', all.length, 'kitTrunks', all.filter((v: any) => v.kit).length, 'perchesDrawn(L1 normal)', n].join('\t'));
}
console.log('EXIT 0');
