// KIT-W3a box l: for R-165.603 (the dark piece merges touching boxes, E1): on 3-1's draft row (dark.test.ts built()), each roll's dark
// boxes in order down, and whether each TOUCHES or overlaps one already met (x and y), so the merge rule can be checked to make ONE zone.
import '../../../../src/game/headlessDom.ts';
import { readied, readyDraft } from '../../../../tools/engine/draft.ts';
import '../../../../src/game/realPlay.ts';
import { generateAllLevels } from '../../../../src/game/worldsData.ts';
import { generateStage, setLayoutVariant } from '../../../../src/game/stageGenerator.ts';
if (readied !== '3-1') readyDraft('3-1');
for (const seed of (process.env.SEEDS ?? '1,6').split(',').map(Number)) for (const d of ['normal', 'easy'] as const) {
  setLayoutVariant(seed);
  let st: any;
  try { st = generateStage({ ...generateAllLevels().find((c) => c.id === '3-1' && !c.secret)!, unlocked: true } as never, d); } finally { setLayoutVariant(null); }
  const z = (st.zones ?? []).filter((q: any) => q.kind === 'dark').sort((a: any, b: any) => a.top - b.top);
  const touch = (a: any, b: any) => a.x0 <= b.x1 && b.x0 <= a.x1 && a.top <= b.bottom && b.top <= a.bottom;
  const apart = z.filter((b: any, i: number) => i > 0 && !z.slice(0, i).some((a: any) => touch(a, b)));
  const groups: any[][] = [];
  for (const b of z) { const g = groups.filter((gr) => gr.some((a) => touch(a, b))); if (!g.length) groups.push([b]); else { const m = g.flat(); for (const gr of g) groups.splice(groups.indexOf(gr), 1); groups.push([...m, b]); } }
  console.log(`${d} ${seed}: ${z.length} boxes -> ${groups.length} zone(s) if touching boxes merge; boxes touching none above: ${apart.length}${apart.length ? ' e.g. ' + apart.slice(0, 3).map((b: any) => `${b.x0}-${b.x1} y${Math.round(b.top)}-${Math.round(b.bottom)}`).join(', ') : ''}`);
}
