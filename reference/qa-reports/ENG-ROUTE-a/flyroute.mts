// Fly the route model's own way in the REAL engine: a bot is handed the model's quick route for a roll as its way (firsttimer.ts
// RunOptions.route) and plays it. Says whether he reaches the shrine on it, and in how long, beside the same bot on the stage's laid way.
//   npx tsx flyroute.mts <tree> <stage> <seed> <bot: middle|adult|child|expert> <setting>
const [, , T, id, seedS, bot, setting] = process.argv;
const seed = Number(seedS);
await import(`${T}/src/game/headlessDom.ts`);
const { firstTimer } = await import(`${T}/tools/inspect/firsttimer.ts`);
const { CAST_BOTS } = await import(`${T}/tools/inspect/castBots.ts`);
const { RealPlay } = await import(`${T}/src/game/realPlay.ts`);
const { findRoute } = await import(`${T}/tools/inspect/route.ts`);
const { sampleRoute, findBeats } = await import(`${T}/tools/inspect/beats.ts`);
const who = CAST_BOTS[bot][setting];
const { setDifficulty } = await import(`${T}/src/game/difficulty.ts`);
setDifficulty(setting);
const st = new RealPlay(id, seed).stage;
const r = findRoute(st as never);
const samples = sampleRoute(r);
const model = findBeats(st as never, r, samples).total;
const pts = samples.map((s: any) => ({ x: s.x, y: s.y }));
const own = firstTimer(id, seed, who, { cap: 600 });
const mine = firstTimer(id, seed, who, { cap: 600, route: pts });
const row = (n: string, x: any) => `${n}: end ${x.end} time ${x.time} rescues ${x.rescues?.length ?? x.rescues} hits ${x.harms?.length} far ${JSON.stringify(x.far ?? x.prog ?? null)}`;
console.log(`${id} seed ${seed} ${bot} ${setting}: model quick ${model.toFixed(1)} s (${r.traced}, ${r.segs.length} segs, spawn ${st.spawnX},${st.spawnY})`);
console.log(row('on the laid way', own));
console.log(row("on the model's way", mine));
