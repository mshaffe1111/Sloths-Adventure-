/** THE HOP'S WINDOW: one jump, held, at a full run, launched `back` px before the lip: which launches land, by gap, onto a bough `up` px higher. In the real engine */
import '../../../../src/game/headlessDom.ts';
import { RealPlay } from '../../../../src/game/realPlay.ts';
import { MARKS_56 } from '../../../../src/game/direct/level56.ts';
const g = MARKS_56.normal.boughs[0];
/** how long his thumb stays down (frames of 30): a tap, a quarter second, to the top of the jump, held on (the leaf opens) */
for (const [gap, up] of [[105, 20], [150, 20], [165, 35], [180, 35]]) for (const hold of [3, 7, 10, 99]) {
  let row = '';
  for (let back = 6; back < 100; back += 8) {
    const sim = new RealPlay('5-6', 1); sim.safe = false;
    const near = sim.platforms.find((q) => Math.abs(q.x + q.width - g[0]) < 2 && q.height > 60)!, far = sim.platforms.find((q) => Math.abs(q.x - g[1]) < 2)!;
    far.x = g[0] + gap; far.y = near.y - up;
    sim.stand(g[0] - 260, near.y);
    let air = -1, ok = false;
    for (let i = 0; i < 120; i++) { const p = sim.p; if (air < 0 && p.x >= g[0] - back && p.grounded) air = 0; sim.frame({ right: true, jump: air >= 0 && air < hold, press: air === 0 }); if (air >= 0) air++; if (air > 4 && sim.p.grounded) { ok = Math.abs(sim.p.y - far.y) < 3 && sim.p.x > far.x - 20; break; } if (sim.p.y > near.y + 80) break; }
    row += ok ? 'Y' : '.';
  }
  console.log(`gap ${gap}, ${up} up, thumb down ${hold === 99 ? 'and held' : (hold / 30).toFixed(2) + ' s'}: ${row}  (launched 6 to 94 px before the lip)`);
}
