// 5-9's rooms flown by hand in the real engine (DIRECT-59; the flights: src/game/direct/level59Harness.ts), over many moments of setting off, of standing on
// the step between, and of the second jump. `made` the right way says a room can be done and how wide its window is; the skips say it cannot be done
// without its piece.
//   npx tsx tools/engine/d59fly.ts [rooms by id|all] [normal|easy]
import '../../src/game/headlessDom.ts';
import { setDifficulty } from '../../src/game/difficulty.ts';
import { fly59, PLANS_59, type Plan } from '../../src/game/direct/level59Harness.ts';
import type { Setting } from '../../src/game/direct/lay.ts';

const ids = !process.argv[2] || process.argv[2] === 'all' ? Object.keys(PLANS_59) : process.argv[2].split(',');
{
  for (const s of (process.argv[3] ? [process.argv[3]] : ['normal', 'easy']) as Setting[]) for (const room of ids) {
    setDifficulty(s);
    const P = PLANS_59[room](s), runs: Array<[string, Plan]> = [['the right way', P.right], ...Object.entries(P.skips)];
    for (const [name, plan] of runs) {
      const why: Record<string, number> = {}, at = new Map<number, number>();
      for (let wait = 0.3; wait < 10.3; wait += 0.5) for (const stay of plan.legs.length > 1 ? [0.05, 0.25, 0.45] : [0]) for (const d2 of [0.2, 0.3, 0.4]) {
        const o = fly59(s, room, plan, wait, stay, d2);
        why[o] = (why[o] ?? 0) + 1;
        if (o === 'MADE') at.set(+wait.toFixed(1), (at.get(+wait.toFixed(1)) ?? 0) + 1);
      }
      console.log(`${s} ${room}, ${name}: made ${why.MADE ?? 0} of ${Object.values(why).reduce((a, b) => a + b, 0)}`, JSON.stringify(why), at.size ? `setting off at ${[...at].map(([w, n]) => `${w}:${n}`).join(' ')}` : '');
    }
  }
}
