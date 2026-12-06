// every built stage but the ones named, both settings, the gate's seeds: its reading, to compare two trees
const root = process.argv[2];
await import(`${root}/src/game/headlessDom.ts`);
const { scoreStage } = await import(`${root}/tools/difficulty/score.ts`);
const { builtStages } = await import(`${root}/tools/difficulty/coveragecheck.ts`);
const skip = new Set((process.argv[3] ?? '').split(','));
for (const id of builtStages({ shippedWorlds: [1] })) {
  if (skip.has(id)) continue;
  for (const setting of ['normal', 'easy'] as const) for (const seed of [1, 2, 3]) {
    const r = scoreStage(id, setting, seed, new Map());
    console.log(`${id} ${setting} ${seed} min ${r.minutes} bits ${r.bits} points ${r.points} mean ${r.mean} peak ${r.peak} raw ${r.raw.toFixed(6)} n ${r.challenges.length} ${JSON.stringify(r.count)}`);
  }
}
