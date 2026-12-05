// a refused roll's dead end: the lowest pieces the finish probe reached, the section there, every piece/vine/zone around, and what the
// real engine does when he steps or jumps off each end of the stuck run.  deadend.mts <root> <seed> <setting>
const R = process.argv[2].replace(/\/?$/, '/');
await import(R + 'src/game/headlessDom.ts');
const { generateAllLevels } = await import(R + 'src/game/worldsData.ts');
const { buildGen2Stage, keptFoes } = await import(R + 'src/game/gen2/pipeline.ts');
const { listedStage, playFinish } = await import(R + 'src/game/gen2/listed.ts');
const { listJudge } = await import(R + 'tools/engine/listRules.ts');
const { QUIET_MAX } = await import(R + 'src/game/gen2/seedList.ts');
const { finishProbe } = await import(R + 'tools/engine/finishProbe.ts');
const id = '3-1', row = listedStage(id)!, kit = row.kit, cfg = generateAllLevels().find((l: any) => l.id === id)!;
const also = listJudge(cfg, (st: any, d: any) => playFinish(row, st, d), QUIET_MAX, kit);
const seed = Number(process.argv[3]), d = process.argv[4] as 'normal' | 'easy';
const n: any = buildGen2Stage({ config: cfg, kit: kit(), seed, difficulty: 'normal', also });
const st: any = d === 'normal' ? n : buildGen2Stage({ config: cfg, kit: kit(), seed, difficulty: 'easy', also });
const replay = { seed: n.gen2.seed, rerolls: n.gen2.rerolls, plan: n.gen2.plan, foes: [...keptFoes(n)] };
const p: any = finishProbe({ ...cfg, unlocked: true }, replay, d, { climbDown: true });
const low = [...p.reached.values()].sort((a: any, b: any) => b.spot.y - a.spot.y);
const y0 = low[0].spot.y;
console.log(`seed ${seed} ${d}: finished ${p.finished}; ${p.reached.size} pieces reached; lowest y ${Math.round(y0)}`);
const legs = st.gen2.tower.route.legs, secs = st.gen2.sections;
secs.forEach((s: any, i: number) => { const g = legs[i]; if (g && Math.min(g.entry.y, g.exit.y) - 500 < y0 && Math.max(g.entry.y, g.exit.y) + 300 > y0) console.log(`  section ${i} ${s.template} (node ${s.node}): entry ${JSON.stringify(g.entry)} exit ${JSON.stringify(g.exit)}`); });
const S = p.scene.plats.filter((q: any) => q.y > y0 - 420 && q.y < y0 + 520).sort((a: any, b: any) => a.y - b.y || a.x - b.x);
for (const q of S) { const r = p.reached.get(q.id); console.log(`  #${q.id} x ${q.x}..${q.x + q.width} y ${q.y} ${q.type}${r ? ` REACHED by ${r.step?.move ?? 'start'} from #${r.step?.from}` : ''}`); }
const near = (a: number, b: number) => a > y0 - 420 && b < y0 + 520 || (a < y0 + 520 && b > y0 - 420);
for (const v of st.vines ?? []) if (near(v.topY, v.bottomY)) console.log(`  vine #${v.id} x ${Math.round(v.x)} ${Math.round(v.topY)}..${Math.round(v.bottomY)} ${v.vineType}${v.off ? ' off' : ''}`);
for (const k of ['heartFalls', 'rivers', 'zones']) for (const z of (st[k] ?? [])) { const zy = z.y ?? z.surfaceY ?? z.y0 ?? z.box?.y ?? 0; if (Math.abs(zy - y0) < 520) console.log(`  ${k}: ${JSON.stringify(z).slice(0, 220)}`); }
for (const k of Object.keys(st.proto ?? {})) for (const z of (Array.isArray(st.proto[k]) ? st.proto[k] : [])) { const zy = z.y ?? z.y0 ?? z.box?.y ?? z.top ?? undefined; if (zy !== undefined && Math.abs(zy - y0) < 520) console.log(`  proto.${k}: ${JSON.stringify(z).slice(0, 200)}`); }
for (const e of st.enemies ?? []) if (Math.abs(e.y - y0) < 520) console.log(`  enemy ${e.type} x ${Math.round(e.x)} y ${Math.round(e.y)}`);
