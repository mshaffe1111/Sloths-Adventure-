const wt = process.argv[2];
(globalThis as any).__LIPMODE = 3;
(globalThis as any).__fw = { t0: 200, t1: 260, rows: [] };
await import(`${wt}/src/game/headlessDom.ts`);
const { castRun } = await import(`${wt}/tools/inspect/castBots.ts`);
const { RealPlay } = await import(`${wt}/src/game/realPlay.ts`);
const { setDifficulty } = await import(`${wt}/src/game/difficulty.ts`);
const r = castRun('child', 'normal', '2-1', 11);
console.log(JSON.stringify({ end: r.end, rescues: r.rescues, stuck: r.stuck }));
setDifficulty('normal');
const rp = new RealPlay('2-1', 11);
const pl = (rp.e as any).platforms.filter((z: any) => z.x < 20600 && z.x + z.width > 18900 && z.y > 600 && z.y < 1000);
for (const z of pl) console.log(`#${z.id} ${z.type}${z.drift ? ` drift dir ${z.drift.dir} x0 ${z.drift.x0} x1 ${z.drift.x1} w ${z.drift.width}` : ''} ${Math.round(z.x)}..${Math.round(z.x + z.width)} y ${z.y} h ${z.height}`);
const rows = (globalThis as any).__fw.rows;
let last = '';
for (const w of rows) { const k = `${w.g}|${w.on}`; if (k !== last) { console.log(w.t, Math.round(w.x), Math.round(w.y), w.g ? `on #${w.on} ${w.onType}` : 'air', w.L ? 'L' : '', w.R ? 'R' : ''); last = k; } }
