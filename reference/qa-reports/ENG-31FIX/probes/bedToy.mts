// ENG-31FIX probe: towerBeds.test.ts (2)'s toy, one roll: the bed and every piece within 320 px over it
import '../../../../src/game/headlessDom.ts';
import { rollByNumber } from '../../../../tools/engine/byNumber.ts';
import { generateAllLevels } from '../../../../src/game/worldsData.ts';
import { buildGen2Stage } from '../../../../src/game/gen2/pipeline.ts';
import { LISTED } from '../../../../src/game/gen2/listed.ts';
import { W3_DOWN } from '../../../../src/game/gen2/worlds/w3.ts';
rollByNumber('3-1');
const [d, seed] = [process.argv[2] as 'normal' | 'easy', Number(process.argv[3])];
const cfg = { ...generateAllLevels().find((c) => c.id === '3-1' && !c.secret)!, unlocked: true };
const base = LISTED['3-1'].kit();
const drops = W3_DOWN.find((s) => s.pieces.some((p) => p.key === 'b' && p.place.kind === 'jump'))!;
const toy = { ...drops, id: 'w3-thorn-toy', maxPerStage: 1, pieces: drops.pieces.map((p) => (p.key === 'b' && p.place.kind === 'jump' ? { ...p, place: { ...p.place, hurt: true, gapPx: [80, 89] as [number, number] } } : p)) };
const kit = { ...base, manifest: { ...base.manifest, sections: [...base.manifest.sections, toy] } };
const st: any = buildGen2Stage({ config: cfg, kit: kit as never, seed, difficulty: d });
const lay = new Set<number>(st.gen2.tower?.lay ?? st.gen2.layIds ?? []);
for (const h of st.platforms.filter((p: any) => p.pit === 'hurt')) {
  console.log(`bed #${h.id} x ${h.x}-${h.x + h.width} y ${h.y}`);
  for (const q of st.platforms.filter((q: any) => q !== h && q.y < h.y + 40 && h.y - q.y <= 340 && q.x < h.x + h.width + 700 && q.x + q.width > h.x - 300).sort((a: any, b: any) => a.y - b.y || a.x - b.x)) console.log(`   #${q.id} x ${q.x}-${q.x + q.width} y ${q.y} h ${q.height} ${q.type} ${q.style ?? ''}${lay.has(q.id) ? ' LAY' : ''}`);
}
console.log('tower keys', Object.keys(st.gen2.tower ?? {}).join(','));
