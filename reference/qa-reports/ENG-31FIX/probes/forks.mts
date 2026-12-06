// ENG-31FIX probe: the forks of every stage the player plays, by the test's own reader (stage.lanes, LaneFork.reversed)
// (no headlessDom: stageQuality.test.ts imports none)
import { generateAllLevels } from '../../../../src/game/worldsData.ts';
import { builtOnGen2, generateStage, setLayoutVariant } from '../../../../src/game/stageGenerator.ts';
import { DIRECT_LEVELS } from '../../../../src/game/direct/registry.ts';
const levels = generateAllLevels().filter((l) => l.objectiveType !== 'boss_lair');
const horizontal = levels.filter((l) => l.objectiveType !== 'ascent');
setLayoutVariant(null);
const tot: Record<string, [number, number, number]> = {};
const add = (k: string, o: number, r: number) => { const t = (tot[k] ??= [0, 0, 0]); t[0] += o; t[1] += r; t[2]++; };
for (const l of levels) {
  const s = generateStage(l);
  let o = 0, r = 0;
  for (const f of s.lanes ?? []) f.reversed ? r++ : o++;
  const kind = DIRECT_LEVELS[l.id] && !l.secret ? 'direct' : builtOnGen2(l) ? 'gen2' : 'old';
  const hz = l.objectiveType !== 'ascent';
  add('all stages the player plays (no boss lair)', o, r);
  if (hz) add('horizontal', o, r);
  if (hz && l.miniIndex % 2 === 1) add('horizontal odd (the test today)', o, r);
  add(`kind ${kind}${hz ? '' : ' ascent'}`, o, r);
  if (kind !== 'old') console.log(`${l.id}${l.secret ? ' secret' : ''} ${kind}: lanes field ${s.lanes === undefined ? 'ABSENT' : s.lanes.length} ordinary ${o} reversed ${r}`);
}
for (const [k, [o, r, n]] of Object.entries(tot)) console.log(`FORKS ${k}: ${n} stages, ordinary ${o} reversed ${r}`);
