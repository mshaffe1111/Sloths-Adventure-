const root = process.argv[2], useToy = process.argv[3] === 'toy';
await import(root + '/src/game/headlessDom.ts');
const { createHash } = await import('node:crypto');
const { generateAllLevels } = await import(root + '/src/game/worldsData.ts');
const { generateStage, setLayoutVariant } = await import(root + '/src/game/stageGenerator.ts');
const H = useToy ? await import(root + '/src/game/gen2/darkHarness.ts') : null;
const { readied, readyDraft } = await import(root + '/tools/engine/draft.ts');
if (readied !== '3-1') readyDraft('3-1');
const roll = (seed: number, d: 'normal' | 'easy') => { setLayoutVariant(seed); try {
  const st = generateStage({ ...generateAllLevels().find((c: { id: string; secret?: boolean }) => c.id === '3-1' && !c.secret)!, unlocked: true }, d);
  return JSON.stringify({ p: st.platforms.map((q: { x: number; y: number; width: number; height: number }) => [q.x, q.y, q.width, q.height]), z: st.zones ?? [], s: [st.spawnX, st.spawnY, st.exitTotemX, st.exitTotemY] });
} finally { setLayoutVariant(null); } };
const out: Record<string, string> = {};
for (let seed = 1; seed <= 6; seed++) for (const d of ['normal', 'easy'] as const) {
  const j = H ? await H.onDarkToy(() => roll(seed, d)) : roll(seed, d);
  out[`${seed} ${d}`] = createHash('sha256').update(j).digest('hex').slice(0, 16);
}
console.log(JSON.stringify(out));
