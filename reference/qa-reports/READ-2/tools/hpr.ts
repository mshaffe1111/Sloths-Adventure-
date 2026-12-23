/** READ-2: every heart he loses, however it goes (hp and lives frame by frame), beside what the bot's own `harms` list says.
 *  npx tsx hp.ts <stage> <kid|child> <normal|easy> <seeds> */
const [stage, bot, setting, seeds] = process.argv.slice(2);
const ft = await import('../../../tools/inspect/firsttimer.ts');
const W = { kid: { ...ft.FT_KID, setting }, child: setting === 'easy' ? ft.FT_CHILD_EASY : ft.FT_CHILD }[bot as 'kid' | 'child'] as typeof ft.FT_KID;
for (const s of seeds.split(',').map(Number)) {
  let hp = -1, lives = -1; const lost: string[] = [];
  const r = ft.firstTimer(stage, s, W, { realInput: true, knows: [...new Set([...ft.taughtBefore(stage, setting as 'easy'), 'double', 'jump', 'glide'])], onFrame: (sim: any, run: any) => {
    const p = sim.p, e = sim.e; if (hp >= 0 && p.hp < hp) lost.push(`${hp - p.hp}@x${Math.round(p.x)},${run.t.toFixed(0)}s`); if (lives >= 0 && e.lives < lives) lost.push(`LIFE@x${Math.round(p.x)}`); hp = p.hp; lives = e.lives; } } as any);
  console.log(`${stage} ${bot} ${setting} ${s}: ${r.end} ${r.time}s lost [${lost.join(' ')}] harms ${r.harms.length} softFalls ${r.softFalls} [${r.softFallXs}] rescues ${r.rescues}`);
}
