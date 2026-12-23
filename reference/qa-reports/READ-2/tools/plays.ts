/** READ-2: a dozen plays with no pictures (the engine headless), one line each: end, time, hearts, lives, put-pasts, stands over 5 s.
 *   npx tsx reference/qa-reports/READ-2/tools/plays.ts <stage> <kid|child> <normal|easy> <seed,seed,...> */
const [stage, bot, setting, seeds] = process.argv.slice(2);
const ft = await import('../../../../tools/inspect/firsttimer.ts');
const W = { kid: { ...ft.FT_KID, setting }, child: setting === 'easy' ? ft.FT_CHILD_EASY : ft.FT_CHILD }[bot as 'kid' | 'child'] as typeof ft.FT_KID;
for (const s of seeds.split(',').map(Number)) {
  const still: string[] = []; const at: Record<string, number> = {}; let sx = 0, sy = 0, st = 0; let again = 0, cell = '', hits0 = 0; const seen = new Map<string, number>(); let scene = 'no'; let ended = '';
  const r = ft.firstTimer(stage, s, W, { knows: [...new Set([...ft.taughtBefore(stage, setting as 'easy'), 'double', 'jump', 'glide'])], onFrame: (sim: any, run: any) => {
    const p = sim.p, t = run.t; { const c = `${Math.floor(p.x / 250)},${Math.floor(p.y / 180)}`; if (c !== cell) { cell = c; hits0 = seen.has(c) && t - seen.get(c)! > 5 ? 1 : 0; } if (hits0) again += 1 / 30; seen.set(c, t); } { const w = sim.e.w5?.rooms ?? sim.e.w5Play?.rooms; const c = w?.crowd; if (c && scene === 'no') { scene = `room ${c.room} at ${t.toFixed(0)}s, ${c.secs.toFixed(1)}s, ${c.others.length} beside him`; } if (w) ended = `tries ${JSON.stringify(w.count)}`; }
    const k = String(Math.floor(p.x / 1000)); at[k] = (at[k] ?? 0) + 1 / 30;
    if (Math.abs(p.x - sx) > 40 || Math.abs(p.y - sy) > 60) { if (t - st > 5) still.push(`x${Math.round(sx)} y${Math.round(sy)} ${st.toFixed(0)}s for ${(t - st).toFixed(1)}s`); sx = p.x; sy = p.y; st = t; }
  } } as any);
  console.log(`${stage} ${bot} ${setting} seed ${s}: ${r.end} ${r.time}s x${r.x} rescues ${r.rescues} [${r.rescueXs.map(Math.round)}] ${r.rescueWhat.join('; ').slice(0, 300)}`);
  console.log(`   last scene: ${scene}; ${ended}`);
  console.log(`   again ${again.toFixed(1)}s softFalls ${r.softFalls} stops ${r.stops.n}/${r.stops.firstJumpFailed} lives ${r.harms.filter((h: any) => h.kind === 'life').length} hits ${r.harms.filter((h: any) => h.kind === 'hit').length} tries ${r.tries?.length}`);
  console.log(`   harms: ${r.harms.map((h: any) => `${h.kind} ${h.cause} x${h.x} ${h.t}s`).join(' | ')}`);
  console.log(`   still>5s: ${still.join(' | ')}`);
  console.log(`   stuck: ${r.stuck.map((q: any) => JSON.stringify(q).slice(0, 160)).join(' | ')}`);
  console.log(`   s per 1000px: ${Object.entries(at).map(([k, v]) => `${k}:${v.toFixed(0)}`).join(' ')}`);
}
