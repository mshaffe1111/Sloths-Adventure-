// the thorn toy (w3Thorns.test.ts:57's kit) on 3-1: each laid hurt bed, its gap's lips (the solid pieces whose ends meet the bed's x), the
// higher lip's drop to the bed, and the wood in the bed's column between the higher lip and the bed (a roof). usage: bed.mts <seeds> [normal|easy]
import '../../../../src/game/headlessDom.ts';
import { readyDraft } from '../../../../tools/engine/draft.ts';
import { generateAllLevels } from '../../../../src/game/worldsData.ts';
import { buildGen2Stage } from '../../../../src/game/gen2/pipeline.ts';
import { LISTED } from '../../../../src/game/gen2/listed.ts';
import { W3_DOWN } from '../../../../src/game/gen2/worlds/w3.ts';
try { readyDraft('3-1'); } catch { /* listed (the kit lane) */ }
const cfg = { ...generateAllLevels().find((c) => c.id === '3-1' && !c.secret)!, unlocked: true };
const base = LISTED['3-1'].kit();
const drops = W3_DOWN.find((s) => s.pieces.some((p) => p.key === 'b' && p.place.kind === 'jump'))!;
const toy = { ...drops, id: 'w3-thorn-toy', maxPerStage: 1, pieces: drops.pieces.map((p) => (p.key === 'b' && p.place.kind === 'jump' ? { ...p, place: { ...p.place, hurt: true, gapPx: [80, 89] as [number, number] } } : p)) };
const toyKit = { ...base, manifest: { ...base.manifest, sections: [...base.manifest.sections, toy] } };
const [spec = '1', d = 'normal', which = 'toy'] = process.argv.slice(2);
const kit = which === 'toy' ? toyKit : base;
const seeds = spec.includes('-') ? Array.from({ length: +spec.split('-')[1] - +spec.split('-')[0] + 1 }, (_, i) => +spec.split('-')[0] + i) : spec.split(',').map(Number);
for (const seed of seeds) {
  let st;
  try { st = buildGen2Stage({ config: cfg, kit, seed, difficulty: d as 'normal' }); } catch (e) { console.log(`seed ${seed} ${d}: THROWS ${String(e).slice(0, 200)}`); continue; }
  for (const h of st.platforms.filter((p) => p.pit === 'hurt')) {
    const lips = st.platforms.filter((q) => q !== h && q.type === 'solid' && q.y < h.y - 30 && (Math.abs(q.x + q.width - h.x) < 3 || Math.abs(q.x - (h.x + h.width)) < 3));
    const hi = lips.length ? Math.min(...lips.map((q) => q.y)) : NaN;
    const roof = st.platforms.filter((q) => q !== h && q.y > hi && q.y < h.y && q.x < h.x + h.width && q.x + q.width > h.x);
    console.log(`seed ${seed} ${d}: bed ${h.x}-${h.x + h.width} @${h.y}; lips ${lips.map((q) => `${q.x}-${q.x + q.width}@${q.y}`).join(' ')}; higher lip's drop to the bed ${h.y - hi}; roof ${roof.map((q) => `${q.id}:${q.x}-${q.x + q.width}@${q.y}`).join(' ') || 'none'}; errors ${JSON.stringify(st.gen2.errors ?? [])}`);
  }
}
