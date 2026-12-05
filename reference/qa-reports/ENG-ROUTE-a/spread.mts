// The model's quick seconds for a stage's seeds 1..n (the layout numbers castBots plays), one JSON line each:
//   npx tsx spread.mts <tree> <setting> <n> <stage> [<stage> ...]
const [, , T, setting, nS, ...ids] = process.argv;
await import(`${T}/src/game/headlessDom.ts`);
const { generateAllLevels } = await import(`${T}/src/game/worldsData.ts`);
const { buildRoll, pickRoute } = await import(`${T}/tools/inspect/eraRoll.ts`);
for (const id of ids) for (let v = 1; v <= Number(nS); v++) {
  const c = generateAllLevels().find((x: any) => x.id === id);
  const st = buildRoll(c, v, setting === 'easy');
  const q = pickRoute(c.objectiveType, st).quick;
  console.log(JSON.stringify({ stage: id, seed: v, setting, model: +q.time.toFixed(1), traced: q.route.traced }));
}
