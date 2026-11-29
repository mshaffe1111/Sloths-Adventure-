// ENG-TIME-c probe: on the dark toy, for each roll, the expert on Normal with noOpenEnd: where he ends, and whether his last stand is on
// a run of wood that reaches the right side wall with the shrine straight under it. Usage: npx tsx wallprobe.mts <repo> <from> <to>
const repo = process.argv[2];
const from = +process.argv[3], to = +process.argv[4];
await import(`${repo}/src/game/headlessDom.ts`);
const { readied, readyDraft } = await import(`${repo}/tools/engine/draft.ts`);
const { onDarkToy } = await import(`${repo}/src/game/gen2/darkHarness.ts`);
const { LAND_HALF } = await import(`${repo}/src/game/physics.ts`);
if (readied !== '3-1') readyDraft('3-1');
const { firstTimer } = await import(`${repo}/tools/inspect/firsttimer.ts`);
const { CAST_BOTS } = await import(`${repo}/tools/inspect/castBots.ts`);
type P = { x: number; y: number; width: number; broken?: boolean; type?: string };
for (let s = from; s <= to; s++) {
  const t0 = Date.now();
  let last: { x: number; y: number } | null = null, wall: { lo: number; hi: number; y: number } | null = null, exit = { x: 0, y: 0 }, maxX = 0, S: any = null;
  const r = await onDarkToy(() => firstTimer('3-1', s, { ...CAST_BOTS.expert.normal!, noOpenEnd: true }, { cap: 200, onFrame(sim: any) {
    const p = sim.p; S = sim;
    if (p.grounded) last = { x: p.x, y: p.y };
    if (!wall && sim.e.walls) {
      maxX = sim.e.walls.maxX; exit = { x: sim.stage.exitTotemX, y: sim.stage.exitTotemY };
    }
  } }));
  // the run he last stood on (touching solid wood at his y, both ways)
  let lo = NaN, hi = NaN, byWall = false, over = false;
  if (last) {
    const L = last as { x: number; y: number };
    const at = (q: P) => !q.broken && q.type !== 'bouncy' && Math.abs(q.y - L.y) <= 8;
    const ps: P[] = S.platforms;
    const first = ps.find((q) => at(q) && L.x >= q.x - LAND_HALF && L.x <= q.x + q.width + LAND_HALF);
    if (first) {
      lo = first.x; hi = first.x + first.width;
      for (let grew = true; grew;) { grew = false; for (const q of ps) if (at(q) && q.x <= hi + 2 && q.x + q.width >= lo - 2 && (q.x < lo || q.x + q.width > hi)) { lo = Math.min(lo, q.x); hi = Math.max(hi, q.x + q.width); grew = true; } }
      byWall = hi + LAND_HALF >= maxX;
      over = exit.x >= lo && exit.x <= hi && exit.y > L.y;
    }
  }
  console.log(`roll ${s}: end ${r.end} at ${r.time.toFixed(1)} s x ${Math.round(r.x)} last ${last ? `${Math.round((last as any).x)},${Math.round((last as any).y)}` : '-'} wallMaxX ${maxX} exit ${Math.round(exit.x)},${Math.round(exit.y)} run ${Math.round(lo)}-${Math.round(hi)} byRightWall ${byWall} shrineUnder ${over} (${((Date.now() - t0) / 1000).toFixed(1)} s)`);
  void lo; void hi; void byWall; void over; void LAND_HALF; void wall;
}
