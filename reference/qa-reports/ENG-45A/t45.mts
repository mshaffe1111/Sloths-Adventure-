// 4-5's modelled time (stageTime.ts modelStage), typical / fast, Normal and Easy, as stageQuality.test.ts builds it
const root = process.argv[2];
await import(`${root}/src/game/headlessDom.ts`);
const { generateAllLevels } = await import(`${root}/src/game/worldsData.ts`);
const { generateStage, setLayoutVariant } = await import(`${root}/src/game/stageGenerator.ts`);
const { MODEL_FAST, MODEL_TYPICAL, modelStage } = await import(`${root}/src/game/stageTime.ts`);
const ids = (process.argv[3] ?? '4-5').split(',');
for (const l of generateAllLevels().filter((x: { id: string }) => ids.includes(x.id))) for (const v of [null, 371001, 664213]) {
  setLayoutVariant(v);
  let s; try { s = generateStage(l); } finally { setLayoutVariant(null); }
  const row = (P: object) => { const b = modelStage(s, P); return `${b.total.toFixed(1)} (walk ${b.walk.toFixed(1)}, knots/special ${b.special.toFixed(1)}, fight ${b.fight.toFixed(1)})`; };
  console.log(l.id, v ?? 'designed', l.objectiveType, 'nets', (s.nets ?? []).length, 'knots', (s.proto?.w4?.knots ?? []).length,
    '| typical', row(MODEL_TYPICAL), '| fast', row(MODEL_FAST), '| typical Easy', row({ ...MODEL_TYPICAL, easy: true }), '| fast Easy', row({ ...MODEL_FAST, easy: true }));
}
