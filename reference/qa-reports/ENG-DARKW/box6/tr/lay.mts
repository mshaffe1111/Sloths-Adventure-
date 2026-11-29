// the lay and the bots' rims, 3-1 real draft, seeds 1-40 both settings: every dark light (x y r sleep id) and every darkRims rim's light
import { readied, readyDraft } from '../../../../../tools/engine/draft.ts';
import { generateAllLevels } from '../../../../../src/game/worldsData.ts';
import { generateStage, setLayoutVariant } from '../../../../../src/game/stageGenerator.ts';
import { darkRims, runOffRims } from '../../../../../src/game/gen2/dark.ts';
const D = '3-1';
for (let s = 1; s <= 40; s++) for (const d of ['normal', 'easy'] as const) {
  if (readied !== D) readyDraft(D); setLayoutVariant(s);
  let st; try { st = generateStage({ ...generateAllLevels().find((c) => c.id === D && !c.secret)!, unlocked: true }, d); } finally { setLayoutVariant(null); }
  const L = (st.zones ?? []).filter((z) => z.kind === 'dark').flatMap((z) => (z.lights ?? []).map((l) => `${l.x},${l.y},${l.r},${l.sleep ? 1 : 0},${l.id}`));
  const R = darkRims(st).map((r) => `${r.x},${Math.round(r.y)},${r.dir}>${r.light ? `${r.light.x},${r.light.y}` : '-'}`);
  const O = runOffRims(st, d).map((r) => `${r.x},${Math.round(r.y)},${r.dir}>${r.light ? `${r.light.x},${r.light.y}` : '-'}`);
  console.log(`${s} ${d} lights ${L.join(' ')}\n${s} ${d} rims ${R.join(' ')}\n${s} ${d} runoff ${O.join(' ')}`);
}
