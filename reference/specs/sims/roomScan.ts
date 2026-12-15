// ENG-ROUTE job 2 probe: 1-1 search seeds whose list-search roll breaches room for help on Easy and not on Normal (seedlist.test #5's
// property), and the time each seed takes.   npx tsx roomScan.ts <from> <to>
import '../../../src/game/headlessDom.ts';
import { buildGen2Stage } from '../../../src/game/gen2/pipeline.ts';
import { listedStage, playFinish } from '../../../src/game/gen2/listed.ts';
import { generateAllLevels } from '../../../src/game/worldsData.ts';
import { helpRoomBreaches, listJudge } from '../../../tools/engine/listRules.ts';
const [from, to] = process.argv.slice(2).map(Number);
const cfg = generateAllLevels().find((l) => l.id === '1-1')!;
const played = (st: any, d: 'normal' | 'easy') => playFinish(listedStage('1-1')!, st, d);
const lay = (seed: number, d: 'normal' | 'easy') => buildGen2Stage({ config: cfg, kit: listedStage('1-1')!.kit(), seed, difficulty: d, also: listJudge(cfg, played) });
let hits = 0;
for (let s = from; s <= to; s++) {
  const t0 = Date.now();
  const e = lay(s, 'easy'), le = helpRoomBreaches(e, 'easy', played);
  let ln: string[] = [];
  if (le.length) ln = helpRoomBreaches(lay(s, 'normal'), 'normal', played);
  if (le.length && !ln.length) { hits++; console.log(`HIT seed ${s} (roll ${e.gen2.seed}): ${le[0]} (${Date.now() - t0} ms)`); }
  else if (s % 10 === 0) console.log(`seed ${s}: ${le.length ? 'easy breach, normal too' : 'no easy breach'} (${Date.now() - t0} ms)`);
}
console.log(`${hits} hits in ${to - from + 1} seeds`);
