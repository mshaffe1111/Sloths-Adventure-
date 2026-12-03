const root = process.cwd();
await import(root + '/src/game/headlessDom.ts');
const { generateAllLevels } = await import(root + '/src/game/worldsData.ts');
const { buildGen2Stage, keptFoes } = await import(root + '/src/game/gen2/pipeline.ts');
const { listedStage } = await import(root + '/src/game/gen2/listed.ts');
const { packPlan } = await import(root + '/src/game/gen2/seedList.ts');
const { writeSeedList } = await import(root + '/tools/engine/seedlistFile.ts');
const id = '3-1', seed = Number(process.argv[2] || 2);
const row = listedStage(id)!; const cfg = generateAllLevels().find((l: any) => l.id === id)!;
const n = buildGen2Stage({ config: cfg, kit: row.kit(), seed, difficulty: 'normal' });
console.log('normal errors:', JSON.stringify(n.gen2.errors ?? []));
const replay = { seed: n.gen2.seed, rerolls: n.gen2.rerolls, plan: n.gen2.plan, foes: [...keptFoes(n)] };
let e: any = null; try { e = buildGen2Stage({ config: cfg, kit: row.kit(), seed, difficulty: 'easy', replay }); console.log('easy (Normal plan replayed) errors:', JSON.stringify(e.gen2.errors ?? [])); } catch (x: any) { console.log('easy THROWS:', x.message); }
const dict: string[] = [];
const bytes = writeSeedList(id, { dict, seeds: [seed], plans: [packPlan(replay, dict)], quiet: [0], outro: [0] });
console.log('planted', id, 'seed', seed, bytes, 'bytes');
const pr = (st: any, d: string) => { for (const p of st.platforms) if (p.y >= 2600 && p.y <= 2720 && p.x + p.width > 850 && p.x < 1300) console.log(d, p.type, 'x', Math.round(p.x), '-', Math.round(p.x + p.width), 'y', Math.round(p.y), 'w', Math.round(p.width), p.id ?? ''); };
pr(n, 'N'); if (e) pr(e, 'E');
console.log('stage width', Math.round(n.width ?? n.worldWidth ?? 0));
