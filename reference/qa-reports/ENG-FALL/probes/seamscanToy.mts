// ENG-FALL2 (12-13), step 1: darkBots' seam pair (seamRun) on the DARK TOY row, as the test plays it (darkHarness.ts onDarkToy, 3-1 rolled
// by number). For adult Normal rolls a..b: the plant (noSeamWalk) and, where it bites (worst rim >= 10), the unplanted run against the GREEN
// test's bar (crossed >= 20, unlit [], loop < 10). For the planted worst rim it prints the rim (x, y, dir), the piece it is on and the
// nearest standable piece past it at about his height: the seam's gap and rise (walkable: rise <= 14, the way on under it).
// npx tsx reference/qa-reports/ENG-FALL/probes/seamscanToy.mts <a> <b>
import path from 'node:path';
const root = process.cwd();
await import(path.join(root, 'src/game/headlessDom.ts'));
const { onDarkToy } = await import(path.join(root, 'src/game/gen2/darkHarness.ts'));
const ft = await import(path.join(root, 'tools/inspect/firsttimer.ts'));
type P = { x: number; y: number; width: number; broken?: boolean; type?: string };
type C = { rim: { x: number; y: number; dir: number; piece: P }; climbed?: true };
const worstRim = (unlit: readonly string[]) => Math.max(0, ...[...unlit.reduce((m, u) => m.set(u.replace(/ at [\d.]+ s .*$/, ''), (m.get(u.replace(/ at [\d.]+ s .*$/, '')) ?? 0) + 1), new Map<string, number>()).values()]);
const [a, b] = process.argv.slice(2).map(Number);
for (let seed = a; seed <= b; seed++) {
  let watch: { crossings: C[] } | null = null, plats: P[] = [];
  const t0 = Date.now();
  const p = await onDarkToy(() => ft.firstTimer('3-1', seed, { ...ft.FT_ADULT, setting: 'normal', noSeamWalk: true }, { cap: 200, onFrame(sim: { platforms: P[] }, bot: { rimWatch?: { crossings: C[] } | null }) { watch = bot.rimWatch ?? null; plats = sim.platforms; } }));
  const worst = Math.max(p.dark?.loop ?? 0, worstRim(p.dark?.unlit ?? []));
  if (worst < 10) { console.log(seed, 'planted worst', worst, `(${((Date.now() - t0) / 1000).toFixed(0)} s)`); continue; }
  // the planted worst rim, by crossings
  const m = new Map<C['rim'], number>();
  for (const c of (watch as { crossings: C[] } | null)?.crossings ?? []) if (!c.climbed) m.set(c.rim, (m.get(c.rim) ?? 0) + 1);
  const [rim, n] = [...m.entries()].sort((x, y) => y[1] - x[1])[0] ?? [null, 0];
  let seam = '';
  if (rim) {
    const pc = rim.piece, edge = rim.dir > 0 ? pc.x + pc.width : pc.x;
    const near = plats.filter((q) => q !== pc && !q.broken && Math.abs(q.y - pc.y) <= 40 && (rim.dir > 0 ? q.x >= edge - 2 && q.x - edge <= 40 : edge - (q.x + q.width) >= -2 && edge - (q.x + q.width) <= 40));
    seam = `rim ${rim.x},${rim.y} dir ${rim.dir} on ${pc.x}-${pc.x + pc.width}@${pc.y} x${n}; past: ` + near.map((q) => `${q.x}-${q.x + q.width}@${q.y} gap ${rim.dir > 0 ? q.x - edge : edge - (q.x + q.width)} rise ${pc.y - q.y}`).join('; ');
  }
  const u = await onDarkToy(() => ft.firstTimer('3-1', seed, { ...ft.FT_ADULT, setting: 'normal' }, { cap: 200 }));
  const green = !!u.dark && u.dark.crossed >= 20 && u.dark.unlit.length === 0 && u.dark.loop < 10;
  console.log(seed, 'planted worst', worst, '|', seam, '| unplanted crossed', u.dark?.crossed, 'unlit', u.dark?.unlit.length, 'loop', u.dark?.loop, 'end', u.end, green ? 'GREEN-OK' : 'green-fails', `(${((Date.now() - t0) / 1000).toFixed(0)} s)`);
}
