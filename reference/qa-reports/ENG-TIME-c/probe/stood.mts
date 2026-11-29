// ENG-TIME-c: the 'stood' plant probe. Per toy roll: at 0.5 s the expert (Normal) is stood on the lowest wall run over the shrine (wood
// at one y reaching the right wall within LAND_HALF, the shrine straight under it, nothing solid between), 30 px in from its wall end;
// planted (noOpenEnd) and unplanted, cap 40: where each ends. Usage: stood.mts <repo> <from> <to>
const [repo, a, b] = process.argv.slice(2);
await import(`${repo}/src/game/headlessDom.ts`);
const { readied, readyDraft } = await import(`${repo}/tools/engine/draft.ts`);
const { onDarkToy } = await import(`${repo}/src/game/gen2/darkHarness.ts`);
const { LAND_HALF } = await import(`${repo}/src/game/physics.ts`);
if (readied !== '3-1') readyDraft('3-1');
const { firstTimer } = await import(`${repo}/tools/inspect/firsttimer.ts`);
const { CAST_BOTS } = await import(`${repo}/tools/inspect/castBots.ts`);
type W = { x: number; y: number; width: number; broken?: boolean; type?: string };
function shape(sim: any) {
  const wood: W[] = sim.platforms.filter((q: W) => !q.broken && q.type !== 'bouncy');
  const maxX = sim.e.walls.maxX, ex = sim.stage.exitTotemX, ey = sim.stage.exitTotemY;
  let best: { lo: number; hi: number; y: number } | null = null;
  for (const q of wood) {
    if (q.y >= ey - 8) continue;
    let lo = q.x, hi = q.x + q.width;
    for (let g = true; g; ) { g = false; for (const o of wood) if (Math.abs(o.y - q.y) <= 8 && o.x <= hi + 2 && o.x + o.width >= lo - 2 && (o.x < lo || o.x + o.width > hi)) { lo = Math.min(lo, o.x); hi = Math.max(hi, o.x + o.width); g = true; } }
    if (hi + LAND_HALF < maxX || ex < lo || ex > hi) continue;
    if (wood.some((o) => o.y > q.y + 8 && o.y < ey - 8 && ex >= o.x && ex <= o.x + o.width)) continue;
    if (!best || q.y > best.y) best = { lo, hi, y: q.y };
  }
  return { best, maxX, ex, ey };
}
for (let s = +a; s <= +b; s++) {
  const out: string[] = [];
  for (const noOpenEnd of [true, false]) {
    const t0 = Date.now();
    let put: any = null, last: any = null;
    const r = await onDarkToy(() => firstTimer('3-1', s, { ...CAST_BOTS.expert.normal!, noOpenEnd }, { cap: 40, onFrame(sim: any) {
      if (sim.p.grounded) last = { x: Math.round(sim.p.x), y: Math.round(sim.p.y) };
      if (put || sim.e.gameTime <= 0.5) return;
      const sh = shape(sim);
      put = sh;
      if (!sh.best) return;
      sim.stand(Math.min(sh.best.hi, sh.maxX) - 30, sh.best.y); sim.p.vx = 0;
    } }));
    out.push(`${noOpenEnd ? 'planted' : 'read'} ${r.end} at ${r.time.toFixed(1)} last ${last?.x},${last?.y} (${((Date.now() - t0) / 1000).toFixed(1)} s)`);
    if (noOpenEnd) out.unshift(`run ${put?.best ? `${Math.round(put.best.lo)}-${Math.round(put.best.hi)}@${Math.round(put.best.y)}` : '-'} shrine ${put?.ex},${put?.ey}`);
  }
  console.log(`roll ${s}: ${out.join(' | ')}`);
}
