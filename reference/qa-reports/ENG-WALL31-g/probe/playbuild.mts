// ENG-WALL31-g: listed 3-1 seed(s) built as PLAY builds them (seedList.ts buildPlayStage, outside the engine), on the stage's config and
// on { ...cfg, unlocked: true } (as finishVerdict passes it), each setting; a throw printed with its seedList/pipeline frames.
// usage: npx tsx playbuild.mts <stage> <seed>...
const root = process.cwd();
await import(root + '/src/game/headlessDom.ts');
const { generateAllLevels } = await import(root + '/src/game/worldsData.ts');
const { loadSeedList, buildPlayStage } = await import(root + '/src/game/gen2/seedList.ts');
const { listedStage } = await import(root + '/src/game/gen2/listed.ts');
const [id, ...seeds] = process.argv.slice(2);
await loadSeedList(id);
const cfg = generateAllLevels().find((l: any) => l.id === id)!;
const row = listedStage(id)!;
for (const s of seeds.map(Number)) for (const [tag, c] of [['cfg', cfg], ['unlocked', { ...cfg, unlocked: true }]] as const) for (const d of ['normal', 'easy'] as const) {
  try { const st = buildPlayStage(c as any, row.kit(), s, d); console.log(`${id} seed ${s} ${tag} ${d}: builds, gen2.seed ${st.gen2.seed}, errors ${(st.gen2.errors ?? []).length}`); }
  catch (x: any) { console.log(`${id} seed ${s} ${tag} ${d}: THROWS ${x?.constructor?.name}: ${String(x?.message).slice(0, 200)}\n${String(x?.stack).split('\n').filter((l) => /seedList\.ts|pipeline\.ts:5[0-9]{3}/.test(l)).slice(0, 4).join('\n')}`); }
}
