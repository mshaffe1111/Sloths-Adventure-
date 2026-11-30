// ENG-THORN probe: can a `hurt` jump place (a hollow over World 3's thorn floor) sit in a DOWN tower (3-1's draft row)?
//   npx tsx tools/engine/runs/thornTower.ts
import '../../../src/game/headlessDom.ts';
import { readyDraft } from '../draft.ts';
import { generateAllLevels } from '../../../src/game/worldsData.ts';
import { buildGen2Stage } from '../../../src/game/gen2/pipeline.ts';
import { LISTED } from '../../../src/game/gen2/listed.ts';
import { W3_DOWN } from '../../../src/game/gen2/worlds/w3.ts';
import type { SectionTemplate, WorldKit } from '../../../src/game/gen2/types.ts';
readyDraft('3-1');
const cfg = { ...generateAllLevels().find((c) => c.id === '3-1' && !c.secret)!, unlocked: true };
const base = LISTED['3-1'].kit();
const drops = W3_DOWN.find((s) => s.pieces.some((p) => p.key === 'b' && p.place.kind === 'jump'))!;
const toy: SectionTemplate = { ...drops, id: 'w3-thorn-toy', maxPerStage: 1,
  pieces: drops.pieces.map((p) => (p.key === 'b' && p.place.kind === 'jump' ? { ...p, place: { ...p.place, hurt: true, ...(process.env.WIDE ? { gapPx: [80, 89] as [number, number] } : {}) } } : p)) };
const kit: WorldKit = { ...base, manifest: { ...base.manifest, sections: [...base.manifest.sections, toy] } };
for (const d of ['normal', 'easy'] as const) for (let seed = 1; seed <= Number(process.env.N ?? 12); seed++) {
  let st;
  try { st = buildGen2Stage({ config: cfg, kit, seed, difficulty: d }); } catch (e) { console.log(d, seed, 'THROWS', String(e).slice(0, 160)); continue; }
  const hs = st.platforms.filter((p) => p.pit === 'hurt');
  const laid = st.gen2.sections?.some?.((s: { template: string }) => s.template === 'w3-thorn-toy');
  const out = hs.map((h) => {
    const over = st.platforms.filter((q) => q !== h && q.x < h.x + h.width && q.x + q.width > h.x && q.y > h.y - 260 && q.y < h.y + 200 && q.pit !== 'hurt')
      .map((q) => `${q.type}@${q.x},${q.y} w${q.width} h${q.height}`);
    const z = (st.heartFalls ?? []).find((q) => q.x0 === h.x);
    return `hollow x${h.x}-${h.x + h.width} y${h.y} art=${h.floorArt} zone=${z ? (z.soft ? 'soft' : 'heart') : 'NONE'} near:[${over.join('; ')}]`;
  });
  console.log(d, seed, 'errors', (st.gen2.errors ?? []).length, (st.gen2.errors ?? []).slice(0, 2).join(' | ').slice(0, 200), 'laid', laid, out.join(' || '));
}
