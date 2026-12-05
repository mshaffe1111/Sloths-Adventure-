// trace rollGuard's quick time on 3-1 layout 1 (the guard's '?layout=0') and the expert bot's real run on the same layout
const T = process.argv[2];
await import(`${T}/src/game/headlessDom.ts`);
const { generateAllLevels } = await import(`${T}/src/game/worldsData.ts`);
const { buildRoll, guardRoll } = await import(`${T}/tools/inspect/eraRoll.ts`);
const { findRoute } = await import(`${T}/tools/inspect/route.ts`);
const cfg = generateAllLevels().find((c: any) => c.id === '3-1' && !c.secret);
const g = guardRoll(cfg, 1);
console.log('guardRoll layout 1:', JSON.stringify({ quick: Math.round(g.quick), floor: g.floor, ok: g.ok }));
const st = buildRoll(cfg, 1);
console.log('stage: spawn', st.spawnX, st.spawnY, 'exit', st.exitTotemX, st.exitTotemY, 'platforms', st.platforms.length, 'objective', cfg.objectiveType, 'layoutSeconds', st.meta?.timing?.layoutSeconds, 'mode', st.mode ?? st.proto?.mode);
const r = findRoute(st, []);
console.log('route traced', r.traced, 'segs', r.segs.length);
for (const s of r.segs.slice(0, 12)) console.log('  ', s.kind, Math.round(s.x0), Math.round(s.y0), '->', Math.round(s.x1), Math.round(s.y1));
if (r.segs.length > 12) console.log('   ...', r.segs.length - 12, 'more; last', JSON.stringify(r.segs[r.segs.length - 1]));
const { firstTimer, FT_EXPERT } = await import(`${T}/tools/inspect/firsttimer.ts`);
const run = firstTimer('3-1', 1, FT_EXPERT, { cap: 400 });
console.log('expert layout 1:', JSON.stringify({ end: run.end, time: run.time, deaths: (run as any).deaths ?? (run as any).lives, path: (run as any).path?.length }));
