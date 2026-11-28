const W = process.env.W!;
const R = `/home/user/wt/${W}`;
await import(`${R}/src/game/headlessDom.ts`);
const { readyDraft } = await import(`${R}/tools/engine/draft.ts`); readyDraft('3-1');
const { firstTimer } = await import(`${R}/tools/inspect/firsttimer.ts`);
const { CAST_BOTS } = await import(`${R}/tools/inspect/castBots.ts`);
const fs = await import('node:fs');
const cases: [string, string, number][] = [['child','easy',32],['child','easy',33],['child','normal',13],['expert','normal',13],['expert','normal',18],['middle','easy',28]];
const out: any[] = [];
for (const [b, d, s] of cases) {
  const P: [number, number, number][] = [];
  let last: [number, number] | null = null; const jumps: string[] = [];
  const r = firstTimer('3-1', s, CAST_BOTS[b][d]!, { cap: 1200, dotSetting: true, onFrame(sim: any) {
    const p = sim.p, t = sim.e.gameTime;
    if (last && Math.hypot(p.x - last[0], p.y - last[1]) > 150) jumps.push(`${t.toFixed(1)}s ${Math.round(last[0])},${Math.round(last[1])}->${Math.round(p.x)},${Math.round(p.y)}`);
    last = [p.x, p.y];
    if (Math.round(t * 30) % 15 === 0) P.push([+t.toFixed(1), Math.round(p.x), Math.round(p.y)]);
  } });
  const row = { W, b, d, s, end: r.end, time: r.time, rescues: r.rescues, stuck: r.stuck.map((q: any) => `${q.t}s x${q.x} y${q.y} dur${q.dur} ${q.rescued ? 'RESCUED ' : ''}${q.what}`), jumps, dark: r.dark ? { over: r.dark.over?.length ?? r.dark.over, unlit: r.dark.unlit?.length ?? r.dark.unlit } : null, P };
  out.push(row);
  console.log(`${W} ${b} ${d} ${s}: end ${r.end} t ${r.time} rescues ${r.rescues} | ${row.stuck.join(' ; ')} | jumps ${jumps.join(' ; ')}`);
}
fs.writeFileSync(`${process.env.S}/tr6-${W}.json`, JSON.stringify(out));
