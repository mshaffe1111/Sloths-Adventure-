const root = process.env.ROOT!;
await import(root + '/src/game/headlessDom.ts');
await import(root + '/tools/engine/draft.ts');
const { buildStage, SETTINGS } = await import(root + '/tools/engine/libstage.ts');
const stage = process.argv[2] ?? '3-1';
const seeds = (process.argv[3] ?? '1,2,3,4').split(',').map(Number);
for (const d of SETTINGS) for (const s of seeds) {
  try {
    const st: any = buildStage(stage, s, d);
    const g = st.gen2;
    const counts: Record<string, number> = {};
    for (const p of g.plan ?? []) counts[p.node] = (counts[p.node] ?? 0) + 1;
    const b = g.budget?.seconds;
    console.log(`${stage} ${d} seed ${s}: modelled ${JSON.stringify(g.modelled)} budget ${JSON.stringify(b ?? null)} sections ${(g.plan ?? []).length} byNode ${JSON.stringify(counts)} errors ${(g.errors ?? []).length} grew ${JSON.stringify((g.repairs ?? []).filter((r: any) => /one more section/.test(r.note ?? '')).length)}`);
  } catch (e) { console.log(`${stage} ${d} seed ${s}: THROW ${(e as Error).message.slice(0, 150)}`); }
}
