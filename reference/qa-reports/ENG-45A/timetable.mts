// every stage's modelled typical and fast seconds (stageTime.ts modelStage), designed layout and two variants, as stageQuality.test.ts
// builds them; plus its nets and knots. Usage: npx tsx timetable.ts <repo root> > out.tsv
const root = process.argv[2];
await import(`${root}/src/game/headlessDom.ts`);
const { generateAllLevels } = await import(`${root}/src/game/worldsData.ts`);
const { generateStage, setLayoutVariant } = await import(`${root}/src/game/stageGenerator.ts`);
const { MODEL_FAST, MODEL_TYPICAL, modelStage } = await import(`${root}/src/game/stageTime.ts`);
const levels = generateAllLevels().filter((l: { objectiveType: string }) => l.objectiveType !== 'boss_lair');
console.log(['id', 'variant', 'type', 'nets', 'knots', 'typical', 'fast'].join('\t'));
for (const l of levels) for (const v of [null, 371001, 664213]) {
  setLayoutVariant(v);
  let s;
  try { s = generateStage(l); } finally { setLayoutVariant(null); }
  const t = modelStage(s, MODEL_TYPICAL).total, f = modelStage(s, MODEL_FAST).total;
  console.log([l.id, v ?? 'designed', l.objectiveType, (s.nets ?? []).length, (s.proto?.w4?.knots ?? []).length, t.toFixed(3), f.toFixed(3)].join('\t'));
}
