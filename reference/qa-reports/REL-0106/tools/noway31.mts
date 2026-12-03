// REL-0106 scratch (never in the game): find 3-1 seeds whose Normal roll, laid exactly as finishProbe.test.ts's replayOf lays it,
// is refused by the finish probe 'no way to the exit (normal)'. Usage (from the check worktree):
//   npx tsx <this> <from> <to> [step] [offset]
const W = process.cwd();
await import(`${W}/src/game/headlessDom.ts`);
const { finishVerdict } = await import(`${W}/tools/engine/finishProbe.ts`);
const { listJudge } = await import(`${W}/tools/engine/listRules.ts`);
const { buildGen2Stage, keptFoes } = await import(`${W}/src/game/gen2/pipeline.ts`);
const { listedStage, playFinish } = await import(`${W}/src/game/gen2/listed.ts`);
const { QUIET_MAX } = await import(`${W}/src/game/gen2/seedList.ts`);
const { levelConfig } = await import(`${W}/src/game/realPlay.ts`);
const { generateAllLevels } = await import(`${W}/src/game/worldsData.ts`);
const ID = '3-1';
const row = listedStage(ID)!;
const cfg = generateAllLevels().find((l: { id: string }) => l.id === ID)!;
const [from, to, step = 1, offset = 0] = process.argv.slice(2).map(Number);
let noway = 0, clean = 0, laidBad = 0, other = 0;
const t0 = Date.now();
for (let seed = from + offset; seed <= to; seed += step) {
  let n;
  try {
    const also = listJudge(cfg, (st: never, d: never) => playFinish(row, st, d), QUIET_MAX, row.kit);
    n = buildGen2Stage({ config: cfg, kit: row.kit(), seed, difficulty: 'normal', also });
  } catch (e) { laidBad++; console.log(`seed ${seed} THROWS ${(e as Error).message.slice(0, 160)}`); continue; }
  if ((n.gen2.errors ?? []).length) { laidBad++; console.log(`seed ${seed} ERRORS ${n.gen2.errors[0].slice(0, 160)}`); continue; }
  const rep = { seed: n.gen2.seed, rerolls: n.gen2.rerolls, plan: n.gen2.plan, foes: [...keptFoes(n)] };
  const v = finishVerdict(levelConfig(ID), rep, 'normal');
  if (v.refuse.length === 1 && v.refuse[0].startsWith('no way to the exit (normal): ')) { noway++; console.log(`seed ${seed} NOWAY ${v.refuse[0].slice(0, 220)}`); }
  else if (v.refuse.length) { other++; console.log(`seed ${seed} REFUSED-OTHER ${JSON.stringify(v.refuse).slice(0, 220)}`); }
  else { clean++; console.log(`seed ${seed} finishes${v.climbDown ? ' (climb down)' : ''}`); }
}
console.log(`NOWAY31 counts seeds ${from}-${to} step ${step} offset ${offset}: noway ${noway}, refused-other ${other}, finishes ${clean}, laid-bad ${laidBad}, ${((Date.now() - t0) / 1000).toFixed(0)} s`);
