const R = process.env.ROOT!;
await import(R + '/src/game/headlessDom.ts');
const { readyDraft } = await import(R + '/tools/engine/draft.ts');
const { buildGen2Stage } = await import(R + '/src/game/gen2/pipeline.ts');
const { LISTED } = await import(R + '/src/game/gen2/listed.ts');
const { generateAllLevels } = await import(R + '/src/game/worldsData.ts');
readyDraft('3-1');
const seed = Number(process.env.SEED ?? 9), d = (process.env.D ?? 'normal') as any;
const st: any = buildGen2Stage({ config: generateAllLevels().find((c: any) => c.id === '3-1' && !c.secret)!, kit: LISTED['3-1'].kit(), seed, difficulty: d });
const secs = st.gen2.sections as any[];
console.log('section keys', Object.keys(secs[0]).join(','));
for (const s of secs) { const j = JSON.stringify(s); if (/"y":84[0-9][0-9]|"y":83[0-9][0-9]/.test(j)) console.log(j.slice(0, 600)); }
const T = st.gen2.tower; for (const t of T.turns) { const j = JSON.stringify(t); if (/83[0-9][0-9]|84[0-9][0-9]/.test(j)) console.log('TURN', j.slice(0, 500)); }
for (const p of st.platforms.filter((p: any) => p.y >= 8100 && p.y <= 8520).sort((a: any, b: any) => a.y - b.y)) console.log(p.id, p.type, `x ${p.x}-${p.x + p.width} y ${p.y}`, p.style ?? '');
for (const s of secs) if (s.template?.id?.includes('cap') || s.template?.id === undefined) console.log('SEC', s.template?.id ?? JSON.stringify(s.template).slice(0,40), s.node, s.x0, s.x1, s.mirrored);
console.log((st.vines ?? st.ropes ?? []).filter((v: any) => JSON.stringify(v).match(/8[1-5][0-9][0-9]/)).map((v: any) => JSON.stringify(v).slice(0, 120)).join('\n'));
