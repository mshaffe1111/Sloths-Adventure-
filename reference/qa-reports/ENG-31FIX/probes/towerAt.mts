// ENG-31FIX probe: a dumped tower lay (dumpTower.mts) laid again, the pieces and catches in a band of heights printed
//   npx tsx reference/qa-reports/ENG-31FIX/probes/towerAt.mts <dump.json> <y0> <y1> [noUnder]
import fs from 'node:fs';
import '../../../../src/game/headlessDom.ts';
import { towerCatches, downInvariant } from '../../../../src/game/gen2/tower.ts';
const d = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')); if (process.env.SETTING) d.setting = process.env.SETTING;
const [y0, y1] = [Number(process.argv[3]), Number(process.argv[4])];
(globalThis as any).__noUnder = process.argv[5] === 'noUnder'; if (process.argv[5] === 'trace') (globalThis as any).__mendTrace = [];
const lv = new Map(d.platforms.map((p: any, k: number) => [p.id, d.levels[k]]));
const sealed = new Set(d.sealed); (globalThis as any).__crack = process.env.CRACK === 'broad' ? 'broad' : !!process.env.CRACK;
for (const p of d.platforms) if (p.y >= y0 && p.y <= y1) console.log(`  piece #${p.id} x ${p.x}-${p.x + p.width} y ${p.y} h ${p.height} ${p.type}${p.pit ? ' pit ' + p.pit : ''} L${lv.get(p.id)}`);
for (const v of d.vines) if (v.bottomY >= y0 && v.topY <= y1) console.log(`  vine #${v.id} x ${v.x} ${v.topY}-${v.bottomY} ${v.vineType}`);
for (const g of d.gaps) if (g.y >= y0 && g.y <= y1) console.log(`  gap ${g.x0}-${g.x1} y ${g.y}`);
for (const t of d.turns) if (t.to >= y0 && t.from <= y1) console.log(`  turn vine ${t.id} ${t.from}->${t.to}`);
try {
  const cs = towerCatches(d.flow, d.platforms, d.vines, d.floorY, d.width, d.gaps, (p: any) => (lv.get(p.id) as number) ?? 0, (p: any) => sealed.has(p.id), d.keepOut, d.turns, d.setting);
  console.log(`laid ${cs.length} catches`);
  for (const c of cs) if (c.y >= y0 && c.y <= y1) console.log(`  CATCH x ${c.x}-${c.x + c.w} y ${c.y} L${c.level}${c.into ? ' into ' + c.into : ''}`);
} catch (e) { console.log('THROWS', String((e as Error).message)); }
// (with the TEMP mend trace in tower.ts: each remedy 2/3 candidate and what refused it)
const T: string[] | undefined = (globalThis as any).__mendTrace;
if (T) { const by: Record<string, number> = {}; for (const l of T) { const k = l.split(': ').pop()! + ' ' + l.split(' ')[0]; by[k] = (by[k] ?? 0) + 1; } console.log('mend trace', T.length, JSON.stringify(by)); for (const l of T.filter((q) => / fair$| keep/.test(q)).slice(0, 40)) console.log('  ', l); if (process.argv[6]) for (const l of T.filter((q) => new RegExp(process.argv[6]).test(q)).slice(0, 80)) console.log('  ', l); }
if (T) { const ys: Record<string, Record<string, number>> = {}; for (const l of T) { const m = /^(trim )?(\w+) (.*) \| (\d+)-(\d+) y (\d+): (\w+)/.exec(l); if (!m || m[1]) continue; const k = `${m[2]} y ${m[6]}`; (ys[k] ??= {})[m[7]] = (ys[k][m[7]] ?? 0) + 1; } for (const [k, v] of Object.entries(ys)) console.log('   ', k, JSON.stringify(v)); console.log('   first lines:', [...new Set(T.map((l) => l.split(' | ')[0]))].join(' || ')); }
{ const M = (globalThis as any).__mendStart; if (M) { console.log(`mend start (cover ${M.cover}): misses ${JSON.stringify(M.misses)}`); console.log('   catches in band:', M.out.filter((c: string) => { const y = Number(c.split('@')[1]); return y >= y0 && y <= y1; }).join(' ')); } }
