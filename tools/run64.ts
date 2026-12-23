import '../src/game/headlessDom.ts';
import { castRun, CAST_BOTS } from './inspect/castBots.ts';
const [bots, seeds, sets = 'normal,easy'] = process.argv.slice(2), [a, b] = seeds.split('-').map(Number);
for (const bot of bots.split(',')) for (const s of sets.split(',')) if ((CAST_BOTS as any)[bot]?.[s]) for (let i = a; i <= (b ?? a); i++) { const r = castRun(bot, s as any, '6-4', i, 'touch') as any;
  console.log(`${bot} ${s} ${i}: ${r.pass ? 'HOME' : r.end} ${Math.round(r.time)} s, hits ${r.hits}, lives ${r.lives}, back ${(r.putBacks ?? []).map((q: any) => Math.round(q.x ?? q)).join(',') || 0}, rescues ${r.rescues}, stuck ${JSON.stringify((r.stuck ?? []).map((q: any) => [Math.round(q.x), Math.round(1560 - (q.y ?? 0)), q.dur, q.what]))}`); }
