// usage: npx tsx siteLook.mts <wt> bot:setting:stage:seed x0 x1   the fix's run near a place: footing changes, falls, put-backs; the blocks there
const [wt, c, x0s, x1s] = process.argv.slice(2);
const x0 = Number(x0s), x1 = Number(x1s);
(globalThis as any).__LIPMODE = Number(process.env.LIPMODE ?? 3);
(globalThis as any).__fw = { t0: 0, t1: 1e9, rows: [] };
(globalThis as any).__lip = [];
await import(`${wt}/src/game/headlessDom.ts`);
const { castRun } = await import(`${wt}/tools/inspect/castBots.ts`);
const { RealPlay } = await import(`${wt}/src/game/realPlay.ts`);
const { setDifficulty } = await import(`${wt}/src/game/difficulty.ts`);
const [bot, setting, stage, seed] = c.split(':');
const r = castRun(bot, setting as any, stage, Number(seed));
console.log(JSON.stringify({ end: r.end, rescues: r.rescues, lives: r.lives, stuck: r.stuck }));
setDifficulty(setting as any);
const rp = new RealPlay(stage, Number(seed));
for (const z of (rp.e as any).platforms.filter((z: any) => z.x < x1 && z.x + z.width > x0)) console.log(`#${z.id} ${z.type}${z.pit ? '/' + z.pit : ''} ${Math.round(z.x)}..${Math.round(z.x + z.width)} y ${z.y} h ${z.height}`);
let last = '', n = 0;
for (const w of (globalThis as any).__fw.rows) {
  if (w.x < x0 || w.x > x1) continue;
  const k = `${w.g}|${w.on}|${w.hp}`;
  if (k !== last && n++ < 70) console.log(w.t, Math.round(w.x), Math.round(w.y), w.g ? `on #${w.on} ${w.onType}` : 'air', 'hp', w.hp, w.L ? 'L' : '', w.R ? 'R' : '', w.J ? 'J' : '');
  last = k;
}
for (const e of (globalThis as any).__lip) if (e.x > x0 && e.x < x1) console.log('LIP', e.refused ? 'REFUSED' : 'taken', JSON.stringify({ t: e.t, x: e.x, y: e.y, vx: e.vx, vy: e.vy, side: e.side, plat: e.plat, top: e.py, left: e.left, thumb: e.thumb }));
