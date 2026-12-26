/** THE DASH'S WINDOW: he waits under the near table's far mouth, comes out at each tenth of a second of the butlers' beat and runs for the next table; which starts are clean. Real engine */
import '../../../../src/game/headlessDom.ts';
import { RealPlay } from '../../../../src/game/realPlay.ts';
import { setDifficulty } from '../../../../src/game/difficulty.ts';
import { MARKS_56 } from '../../../../src/game/direct/level56.ts';
for (const s of ['normal', 'easy'] as const) for (const [a, b] of [['pair', 'pair2'], ['peek', 'peek2'], ['long', 'long2'], ['end', 'end2']].filter((d) => !process.argv[2] || d[0] === process.argv[2])) {
  if (process.argv[3] && s !== process.argv[3]) continue;
  setDifficulty(s);
  const A = MARKS_56[s].cloths.find((c) => c.id === a)!, B = MARKS_56[s].cloths.find((c) => c.id === b)!;
  const row: string[] = [], took: number[] = [];
  for (let t = 0; t < 80; t++) { // (0.1 s apart, 8 s: two rounds)
    const sim = new RealPlay('5-6', 1); sim.safe = false;
    const r = () => (sim.e as any).w5.rude;
    // under the cloth, 60 px inside its far mouth, till his moment
    sim.stand(A.x0 - 40, A.y);
    for (let i = 0; i < 30 * 12 && sim.p.x < A.x1 - 60; i++) sim.frame({ right: true, down: true });
    const wait = 60 + t * 3; for (let i = 0; i < wait; i++) sim.frame({ down: true });
    let hit = false, n = 0;
    for (; n < 30 * 6 && !(r().view.under >= 0 && sim.p.x > B.x0 + 20); n++) { sim.frame({ right: true, down: sim.p.x < A.x1 + 10 || sim.p.x > B.x0 - 100 }); if (r().dozing || sim.p.hp < sim.p.maxHp) { hit = true; break; } }
    row.push(hit ? 'x' : '.'); if (!hit) took.push(n / 30);
  }
  const str = row.join(''), runs = str.split('x').map((q) => q.length), best = Math.max(...runs) / 10, need = Math.max(0, ...took);
  console.log(`${s} ${a}: ${B.x0 - A.x1} px, ${str}\n   the longest safe spell of starts ${best.toFixed(1)} s; a clean dash takes ${need.toFixed(1)} s cloth to cloth; caught from ${(100 * row.filter((q) => q === 'x').length / row.length).toFixed(0)}% of blind starts`);
}
