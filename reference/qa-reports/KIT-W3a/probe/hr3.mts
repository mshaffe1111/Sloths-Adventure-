const R = process.env.ROOT!;
await import(R + '/src/game/headlessDom.ts');
const { readyDraft } = await import(R + '/tools/engine/draft.ts');
const { buildGen2Stage } = await import(R + '/src/game/gen2/pipeline.ts');
const { LISTED } = await import(R + '/src/game/gen2/listed.ts');
const { generateAllLevels } = await import(R + '/src/game/worldsData.ts');
readyDraft('3-1');
const st: any = buildGen2Stage({ config: generateAllLevels().find((c: any) => c.id === '3-1' && !c.secret)!, kit: LISTED['3-1'].kit(), seed: 9, difficulty: 'normal' });
for (const p of st.platforms.filter((p: any) => p.y >= 8250 && p.y <= 8440 && p.x < 1100).sort((a: any, b: any) => a.y - b.y)) console.log(p.id, p.type, `x ${p.x}-${p.x + p.width} y ${p.y}`);
