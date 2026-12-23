/**
 * 5-9's rooms flown by hand in the real engine (DIRECT-59): the jumps of a room from a chosen moment. directLevel59.test.ts holds one good moment of each and
 * that no room is done without its piece; tools/engine/d59fly.ts sweeps them all.
 */
import { RealPlay, type Pad } from '../realPlay.ts';
import { build59, type Built59 } from './level59.ts';
import { BREATH } from './level59Rooms.ts';
import type { Setting } from './lay.ts';
import type { W5Play } from '../w5Play.ts';

const id = '5-9', DT = 1 / 30;
/** one jump: from where he takes off (dx in the room), towards where he means to come down, and how high over the door's floor he must be then; `two`: a second jump and the leaf held */
export interface Leg { off: number; to: number; up: number; two?: true; /** he stands this long first (s), whatever the sweep's own stay */ stay?: number }
export interface Plan { from: readonly [number, number]; legs: readonly Leg[] }
const door = (s: Setting, r: string) => { const b = build59(s).layout.beats.flatMap((q) => q.rooms ?? []).find((q) => q.id === r)!; return b.door.floor - b.out.floor; };
export const PLANS_59: Record<string, (s: Setting) => { right: Plan; skips: Record<string, Plan> }> = {
  answer: (s) => ({ right: { from: [420, 0], legs: [{ off: 352, to: 194, up: 40 }, { off: 172, to: 40, up: door(s, 'answer') - 6, two: true }] }, skips: { 'straight for the door': { from: [420, 0], legs: [{ off: 352, to: 30, up: door(s, 'answer') - 6, two: true }] } } }),
  view1: (s) => ({ right: { from: [30, 0], legs: s === 'easy' ? [{ off: 88, to: 160, up: 50 }, { off: 184, to: 262, up: 106 }, { off: 286, to: 410, up: door(s, 'view1') - 6 }] : [{ off: 88, to: 246, up: 40 }, { off: 268, to: 410, up: door(s, 'view1') - 6, two: true }] }, skips: { 'straight for the door': { from: [30, 0], legs: [{ off: 88, to: 420, up: door(s, 'view1') - 6, two: true }] } } }),
  // (over the table: up on it and off its far end; how often a quick run gets through)
  cloth: () => ({ right: { from: [410, 0], legs: [{ off: 362, to: 306, up: 66 }, { off: 122, to: 30, up: -4 }] }, skips: {} }),
  round: (s) => ({ right: { from: [26, 0], legs: [{ off: 244, to: 326, up: s === 'easy' ? 88 : 62 }, { off: 346, to: 412, up: door(s, 'round') - 6, two: true }] }, skips: { 'straight for the door': { from: [26, 0], legs: [{ off: 246, to: 412, up: door(s, 'round') - 6, two: true }] } } }),
  last: (s) => ({ right: { from: [40, 232], legs: s === 'easy' ? [{ off: 76, to: 236, up: 284, two: true }, { off: 260, to: 410, up: 346, two: true }] : [{ off: 76, to: 236, up: 272 }, { off: 258, to: 410, up: 346 }] }, skips: { 'by the long leap': { from: [40, 232], legs: [{ off: 76, to: 410, up: 346, two: true }] }, 'from the door in': { from: [22, 0], legs: [{ off: 80, to: 410, up: 346, two: true }] } } }),
  view2: (s) => ({ right: { from: [30, 0], legs: s === 'easy' ? [{ off: 88, to: 148, up: 50 }, { off: 170, to: 238, up: 124 }, { off: 262, to: 328, up: 176 }, { off: 350, to: 410, up: 220 }] : [{ off: 88, to: 184, up: 30 }, { off: 206, to: 290, up: 64 }, { off: 312, to: 412, up: 220, two: true }] }, skips: { 'straight for the door': { from: [30, 0], legs: [{ off: 88, to: 412, up: 220, two: true }] } } }),
  answered: (s) => { const e = s === 'easy', px = e ? 131 : 128, up = e ? 258 : 195; return { right: { from: [420, 200], legs: e ? [{ off: 378, to: 224, up: 226, two: true }, { off: 200, to: px, up: up - 20 }, { off: px - 22, to: 30, up: 274 }] : [{ off: 378, to: px, up: up - 20, two: true }, { off: px - 22, to: 30, up: 355, two: true }] }, skips: { 'over the petal to the door': { from: [420, 200], legs: [{ off: 378, to: 30, up: up + 54, two: true }] }, 'from the door in': { from: [30, 0], legs: [{ off: 60, to: 30, up: up + 54, two: true }] } } }; },
  // (one breath: over the low step in its dark, a stand on the far ledge till the light is up, the leap back left to its petal, and at once the leap right)
  breath: (s) => {
    const e = s === 'easy', B = BREATH[s], P = BREATH.normal.petal, up = door(s, 'breath') - 6, turn = 384;
    const out: Leg[] = [{ off: 80, to: B.at, up: B.step - 6 }, { off: B.at + 24, to: 404, up: B.far - 6, two: true }];
    const back: Leg[] = e ? [{ off: turn, to: 276, up: BREATH.easy.mid - 6, stay: 0.3 }, { off: 250, to: 116, up: B.perchUp - 6, two: true, stay: 0.3 }] : [{ off: turn, to: P.x, up: P.up - 6, two: true, stay: 1.2 }];
    return {
      right: { from: [20, 0], legs: [...out, ...back, { off: e ? 138 : P.x + 26, to: 404, up, two: true, stay: 0.1 }] },
      skips: {
        'straight for the far ledge': { from: [20, 0], legs: [{ off: 84, to: 404, up: B.far - 6, two: true }] },
        'from the low step up to the perch': { from: [20, 0], legs: [out[0], { off: 176, to: 26, up: B.perchUp - 6, two: true }] },
        'from the low step for the door': { from: [20, 0], legs: [out[0], { off: B.at + 24, to: 404, up, two: true }] },
        ...(e ? { 'from the ledge half way for the door': { from: [276, BREATH.easy.mid], legs: [{ off: 296, to: 404, up, two: true as const }] } } : { 'by the long leap off the perch': { from: [404, B.far], legs: [{ off: 384, to: 22, up: B.perchUp - 6, two: true as const }, { off: 36, to: 404, up, two: true as const }] } }),
      },
    };
  },
};

