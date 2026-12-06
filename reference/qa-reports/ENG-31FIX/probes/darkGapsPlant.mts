// ENG-31FIX probe: worldVerdicts.test.ts's darkGaps plant on the list's first entries: the planted roll's unlit gaps per setting
import '../../../../src/game/headlessDom.ts';
import { listedEntries } from '../../../../tools/engine/libstage.ts';
import { buildGen2Stage } from '../../../../src/game/gen2/pipeline.ts';
import { listedStage } from '../../../../src/game/gen2/listed.ts';
import { DARK_EMIT, darkGaps, darkRims } from '../../../../src/game/gen2/dark.ts';
import { generateAllLevels } from '../../../../src/game/worldsData.ts';
const row = listedStage('3-1')!, kit = row.kit();
const cfg = { ...generateAllLevels().find((c) => c.id === '3-1' && !c.secret)!, unlocked: true };
const glow = (f: any, p: any, out: any) => { const n = out.zones.length, had = out.zones.map((z: any) => z.lights?.length ?? 0); DARK_EMIT.darkToGlow(f, p, out); out.zones.forEach((z: any, i: number) => { const from = i < n ? had[i] : 0; z.lights = z.lights?.map((l: any, j: number) => (j >= from ? { ...l, y: l.y - 100000 } : l)); }); };
const bad = { ...kit, emit: { ...kit.emit, darkToGlow: glow } };
for (const { i, seed, replay } of listedEntries('3-1', Number(process.argv[2] ?? 4))) for (const difficulty of ['normal', 'easy'] as const) {
  const st: any = buildGen2Stage({ config: cfg, kit: bad as never, seed, difficulty, replay });
  const lines = darkGaps(st, difficulty), rims = darkRims(st);
  const lights = (st.zones ?? []).flatMap((z: any) => z.lights ?? []);
  console.log(`entry ${i} seed ${seed} ${difficulty}: unlit gaps ${lines.length}; dark rims ${rims.length}, with a light ${rims.filter((r: any) => r.light).length}; lights ${lights.length}, lifted (y < 0) ${lights.filter((l: any) => l.y < 0).length}; errors ${st.gen2.errors.length}${lines[0] ? ' | ' + lines[0].slice(0, 110) : ''}`);
}
