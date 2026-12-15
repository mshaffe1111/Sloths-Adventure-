// ENG-ROUTE job 2 probe (a designer sim): seedlist.test's planted roll (1-1 seed 33825, Easy, the list's own search) on this tree's code
import '../../../src/game/headlessDom.ts';
import { buildGen2Stage } from '../../../src/game/gen2/pipeline.ts';
import { listedStage, playFinish } from '../../../src/game/gen2/listed.ts';
import { generateAllLevels } from '../../../src/game/worldsData.ts';
import { helpRoomBreaches, listJudge } from '../../../tools/engine/listRules.ts';
const cfg = generateAllLevels().find((l) => l.id === '1-1')!;
const played = (st: any, d: 'normal' | 'easy') => playFinish(listedStage('1-1')!, st, d);
const lay = (seed: number, d: 'normal' | 'easy') => buildGen2Stage({ config: cfg, kit: listedStage('1-1')!.kit(), seed, difficulty: d, also: listJudge(cfg, played) });
const bad = lay(33825, 'easy');
console.log('search roll', bad.gen2.seed);
console.log('easy room lines:', helpRoomBreaches(bad, 'easy', played).join(' | ') || '(none)');
console.log('normal room lines:', helpRoomBreaches(lay(33825, 'normal'), 'normal', played).join(' | ') || '(none)');
// (POLISH-7's own roll laid directly: the gen2 seed with no list judge, so no reroll)
const raw = buildGen2Stage({ config: cfg, kit: listedStage('1-1')!.kit(), seed: 34161101, difficulty: 'easy' });
console.log('raw 34161101 laid as', raw.gen2.seed, '; easy room lines:', helpRoomBreaches(raw, 'easy', played).join(' | ') || '(none)');
const rawN = buildGen2Stage({ config: cfg, kit: listedStage('1-1')!.kit(), seed: 34161101, difficulty: 'normal' });
console.log('raw 34161101 normal room lines:', helpRoomBreaches(rawN, 'normal', played).join(' | ') || '(none)');
