// usage: npx tsx lipPart2.mts <wt> case ...   case = cast:bot:setting:stage:seed[:skillOff] | tier:tier:setting:stage:variant
// runs base (__LIPMODE 0: no refusal) and head (3), prints both results, the frame they part and the refused hoist there, and where each lands next
const [wt, ...cases] = process.argv.slice(2);
await import(`${wt}/src/game/headlessDom.ts`);
const { castRun } = await import(`${wt}/tools/inspect/castBots.ts`);
const { runTier } = await import(`${wt}/tools/inspect/tierBots.ts`);
const { SKILLS, PAD_SKILL } = await import(`${wt}/tools/inspect/firsttimer.ts`);
const run = (c: string, mode: number) => {
  const [kind, a, setting, stage, seed, off] = c.split(':');
  (globalThis as any).__LIPMODE = mode;
  (globalThis as any).__fw = { t0: 0, t1: 1e9, rows: [] };
  (globalThis as any).__lip = [];
  const bag: any = off && off in PAD_SKILL ? PAD_SKILL : SKILLS;
  const was = off ? bag[off] : undefined;
  if (off) bag[off] = false;
  try {
    const r: any = kind === 'tier' ? runTier(a as any, setting as any, Number(seed), stage) : castRun(a, setting as any, stage, Number(seed));
    return { r, rows: (globalThis as any).__fw.rows as any[], lip: (globalThis as any).__lip as any[] };
  } finally { if (off) bag[off] = was; }
};
const sum = (r: any) => r.finishSeconds !== undefined ? `${r.end} finish ${r.finishSeconds} lives ${r.lives} putbacks ${r.putbacks} rescues ${r.rescues}` : `${r.end} pass ${r.pass} time ${r.time} rescues ${r.rescues} lives ${r.lives} stuck ${JSON.stringify(r.stuck)}`;
const next = (rows: any[], i: number) => {
  const hp0 = rows[i]?.hp;
  for (let j = i + 1; j < rows.length && rows[j].t - rows[i].t < 4; j++) {
    if (rows[j].hp < hp0) return `hurt at t ${rows[j].t} x ${rows[j].x}`;
    if (rows[j].g && !rows[j - 1].g) return `lands t ${rows[j].t} x ${rows[j].x} on #${rows[j].on} ${rows[j].onType} y${rows[j].onY}`;
  }
  return 'no landing in 4 s';
};
for (const c of cases) {
  const a = run(c, 0), b = run(c, 3);
  console.log(`== ${c}\n  base: ${sum(a.r)}\n  head: ${sum(b.r)}`);
  let i = 0;
  const key = (q: any) => q && `${q.t} ${q.x} ${q.y} ${q.vx} ${q.vy} ${q.g}`;
  while (i < a.rows.length && i < b.rows.length && key(a.rows[i]) === key(b.rows[i])) i++;
  if (i >= a.rows.length && i >= b.rows.length) { console.log('  never part'); continue; }
  const t = a.rows[i]?.t ?? b.rows[i]?.t;
  const ev = b.lip.filter((e) => e.refused && Math.abs(e.t - (a.rows[i - 1]?.t ?? t)) < 0.05);
  const evAll = b.lip.filter((e) => e.refused);
  console.log(`  part t ${t} (row ${i}); refused hoists in head run: ${evAll.length}${evAll.length ? ' at x ' + evAll.slice(0, 8).map((e) => Math.round(e.x)).join(', ') : ''}`);
  for (const e of ev) console.log(`  PART ${JSON.stringify(e)}`);
  if (!ev.length) console.log(`  (no refused hoist at the parting frame) base ${JSON.stringify(a.rows[i])} head ${JSON.stringify(b.rows[i])}`);
  console.log(`  base next: ${next(a.rows, i)} | head next: ${next(b.rows, i)}`);
  if (ev.length) {
    const [kind, who, setting, stage, seed] = c.split(':');
    const k0 = Math.max(0, i - 8);
    const g0 = a.rows.slice(0, i).map((r, j) => [r, j] as const).filter(([r]) => r.g && r.on === ev[0].plat).pop();
    const from = g0 ? Math.max(g0[1] - 2, k0 - 20) : k0;
    console.log('PLACE ' + JSON.stringify({ case: c, stage, variant: Number(seed), setting, block: ev[0].plat, top: ev[0].py, side: ev[0].side, partT: t, base: next(a.rows, i), head: next(b.rows, i), rows: a.rows.slice(from, i + 1).map((r) => ({ t: r.t, x: r.x, y: r.y, vx: r.vx, vy: r.vy, g: r.g, on: r.on, L: r.L, R: r.R, J: r.J, JH: r.JH })) }));
  }
}
