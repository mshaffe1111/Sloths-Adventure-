// every level that has puzzle rooms: how many and which (seed 1). Our players are PUT past these, never play them: npx tsx tools/inspect/roomsList.ts
import '../../src/game/headlessDom.ts';
import { generateAllLevels } from '../../src/game/worldsData.ts';
import { RealPlay } from '../../src/game/realPlay.ts';
let n = 0;
for (const c of generateAllLevels()) { n++; try { const s = new RealPlay(c.id, 1), k: any = (s.e as any).kit; const r = k?.rooms ?? []; if (r.length) console.log(`${c.id}${c.secret ? ' (secret)' : ''}\t${r.length}\t${[...new Set(r.map((q: any) => q.spec.id.replace(/-?\d+$/, '')))].join(', ')}`); } catch (e) { console.log(c.id, 'NOT BUILT', String(e).slice(0, 80)); } }
console.log(n, 'levels looked at');
