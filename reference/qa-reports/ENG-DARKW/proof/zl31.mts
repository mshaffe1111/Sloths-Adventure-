import '/home/user/wt/work/src/game/headlessDom.ts';
import { readyDraft } from '/home/user/wt/work/tools/engine/draft.ts';
import { generateAllLevels } from '/home/user/wt/work/src/game/worldsData.ts';
import { generateStage, setLayoutVariant } from '/home/user/wt/work/src/game/stageGenerator.ts';
import { zoneLine } from '/home/user/wt/work/src/game/dotTips.ts';
readyDraft('3-1');
for (const seed of [1, 2]) for (const d of ['normal', 'easy'] as const) {
  setLayoutVariant(seed);
  const st = generateStage({ ...generateAllLevels().find((c) => c.id === '3-1' && !c.secret)!, unlocked: true }, d);
  setLayoutVariant(null);
  const hints = (st as { proto?: { hints: { text: string; teach?: true }[] } }).proto?.hints ?? [];
  const ds = (st.zones ?? []).filter((z) => z.kind === 'dark');
  console.log(`3-1 seed ${seed} ${d}: dark zones ${ds.length}; lines ${JSON.stringify(ds.map((z) => zoneLine(z, hints, () => false)?.text))}; teach hints ${hints.filter((h) => h.teach).length}`);
}
