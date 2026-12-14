/**
 * ENG-FALL: walk Pokey (no jump) in RealPlay, the real engine on the stage as the game builds it, from a floor toward a joint, and report
 * the most he dropped below where he started: "held" (under 30 px) or "FELL". Each case: stage:setting:layout:x:y:way (way R or L; he is
 * stood on the floor under x nearest y), toward the joint at jx. Judged at the joint only: he walks until 120 px past it (3 s at most), then
 * stands 1 s; a walk on past it would only test the next plank's far end (an optional 8th field: px past, for a narrow piece).
 *   npx tsx tools/engine/fallWalk.ts 1-1:normal:3:28720:600:L:28670
 */
import '../../src/game/headlessDom.ts';
import { RealPlay } from '../../src/game/realPlay.ts';
import { setDifficulty } from '../../src/game/difficulty.ts';
let bad = 0;
for (const c of process.argv.slice(2)) {
  const [id, s, v, xs, ys, way, jxs, past = '120'] = c.split(':');
  const jx = Number(jxs), PAST = Number(past);
  setDifficulty(s as 'normal' | 'easy');
  try {
    const sim = new RealPlay(id, Number(v));
    const x = Number(xs), want = Number(ys);
    const under = sim.platforms.filter((q) => !q.broken && x >= q.x && x <= q.x + q.width).sort((a, b) => Math.abs(a.y - want) - Math.abs(b.y - want))[0];
    sim.stand(x, under.y);
    const y0 = under.y;
    let maxY = y0;
    const path: string[] = [];
    for (let f = 0; f < 90 && (way === 'R' ? sim.p.x < jx + PAST : sim.p.x > jx - PAST); f++) { sim.frame(way === 'R' ? { right: true } : { left: true }); maxY = Math.max(maxY, sim.p.y); if (f % 6 === 0) path.push(`${Math.round(sim.p.x)},${Math.round(sim.p.y)}`); }
    for (let f = 0; f < 30; f++) { sim.frame(); maxY = Math.max(maxY, sim.p.y); }
    const fell = maxY - y0 > 30;
    if (fell) bad++;
    console.log(`${c}: ${fell ? 'FELL' : 'held'} max drop ${Math.round(maxY - y0)} | start ${x},${y0} joint x${jx} (+${PAST}) end ${Math.round(sim.p.x)},${Math.round(sim.p.y)} | ${path.join(' ')}`);
  } finally { setDifficulty('normal'); }
}
console.log(`fallWalk: ${process.argv.length - 2} walks, ${bad} fell`);
process.exit(bad ? 1 : 0);
