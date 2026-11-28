// usage: tsx trace.ts <tree> <stage> <bot> <setting> <seed>...  prints the life/hit harms (t, x, y, cause) and the proven seed
const [tree, stage, bot, setting, ...seeds] = process.argv.slice(2);
const ft = await import(`${tree}/tools/inspect/firsttimer.ts`);
const cb = await import(`${tree}/tools/inspect/castBots.ts`);
const sl = await import(`${tree}/src/game/gen2/seedList.ts`);
for (const s of seeds.map(Number)) {
  const who = cb.CAST_BOTS[bot][setting];
  const r = ft.firstTimer(stage, s, who, { cap: 1200, dotSetting: true });
  const hs = r.harms.map((h: any) => `${h.kind} ${h.cause} t=${h.t.toFixed(1)}s f=${Math.round(h.t * 30)} x=${Math.round(h.x)} y=${Math.round(h.y)}`);
  console.log(`${tree.split('/').pop()} ${stage} ${bot} ${setting} v${s} (gen2 seed ${sl.provenSeedFor(stage, s)}): ${r.end} t=${r.time} | ${hs.join('; ') || 'no harm'}`);
}
