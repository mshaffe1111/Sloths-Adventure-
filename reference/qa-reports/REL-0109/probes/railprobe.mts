// REL-0109: every rollGuard stage's quick-route time, all 10 rolls (Normal) and roll 1 on Easy: before/after the rail-head floor.
// run from a tree: npx tsx <this> <repo root>
const root = process.argv[2];
const { generateAllLevels } = await import(`${root}/src/game/worldsData.ts`);
const { buildRoll, guardRoll, pickRoute } = await import(`${root}/tools/inspect/eraRoll.ts`);
const { rollVariants } = await import(`${root}/tools/inspect/era.ts`);
const ROLLS = rollVariants(10, 1028);
const STAGES = generateAllLevels().filter((c: any) => c.worldIndex <= 4 && c.objectiveType !== 'boss_lair' && c.id !== '4-D');
for (const c of STAGES) {
  const n = ROLLS.map((v: number) => guardRoll(c, v).quick.toFixed(2));
  const e = pickRoute(c.objectiveType, buildRoll(c, ROLLS[0], true)).quick.time.toFixed(2);
  console.log(`${c.id} normal [${n.join(' ')}] easy1 ${e}`);
}
