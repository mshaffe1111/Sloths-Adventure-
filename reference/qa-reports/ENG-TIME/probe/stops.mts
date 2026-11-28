const root = process.env.ROOT!;
await import(root + '/src/game/headlessDom.ts');
await import(root + '/tools/engine/draft.ts');
const { buildStage } = await import(root + '/tools/engine/libstage.ts');
const { glowStops } = await import(root + '/src/game/gen2/pipeline.ts');
const { darkRims } = await import(root + '/src/game/gen2/dark.ts');
const { MODEL_TYPICAL, MODEL_FAST } = await import(root + '/src/game/stageTime.ts');
for (const d of ['normal', 'easy'] as const) for (const s of [1, 2, 3, 4]) {
  const st: any = buildStage('3-1', s, d);
  const rims = darkRims(st); const sleeping = new Set(rims.filter((r: any) => r.light?.sleep && !r.light.clock).map((r: any) => r.light));
  console.log(`3-1 ${d} seed ${s}: dark rims ${rims.length}, sleeping-light stops ${sleeping.size}, glowStops typical ${glowStops(st, MODEL_TYPICAL).toFixed(1)} s fast ${glowStops(st, MODEL_FAST).toFixed(1)} s; modelled ${JSON.stringify(st.gen2.modelled)}`);
}
