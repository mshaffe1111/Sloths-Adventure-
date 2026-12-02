const R = '/home/user/Sloths-Adventure-/';
const { onDarkToy, DRAFT } = await import(R + 'src/game/gen2/darkHarness.ts');
const { firstTimer } = await import(R + 'tools/inspect/firsttimer.ts');
const { CAST_BOTS } = await import(R + 'tools/inspect/castBots.ts');
const from = Number(process.argv[2] ?? 1), to = Number(process.argv[3] ?? 40), cap = Number(process.argv[4] ?? 30);
type Land = { y: number; lo: number; hi: number; top: number; x: number; t: number };
function run(roll: number, noLandAhead: boolean, land?: Land) {
  let found: Land | undefined, climbs = 0, onFloor = false, was = false;
  const r = firstTimer(DRAFT, roll, { ...CAST_BOTS.middle.normal!, noLandAhead }, { cap, onFrame(sim, b) {
    const p = sim.p, bot = b as any;
    if (!found && bot.aheadRun) { const pts = bot.prog.pts; found = { y: Math.round(bot.aheadRun.y), lo: Math.round(bot.aheadRun.lo), hi: Math.round(bot.aheadRun.hi), x: Math.round(p.x), t: +sim.e.gameTime.toFixed(1), top: 0 }; }
    const L = land ?? found; if (!L) return;
    if (p.grounded && Math.abs(p.y - L.y) <= 4 && p.x >= L.lo - 12 && p.x <= L.hi + 12) onFloor = true;
    const on = !!p.climbing && p.x >= L.lo - 12 && p.x <= L.hi + 12 && p.y < L.y - 4;
    if (on && !was && onFloor) climbs++;
    was = on;
  } });
  return { r, found, climbs };
}
await onDarkToy(async () => {
  for (let roll = from; roll <= to; roll++) {
    const un = run(roll, false);
    let line = `${roll} unplanted ${un.r.end}@${un.r.time} rescues ${un.r.rescues} land ${JSON.stringify(un.found)} climbs ${un.climbs} trunk ${un.r.stuck.filter((s: any) => /on a trunk|fell back down/.test(s.what)).length}`;
    if (un.found) { const pl = run(roll, true, un.found); line += ` | planted climbs ${pl.climbs} rescues ${pl.r.rescues} ${JSON.stringify(pl.r.stuck.map((s: any) => s.what).slice(0, 3))}`; }
    console.log(line);
  }
});
