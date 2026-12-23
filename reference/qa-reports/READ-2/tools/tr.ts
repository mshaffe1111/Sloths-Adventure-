/** READ-2: his last 6 s before each heart lost: tr.ts <stage> <kid|child> <normal|easy> <seed> */
const [stage, bot, setting, seed] = process.argv.slice(2);
const ft = await import('../../../../tools/inspect/firsttimer.ts');
const W = { kid: { ...ft.FT_KID, setting }, child: setting === 'easy' ? ft.FT_CHILD_EASY : ft.FT_CHILD }[bot as 'kid'] as typeof ft.FT_KID;
let hp = -1; const H: string[] = [];
ft.firstTimer(stage, +seed, W, { knows: [...new Set([...ft.taughtBefore(stage, setting as 'easy'), 'double', 'jump', 'glide'])], onFrame: (sim: any, run: any) => { const p = sim.p; if (run.frames % 6 === 0) H.push(`${run.t.toFixed(1)}:${Math.round(p.x)},${Math.round(p.y + p.height)}${p.grounded ? 'G' : ''}`); if (hp >= 0 && p.hp < hp) console.log(`${bot} ${setting} ${seed} heart at ${run.t.toFixed(1)}: ${H.slice(-34).join(' ')} -> ${Math.round(p.x)},${Math.round(p.y + p.height)}`); hp = p.hp; } } as any);
