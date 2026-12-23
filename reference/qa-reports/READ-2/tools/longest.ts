/** READ-2: hearts, and his longest falls (px and s from the last ground), a level, bot, setting, seeds */
const [stage, bot, setting, seeds] = process.argv.slice(2);
const ft = await import('../../../../tools/inspect/firsttimer.ts');
const W = { kid: { ...ft.FT_KID, setting }, child: setting === 'easy' ? ft.FT_CHILD_EASY : ft.FT_CHILD }[bot as 'kid'] as typeof ft.FT_KID;
for (const s of seeds.split(',').map(Number)) { let hp = -1, g: any = null, top = 0, t0 = 0; const lost: string[] = [], falls: any[] = [];
  const r = ft.firstTimer(stage, s, W, { knows: [...new Set([...ft.taughtBefore(stage, setting as 'easy'), 'double', 'jump', 'glide'])], onFrame: (sim: any, run: any) => { const p = sim.p; if (hp >= 0 && p.hp < hp) lost.push(`x${g?.x} ${run.t.toFixed(0)}s`); hp = p.hp;
    if (p.grounded || p.climbing || p.hanging || p.isVineSwinging) { if (g && p.y - g.y > 250 && g.air) falls.push({ d: Math.round(p.y - g.y), s: +(run.t - g.t).toFixed(1), x: g.x, to: Math.round(p.x) }); g = { x: Math.round(p.x), y: p.y, t: run.t, air: false }; } else if (g) { g.air = true; if (Math.abs(p.x - g.x) > 6000) g = null; } } } as any);
  falls.sort((a, b) => b.d - a.d); console.log(`${stage} ${bot} ${setting} ${s}: ${r.end} ${r.time}s hearts [${lost.join(' | ')}] rescues ${r.rescues} long falls ${falls.slice(0, 4).map((f) => `${f.d}px ${f.s}s from x${f.x} to x${f.to}`).join('; ')}`); }
