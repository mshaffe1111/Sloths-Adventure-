import '../../../src/game/headlessDom.ts';
import { RealPlay } from '../../../src/game/realPlay.ts';
import { setDifficulty } from '../../../src/game/difficulty.ts';
import { NORMAL_32, EASY_32 } from '../../../src/game/direct/level32.ts';
for (const [s, n] of [['normal', NORMAL_32], ['easy', EASY_32]] as const) for (const mode of ['keeps creeping', 'stops in the light']) {
  let hearts = 0, tells = 0, acts = 0; const N = 12;
  for (let k = 0; k < N; k++) {
    setDifficulty(s);
    const sim = new RealPlay('3-2', 1); sim.safe = false;
    const e: any = sim.e, p = e.player, patch = n.combine.patches[0];
    const cat = e.cast.members.find((m: any) => m.e.patrolMinX === n.combine.prowlers[0].min);
    const r = sim.stage.ropes!.find((q) => patch >= q.x0 && patch <= q.x1)!;
    sim.hang(r, patch - n.ring - 30, r.y + 86);
    // the prowler at 12 places along its round, facing him or away in turn
    Object.assign(cat.s, { x: patch - 200 + k * 30, facing: k % 2 ? 1 : -1 });
    const hp0 = p.hp; let told = false, acted = false;
    for (let i = 0; i < 30 * 6; i++) {
      const inRing = Math.abs(p.x - patch) < n.ring;
      sim.frame(mode === 'keeps creeping' || !inRing || i < 20 ? { right: p.hanging } : {});
      told ||= cat.s.phase === 'tell'; acted ||= cat.s.phase === 'act';
    }
    hearts += hp0 - p.hp; tells += +told; acts += +acted;
  }
  console.log(`${s} ${mode}: of ${N} crossings, told ${tells}, leapt ${acts}, hearts lost ${hearts}`);
}
