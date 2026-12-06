// ENG-31FIX probe: why worldVerdicts' darkGaps plant is dead on some list entries: how often darkToGlow fires on the roll, how many
// lights it adds, and which sections' sockets carry it.   npx tsx darkGapsWhy.mts [entries=6]
import '../../../../src/game/headlessDom.ts';
import { listedEntries } from '../../../../tools/engine/libstage.ts';
import { buildGen2Stage } from '../../../../src/game/gen2/pipeline.ts';
import { listedStage } from '../../../../src/game/gen2/listed.ts';
import { DARK_EMIT, darkGaps, darkRims } from '../../../../src/game/gen2/dark.ts';
import { generateAllLevels } from '../../../../src/game/worldsData.ts';
const row = listedStage('3-1')!, kit = row.kit();
const cfg = { ...generateAllLevels().find((c) => c.id === '3-1' && !c.secret)!, unlocked: true };
for (const { i, seed, replay } of listedEntries('3-1', Number(process.argv[2] ?? 6))) for (const difficulty of ['normal', 'easy'] as const) {
  let fired = 0, added = 0; const ends: string[] = []; const all: Record<string, number> = {};
  const emit: any = {};
  for (const k of Object.keys(kit.emit ?? {})) emit[k] = (f: any, p: any, out: any) => { all[k] = (all[k] ?? 0) + 1; return (kit.emit as any)[k](f, p, out); };
  emit.darkToGlow = (f: any, p: any, out: any) => { const n = out.zones.length, had = out.zones.map((z: any) => z.lights?.length ?? 0); DARK_EMIT.darkToGlow(f, p, out); fired++; out.zones.forEach((z: any, j: number) => { const from = j < n ? had[j] : 0; const k = (z.lights?.length ?? 0) - from; added += k; if (k) ends.push(`${Math.round(f.x)},${Math.round(f.y)}+${k}`); z.lights = z.lights?.map((l: any, m: number) => (m >= from ? { ...l, y: l.y - 100000 } : l)); }); };
  const st: any = buildGen2Stage({ config: cfg, kit: { ...kit, emit } as never, seed, difficulty, replay });
  const dark = Object.entries(all).filter(([k]) => /dark/i.test(k)).map(([k, v]) => `${k} ${v}`).join(', ');
  console.log(`entry ${i} seed ${seed} ${difficulty}: darkToGlow fired ${fired}, lights added ${added}${ends.length ? ' at ' + ends.slice(0, 4).join(' ') : ''}; unlit gaps ${darkGaps(st, difficulty).length}; rims ${darkRims(st).length}; dark emitters: ${dark}; sections ${st.gen2.sections.map((s: any) => String(s.templateId ?? s.template ?? s.id).replace('w3-31-', '').replace('w3-', '')).join(' ')}`.slice(0, 900));
}
