// ENG-TIME-c: per toy roll, from the first frame: the wall runs (wood touching, at one y, reaching the right wall within LAND_HALF)
// with the shrine straight under them and NO solid wood between the run and the shrine at the shrine's x. And the cost of the read.
const [repo, a, b] = process.argv.slice(2);
await import(`${repo}/src/game/headlessDom.ts`);
const { readied, readyDraft } = await import(`${repo}/tools/engine/draft.ts`);
const { onDarkToy } = await import(`${repo}/src/game/gen2/darkHarness.ts`);
const { LAND_HALF } = await import(`${repo}/src/game/physics.ts`);
if (readied !== '3-1') readyDraft('3-1');
const { firstTimer } = await import(`${repo}/tools/inspect/firsttimer.ts`);
const { CAST_BOTS } = await import(`${repo}/tools/inspect/castBots.ts`);
type W = { x: number; y: number; width: number; broken?: boolean; type?: string };
let pass = 0;
for (let s = +a; s <= +b; s++) {
  const t0 = Date.now();
  const hits: string[] = [];
  let done = false;
  await onDarkToy(() => firstTimer('3-1', s, { ...CAST_BOTS.expert.normal!, noOpenEnd: true }, { cap: 0.04, onFrame(sim: any) {
    if (done) return; done = true;
    const wood: W[] = sim.platforms.filter((q: W) => q.type !== 'bouncy');
    const maxX = sim.e.walls.maxX, ex = sim.stage.exitTotemX, ey = sim.stage.exitTotemY;
    const seen = new Set<string>();
    for (const q of wood) {
      if (q.y >= ey) continue;
      let lo = q.x, hi = q.x + q.width;
      for (let g = true; g; ) { g = false; for (const o of wood) if (Math.abs(o.y - q.y) <= 8 && o.x <= hi + 2 && o.x + o.width >= lo - 2 && (o.x < lo || o.x + o.width > hi)) { lo = Math.min(lo, o.x); hi = Math.max(hi, o.x + o.width); g = true; } }
      if (hi + LAND_HALF < maxX || ex < lo || ex > hi) continue;
      const between = wood.some((o) => o.y > q.y + 8 && o.y < ey - 8 && ex >= o.x && ex <= o.x + o.width);
      const k = `${Math.round(lo)}-${Math.round(hi)}@${Math.round(q.y)}`;
      if (!between && !seen.has(k)) { seen.add(k); hits.push(`${k} (${Math.round(ey - q.y)} over)`); }
    }
  } }));
  if (hits.length) pass++;
  console.log(`roll ${s}: ${hits.length ? hits.join(', ') : '-'} (${((Date.now() - t0) / 1000).toFixed(2)} s)`);
}
console.log(`candidates ${pass} of ${+b - +a + 1}`);
