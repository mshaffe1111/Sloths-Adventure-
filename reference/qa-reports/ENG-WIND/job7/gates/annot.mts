// ENG-WIND job 7: each NEW slot of a newslots list, rebuilt on this tree (cwd) as the game builds it, annotated with the gen2 section
// (template) its joint lies in, or the stage's own builder; and whether the head scan still finds it
//   (cd <tree> && npx tsx annot.mts <base list> <head list>)
import { readFileSync } from 'node:fs';
const root = process.cwd();
await import(root + '/src/game/headlessDom.ts');
const { generateAllLevels } = await import(root + '/src/game/worldsData.ts');
const { generateStage, setLayoutVariant } = await import(root + '/src/game/stageGenerator.ts');
const { easyStage } = await import(root + '/src/game/easyMode.ts');
const { withGoals } = await import(root + '/src/game/goals.ts');
const { HAND_STAGES } = await import(root + '/src/game/protoStage.ts');
const [baseF, headF] = process.argv.slice(2);
const rows = readFileSync(baseF, 'utf8').split('\n').filter((l) => l.startsWith('NEW '));
const head = new Set(readFileSync(headF, 'utf8').split('\n').filter((l) => l.startsWith('NEW ')).map((l) => l.slice(4)));
const levels = generateAllLevels();
const cache = new Map<string, any>();
console.log('| stage | setting | layout | joint x | way | shelf | floor y | bottom over his feet | laid by | at head 151a38a1f |');
console.log('|---|---|---|---|---|---|---|---|---|---|');
for (const l of rows) {
  const m = /^NEW (\S+) (\w+) L(\d+) x(\d+)\|(\w+)\|shelf (\S+) y(\d+) h(\d+) over floor y(\d+) \(bottom (-?\d+) over feet\)/.exec(l);
  if (!m) continue;
  const [, id, s, v, x, way, shelf, sy, sh, fy, bot] = m;
  const key = `${id}|${s}|${v}`;
  if (!cache.has(key)) {
    const c = levels.find((q: any) => q.id === id);
    setLayoutVariant(Number(v));
    try { cache.set(key, s === 'easy' ? easyStage(withGoals(generateStage({ ...c, unlocked: true }, 'easy'))) : withGoals(generateStage({ ...c, unlocked: true }, 'normal'))); } finally { setLayoutVariant(null); }
  }
  const st = cache.get(key);
  const secs = st.gen2?.sections ?? [];
  const sec = secs.find((q: any) => Number(x) >= q.x0 - 2 && Number(x) <= q.x1 + 2);
  const by = sec ? `gen2 ${sec.template}` : HAND_STAGES[id] ? `protoStage plan ${HAND_STAGES[id]}` : `builder of ${id} (not gen2, not a hand stage)`;
  console.log(`| ${id} | ${s} | ${v} | ${x} | ${way} | ${shelf} y${sy} h${sh} | ${fy} | ${bot} | ${by} | ${head.has(l.slice(4)) ? 'still a slot' : 'gone'} |`);
}
