/**
 * Every lit patch of 3-2, flown on the real engine through the game's own InputEngine (realPlay.ts useRealInput), both settings:
 * he hangs still in the dark just before the patch's ring for T seconds (T = 0, 0.5, ... over two rounds of the prowler), then creeps
 * through the ring without stopping. A crossing PASSES when no prowler leaves its round (no tell) and no heart is lost.
 * Prints, per patch: the crossing's seconds, the share of starts that pass, the longest run of bad starts (the longest wait for a
 * clean start), and the starts made with the patch's prowler's back turned (facing away from him, 150+ px off): how many pass.
 *   npx tsx reference/qa-reports/DIRECT-32/patchFlight.mts
 */
import '../../../src/game/headlessDom.ts';
import { RealPlay } from '../../../src/game/realPlay.ts';
import { setDifficulty } from '../../../src/game/difficulty.ts';
import { NORMAL_32, EASY_32 } from '../../../src/game/direct/level32.ts';

const STEP = 0.5, ROUNDS = 24;
for (const [s, n] of [['normal', NORMAL_32], ['easy', EASY_32]] as const) {
  for (const [beat, set] of [['9 combine', n.combine], ['10 den', n.den]] as const) for (const patch of set.patches) {
    let pass = 0, total = 0, streak = 0, worst = 0, backTurned = 0, backPass = 0, secs = 0, hearts = 0;
    for (let T = 0; T < ROUNDS; T += STEP) {
      setDifficulty(s);
      const sim = new RealPlay('3-2', 1);
      sim.safe = false;
      sim.useRealInput();
      const e = sim.e, p = e.player;
      const r = sim.stage.ropes!.find((q) => patch >= q.x0 && patch <= q.x1)!;
      sim.hang(r, patch - n.ring - 6, r.y + 86);
      sim.wait(T);
      const cats = e.cast.members as Array<{ s: { x: number; facing: number; phase: string } }>;
      // (the patch's own prowler: the nearest one behind him as he starts)
      const own = cats.filter((c) => c.s.x < p.x + 40).sort((a, b) => Math.abs(a.s.x - p.x) - Math.abs(b.s.x - p.x))[0];
      const turned = !!own && own.s.facing < 0 && p.x - own.s.x >= 150;
      const hp0 = p.hp;
      let told = cats.some((c) => c.s.phase !== 'rest'), f = 0;
      for (; f < 30 * 8 && p.hanging && p.x < patch + n.ring + 10; f++) { sim.frame({ right: true }); told ||= cats.some((c) => c.s.phase !== 'rest'); }
      const ok = !told && p.hp === hp0 && p.hanging;
      total++; pass += +ok; secs = f / 30; hearts += hp0 - p.hp;
      streak = ok ? 0 : streak + 1; worst = Math.max(worst, streak);
      if (turned) { backTurned++; backPass += +ok; }
    }
    console.log(`${s.padEnd(6)} beat ${beat} patch x ${patch} r ${n.ring}: crossing ${secs.toFixed(2)} s; ${pass}/${total} starts pass (${Math.round((100 * pass) / total)}%); longest wait for a clean start ${(worst * STEP).toFixed(1)} s; begun with its back turned: ${backPass}/${backTurned} pass; hearts lost over all starts ${hearts}`);
  }
}
