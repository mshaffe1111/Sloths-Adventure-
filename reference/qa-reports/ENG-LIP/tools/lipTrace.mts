// usage: npx tsx lipTrace.ts <wt> <mode> bot:setting:stage:seed ...   prints the run and every lip event (mode 0 base, 1 tried vx, 2 walked+away)
const wt = process.argv[2];
const mode = Number(process.argv[3]);
(globalThis as any).__LIPMODE = mode;
await import(`${wt}/src/game/headlessDom.ts`);
const { castRun } = await import(`${wt}/tools/inspect/castBots.ts`);
for (const c of process.argv.slice(4)) {
  const [bot, setting, stage, seed] = c.split(':');
  (globalThis as any).__lip = [];
  const r = castRun(bot, setting as any, stage, Number(seed));
  const ev = (globalThis as any).__lip as any[];
  console.log(JSON.stringify({ case: c, mode, end: r.end, pass: r.pass, time: r.time, rescues: r.rescues, lives: r.lives, stuck: r.stuck }));
  const awayEv = ev.filter((e) => e.away);
  console.log(`  lip events ${ev.length}, of them moving away (world vx) ${awayEv.length}, walked-off+away ${awayEv.filter((e) => e.walked).length}, refused ${ev.filter((e) => e.refused).length}`);
  for (const e of awayEv.slice(0, 40)) console.log('  ' + JSON.stringify(e));
}
