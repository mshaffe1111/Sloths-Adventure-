// on the base kit (no fix): every solid piece in a bounce's throw column (x within the bounce +-22, 1 < bounce top - y < 265), by its height over the bounce top
const R = process.env.ROOT!;
await import(R + '/src/game/headlessDom.ts');
const { readyDraft } = await import(R + '/tools/engine/draft.ts');
const { buildGen2Stage } = await import(R + '/src/game/gen2/pipeline.ts');
const { LISTED } = await import(R + '/src/game/gen2/listed.ts');
const { generateAllLevels } = await import(R + '/src/game/worldsData.ts');
const { PHYS } = await import(R + '/src/game/physics.ts').catch(() => ({ PHYS: null as any }));
readyDraft('3-1');
const cfg = generateAllLevels().find((c: any) => c.id === '3-1' && !c.secret)!;
for (const d of ['normal', 'easy'] as const) for (const seed of process.env.SEEDS!.split(',').map(Number)) {
  const st: any = buildGen2Stage({ config: cfg, kit: LISTED['3-1'].kit(), seed, difficulty: d });
  const bs = st.platforms.filter((p: any) => p.type === 'bouncy');
  const hits: string[] = [];
  for (const b of bs) for (const p of st.platforms) if (p.type === 'solid' && b.x - 22 < p.x + p.width && b.x + b.width + 22 > p.x && p.y < b.y - 1 && b.y - p.y < 265) hits.push(`${Math.round(b.y - p.y)}`);
  console.log(`${d} ${seed}: in-throw heights over the bounce top [${hits.sort((a, b) => +a - +b).join(',')}]`);
}
