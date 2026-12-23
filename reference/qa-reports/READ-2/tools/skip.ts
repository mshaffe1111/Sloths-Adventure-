/** READ-2: how each play leaves 5-7's storey 6: by the way up at its far end (x < 900) or straight up off the high leap's bough onto storey 7 */
const [bot, setting, seeds] = process.argv.slice(2);
const ft = await import('../../../../tools/inspect/firsttimer.ts');
const W = { kid: { ...ft.FT_KID, setting }, child: setting === 'easy' ? ft.FT_CHILD_EASY : ft.FT_CHILD }[bot as 'kid' | 'child'] as typeof ft.FT_KID;
for (const s of seeds.split(',').map(Number)) {
  const path: string[] = []; let end6 = 1e9, on6 = false, up = '', last = '', t6 = 0, miss6 = 0, miss10 = 0, p10 = 0;
  const r = ft.firstTimer('5-7', s, W, { knows: [...new Set([...ft.taughtBefore('5-7', setting as 'easy'), 'double', 'jump', 'glide'])], onFrame: (sim: any, run: any) => {
    const p = sim.p; if (!p.grounded) return; const f = Math.round(p.y + p.height), x = Math.round(p.x); const k = `${sim.standingOn}`; 
    if (f <= 3480 && f >= 3230) { on6 = true; end6 = Math.min(end6, x); if (!t6) t6 = run.t; }
    if (on6 && !up && f < 3060 && f > 2700) { up = `up onto y ${f} at x ${x} ${run.t.toFixed(0)}s`; }
    if (k !== last) { last = k; if (f < 3480 && f > 2600 && run.t < 130) path.push(`${x},${f}`); if (on6 && Math.abs(f - 3562) < 14) miss6++; if (Math.abs(f - 1626) < 14 && x > 1900) miss10++; }
  } } as any);
  console.log(`${bot} ${setting} ${s}: ${r.end} ${r.time}s; storey 6 furthest x ${end6}, ${up}; on the bough under 6's leaps ${miss6}, under 10's ${miss10}; ${path.join(' ')}`.slice(0, 700));
}
