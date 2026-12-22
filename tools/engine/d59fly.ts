// 5-9's rooms flown by hand in the real engine (DIRECT-59): the jumps of a room, over many moments of setting off, of standing on the step between, and of
// the second jump. `made` the right way says a room can be done and how wide its window is; the skips say it cannot be done without its piece.
//   npx tsx tools/engine/d59fly.ts [rooms by id|all] [normal|easy]
import '../../src/game/headlessDom.ts';
import { DIRECT_LEVELS } from '../../src/game/direct/registry.ts';
import { RealPlay, withFixtureConfig, type Pad } from '../../src/game/realPlay.ts';
import { setDifficulty } from '../../src/game/difficulty.ts';
import { threadFixtureLevel } from '../../src/game/threadFixtureStage.ts';
import { ROOMS_TOY } from '../../src/game/direct/roomsHarness.ts';
import { build59 } from '../../src/game/direct/level59.ts';
import type { Setting } from '../../src/game/direct/lay.ts';
import type { W5Play } from '../../src/game/w5Play.ts';

const id = ROOMS_TOY, DT = 1 / 30;
DIRECT_LEVELS[id] = { id, layouts: [{ normal: build59('normal').layout, easy: build59('easy').layout }] };
/** one jump: from where he takes off (dx in the room), towards where he means to come down, and how high over the door's floor he must be then; `two`: a second jump and the leaf held */
interface Leg { off: number; to: number; up: number; two?: true }
interface Plan { from: readonly [number, number]; legs: readonly Leg[] }
const door = (s: Setting, r: string) => { const b = build59(s).layout.beats.flatMap((q) => q.rooms ?? []).find((q) => q.id === r)!; return b.door.floor - b.out.floor; };
const PLANS: Record<string, (s: Setting) => { right: Plan; skips: Record<string, Plan> }> = {
  answer: (s) => ({ right: { from: [420, 0], legs: [{ off: 352, to: 194, up: 40 }, { off: 172, to: 40, up: door(s, 'answer') - 6, two: true }] }, skips: { 'straight for the door': { from: [420, 0], legs: [{ off: 352, to: 30, up: door(s, 'answer') - 6, two: true }] } } }),
  view1: (s) => ({ right: { from: [30, 0], legs: [{ off: 88, to: 246, up: 40 }, { off: 268, to: 410, up: door(s, 'view1') - 6, two: true }] }, skips: { 'straight for the door': { from: [30, 0], legs: [{ off: 88, to: 420, up: door(s, 'view1') - 6, two: true }] } } }),
  // (over the table: up on it and off its far end; how often a quick run gets through)
  cloth: () => ({ right: { from: [410, 0], legs: [{ off: 362, to: 306, up: 66 }, { off: 122, to: 30, up: -4 }] }, skips: {} }),
  round: (s) => ({ right: { from: [26, 0], legs: [{ off: 244, to: 326, up: 62 }, { off: 346, to: 412, up: door(s, 'round') - 6, two: true }] }, skips: { 'straight for the door': { from: [26, 0], legs: [{ off: 246, to: 412, up: door(s, 'round') - 6, two: true }] } } }),
  last: () => ({ right: { from: [40, 232], legs: [{ off: 76, to: 236, up: 272 }, { off: 258, to: 410, up: 346 }] }, skips: { 'by the long leap': { from: [40, 232], legs: [{ off: 76, to: 410, up: 346, two: true }] }, 'from the door in': { from: [22, 0], legs: [{ off: 80, to: 410, up: 346, two: true }] } } }),
  answered: (s) => { const e = s === 'easy', px = e ? 170 : 124, up = e ? 230 : 290; return { right: { from: [420, 200], legs: [{ off: 378, to: px, up: up - 20, two: true }, { off: px - 22, to: 30, up: up + 54 }] }, skips: { 'over the petal to the door': { from: [420, 200], legs: [{ off: 378, to: 30, up: up + 54, two: true }] }, 'from the door in': { from: [30, 0], legs: [{ off: 60, to: 30, up: up + 54, two: true }] } } }; },
};

function fly(s: Setting, room: string, plan: Plan, wait: number, stay: number, d2: number): string {
  const sim = new RealPlay(id, 1), rooms = (sim.e as unknown as { w5: W5Play }).w5.rooms!, r = rooms.row.rooms.find((q) => q.id === room)!;
  Object.assign(sim.p, { x: r.x0 + plan.from[0], y: r.door.floor - plan.from[1], vx: 0, vy: 0, grounded: true });
  let leg = 0, phase: 'wait' | 'run' | 'air' = 'wait', since = 0;
  for (let t = 0; t < 30; t += DT) {
    const p = sim.p, L = plan.legs[leg], x = p.x - r.x0, up = r.door.floor - p.y, dir = Math.sign(L.to - L.off), u = t - since, to: Pad = x < L.to - 8 ? { right: true } : x > L.to + 8 ? { left: true } : {};
    if (phase === 'wait') { sim.frame({}); if (u >= (leg ? stay : wait)) { phase = 'run'; since = t; } }
    else if (phase === 'run') {
      if (!p.grounded) return 'the step went';
      if ((x - L.off) * dir >= 0) { sim.frame({ ...to, jump: true, press: true }); phase = 'air'; since = t; } else sim.frame(dir > 0 ? { right: true } : { left: true });
    } else {
      sim.frame({ ...to, jump: L.two ? u < d2 - 0.05 || u > d2 : u < 0.3, press: !!L.two && u > d2 && u < d2 + 0.05 });
      if (p.grounded && u > 0.2) {
        if (r.door.floor - p.y < L.up) return `short, jump ${leg + 1}`;
        if (++leg === plan.legs.length) return 'MADE';
        phase = 'wait'; since = t;
      }
    }
    if (rooms.misses > 0) return `fell, jump ${leg + 1}`;
    if (rooms.at < 0 && t > 1) return up > 0 ? 'MADE' : 'out';
  }
  return 'time';
}

const ids = !process.argv[2] || process.argv[2] === 'all' ? Object.keys(PLANS) : process.argv[2].split(',');
withFixtureConfig(threadFixtureLevel(id), () => {
  for (const s of (process.argv[3] ? [process.argv[3]] : ['normal', 'easy']) as Setting[]) for (const room of ids) {
    setDifficulty(s);
    const P = PLANS[room](s), runs: Array<[string, Plan]> = [['the right way', P.right], ...Object.entries(P.skips)];
    for (const [name, plan] of runs) {
      const why: Record<string, number> = {}, at = new Map<number, number>();
      for (let wait = 0.3; wait < 10.3; wait += 0.5) for (const stay of plan.legs.length > 1 ? [0.05, 0.25, 0.45] : [0]) for (const d2 of [0.2, 0.3, 0.4]) {
        const o = fly(s, room, plan, wait, stay, d2);
        why[o] = (why[o] ?? 0) + 1;
        if (o === 'MADE') at.set(+wait.toFixed(1), (at.get(+wait.toFixed(1)) ?? 0) + 1);
      }
      console.log(`${s} ${room}, ${name}: made ${why.MADE ?? 0} of ${Object.values(why).reduce((a, b) => a + b, 0)}`, JSON.stringify(why), at.size ? `setting off at ${[...at].map(([w, n]) => `${w}:${n}`).join(' ')}` : '');
    }
  }
});
