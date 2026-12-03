// ENG-LINE31-f: w3Thorns.test.ts :57's thorn toy on 3-1 (seed 1 normal), built with the tree under test: the hurt piece, the wood under its
// gap, and dropsOf's read of it. usage: npx tsx probe/thornprobe.mts <tree root> [seed] [setting]
import path from 'node:path';
const root = path.resolve(process.argv[2]); const seed = +(process.argv[3] ?? 1); const d = (process.argv[4] ?? 'normal') as 'normal' | 'easy';
const I = (p: string) => import(path.join(root, p));
await I('src/game/headlessDom.ts');
const { readyDraft } = await I('tools/engine/draft.ts');
const { generateAllLevels } = await I('src/game/worldsData.ts');
const { buildGen2Stage, dropsOf } = await I('src/game/gen2/pipeline.ts');
const { LISTED } = await I('src/game/gen2/listed.ts');
const { W3_DOWN } = await I('src/game/gen2/worlds/w3.ts');
readyDraft('3-1');
const cfg = { ...generateAllLevels().find((c: any) => c.id === '3-1' && !c.secret)!, unlocked: true };
const base = LISTED['3-1'].kit();
const drops = W3_DOWN.find((s: any) => s.pieces.some((p: any) => p.key === 'b' && p.place.kind === 'jump'))!;
const toy = { ...drops, id: 'w3-thorn-toy', maxPerStage: 1, pieces: drops.pieces.map((p: any) => (p.key === 'b' && p.place.kind === 'jump' ? { ...p, place: { ...p.place, hurt: true, gapPx: [80, 89] } } : p)) };
const kit = { ...base, manifest: { ...base.manifest, sections: [...base.manifest.sections, toy] } };
const st = buildGen2Stage({ config: cfg, kit, seed, difficulty: d });
console.log('errors', JSON.stringify(st.gen2.errors ?? []), 'pieces', st.platforms.length, 'rerolls', st.gen2.rerolls);
const h = st.platforms.find((p: any) => p.pit === 'hurt');
console.log('hurt', h && JSON.stringify({ id: h.id, x: h.x, y: h.y, w: h.width, tag: h.tag }));
if (h) {
  for (const p of st.platforms.filter((p: any) => p.x < h.x + h.width + 200 && p.x + p.width > h.x - 200 && p.y > h.y - 400 && p.y <= h.y + 50).sort((a: any, b: any) => a.y - b.y || a.x - b.x))
    console.log('  wood', JSON.stringify({ id: p.id, x: p.x, x1: p.x + p.width, y: p.y, tag: p.tag, pit: p.pit, type: p.type }));
  console.log('drop', JSON.stringify(dropsOf(st, kit.manifest).filter((q: any) => q.x1 > h.x - 50 && q.x0 < h.x + h.width + 50)));
}
