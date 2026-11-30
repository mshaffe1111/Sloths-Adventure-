// KIT-W3-SHARED-c: the colliders under a brick's middle on run A's roll (probe CODE_32, seed 3, Normal, tips merged): polish item 1
import '../../../../src/game/headlessDom.ts';
import { buildGen2Stage } from '../../../../src/game/gen2/pipeline.ts';
import { generateAllLevels } from '../../../../src/game/worldsData.ts';
import { parseCode } from '../../../../src/game/gen2/nodeCode.ts';
import { TYPE_OF_LETTER } from '../../../../src/game/gen2/nodeAsks.ts';
import { w1World } from '../../../../src/game/gen2/worlds/w1.ts';
import { w2World } from '../../../../src/game/gen2/worlds/w2.ts';
import { W3_LEVEL, w3Ledge, w3World } from '../../../../src/game/gen2/worlds/w3.ts';
const CODE = process.env.CODE ?? 'A Tc1< Pg1> Pf1< Xc1&<:&ocelot*1 R Pg1< Wf1&>:&ocelot*1 R Pc1&<:&ocelot*1 Cg1&>:&ocelot*2 R Sf1&<:&ocelot*3 E';
const config = generateAllLevels().find((c) => c.id === '3-2' && !c.secret)!;
const k: any = w3World(), M = k.manifest, cap = 20;
const tips = { ...w1World().manifest.tips, ...w2World().manifest.tips, ...M.tips };
const arrive = { ...w3Ledge, id: 'lv-arrive', jobs: ['arrive'], content: 'structural', phases: ['start'] };
const rest = { ...w3Ledge, id: 'lv-rest', jobs: ['rest'], content: 'structural', phases: ['rest'], maxPerStage: cap };
const exit = { ...w3Ledge, id: 'lv-exit', jobs: ['exit'], content: 'structural', phases: ['goal'] };
const typed = (s: any) => !!s.jobs?.length && !!s.content && s.content !== 'structural';
const wide = [...w1World().manifest.sections, ...w2World().manifest.sections].filter(typed).filter((s: any) => !(process.env.NOWIDE ?? '').split(',').includes(s.content)).map((s: any) => ({ ...s, feel: undefined, own: undefined, maxPerStage: cap, sockets: (s.sockets ?? []).filter((q: any) => q.role !== 'tip') }));
const deal: any = {};
for (const t of parseCode(CODE)) { const ty = t.content ? (TYPE_OF_LETTER as any)[t.content] : undefined; if (ty) deal[ty] = (deal[ty] ?? 0) + 1; }
const brief = { ends: 'quiet', trend: 'level', branching: 'none', teaches: [], deal, dealExact: true };
const kit: any = { ...k, manifest: { ...M, tips, sections: [arrive, rest, exit, ...W3_LEVEL, ...wide], required: {}, graphs: { list: [{ id: 'lv-3-2', archetype: 'stealth', code: CODE }], briefs: { '3-2': brief }, maxPerStage: cap } } };
const st: any = buildGen2Stage({ config, kit, seed: Number(process.env.SEED ?? 3), difficulty: 'normal' });
console.log('errors', st.gen2.errors?.length ?? 0, 'sections', st.gen2.sections.map((s: any) => s.template).join(' '));
for (const x of (process.argv.slice(2).length ? process.argv.slice(2).map(Number) : [6968, 8571])) {
  const sec = st.gen2.sections.find((s: any) => (s.x0 ?? s.x) <= x && x < (s.x1 ?? 1e9));
  console.log(`x ${x} in ${sec?.template}:`);
  for (const p of st.platforms.filter((p: any) => p.x <= x && p.x + p.width >= x).sort((a: any, b: any) => a.y - b.y))
    console.log(`  y ${p.y} h ${p.height} type ${p.type ?? '-'} x ${p.x}..${p.x + p.width} ${Object.keys(p).filter((q) => !['x', 'y', 'width', 'height', 'type'].includes(q)).map((q) => `${q}=${JSON.stringify(p[q]).slice(0, 40)}`).join(' ')}`);
}
