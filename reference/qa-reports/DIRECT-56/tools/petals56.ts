import '../../../../src/game/headlessDom.ts';
import { generateAllLevels } from '../../../../src/game/worldsData.ts';
import { generateStage } from '../../../../src/game/stageGenerator.ts';
import { pickupCheck } from '../../../../src/game/petalPass.ts';
import { setDifficulty } from '../../../../src/game/difficulty.ts';
for (const s of ['normal', 'easy'] as const) { setDifficulty(s); const st: any = generateStage(generateAllLevels().find((l) => l.id === '5-6')!, s); console.log(s, pickupCheck(st)); const x = st.collectibles.filter((c: any) => c.type === 'flower').map((c: any) => Math.round(c.x)).sort((a: number, b: number) => a - b); console.log(x.length, 'widest bare', Math.max(...x.map((v: number, i: number) => v - (x[i - 1] ?? 160)))); }
// every screen (780 px) with more than 6: where, and the petals in it by beat
const { build56 } = await import('../../../../src/game/direct/level56.ts');
const { layout, marks } = build56('normal');
const all = layout.beats.flatMap((b) => (b.petals ?? []).map((p) => ({ x: p.x, b: b.name }))).sort((a, b) => a.x - b.x);
for (let i = 0; i < all.length; i++) { const w = all.filter((q) => q.x >= all[i].x && q.x < all[i].x + +(process.argv[2] ?? 780)); if (w.length > 6) console.log(w.map((q) => `${q.b.slice(0, 14)}+${Math.round(q.x - marks.at.find((a) => a.name === q.b)!.x)}`).join('  ')); }
