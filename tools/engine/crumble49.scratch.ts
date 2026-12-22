// the lead's condition 2 (12-19 5:35 / 5:47 PM): on the walled zones, a miss from a crumbling ledge lands in its zone; he climbs back by the
// zone's back-up vine; is the ledge he broke whole? Every run, both settings, the ledge in the middle of each run
import '../../src/game/headlessDom.ts';
import { RealPlay } from '../../src/game/realPlay.ts';
import { setDifficulty } from '../../src/game/difficulty.ts';
import { ringY, START, LEVEL_49 } from '../../src/game/direct/level49.ts';
let bad = 0;
for (const s of ['normal', 'easy'] as const) {
  setDifficulty(s);
  const y2 = ringY(2), y1 = ringY(1);
  const L = LEVEL_49.layouts[0][s];
  const climbs = L.beats.flatMap((b) => b.climbs ?? []).filter((v) => v.top === y2 && v.x > START[2]);
  const runs: number[][] = [];
  const cr = L.beats.flatMap((b) => b.floors ?? []).filter((f) => f.crumble).sort((a, b) => a.x0 - b.x0);
  for (const f of cr) { const last = runs[runs.length - 1]; if (last && f.x0 - cr[cr.indexOf(f) - 1].x1 < 200) last.push(f.x0); else runs.push([f.x0]); }
  runs.forEach((run, ri) => {
    const r = new RealPlay('4-9', 1);
    const frag = () => r.platforms.filter((p) => p.type === 'fragile' && p.y === y2 && p.x >= run[0] - 1 && p.x <= run[run.length - 1] + 1).sort((a, b) => a.x - b.x);
    const L0 = frag(), mid = L0[Math.floor(L0.length / 2)];
    // (he walks onto the first ledge from the ring and on to the middle one, then stands: it breaks under him and he falls)
    r.stand(mid.x + mid.width / 2, y2);
    let t = 0;
    while (t < 5 && !(r.p.grounded && Math.abs(r.p.y - y1) < 2)) { r.frame({}); t += 1 / 30; }
    const fell = `fell: feet y ${Math.round(r.p.y)} (the zone, ring 1 ${y1}) at ${t.toFixed(2)} s, died ${r.died}`;
    const broken = frag().map((p) => (p.broken ? 'X' : 'o')).join('');
    const vine = r.vines.find((v) => Math.abs(v.x - (climbs.filter((c) => c.x < run[0]).sort((a, b) => b.x - a.x)[0]?.x ?? -1)) < 2)!;
    let w = 0;
    while (r.p.x > vine.x + 4 && w < 12) { r.frame({ left: true }); w += 1 / 30; }
    let u = 0;
    while (!(r.p.grounded && Math.abs(r.p.y - y2) < 2) && u < 6) { r.frame({ up: true }); u += 1 / 30; }
    let g = 0;
    while (r.p.x < run[0] - 160 && g < 6) { r.frame({ right: true }); g += 1 / 30; }
    for (let i = 0; i < 6; i++) r.frame({});
    const after = frag().map((p) => (p.broken ? 'X' : 'o')).join('');
    const ok = !after.includes('X') && Math.abs(r.p.y - y2) < 2;
    if (!ok) bad++;
    console.log(`${s} run ${ri + 1} (${L0.length} ledges from x ${run[0]}): stood on ledge ${L0.indexOf(mid) + 1}; ${fell}; right after the landing ${broken}; walked back ${w.toFixed(1)} s to the zone's vine at ${vine.x}, climbed ${u.toFixed(1)} s (feet y ${Math.round(r.p.y)}), on to the run's lip at ${Math.round(r.p.x)}: ${after} ${ok ? 'WHOLE' : 'NOT WHOLE'}`);
  });
}
console.log(bad ? `CRUMBLE PROOF: ${bad} NOT WHOLE` : 'CRUMBLE PROOF: every ledge whole, both settings');
