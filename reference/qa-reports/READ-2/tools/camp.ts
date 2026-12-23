/** READ-2: did he take the camp's note, and did Dot refuse the ribbon, on 5-7? npx tsx camp.ts <kid|child> <normal|easy> <seeds> */
const [bot, setting, seeds] = process.argv.slice(2);
const ft = await import('../../../../tools/inspect/firsttimer.ts');
const W = { kid: { ...ft.FT_KID, setting }, child: setting === 'easy' ? ft.FT_CHILD_EASY : ft.FT_CHILD }[bot as 'kid' | 'child'] as typeof ft.FT_KID;
for (const s of seeds.split(',').map(Number)) {
  let camp = '?', refused = false, trolleyRoad = false;
  const r = ft.firstTimer('5-7', s, W, { knows: [...new Set([...ft.taughtBefore('5-7', setting as 'easy'), 'double', 'jump', 'glide'])], onFrame: (sim: any) => {
    const v = sim.e.w5?.rude?.view; if (v) { camp = v.camps.map((c: any) => c.phase).join(); v.tugs.forEach((t: any, i: number) => { if (v.w.tugs?.[i]?.refuse && t.phase === 'shake') refused = true; }); }
    if (sim.p.grounded && Math.abs(sim.p.x - 1790) < 150 && sim.p.y > 5400) trolleyRoad = true;
  } } as any);
  console.log(`${bot} ${setting} ${s}: ${r.end} ${r.time}s note ${camp} refused ${refused} lowRoad ${trolleyRoad} harms ${r.harms.length} softFalls ${r.softFalls} said-refuse ${r.dot && JSON.stringify(r.dot).includes("They'd wake")}`);
}
