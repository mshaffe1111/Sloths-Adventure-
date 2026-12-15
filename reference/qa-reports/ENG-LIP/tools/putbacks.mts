// usage: npx tsx putbacks.mts <wt> case...   the fix's run (LIPMODE 3, or env LIPMODE): every put-back (a one-frame move of 60 px+), the takeoff
// before it (the last frame on a floor, his speed and thumb), where he was set down, and whether the next takeoff is from the same spot the same way
const [wt, ...cases] = process.argv.slice(2);
(globalThis as any).__LIPMODE = Number(process.env.LIPMODE ?? 3);
await import(`${wt}/src/game/headlessDom.ts`);
const { castRun } = await import(`${wt}/tools/inspect/castBots.ts`);
for (const c of cases) {
  (globalThis as any).__fw = { t0: 0, t1: 1e9, rows: [] };
  (globalThis as any).__lip = [];
  const [, bot, setting, stage, seed] = c.split(':');
  const r = castRun(bot, setting as any, stage, Number(seed));
  const rows = (globalThis as any).__fw.rows as any[];
  console.log(`== ${c}: ${r.end}, rescues ${r.rescues}, lives ${r.lives}, stuck ${JSON.stringify(r.stuck)}`);
  const pbs: any[] = [];
  for (let i = 1; i < rows.length; i++) {
    const a = rows[i - 1], b = rows[i];
    if (Math.abs(b.x - a.x) < 25 && b.y - a.y > -25) continue;
    // (the takeoff: the last frame on a floor before he left it for this fall)
    let k = i - 1; while (k > 0 && !rows[k].g) k--;
    let j = k; while (j > 0 && rows[j - 1].g && rows[j - 1].on === rows[k].on && Math.abs(rows[j - 1].x - rows[k].x) < 4) j--;
    const off = rows[k], nxt = rows[Math.min(k + 1, rows.length - 1)];
    pbs.push({ t: b.t, from: [Math.round(a.x), Math.round(a.y)], to: [Math.round(b.x), Math.round(b.y)], hp: [a.hp, b.hp], takeoff: { t: off.t, x: Math.round(off.x), on: off.on, onType: off.onType, vx: nxt.vx, vy: nxt.vy, L: nxt.L, R: nxt.R, J: nxt.J } });
  }
  // (the loop before each rescue: the put-backs in the 40 s before a teleport of 1,000 px+, the rescue putting him past)
  const rescues = pbs.filter((p) => Math.abs(p.to[0] - p.from[0]) > 1000 && p.to[0] > p.from[0]).map((p) => p.t);
  const shown = pbs.filter((p) => rescues.some((t) => p.t <= t && p.t > t - 40));
  for (const p of shown.slice(0, 14)) console.log(`  t ${p.t} put back ${p.from} -> ${p.to} hp ${p.hp.join('->')}; took off t ${p.takeoff.t} at x ${p.takeoff.x} on #${p.takeoff.on} ${p.takeoff.onType} vx ${p.takeoff.vx} vy ${p.takeoff.vy}${p.takeoff.R ? ' R' : ''}${p.takeoff.L ? ' L' : ''}${p.takeoff.J ? ' J' : ''}`);
  console.log(`  put-backs ${pbs.length}, near the stuck places ${shown.length}`);
}
