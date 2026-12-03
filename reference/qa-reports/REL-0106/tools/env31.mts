const W = process.cwd();
await import(`${W}/src/game/headlessDom.ts`);
const { gapEnvelope, riseEnvelope, scopeOf } = await import(`${W}/src/game/gen2/reach.ts`);
const { gapFor } = await import(`${W}/src/game/gen2/pipeline.ts`);
for (const id of ['2-9', '3-1']) for (const d of ['normal', 'easy'] as const) {
  console.log(id, d, 'scope', scopeOf(id, d), 'gapEnv single', gapEnvelope(false, d, id), 'double', gapEnvelope(true, d, id), 'rise single', riseEnvelope(false, d), 'gapFor(-170)', gapFor(-170, false, { id, margin: 0.82, difficulty: d } as never), 'gapFor(0)', gapFor(0, false, { id, margin: 0.82, difficulty: d } as never));
}
