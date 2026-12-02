const R = '/home/user/Sloths-Adventure-/';
const { onDarkToy, DRAFT } = await import(R + 'src/game/gen2/darkHarness.ts');
const { firstTimer } = await import(R + 'tools/inspect/firsttimer.ts');
const { CAST_BOTS } = await import(R + 'tools/inspect/castBots.ts');
const from = Number(process.argv[2] ?? 1), to = Number(process.argv[3] ?? 40);
// planted walked run: per lip (end,y) where the planted read decides (first way-on point under, off his wood, within 8 px of his middle at an end), time grounded at it
function run(roll: number, noLipEnd: boolean, watch?: { end: number; y: number }) {
  const lips = new Map<string, { end: number; y: number; t: number; first: number; meet: number }>();
  let at = 0;
  const r = firstTimer(DRAFT, roll, { ...CAST_BOTS.expert.normal!, noLipEnd }, { cap: 125, onFrame(sim, b) {
    const p = sim.p; if (!p.grounded) return;
    if (watch && Math.abs(p.y - watch.y) <= 4 && p.x >= watch.end - 12 && p.x <= watch.end + 13) at += 1 / 30;
    const bot = b as any; const pts = bot.prog.pts, cur = bot.prog.cur;
    const feet = sim.platforms.filter((q: any) => !q.broken && q.type !== 'bouncy' && Math.abs(q.y - p.y) <= 4);
    const under = feet.filter((q: any) => p.x >= q.x - 24 && p.x <= q.x + q.width + 24);
    if (!under.length) return;
    let lo = Math.min(...under.map((q: any) => q.x)), hi = Math.max(...under.map((q: any) => q.x + q.width));
    for (let grew = true; grew;) { grew = false; for (const q of feet) if (q.x <= hi + 2 && q.x + q.width >= lo - 2 && (q.x < lo || q.x + q.width > hi)) { lo = Math.min(lo, q.x); hi = Math.max(hi, q.x + q.width); grew = true; } }
    for (const [k, l] of lips) if (Math.abs(p.y - l.y) <= 4 && p.x >= l.end - 12 && p.x <= l.end + 13) l.t += 1 / 30;
    for (let j = cur; j < Math.min(pts.length, cur + 160); j++) {
      const q = pts[j]; if (q.y <= p.y + 40) continue;
      if (!(q.x <= lo + 8 || q.x >= hi - 8)) break;
      if (Math.abs(q.x - p.x) <= 8 && (Math.abs(p.x - lo) <= 13 || Math.abs(p.x - hi) <= 13)) {
        const end = Math.abs(p.x - lo) <= 13 ? lo : hi; const k = `${end},${Math.round(p.y)}`;
        if (!lips.has(k)) lips.set(k, { end, y: Math.round(p.y), t: 0, first: +sim.e.gameTime.toFixed(1), meet: end === lo ? hi : lo });
      }
      break;
    }
  } });
  return { r, lips: [...lips.values()], at };
}
await onDarkToy(async () => {
  for (let roll = from; roll <= to; roll++) {
    const pl = run(roll, true);
    const long = pl.lips.filter((l) => l.t >= 8);
    let line = `${roll} planted ${pl.r.end}@${pl.r.time} long ${JSON.stringify(long.map((l) => ({ end: l.end, y: l.y, t: +l.t.toFixed(1), first: l.first })))}`;
    for (const l of long) {
      const un = run(roll, false, l);
      line += ` | unplanted at ${l.end},${l.y}: ${un.at.toFixed(1)} s, stall ${un.r.stuck.some((s: any) => Math.abs(s.y - l.y) <= 4 && s.x >= l.end - 12 && s.x <= l.end + 13)}`;
    }
    console.log(line);
  }
});
