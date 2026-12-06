// ENG-31FIX probe (needs the TEMP __towerDump hook in tower.ts towerCatches; not on the line): 3-1's raw rolls, both settings: every
// section DROP (a recorded gap whose two lips stand at different heights: he walks off the upper and lands on the lower) that the
// lay's own wood closes, level with its upper lip and across it
//   npx tsx reference/qa-reports/ENG-31FIX/probes/dropClosed.mts <from> <to> [verbose]
import '../../../../src/game/headlessDom.ts';
import { generateAllLevels } from '../../../../src/game/worldsData.ts';
import { buildGen2Stage } from '../../../../src/game/gen2/pipeline.ts';
import { listedStage } from '../../../../src/game/gen2/listed.ts';
import { towerCatches } from '../../../../src/game/gen2/tower.ts';
const [from, to, verbose] = [Number(process.argv[2] ?? 1), Number(process.argv[3] ?? 40), !!process.argv[4]];
const id = '3-1', row = listedStage(id)!, cfg = generateAllLevels().find((l) => l.id === id)!;
let rolls = 0, threw = 0, withClosed = 0, drops = 0, closed = 0, gapsAll = 0;
for (let seed = from; seed <= to; seed++) for (const d of ['normal', 'easy'] as const) {
  const dump: any[] = ((globalThis as any).__towerDump = []);
  try { buildGen2Stage({ config: cfg, kit: row.kit(), seed, difficulty: d }); } catch { threw++; continue; }
  (globalThis as any).__towerDump = undefined;
  rolls++;
  const q = dump[dump.length - 1];
  const lv = new Map(q.platforms.map((p: any, k: number) => [p.id, q.levels[k]]));
  const sealed = new Set(q.sealed);
  let cs: Array<{ x: number; y: number; w: number }>;
  try { cs = towerCatches(q.flow, q.platforms, q.vines, q.floorY, q.width, q.gaps, (p: any) => (lv.get(p.id) as number) ?? 0, (p: any) => sealed.has(p.id), q.keepOut, q.turns, q.setting); } catch { threw++; continue; }
  const lines: string[] = [];
  for (const g of q.gaps) {
    gapsAll++;
    const at = (x: number, y: number) => q.platforms.find((p: any) => Math.abs(p.y - y) <= 2 && (Math.abs(p.x + p.width - x) <= 2 || Math.abs(p.x - x) <= 2));
    const up = at(g.x0, g.y) ?? at(g.x1, g.y);
    if (!up) continue;
    const upRight = Math.abs(up.x - g.x1) <= 2;
    const lowEnd = upRight ? g.x0 : g.x1;
    const low = q.platforms.find((p: any) => p !== up && p.y > g.y + 8 && (Math.abs(p.x + p.width - lowEnd) <= 2 || Math.abs(p.x - lowEnd) <= 2));
    if (!low) continue;
    drops++;
    const on = cs.filter((c) => Math.abs(c.y - g.y) <= 8 && c.x < g.x1 - 2 && c.x + c.w > g.x0 + 2);
    if (on.length) { closed++; lines.push(`    drop ${g.x0}-${g.x1} @${g.y} (${g.section ?? '?'}; off #${up.id} ${up.x}-${up.x + up.width} down ${low.y - g.y} px to #${low.id} ${low.x}-${low.x + low.width} @${low.y}) closed by ${on.map((c) => `${c.x}-${c.x + c.w}@${c.y}`).join(', ')}`); }
  }
  if (lines.length) { withClosed++; console.log(`seed ${seed} ${d}: ${lines.length} drop(s) closed`); if (verbose) for (const l of lines) console.log(l); }
}
console.log(`DROPCLOSED counts: 3-1 seeds ${from}-${to} x 2 settings: ${rolls} rolls laid (${threw} threw), ${gapsAll} gaps, ${drops} drops, ${closed} closed by the lay's wood level with the upper lip, on ${withClosed} rolls`);