export function fly59(s: Setting, room: string, plan: Plan, wait: number, stay: number, d2: number): string {
  const sim = new RealPlay(id, 1), rooms = (sim.e as unknown as { w5: W5Play }).w5.rooms!, r = rooms.row.rooms.find((q) => q.id === room)!;
  Object.assign(sim.p, { x: r.x0 + plan.from[0], y: r.door.floor - plan.from[1], vx: 0, vy: 0, grounded: true });
  let leg = 0, phase: 'wait' | 'run' | 'air' = 'wait', since = 0;
  for (let t = 0; t < 30; t += DT) {
    const p = sim.p, L = plan.legs[leg], x = p.x - r.x0, up = r.door.floor - p.y, dir = Math.sign(L.to - L.off), u = t - since, to: Pad = x < L.to - 8 ? { right: true } : x > L.to + 8 ? { left: true } : {};
    if (phase === 'wait') { sim.frame({}); if (u >= (leg ? L.stay ?? stay : wait)) { phase = 'run'; since = t; } }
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

/** the level's own way as the bots take a route: a point every 24 px, as towerRoute.ts samples a tower's. The tracer cannot follow a way a chair or a light makes,
 *  so whoever plays 5-9 with a bot hands it this (firsttimer.ts `route`) */
export function route59(way: Built59['way']): Array<{ x: number; y: number; rope?: true }> {
  return [...way.slice(1).flatMap((b, i) => {
    const a = way[i], n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 24));
    return Array.from({ length: n }, (_, j) => ({ x: a.x + ((b.x - a.x) * j) / n, y: a.y + ((b.y - a.y) * j) / n, ...(b.rope ? { rope: true as const } : {}) }));
  }), { x: way[way.length - 1].x, y: way[way.length - 1].y }];
}
