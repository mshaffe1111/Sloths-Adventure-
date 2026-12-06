const R = process.env.ROOT!;
await import(R + '/src/game/headlessDom.ts');
const { readyDraft } = await import(R + '/tools/engine/draft.ts');
const { buildGen2Stage } = await import(R + '/src/game/gen2/pipeline.ts');
const { LISTED } = await import(R + '/src/game/gen2/listed.ts');
const { generateAllLevels } = await import(R + '/src/game/worldsData.ts');
readyDraft('3-1');
const cfg = generateAllLevels().find((c: any) => c.id === '3-1' && !c.secret)!;
const out: any = {};
for (const key of process.env.ROLLS!.split(',')) {
  const [d, s] = key.split(':');
  const st: any = buildGen2Stage({ config: cfg, kit: LISTED['3-1'].kit(), seed: Number(s), difficulty: d as any });
  const secs = st.gen2.sections.map((q: any) => [q.template, q.x0, q.x1]);
  out[key] = { plats: st.platforms.map((p: any) => { const o: any = {}; for (const k of Object.keys(p)) if (typeof p[k] !== 'object' || p[k] === null) o[k] = typeof p[k] === 'number' ? Math.round(p[k]) : p[k]; return o; }), secs,
    vines: (st.vines ?? []).length, ropes: (st.ropes ?? []).length, zones: (st.zones ?? []).length, pickups: (st.pickups ?? st.collectibles ?? []).length, foes: (st.enemies ?? []).length, flags: (st.checkpoints ?? []).length };
}
console.log(JSON.stringify(out));
