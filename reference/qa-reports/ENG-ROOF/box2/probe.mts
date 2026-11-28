const R = process.env.ROOT!;
await import(R + '/src/game/headlessDom.ts');
const { readyDraft } = await import(R + '/tools/engine/draft.ts');
const { buildGen2Stage } = await import(R + '/src/game/gen2/pipeline.ts');
const { LISTED } = await import(R + '/src/game/gen2/listed.ts');
const { generateAllLevels } = await import(R + '/src/game/worldsData.ts');
readyDraft('3-1');
const cfg = generateAllLevels().find((c: any) => c.id === '3-1' && !c.secret)!;
for (const seed of (process.env.SEEDS ?? '9').split(',').map(Number)) { console.error(`== normal ${seed}`); buildGen2Stage({ config: cfg, kit: LISTED['3-1'].kit(), seed, difficulty: 'normal' }); }
