// per roll: the seed laid, rerolls, the plan, each section (template, x0-x1), platforms per section, tower repairs
const R = process.env.ROOT!;
await import(R + '/src/game/headlessDom.ts');
const { readyDraft } = await import(R + '/tools/engine/draft.ts');
const { buildGen2Stage } = await import(R + '/src/game/gen2/pipeline.ts');
const { LISTED } = await import(R + '/src/game/gen2/listed.ts');
const { generateAllLevels } = await import(R + '/src/game/worldsData.ts');
const ID = process.env.ID ?? '3-1';
readyDraft(ID);
const cfg = generateAllLevels().find((c: any) => c.id === ID && !c.secret)!;
const out: any[] = [];
for (const d of ['normal', 'easy'] as const) for (let seed = 1; seed <= 24; seed++) {
  console.error(`TRACE ${d} ${seed}`);
  const st: any = buildGen2Stage({ config: cfg, kit: LISTED[ID].kit(), seed, difficulty: d });
  const g = st.gen2;
  const secs = (g.sections ?? []).map((s: any) => ({ t: s.template, x0: Math.round(s.x0), x1: Math.round(s.x1), n: st.platforms.filter((p: any) => p.x >= s.x0 && p.x < s.x1).length }));
  out.push({ d, seed, used: g.seed, rerolls: g.rerolls, proven: g.proven, plan: (g.plan ?? []).map((p: any) => p.template ?? p.section ?? p.id ?? JSON.stringify(p).slice(0, 40)), secs,
    repairs: (g.repairs ?? []).map((r: any) => `${r.kind}:${String(r.note ?? '').slice(0, 90)}`), platforms: st.platforms.length, width: st.width ?? st.levelWidth, h: st.height ?? st.levelHeight,
    towerMiss: g.towerMiss, errors: g.errors });
}
console.log(JSON.stringify(out));
