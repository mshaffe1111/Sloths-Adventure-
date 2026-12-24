/**
 * ONE GAP MISSED SHORT TEACHES THE NEXT (ENG-BOTS2, 12-22; found by DIRECT-56 on 5-6: a row of 150 px gaps over breaking boughs, where a
 * jump held on lands and the drawn thumb falls short, and nearly every bot fell at nearly every hop). He remembered a miss by its own gap
 * only, and one the game put him back from not at all. A person who came down short once gives the next gap as wide more. Six such gaps in a row in
 * the real engine; a fall puts him back on the ledge he left, as World 5's falls do.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { CAST_BOTS } from '../../tools/inspect/castBots.ts';
import { FirstTimerRun } from '../../tools/inspect/firsttimer.ts';
import type { Platform } from './types.ts';

const Y = 2000, W = 8000, LONG = 420, GAP = 150, N = 6;
const block = (id: number, x: number, y: number, width: number, height = 46): Platform => ({ id, x, y, width, height, type: 'solid' }) as Platform;

/** `world`: the stage's world as the bot reads it */
function falls(bot: string, seed: number, world: number): { at: number[]; over: boolean } {
  const plats = [block(1, 0, Y + 900, W, 300)];
  for (let i = 0; i <= N; i++) plats.push(block(2 + i, 300 + i * (LONG + GAP), Y - 20 * i, LONG));
  const end = 300 + N * (LONG + GAP) + LONG;
  const route = Array.from({ length: Math.floor((end - 340) / 24) }, (_, k) => { const x = 330 + k * 24; return { x, y: Y - 20 * Math.max(0, Math.min(N, Math.floor((x - 300 + GAP / 2) / (LONG + GAP)))) }; });
  const r = new FirstTimerRun('1-1', seed, CAST_BOTS[bot].normal!, { route, cap: 90, rescueAfter: 1000 });
  r.sim.bare(plats, []);
  const st = r.sim.stage as unknown as { config: { worldIndex: number } };
  st.config = { ...st.config, worldIndex: world };
  r.sim.stand(420, Y);
  r.prog.relocate(r.sim.p);
  const at: number[] = [];
  let left = 0, over = false;
  const frame = r.sim.frame.bind(r.sim);
  r.sim.frame = (pad) => {
    frame(pad);
    const p = r.sim.p;
    if (p.grounded && p.y < Y + 100) { left = Math.max(0, Math.min(N, Math.floor((p.x - 300 + GAP / 2) / (LONG + GAP)))); if (left === N) over = true; }
    // (the game's own put-back: the ledge he left, a step in from its end)
    if (p.y > Y - 20 * left + 230) {
      if (left < N) at.push(left);
      Object.assign(p, { x: 300 + left * (LONG + GAP) + LONG - 90, y: Y - 20 * left, vx: 0, vy: 0, grounded: true, jumpsLeft: 2 });
    }
  };
  r.play();
  return { at, over };
}

for (const bot of ['kid', 'adult', 'child', 'middle', 'expert']) test(`${bot}: six gaps of ${GAP} px in a row: he learns the width: a fall or two, never one at every gap`, () => {
  const runs = [1, 2, 3, 4, 5, 6].map((seed) => falls(bot, seed, 5));
  const gaps = runs.map((q) => new Set(q.at).size);
  console.log(`# ${bot}: falls at each gap, seeds 1-6: ${runs.map((q) => q.at.join('') || '-').join(' ')}${runs.every((q) => q.over) ? '' : ' (not all over)'}`);
  assert.ok(runs.every((q) => q.over), 'over all six');
  // (red before: 19 to 27 of the 36, and up to all six in a run; a first try short still costs him, and the child's second press fumbles)
  assert.ok(gaps.every((n) => n <= 3) && gaps.reduce((a, b) => a + b, 0) <= 12, `gaps he fell at: ${gaps.join(' ')}`);
});
