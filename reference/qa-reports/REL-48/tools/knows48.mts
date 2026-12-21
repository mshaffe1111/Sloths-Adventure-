// REL-48: 4-8 kid and adult Normal, seeds 1-3, the cast's run with the moves taught earlier in World 4 (default) and with none (knows: [])
const W = process.argv[2];
await import(W + '/src/game/headlessDom.ts');
const { firstTimer, CAST_BOTS } = await import(W + '/tools/inspect/castBots.ts').then(async (m) => ({ ...m, ...(await import(W + '/tools/inspect/firsttimer.ts')) }));
for (const bot of ['kid', 'adult']) for (const seed of [1, 2, 3]) {
  const who = (CAST_BOTS as any)[bot].normal;
  const a = firstTimer('4-8', seed, who, { cap: 1200, dotSetting: true });
  const b = firstTimer('4-8', seed, who, { cap: 1200, dotSetting: true, knows: [] } as any);
  console.log(`${bot} normal s${seed}: default ${a.end} ${a.time.toFixed(1)} s r${a.rescues} | knows [] ${b.end} ${b.time.toFixed(1)} s r${b.rescues}`);
}
