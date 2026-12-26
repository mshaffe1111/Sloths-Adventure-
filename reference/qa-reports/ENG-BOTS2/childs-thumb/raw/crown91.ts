/** 9-1: FROM WHERE ON THE CROWN DOES HE GET OVER THE WALL (ENG-BOTS2): a tree in each bed that wants one, grown from a whole stick, a half and a stump, in the middle of its bed and at both ends; he comes down on the crown on a
 *  whole stick, pushed in, and holds to the right all the way. Which part of the crown is good?   npx tsx tools/inspect/crown91.ts */
import '../../src/game/headlessDom.ts';
import { pepperToy } from '../difficulty/pepperHand.ts';
import { PEPPER as T } from '../../src/game/direct/stickHarness.ts';
const C = [['the wall', T.beds[2], 0, T.wall, T.top[0]], ['stair one', T.one.bed, T.one.up, T.two.up, T.two.rest[0]], ['stair two (over the gorge)', T.two.bed, T.two.up, T.three.up, T.two.gorge[1]], ['stair three', T.three.bed, T.three.up, T.four.up, T.four.rest[0]], ['stair four', T.four.bed, T.four.up, T.four.wall, T.four.shelf[0]]] as const;
for (const s of ['normal', 'easy'] as const) for (const [name, bed, up, to, past] of C) for (const share of [1, 0.5, 0]) {
  const out: string[] = [];
  for (const where of [0.15, 0.5, 0.85]) {
    const { sim, k } = pepperToy(s), x0 = bed[0] + (bed[1] - bed[0]) * where, foot = T.y - up; sim.stand(bed[0] - 20, foot); for (let i = 0; i < 3; i++) sim.frame({});
    (k as unknown as { grow(x: number, y: number, share: number): void }).grow(x0, foot, share); for (let i = 0; i < 40; i++) sim.frame({}); const q = k.trees.at(-1)!, top = q.y - q.h; let a = NaN, b = NaN, n = 0;
    for (let x = q.x - q.w / 2 + 6; x <= q.x + q.w / 2 - 4; x += 8) {
      if (x > past - 14 && past > bed[1] - 5) break; Object.assign(k.run, { has: true, on: true, left: s === 'easy' ? 10 : 8, pull: true, touch: 0, air: 1, soft: false }); Object.assign(sim.p, { x, y: top - 24, vx: 0, vy: 260, grounded: false }); let won = false;
      for (let i = 0; i < 75; i++) { sim.frame({ right: true, jump: true }); if (sim.p.x > past + 6 && T.y - sim.p.y > to - 8) { won = true; break; } if (i > 12 && T.y - sim.p.y < up + 20) break; } n++; if (won) { if (Number.isNaN(a)) a = x; b = x; }
      sim.stand(bed[0] - 20, foot); q.h = top === q.y - q.h ? q.h : q.y - top; sim.frame({});
    }
    out.push(`tree at ${Math.round(q.x)}, crown ${Math.round(q.x - q.w / 2)}-${Math.round(q.x + q.w / 2)}, ${Math.round(q.h)} high: ${Number.isNaN(a) ? 'NOWHERE' : `from ${Math.round(a)} on (${Math.round(((b - a + 8) / (n * 8)) * 100)} of 100)`}`);
  }
  console.log(`${s} ${name}, the way on ${to - up} px up at x ${past}, ${share === 1 ? 'whole stick' : share ? 'half a stick' : 'a stump'}: ${[...new Set(out)].join(' | ')}`);
}
