// usage: npx tsx lipPart.mts <wt> <mode> bot:setting:stage:seed[:skill=off] ...  runs base (mode 0) and <mode>, prints both results and the frame they part
const [wt, modeS, ...cases] = process.argv.slice(2);
await import(`${wt}/src/game/headlessDom.ts`);
const { castRun } = await import(`${wt}/tools/inspect/castBots.ts`);
const { SKILLS, PAD_SKILL } = await import(`${wt}/tools/inspect/firsttimer.ts`);
const run = (c: string, mode: number) => {
  const [bot, setting, stage, seed, off] = c.split(':');
  (globalThis as any).__LIPMODE = mode;
  (globalThis as any).__fw = { t0: 0, t1: 1e9, rows: [] };
  (globalThis as any).__lip = [];
  const bag: any = off && off in PAD_SKILL ? PAD_SKILL : SKILLS;
  const was = off ? bag[off] : undefined;
  if (off) bag[off] = false;
  try {
    const r = castRun(bot, setting as any, stage, Number(seed));
    return { r, rows: (globalThis as any).__fw.rows as any[], lip: (globalThis as any).__lip as any[] };
  } finally { if (off) bag[off] = was; }
};
const sum = (r: any) => `${r.end} pass ${r.pass} time ${r.time} rescues ${r.rescues} lives ${r.lives} stuck ${JSON.stringify(r.stuck)}`;
for (const c of cases) {
  const a = run(c, 0), b = run(c, Number(modeS));
  console.log(`== ${c}\n  base: ${sum(a.r)}\n  m${modeS}:   ${sum(b.r)}`);
  let i = 0;
  const key = (q: any) => q && `${q.t} ${q.x} ${q.y} ${q.vx} ${q.vy} ${q.g}`;
  while (i < a.rows.length && i < b.rows.length && key(a.rows[i]) === key(b.rows[i])) i++;
  if (i >= a.rows.length && i >= b.rows.length) { console.log('  never part'); continue; }
  const t = a.rows[i]?.t ?? b.rows[i]?.t;
  console.log(`  part at row ${i}, t ${t}`);
  for (let j = Math.max(0, i - 3); j <= i + 1; j++) console.log(`   base ${JSON.stringify(a.rows[j])}\n   m${modeS}   ${JSON.stringify(b.rows[j])}`);
  for (const e of a.lip) if (Math.abs(e.t - t) < 0.1) console.log('   LIP base ' + JSON.stringify(e));
  for (const e of b.lip) if (Math.abs(e.t - t) < 0.1) console.log('   LIP m' + modeS + ' ' + JSON.stringify(e));
}
