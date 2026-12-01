// KIT-W3a box ah (step 2, the sky lip): on 3-1's REAL row, per roll: the brick laid at S (the signature node, node job 'S'), its
// pieces (key, x/y/width), and whether the roll's glow dark carries a sky (zone.sky) and over which lip. Usage: SEEDS=1,..,8 npx tsx <this>
import '../../../../src/game/headlessDom.ts';
import { readied, readyDraft } from '../../../../tools/engine/draft.ts';
import { buildStage } from '../../../../tools/engine/libstage.ts';
import { STAGE_31 } from '../../../../src/game/gen2/worlds/w3.ts';
if (readied !== STAGE_31) readyDraft(STAGE_31);
const bricks = new Map<string, number>();
let sky = 0, rolls = 0;
for (const seed of (process.env.SEEDS ?? '1,2,3,4,5,6,7,8').split(',').map(Number)) for (const d of ['normal', 'easy'] as const) {
  rolls++;
  const st: any = buildStage(STAGE_31, seed, d);
  const secs = st.gen2.sections as any[], nodes = st.gen2.graph.nodes as any[];
  const node = (s: any) => (s ? nodes.find((n) => n.id === s.node) : undefined);
  const SS = secs.filter((s) => node(s)?.job === 'signature'), S = SS[0];
  for (const s of SS) bricks.set(s.template, (bricks.get(s.template) ?? 0) + 1);
  const skies = (st.zones as any[]).filter((z) => z.kind === 'dark' && z.sky);
  if (skies.length) sky++;
  const ps = SS.flatMap((s) => s.pieces ?? []).map((p: any) => `${p.key}@x${Math.round(p.platform.x)},y${Math.round(p.platform.y)},w${Math.round(p.platform.width)}`);
  console.log(`SSEC ${d} ${seed}: S=${SS.map((s) => s.template).join(',')} | ${ps.join(' ')} | skies ${skies.length}${skies.map((z) => ` lip x${z.sky.lip.x0}-${z.sky.lip.x1} y${z.sky.lip.y} (its dark y${Math.round(z.top)}-${Math.round(z.bottom)}; the stage's lowest floor y${Math.max(...(st.platforms as any[]).map((q) => q.y))})`).join('')}`);
}
console.log(`SSEC COUNTS: ${rolls} rolls; bricks at S: ${[...bricks].map(([k, v]) => `${k} ${v}`).join(', ')}; rolls with a sky: ${sky}/${rolls}`);
