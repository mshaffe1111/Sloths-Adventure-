/** READ-2: where he was, every 0.1 s, between two times: tr2.ts <stage> <kid|child> <normal|easy> <seed> <t0> <t1> */
const [stage, bot, setting, seed, a, b] = process.argv.slice(2);
const ft = await import('../../../../tools/inspect/firsttimer.ts');
const W = { kid: { ...ft.FT_KID, setting }, child: setting === 'easy' ? ft.FT_CHILD_EASY : ft.FT_CHILD }[bot as 'kid'] as typeof ft.FT_KID; const H: string[] = [];
ft.firstTimer(stage, +seed, W, { knows: [...new Set([...ft.taughtBefore(stage, setting as 'easy'), 'double', 'jump', 'glide'])], onFrame: (sim: any, run: any) => { const p = sim.p; if (run.t > +a && run.t < +b && run.frames % 3 === 0) H.push(`${run.t.toFixed(1)}:${Math.round(p.x)},${Math.round(p.y + p.height)}${p.grounded ? 'G' : p.climbing ? 'C' : ''}`); } } as any); console.log(H.join(' '));
