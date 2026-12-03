// KIT-W3-SHARED-a probe: 3-3 seed 3 Normal (w3Level.test 'the purge's exact count'), where the top-up stands each animal, with and without the shelves' ocelot socket
import '../../../../src/game/headlessDom.ts';
import { buildGen2Stage, planBudget } from '../../../../src/game/gen2/pipeline.ts';
import { generateAllLevels } from '../../../../src/game/worldsData.ts';
import { parseCode } from '../../../../src/game/gen2/nodeCode.ts';
import { TYPE_OF_LETTER } from '../../../../src/game/gen2/nodeAsks.ts';
import { w1World } from '../../../../src/game/gen2/worlds/w1.ts';
import { w2World } from '../../../../src/game/gen2/worlds/w2.ts';
import { W3_LEVEL, w3Ledge, w3World } from '../../../../src/game/gen2/worlds/w3.ts';
const CODE = 'A Tl1&<:&ocelot*1 Pf1> Pg1&<:&ocelot*1 Xl1&>:&ocelot*2 R Pc1^< Wg1&>:&ocelot*1 R Pf1< Cg1&>:&ocelot*2 R Sl1&<:&ocelot*3 E';
const [seed, d, mode] = [Number(process.argv[2] ?? 3), (process.argv[3] ?? 'normal') as 'normal' | 'easy', process.argv[4] ?? 'head'];
const own = W3_LEVEL.map((s) => mode === 'nosocket' && s.content === 'floating' ? { ...s, sockets: s.sockets.filter((q) => q.role !== 'enemy') } : s);
const config = generateAllLevels().find((c) => c.id === '3-3' && !c.secret)!;
const out = new Set<string>();
for (let tries = 0; tries < 60; tries++) {
  try {
    const k = w3World(), M = k.manifest, cap = 20;
    const arrive = { ...w3Ledge, id: 'lv-arrive', jobs: ['arrive'], content: 'structural', phases: ['start'] };
    const rest = { ...w3Ledge, id: 'lv-rest', jobs: ['rest'], content: 'structural', phases: ['rest'], maxPerStage: cap };
    const exit = { ...w3Ledge, id: 'lv-exit', jobs: ['exit'], content: 'structural', phases: ['goal'] };
    const typed = (s: any) => !!s.jobs?.length && !!s.content && s.content !== 'structural';
    const wide = [...w1World().manifest.sections, ...w2World().manifest.sections].filter(typed).map((s: any) => ({ ...s, feel: undefined, own: undefined, maxPerStage: cap, sockets: (s.sockets ?? []).filter((q: any) => q.role !== 'tip') }));
    const deal: any = {};
    for (const t of parseCode(CODE)) { const ty = t.content ? (TYPE_OF_LETTER as any)[t.content] : undefined; if (ty) deal[ty] = (deal[ty] ?? 0) + 1; }
    const brief = { ends: 'quiet', trend: 'level', branching: 'none', teaches: [], deal, dealExact: true };
    const kit: any = { ...k, manifest: { ...M, sections: [arrive, rest, exit, ...own, ...wide].filter((q: any) => !out.has(q.id)), required: {}, graphs: { list: [{ id: 'lv-3-3', archetype: 'stealth', code: CODE }], briefs: { '3-3': brief }, maxPerStage: cap } } };
    kit.manifest.graphs = { ...kit.manifest.graphs, list: kit.manifest.graphs.list.map((q: any) => ({ ...q, archetype: planBudget(config, kit.manifest, d).archetype })) };
    const st: any = buildGen2Stage({ config, kit, seed, difficulty: d });
    const g = st.gen2;
    const tok = new Map(g.graph.nodes.map((n: any, i: number) => [n.id, CODE.split(' ')[i]]));
    console.log(`${mode} seed ${seed} ${d}: laid ${st.enemies.length} of ${g.budget.quota.lay}`);
    for (const s of g.sections) {
      const fills = g.fills.filter((f: any) => f.section === s.uid && f.role === 'enemy').map((f: any) => `${f.socket}@${Math.round(f.x)}`);
      console.log(`  ${s.template.padEnd(26)} ${String(tok.get(s.node) ?? '').padEnd(24)} x ${Math.round(s.x0 ?? s.x ?? 0)} ${fills.join(' ')}`);
    }
    break;
  } catch (e) {
    const m = String((e as Error).message);
    const w = /^gen2 section (w[12]-\S+?):? |section (w[12]-\S+) is \d+ px wide, wider than the tower/.exec(m);
    if (!w) { console.log('threw', m); break; }
    out.add(w[1] ?? w[2]);
  }
}
