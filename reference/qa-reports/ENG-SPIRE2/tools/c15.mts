import '../../../../src/game/headlessDom.ts';
import { generateAllLevels } from '../../../../src/game/worldsData.ts';
import { generateStage, setLayoutVariant } from '../../../../src/game/stageGenerator.ts';
import { withGoals } from '../../../../src/game/goals.ts';
import { vaultWood } from '../../../../src/game/vineTop.ts';
const c = generateAllLevels().find((q) => q.id === '1-5')!;
setLayoutVariant(1);
const st: any = withGoals(generateStage({ ...c, unlocked: true }, 'normal'));
setLayoutVariant(null);
const kinds = new Map<string, number>();
for (const v of st.vines.filter((q: any) => q.vineType === 'tree_climb')) for (const d of [-1, 1] as const) for (const q of vaultWood(v, st.platforms, d)) if (q.type === 'fragile') { const k = `creak ${q.creak ?? '-'} crumbleAfter ${q.crumbleAfter ?? '-'} hold ${q.hold ?? '-'} tag ${String(q.tag ?? '-').split(':')[1] ?? q.tag}`; kinds.set(k, (kinds.get(k) ?? 0) + 1); }
console.log('1-5 normal L1, the fragile platforms climbing vines vault onto, by kind:', JSON.stringify([...kinds]));
