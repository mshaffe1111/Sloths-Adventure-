/** READ-2: seconds he spends UNDER a cloth's table on 5-6 (the level's named hiding place), and what the tea did. cloth.ts <kid|child> <normal|easy> <seed> */
const [bot, setting, seeds] = process.argv.slice(2);
const ft = await import('../../../../tools/inspect/firsttimer.ts');
const W = { kid: { ...ft.FT_KID, setting }, child: setting === 'easy' ? ft.FT_CHILD_EASY : ft.FT_CHILD }[bot as 'kid' | 'child'] as typeof ft.FT_KID;
for (const s of seeds.split(',').map(Number)) {
  let under = 0, n = 0, was = false, keys = '';
  const r = ft.firstTimer('5-6', s, W, { knows: [...new Set([...ft.taughtBefore('5-6', setting as 'easy'), 'double', 'jump', 'glide'])], onFrame: (sim: any) => {
    const v = sim.e.w5?.rude?.view; const u = !!v && (v.under === true || (typeof v.under === 'number' && v.under >= 0)); if (!keys && v) keys = String(typeof v.under) + ':' + String(v.under);
    if (u) { under += 1 / 30; if (!was) n++; } was = u;
  } } as any);
  console.log(`${bot} ${setting} ${s}: ${r.end} under a cloth ${n} times, ${under.toFixed(1)}s (${keys}); hits ${r.harms.map((h: any) => 'x' + h.x).join(' ')}`);
}
