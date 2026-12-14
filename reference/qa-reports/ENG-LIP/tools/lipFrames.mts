// usage: npx tsx lipFrames.mts <wt> <mode> bot:setting:stage:seed t0 t1 [platIds]  per-frame rows in [t0,t1] plus the named platforms
const [wt, modeS, c, t0, t1, ids] = process.argv.slice(2);
(globalThis as any).__LIPMODE = Number(modeS);
(globalThis as any).__fw = { t0: Number(t0), t1: Number(t1), rows: [] };
(globalThis as any).__lip = [];
await import(`${wt}/src/game/headlessDom.ts`);
const { castRun } = await import(`${wt}/tools/inspect/castBots.ts`);
const [bot, setting, stage, seed] = c.split(':');
const r = castRun(bot, setting as any, stage, Number(seed));
console.log(JSON.stringify({ case: c, mode: modeS, end: r.end, pass: r.pass, rescues: r.rescues, lives: r.lives, stuck: r.stuck }));
for (const row of (globalThis as any).__fw.rows) console.log(JSON.stringify(row));
for (const e of (globalThis as any).__lip) if (e.t >= Number(t0) && e.t <= Number(t1)) console.log('LIP ' + JSON.stringify(e));
