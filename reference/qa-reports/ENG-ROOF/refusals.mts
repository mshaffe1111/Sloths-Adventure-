// how often a down tower's refusal fires on 3-1's draft: every roll's reroll repairs (pipeline.ts repairs 'reroll'), seeds 1-24 both settings
const R = process.env.ROOT!;
await import(R + '/src/game/headlessDom.ts');
const { readyDraft } = await import(R + '/tools/engine/draft.ts');
const { buildGen2Stage } = await import(R + '/src/game/gen2/pipeline.ts');
const { LISTED } = await import(R + '/src/game/gen2/listed.ts');
const { generateAllLevels } = await import(R + '/src/game/worldsData.ts');
const ID = process.env.ID ?? '3-1';
readyDraft(ID);
const cfg = generateAllLevels().find((c: any) => c.id === ID && !c.secret)!;
let stages = 0, withRefusal = 0, refusals = 0, blind = 0; const sigs: string[] = [];
for (const d of ['normal', 'easy'] as const) for (let seed = 1; seed <= 24; seed++) {
  const st: any = buildGen2Stage({ config: cfg, kit: LISTED[ID].kit(), seed, difficulty: d });
  const rr = (st.gen2.repairs ?? []).filter((r: any) => r.kind === 'reroll' && /tower/.test(r.note));
  stages++; if (rr.length) withRefusal++; refusals += rr.length; blind += rr.filter((r: any) => /blind drop/.test(r.note)).length;
  sigs.push(`${d} ${seed} rerolls ${rr.length} platforms ${st.platforms.length} errors ${(st.gen2.errors ?? []).length} ${JSON.stringify(st.platforms.map((p: any) => [p.x, p.y, p.width, p.type])).length}`);
}
console.log(sigs.join('\n'));
console.log(`${ID}: ${stages} stages, ${withRefusal} with a tower refusal, ${refusals} refused rolls (${blind} blind drops)`);
